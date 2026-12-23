import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useFarm } from '../context/FarmContext';
import { useToast } from '../context/ToastContext';
import { updateFarmSettings, uploadFarmImage } from '../services/farmService';
import { useSeo } from '../utils/seo';

export function AdminSettingsPage() {
  const { settings, refreshFarmData } = useFarm();
  const { showToast } = useToast();

  const [farmName, setFarmName] = useState(settings.farm_name);
  const [logoUrl, setLogoUrl] = useState<string | null>(settings.logo_url);
  const [logoPath, setLogoPath] = useState<string | null>(settings.logo_storage_path ?? null);
  const [description, setDescription] = useState(settings.description);
  const [address, setAddress] = useState(settings.address);
  const [phonePrimary, setPhonePrimary] = useState(settings.phone_primary);
  const [phoneSecondary, setPhoneSecondary] = useState(settings.phone_secondary);
  const [whatsappPrimary, setWhatsappPrimary] = useState(settings.whatsapp_primary);
  const [whatsappSecondary, setWhatsappSecondary] = useState(settings.whatsapp_secondary);
  const [email, setEmail] = useState(settings.email ?? '');
  const [heroTitle, setHeroTitle] = useState(settings.hero_title);
  const [heroDescription, setHeroDescription] = useState(settings.hero_description);
  const [heroImageUrl, setHeroImageUrl] = useState<string | null>(settings.hero_image_url);
  const [heroImagePath, setHeroImagePath] = useState<string | null>(
    settings.hero_image_storage_path ?? null
  );
  const [aboutText, setAboutText] = useState(settings.about_text);
  const [deliveryInfo, setDeliveryInfo] = useState(settings.delivery_information);
  const [pickupInfo, setPickupInfo] = useState(settings.pickup_information);
  const [paymentMethodsText, setPaymentMethodsText] = useState(
    settings.payment_methods.join(', ')
  );
  const [facebook, setFacebook] = useState(settings.social_links?.facebook ?? '');
  const [instagram, setInstagram] = useState(settings.social_links?.instagram ?? '');
  const [showUnavailable, setShowUnavailable] = useState(settings.show_unavailable_in_shop);

  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [saving, setSaving] = useState(false);

  useSeo({
    title: 'Paramètres — Administration FERME ISHAN',
    path: '/admin/parametres',
    noIndex: true,
  });

  useEffect(() => {
    setFarmName(settings.farm_name);
    setLogoUrl(settings.logo_url);
    setLogoPath(settings.logo_storage_path ?? null);
    setDescription(settings.description);
    setAddress(settings.address);
    setPhonePrimary(settings.phone_primary);
    setPhoneSecondary(settings.phone_secondary);
    setWhatsappPrimary(settings.whatsapp_primary);
    setWhatsappSecondary(settings.whatsapp_secondary);
    setEmail(settings.email ?? '');
    setHeroTitle(settings.hero_title);
    setHeroDescription(settings.hero_description);
    setHeroImageUrl(settings.hero_image_url);
    setHeroImagePath(settings.hero_image_storage_path ?? null);
    setAboutText(settings.about_text);
    setDeliveryInfo(settings.delivery_information);
    setPickupInfo(settings.pickup_information);
    setPaymentMethodsText(settings.payment_methods.join(', '));
    setFacebook(settings.social_links?.facebook ?? '');
    setInstagram(settings.social_links?.instagram ?? '');
    setShowUnavailable(settings.show_unavailable_in_shop);
  }, [settings]);

  const handleUploadLogo = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const res = await uploadFarmImage(file, 'branding');
      setLogoUrl(res.publicUrl);
      setLogoPath(res.storagePath);
      showToast('Logo téléversé. Pensez à enregistrer les paramètres.', 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur d’envoi du logo.', 'error');
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  };

  const handleUploadHero = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingHero(true);
    try {
      const res = await uploadFarmImage(file, 'branding');
      setHeroImageUrl(res.publicUrl);
      setHeroImagePath(res.storagePath);
      showToast('Image principale téléversée. Pensez à enregistrer.', 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur d’envoi de l’image.', 'error');
    } finally {
      setUploadingHero(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving || uploadingLogo || uploadingHero) return;
    setSaving(true);
    try {
      const paymentMethods = paymentMethodsText
        .split(',')
        .map((m) => m.trim())
        .filter(Boolean);

      await updateFarmSettings({
        farm_name: farmName.trim() || 'FERME ISHAN',
        logo_url: logoUrl,
        logo_storage_path: logoPath,
        description: description.trim(),
        address: address.trim(),
        phone_primary: phonePrimary.trim(),
        phone_secondary: phoneSecondary.trim(),
        whatsapp_primary: whatsappPrimary.replace(/\D/g, ''),
        whatsapp_secondary: whatsappSecondary.replace(/\D/g, ''),
        email: email.trim() || null,
        hero_title: heroTitle.trim() || 'FERME ISHAN',
        hero_description: heroDescription.trim(),
        hero_image_url: heroImageUrl,
        hero_image_storage_path: heroImagePath,
        about_text: aboutText.trim(),
        delivery_information: deliveryInfo.trim(),
        pickup_information: pickupInfo.trim(),
        payment_methods: paymentMethods.length > 0 ? paymentMethods : ['NITA', 'AMANA', 'Espèces'],
        social_links: {
          facebook: facebook.trim() || undefined,
          instagram: instagram.trim() || undefined,
        },
        show_unavailable_in_shop: showUnavailable,
      });

      await refreshFarmData();
      showToast('Paramètres enregistrés.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Enregistrement impossible.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#163827]">
          Paramètres généraux
        </h1>
        <p className="mt-1 text-sm text-[#525E56]">
          Modifiez l’identité, le logo, les coordonnées WhatsApp, les textes d’accueil et les
          conditions de livraison ou de paiement.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Identité et logo */}
        <section className="bg-white border border-[#E1E5E0] rounded-lg p-5 sm:p-6 space-y-5">
          <h2 className="text-base font-semibold text-[#163827]">Identité de la ferme</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="set-name" className="block text-sm font-medium text-[#18201B] mb-1.5">
                Nom officiel
              </label>
              <input
                id="set-name"
                type="text"
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] text-sm"
              />
            </div>

            <div className="sm:col-span-2 space-y-2">
              <span className="block text-sm font-medium text-[#18201B]">
                Logo officiel (optionnel)
              </span>
              {logoUrl && (
                <div className="flex items-center gap-4">
                  <img
                    src={logoUrl}
                    alt="Aperçu du logo"
                    referrerPolicy="no-referrer"
                    className="h-14 w-auto max-w-[180px] object-contain border border-[#E1E5E0] rounded p-1.5 bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setLogoUrl(null);
                      setLogoPath(null);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-[#912018] hover:underline"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Retirer le logo
                  </button>
                </div>
              )}
              <label className="cursor-pointer inline-flex items-center gap-2 h-10 px-4 rounded-md border border-[#163827]/35 text-xs font-medium text-[#163827] hover:bg-[#F3F7F4]">
                <Upload className="w-4 h-4" />
                {uploadingLogo ? 'Envoi...' : 'Charger le logo officiel'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  disabled={uploadingLogo}
                  onChange={handleUploadLogo}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="set-desc" className="block text-sm font-medium text-[#18201B] mb-1.5">
                Description générale (pied de page & SEO)
              </label>
              <textarea
                id="set-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-3.5 rounded-md border border-[#E1E5E0] text-sm"
              />
            </div>
          </div>
        </section>

        {/* Coordonnées & WhatsApp */}
        <section className="bg-white border border-[#E1E5E0] rounded-lg p-5 sm:p-6 space-y-5">
          <h2 className="text-base font-semibold text-[#163827]">Coordonnées et WhatsApp</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="set-addr" className="block text-sm font-medium text-[#18201B] mb-1.5">
                Adresse complète
              </label>
              <input
                id="set-addr"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] text-sm"
              />
            </div>

            <div>
              <label htmlFor="set-tel1" className="block text-sm font-medium text-[#18201B] mb-1.5">
                Téléphone principal
              </label>
              <input
                id="set-tel1"
                type="text"
                value={phonePrimary}
                onChange={(e) => setPhonePrimary(e.target.value)}
                className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] text-sm tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="set-tel2" className="block text-sm font-medium text-[#18201B] mb-1.5">
                Deuxième téléphone
              </label>
              <input
                id="set-tel2"
                type="text"
                value={phoneSecondary}
                onChange={(e) => setPhoneSecondary(e.target.value)}
                className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] text-sm tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="set-wa1" className="block text-sm font-medium text-[#18201B] mb-1.5">
                WhatsApp principal (format international sans +)
              </label>
              <input
                id="set-wa1"
                type="text"
                value={whatsappPrimary}
                onChange={(e) => setWhatsappPrimary(e.target.value)}
                placeholder="22796887139"
                className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] text-sm tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="set-wa2" className="block text-sm font-medium text-[#18201B] mb-1.5">
                Deuxième WhatsApp (format international sans +)
              </label>
              <input
                id="set-wa2"
                type="text"
                value={whatsappSecondary}
                onChange={(e) => setWhatsappSecondary(e.target.value)}
                placeholder="22797082643"
                className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] text-sm tabular-nums"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="set-email" className="block text-sm font-medium text-[#18201B] mb-1.5">
                Adresse e-mail (facultatif)
              </label>
              <input
                id="set-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] text-sm"
              />
            </div>
          </div>
        </section>

        {/* Page d'accueil */}
        <section className="bg-white border border-[#E1E5E0] rounded-lg p-5 sm:p-6 space-y-5">
          <h2 className="text-base font-semibold text-[#163827]">Contenu de la page d’accueil</h2>

          <div>
            <label htmlFor="set-hero-title" className="block text-sm font-medium text-[#18201B] mb-1.5">
              Titre principal (Hero)
            </label>
            <input
              id="set-hero-title"
              type="text"
              value={heroTitle}
              onChange={(e) => setHeroTitle(e.target.value)}
              className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] text-sm"
            />
          </div>

          <div>
            <label htmlFor="set-hero-desc" className="block text-sm font-medium text-[#18201B] mb-1.5">
              Texte d’introduction (Hero)
            </label>
            <textarea
              id="set-hero-desc"
              rows={3}
              value={heroDescription}
              onChange={(e) => setHeroDescription(e.target.value)}
              className="w-full p-3.5 rounded-md border border-[#E1E5E0] text-sm"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-medium text-[#18201B]">Image principale (Hero)</span>
            {heroImageUrl && (
              <div className="aspect-[16/9] max-w-md rounded-md overflow-hidden border border-[#E1E5E0]">
                <SafeImage src={heroImageUrl} alt="Aperçu Hero" className="w-full h-full object-cover" />
              </div>
            )}
            <label className="cursor-pointer inline-flex items-center gap-2 h-10 px-4 rounded-md border border-[#163827]/35 text-xs font-medium text-[#163827] hover:bg-[#F3F7F4]">
              <Upload className="w-4 h-4" />
              {uploadingHero ? 'Envoi...' : 'Changer l’image principale'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                disabled={uploadingHero}
                onChange={handleUploadHero}
                className="sr-only"
              />
            </label>
          </div>

          <div>
            <label htmlFor="set-about" className="block text-sm font-medium text-[#18201B] mb-1.5">
              Texte de présentation (À propos)
            </label>
            <textarea
              id="set-about"
              rows={5}
              value={aboutText}
              onChange={(e) => setAboutText(e.target.value)}
              className="w-full p-3.5 rounded-md border border-[#E1E5E0] text-sm"
            />
          </div>
        </section>

        {/* Livraison, retrait & paiements */}
        <section className="bg-white border border-[#E1E5E0] rounded-lg p-5 sm:p-6 space-y-5">
          <h2 className="text-base font-semibold text-[#163827]">
            Livraison, retrait et paiements
          </h2>

          <div>
            <label htmlFor="set-deliv" className="block text-sm font-medium text-[#18201B] mb-1.5">
              Informations de livraison
            </label>
            <textarea
              id="set-deliv"
              rows={3}
              value={deliveryInfo}
              onChange={(e) => setDeliveryInfo(e.target.value)}
              className="w-full p-3.5 rounded-md border border-[#E1E5E0] text-sm"
            />
          </div>

          <div>
            <label htmlFor="set-pickup" className="block text-sm font-medium text-[#18201B] mb-1.5">
              Informations de retrait sur place
            </label>
            <textarea
              id="set-pickup"
              rows={2}
              value={pickupInfo}
              onChange={(e) => setPickupInfo(e.target.value)}
              className="w-full p-3.5 rounded-md border border-[#E1E5E0] text-sm"
            />
          </div>

          <div>
            <label htmlFor="set-pay" className="block text-sm font-medium text-[#18201B] mb-1.5">
              Moyens de paiement affichés (séparés par des virgules)
            </label>
            <input
              id="set-pay"
              type="text"
              value={paymentMethodsText}
              onChange={(e) => setPaymentMethodsText(e.target.value)}
              placeholder="NITA, AMANA, Espèces"
              className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] text-sm"
            />
          </div>

          <label className="inline-flex items-center gap-2.5 text-sm text-[#18201B] cursor-pointer">
            <input
              type="checkbox"
              checked={showUnavailable}
              onChange={(e) => setShowUnavailable(e.target.checked)}
              className="w-4 h-4 accent-[#163827]"
            />
            Afficher aussi les produits indisponibles ou épuisés dans la boutique
          </label>
        </section>

        {/* Réseaux sociaux facultatifs */}
        <section className="bg-white border border-[#E1E5E0] rounded-lg p-5 sm:p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#163827]">Réseaux sociaux (facultatif)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="set-fb" className="block text-sm font-medium text-[#18201B] mb-1.5">
                Lien Facebook
              </label>
              <input
                id="set-fb"
                type="url"
                value={facebook}
                onChange={(e) => setFacebook(e.target.value)}
                placeholder="https://..."
                className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] text-sm"
              />
            </div>
            <div>
              <label htmlFor="set-ig" className="block text-sm font-medium text-[#18201B] mb-1.5">
                Lien Instagram
              </label>
              <input
                id="set-ig"
                type="url"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="https://..."
                className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] text-sm"
              />
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving || uploadingLogo || uploadingHero}
            className="h-12 px-7 rounded-md bg-[#163827] text-white text-sm font-semibold hover:bg-[#1E4A34] disabled:opacity-60"
          >
            {saving ? 'Enregistrement...' : 'Enregistrer tous les paramètres'}
          </button>
        </div>
      </form>
    </div>
  );
}
