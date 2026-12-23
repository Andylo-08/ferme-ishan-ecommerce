-- =============================================================================
-- FERME ISHAN — Schéma de base de données PostgreSQL (Supabase)
-- Exécutez ce script en premier dans Supabase > SQL Editor.
-- Aucun produit fictif n'est inséré : seules les 5 catégories réelles et les
-- paramètres initiaux de FERME ISHAN sont initialisés.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Fonction générique de mise à jour de updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- 1. PROFILS ADMINISTRATEURS (liés à auth.users)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT 'Administrateur',
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('owner', 'admin', 'editor')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_admin_profiles_updated_at ON public.admin_profiles;
CREATE TRIGGER trg_admin_profiles_updated_at
  BEFORE UPDATE ON public.admin_profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 2. CATÉGORIES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT,
  storage_path TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_categories_slug ON public.categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_active_order ON public.categories(is_active, display_order);

DROP TRIGGER IF EXISTS trg_categories_updated_at ON public.categories;
CREATE TRIGGER trg_categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 3. PRODUITS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  reference TEXT,
  category_id UUID REFERENCES public.categories(id) ON DELETE RESTRICT,
  short_description TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  species_or_breed TEXT,
  price NUMERIC(12, 2) CHECK (price IS NULL OR price > 0),
  price_on_request BOOLEAN NOT NULL DEFAULT FALSE,
  unit TEXT NOT NULL DEFAULT 'À l''unité',
  stock_quantity INTEGER CHECK (stock_quantity IS NULL OR stock_quantity >= 0),
  min_quantity INTEGER NOT NULL DEFAULT 1 CHECK (min_quantity >= 1),
  availability_status TEXT NOT NULL DEFAULT 'available'
    CHECK (availability_status IN ('available', 'unavailable', 'out_of_stock')),
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_price_consistency CHECK (
    price_on_request = TRUE OR (price IS NOT NULL AND price > 0)
  )
);

CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_published ON public.products(is_published, is_available);
CREATE INDEX IF NOT EXISTS idx_products_featured ON public.products(is_featured) WHERE is_published = TRUE;
CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products(slug);

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 4. IMAGES DES PRODUITS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  storage_path TEXT,
  alt_text TEXT NOT NULL DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_product_images_product ON public.product_images(product_id, display_order);

-- -----------------------------------------------------------------------------
-- 5. DEMANDES DE COMMANDE (préparées avant envoi WhatsApp)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_reference TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  delivery_method TEXT NOT NULL CHECK (delivery_method IN ('delivery', 'pickup')),
  delivery_address TEXT,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('NITA', 'AMANA', 'Espèces')),
  customer_comment TEXT,
  subtotal NUMERIC(12, 2),
  estimated_total NUMERIC(12, 2),
  has_price_to_confirm BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'new_request'
    CHECK (status IN (
      'new_request',
      'to_confirm',
      'confirmed_manually',
      'preparing',
      'completed',
      'cancelled'
    )),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_status_created ON public.orders(status, created_at DESC);

DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 6. LIGNES DE COMMANDE (instantanés nom / prix)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  product_name_snapshot TEXT NOT NULL,
  unit_snapshot TEXT NOT NULL DEFAULT 'À l''unité',
  quantity INTEGER NOT NULL CHECK (quantity >= 1),
  unit_price_snapshot NUMERIC(12, 2),
  price_to_confirm BOOLEAN NOT NULL DEFAULT FALSE,
  line_total NUMERIC(12, 2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);

-- -----------------------------------------------------------------------------
-- 7. PARAMÈTRES GÉNÉRAUX DE FERME ISHAN (ligne unique id = 1)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.farm_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  farm_name TEXT NOT NULL DEFAULT 'FERME ISHAN',
  logo_url TEXT,
  logo_storage_path TEXT,
  description TEXT NOT NULL DEFAULT 'Entreprise agricole et d''élevage à Niamey, au Niger : élevage et vente de poules, poussins, chèvres, vaches et autres bovins, ainsi que de poissons vivants vendus à l''unité.',
  address TEXT NOT NULL DEFAULT 'Quartier Koubia, à proximité de la Pharmacie SONUCI, Niamey, Niger',
  phone_primary TEXT NOT NULL DEFAULT '+227 96 88 71 39',
  phone_secondary TEXT NOT NULL DEFAULT '+227 97 08 26 43',
  whatsapp_primary TEXT NOT NULL DEFAULT '22796887139',
  whatsapp_secondary TEXT NOT NULL DEFAULT '22797082643',
  email TEXT,
  hero_title TEXT NOT NULL DEFAULT 'FERME ISHAN',
  hero_description TEXT NOT NULL DEFAULT 'Élevage et vente de poules, poussins, chèvres, vaches et poissons vivants à Niamey, quartier Koubia, à proximité de la Pharmacie SONUCI.',
  hero_image_url TEXT,
  hero_image_storage_path TEXT,
  about_text TEXT NOT NULL DEFAULT 'Installée à Niamey, au quartier Koubia à proximité de la Pharmacie SONUCI, FERME ISHAN propose à la vente des poules de différentes races, des poussins, des chèvres, des vaches et autres bovins, ainsi que des poissons vivants vendus à l''unité. Selon vos besoins, les commandes peuvent être préparées à l''unité ou en lot lorsque cela est pertinent, avec échange direct par téléphone ou WhatsApp pour confirmer la disponibilité et les modalités.',
  delivery_information TEXT NOT NULL DEFAULT 'La livraison à domicile à Niamey est possible selon les modalités convenues avec la ferme. Les frais éventuels de livraison ne sont pas fixes : ils sont confirmés directement par FERME ISHAN lors de l''échange.',
  pickup_information TEXT NOT NULL DEFAULT 'Retrait auprès de FERME ISHAN, à proximité de la Pharmacie SONUCI, quartier Koubia, Niamey.',
  payment_methods JSONB NOT NULL DEFAULT '["NITA", "AMANA", "Espèces"]'::jsonb,
  social_links JSONB NOT NULL DEFAULT '{}'::jsonb,
  show_unavailable_in_shop BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_farm_settings_updated_at ON public.farm_settings;
CREATE TRIGGER trg_farm_settings_updated_at
  BEFORE UPDATE ON public.farm_settings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- DONNÉES INITIALES (aucun produit fictif)
-- -----------------------------------------------------------------------------
INSERT INTO public.farm_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.categories (name, slug, description, display_order, is_active)
VALUES
  ('Poules et volailles', 'poules-et-volailles', 'Poules de différentes races', 1, TRUE),
  ('Poussins', 'poussins', 'Poussins de différentes races', 2, TRUE),
  ('Chèvres', 'chevres', 'Chèvres disponibles à la vente', 3, TRUE),
  ('Vaches et bovins', 'vaches-et-bovins', 'Bovins disponibles à la vente', 4, TRUE),
  ('Poissons vivants', 'poissons-vivants', 'Poissons vendus vivants et à l''unité', 5, TRUE)
ON CONFLICT (slug) DO NOTHING;
