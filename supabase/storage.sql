-- =============================================================================
-- FERME ISHAN — Configuration Supabase Storage (bucket public en lecture,
-- écriture et suppression réservées aux administrateurs vérifiés).
-- Exécutez ce script après schema.sql et rls.sql.
-- =============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'ferme-ishan-media',
  'ferme-ishan-media',
  TRUE,
  5242880, -- 5 Mo max par image
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO UPDATE SET
  public = TRUE,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

-- Lecture publique des médias publiés
DROP POLICY IF EXISTS "Public read ferme-ishan-media" ON storage.objects;
CREATE POLICY "Public read ferme-ishan-media"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'ferme-ishan-media');

-- Upload réservé aux administrateurs
DROP POLICY IF EXISTS "Admins upload ferme-ishan-media" ON storage.objects;
CREATE POLICY "Admins upload ferme-ishan-media"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'ferme-ishan-media'
    AND public.is_admin()
  );

-- Modification réservée aux administrateurs
DROP POLICY IF EXISTS "Admins update ferme-ishan-media" ON storage.objects;
CREATE POLICY "Admins update ferme-ishan-media"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'ferme-ishan-media'
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id = 'ferme-ishan-media'
    AND public.is_admin()
  );

-- Suppression réservée aux administrateurs
DROP POLICY IF EXISTS "Admins delete ferme-ishan-media" ON storage.objects;
CREATE POLICY "Admins delete ferme-ishan-media"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'ferme-ishan-media'
    AND public.is_admin()
  );
