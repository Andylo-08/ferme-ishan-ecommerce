# FERME ISHAN — Boutique e-commerce & Administration

Plateforme web officielle de **FERME ISHAN** (Niamey, Niger — quartier Koubia, à proximité de la Pharmacie SONUCI).

- **URL de production officielle** : `https://ferme-ishan-omega.vercel.app`
- **Téléphones** : `+227 96 88 71 39` / `+227 97 08 26 43`
- **Moyens de paiement acceptés (informationnels)** : NITA, AMANA, Espèces

---

## 1. Architecture du projet

- `src/components/` — Barre de navigation, pied de page, cartes produits/catégories, modales et composants réutilisables.
- `src/pages/` — Accueil, boutique, catégories, fiche produit, panier, commande WhatsApp, à propos, contact, mentions légales et confidentialité.
- `src/admin/` — Espace d’administration privé (`/admin`) protégé par Supabase Auth et la table `admin_profiles`.
- `src/context/` — État global du panier (`localStorage`), de l’authentification Supabase et des paramètres de la ferme.
- `src/services/farmService.ts` — Connexions réelles à Supabase (PostgreSQL, Storage).
- `src/lib/` — Initialisation Supabase (`supabase.ts`) et constantes initiales (`constants.ts`).
- `src/utils/` — Formatage FCFA, génération du message WhatsApp, encodage sécurisé et SEO dynamique.
- `supabase/` — Scripts SQL prêts à exécuter (`schema.sql`, `rls.sql`, `storage.sql`, `seed_admin.sql`).

---

## 2. Mise en place de la base de données Supabase (pas à pas)

1. Créez un projet sur [Supabase](https://supabase.com).
2. Ouvrez **SQL Editor** dans le tableau de bord Supabase.
3. Exécutez les scripts **dans cet ordre exact** :
   1. `supabase/schema.sql` (crée les tables, index, 5 catégories initiales et paramètres de FERME ISHAN — **aucun produit fictif**).
   2. `supabase/rls.sql` (active Row Level Security et protège toutes les écritures).
   3. `supabase/storage.sql` (crée le bucket public `ferme-ishan-media` pour les photos des produits, catégories, logo et image principale).

---

## 3. Création du premier compte administrateur (propriétaire)

Aucun mot de passe administrateur n’est écrit dans le code source.

1. Dans Supabase, allez dans **Authentication > Users > Add user**.
2. Créez un utilisateur avec votre adresse e-mail et un mot de passe solide.
3. Copiez l’**UUID** de cet utilisateur.
4. Ouvrez `supabase/seed_admin.sql`, remplacez l’UUID et l’e-mail par les vôtres, décommentez la requête `INSERT INTO public.admin_profiles...` et exécutez-la dans **SQL Editor**.
5. Rendez-vous sur `https://ferme-ishan-omega.vercel.app/admin` et connectez-vous.

---

## 4. Variables d’environnement

Copiez `.env.example` en `.env` pour un test local, et configurez ces mêmes variables dans **Vercel > Settings > Environment Variables** :

| Variable | Valeur |
|---|---|
| `VITE_SITE_URL` | `https://ferme-ishan-omega.vercel.app` (en production) ou `http://localhost:5173` (en local) |
| `VITE_SUPABASE_URL` | L’URL de votre projet Supabase (*Project Settings > API*) |
| `VITE_SUPABASE_ANON_KEY` | Votre clé publique *anon key* (ou *Publishable Key*) |

> **Sécurité importante** : Ne renseignez **jamais** `service_role` ou `sb_secret` dans une variable `VITE_` ni dans le code front-end.

---

## 5. Déploiement sur Vercel

1. Importez le dépôt GitHub dans [Vercel](https://vercel.com).
2. Vérifiez les réglages :
   - **Framework Preset** : `Vite`
   - **Build Command** : `npm run build`
   - **Output Directory** : `dist`
3. Ajoutez les variables d’environnement ci-dessus (en cochant **Production**).
4. Lancez le déploiement. Le fichier `vercel.json` redirige automatiquement toutes les routes (`/boutique`, `/panier`, `/commande`, `/contact`, `/admin`, `/produit/...`) vers `index.html` afin d’éviter toute erreur 404 au rafraîchissement.
5. Dans Supabase > **Authentication > URL Configuration**, ajoutez `https://ferme-ishan-omega.vercel.app` dans **Site URL** et `https://ferme-ishan-omega.vercel.app/**` dans **Redirect URLs** (indispensable pour la réinitialisation de mot de passe).

---

## 6. Utiliser votre espace d’administration (téléphone ou ordinateur)

Une fois connecté sur `/admin` :

- **Ajouter ou modifier un produit** : menu **Produits > Ajouter un produit**. Renseignez le nom, la catégorie, l’unité (`À l’unité`, `Par lot`, etc.), le prix en FCFA **ou** cochez « Prix sur demande », le stock, et ajoutez plusieurs photos depuis votre téléphone ou ordinateur. Vous pouvez choisir la photo principale (étoile) et réorganiser l’ordre.
- **Gérer les catégories** : menu **Catégories**. Modifiez le nom, l’image, l’ordre d’affichage. Si une catégorie contient déjà des produits, le site vous avertit et vous permet de les transférer avant suppression.
- **Suivre les demandes de commande** : menu **Commandes**. Faites évoluer les statuts manuellement (*Nouvelle demande → À confirmer → Confirmée manuellement → En préparation → Livrée ou retirée / Annulée*) et répondez au client sur WhatsApp en un clic.
- **Configurer WhatsApp, le logo et les textes** : menu **Paramètres**. Modifiez les numéros de téléphone et WhatsApp (format international sans `+`, par exemple `22796887139`), chargez votre **logo officiel**, changez l’image d’accueil, les conditions de livraison/retrait et les moyens de paiement affichés.

---

## 7. Sauvegarde et maintenance

- **Sauvegardes** : Activez les sauvegardes automatiques dans **Supabase > Database > Backups** (ou exportez régulièrement vos tables en CSV depuis *Table Editor*).
- **Photos** : Les images téléversées sont conservées durablement dans le bucket Supabase Storage `ferme-ishan-media`. Pensez à optimiser vos photos avant envoi (5 Mo maximum, formats JPEG, PNG, WebP ou AVIF).
- **Mises à jour** : Toute modification dans l’administration (`/admin`) est immédiatement enregistrée dans Supabase et visible par les visiteurs sans redéployer le site.
