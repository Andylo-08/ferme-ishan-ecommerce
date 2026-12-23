import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useFarm } from '../context/FarmContext';
import { buildWhatsAppUrl, sanitizeTelHref } from '../utils/format';
import { useSeo } from '../utils/seo';

export function ContactPage() {
  const { settings } = useFarm();

  useSeo({
    title: `Contact — ${settings.farm_name}`,
    description:
      'Contactez FERME ISHAN à Niamey (quartier Koubia, à proximité de la Pharmacie SONUCI) par téléphone ou WhatsApp.',
    path: '/contact',
  });

  const waPrimary = buildWhatsAppUrl(
    settings.whatsapp_primary,
    'Bonjour FERME ISHAN, je souhaite vous contacter pour un renseignement ou une commande.'
  );
  const waSecondary = settings.whatsapp_secondary
    ? buildWhatsAppUrl(
        settings.whatsapp_secondary,
        'Bonjour FERME ISHAN, je souhaite vous contacter pour un renseignement ou une commande.'
      )
    : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="max-w-2xl">
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#163827]">
          Contact
        </h1>
        <p className="mt-3 text-base text-[#525E56] leading-relaxed">
          Échangez directement avec {settings.farm_name} pour vérifier les disponibilités, demander un prix ou organiser une livraison ou un retrait.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#E1E5E0] rounded-lg p-6 sm:p-8 space-y-6">
            <div className="flex items-start gap-4">
              <MapPin className="w-5 h-5 text-[#7F6428] shrink-0 mt-0.5" strokeWidth={1.75} />
              <div>
                <h2 className="text-base font-semibold text-[#18201B]">Adresse</h2>
                <p className="mt-1 text-sm sm:text-base text-[#525E56] leading-relaxed">
                  {settings.address}
                </p>
              </div>
            </div>

            <div className="border-t border-[#E1E5E0] pt-6 flex items-start gap-4">
              <Phone className="w-5 h-5 text-[#2E6A48] shrink-0 mt-0.5" strokeWidth={1.75} />
              <div className="space-y-2 w-full">
                <h2 className="text-base font-semibold text-[#18201B]">Téléphones</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 tabular-nums">
                  <a
                    href={sanitizeTelHref(settings.phone_primary)}
                    className="flex items-center justify-center h-11 px-4 rounded-md border border-[#E1E5E0] text-sm font-medium text-[#18201B] hover:border-[#163827] hover:text-[#163827] transition-colors"
                  >
                    {settings.phone_primary}
                  </a>
                  {settings.phone_secondary && (
                    <a
                      href={sanitizeTelHref(settings.phone_secondary)}
                      className="flex items-center justify-center h-11 px-4 rounded-md border border-[#E1E5E0] text-sm font-medium text-[#18201B] hover:border-[#163827] hover:text-[#163827] transition-colors"
                    >
                      {settings.phone_secondary}
                    </a>
                  )}
                </div>
              </div>
            </div>

            {settings.email && (
              <div className="border-t border-[#E1E5E0] pt-6 flex items-start gap-4">
                <Mail className="w-5 h-5 text-[#2E6A48] shrink-0 mt-0.5" strokeWidth={1.75} />
                <div>
                  <h2 className="text-base font-semibold text-[#18201B]">E-mail</h2>
                  <a
                    href={`mailto:${settings.email}`}
                    className="mt-1 inline-block text-sm sm:text-base text-[#163827] hover:underline break-all"
                  >
                    {settings.email}
                  </a>
                </div>
              </div>
            )}

            <div className="border-t border-[#E1E5E0] pt-6 flex items-start gap-4">
              <MessageCircle
                className="w-5 h-5 text-[#163827] shrink-0 mt-0.5"
                strokeWidth={1.75}
              />
              <div className="space-y-3 w-full">
                <div>
                  <h2 className="text-base font-semibold text-[#18201B]">WhatsApp</h2>
                  <p className="mt-1 text-sm text-[#525E56]">
                    Votre message s’ouvre prérempli dans WhatsApp. Appuyez sur Envoyer pour nous le transmettre.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={waPrimary}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-md bg-[#163827] text-white text-sm font-medium hover:bg-[#1E4A34] transition-colors whitespace-nowrap tabular-nums"
                  >
                    <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
                    WhatsApp principal
                  </a>
                  {waSecondary && (
                    <a
                      href={waSecondary}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-md border border-[#163827]/30 text-[#163827] text-sm font-medium hover:border-[#163827] transition-colors whitespace-nowrap tabular-nums"
                    >
                      <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
                      Deuxième numéro
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#F6F7F5] border border-[#E1E5E0] rounded-lg p-6">
            <h2 className="text-base font-semibold text-[#163827]">
              Livraison à domicile
            </h2>
            <p className="mt-2 text-sm text-[#525E56] leading-relaxed">
              {settings.delivery_information}
            </p>
          </div>

          <div className="bg-[#F6F7F5] border border-[#E1E5E0] rounded-lg p-6">
            <h2 className="text-base font-semibold text-[#163827]">
              Retrait sur place
            </h2>
            <p className="mt-2 text-sm text-[#525E56] leading-relaxed">
              {settings.pickup_information}
            </p>
          </div>

          <div className="bg-[#F6F7F5] border border-[#E1E5E0] rounded-lg p-6">
            <h2 className="text-base font-semibold text-[#163827]">
              Moyens de paiement acceptés
            </h2>
            <p className="mt-2 text-base font-semibold text-[#18201B]">
              {settings.payment_methods.join(' · ')}
            </p>
            <p className="mt-2 text-sm text-[#525E56] leading-relaxed">
              Aucun paiement automatique ni code confidentiel n’est demandé sur ce site.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
