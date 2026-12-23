import { MessageCircle, Phone } from 'lucide-react';
import { useFarm } from '../context/FarmContext';
import { buildWhatsAppUrl, sanitizeTelHref } from '../utils/format';

interface EmptyCatalogStateProps {
  title?: string;
  description?: string;
}

export function EmptyCatalogState({
  title = 'Le catalogue sera bientôt disponible',
  description = "Les produits actuellement disponibles à la ferme sont en cours de mise en ligne. Vous pouvez nous contacter directement par téléphone ou sur WhatsApp pour connaître les disponibilités du jour.",
}: EmptyCatalogStateProps) {
  const { settings } = useFarm();

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp_primary,
    'Bonjour FERME ISHAN, je souhaite connaître les animaux et produits disponibles actuellement.'
  );

  return (
    <div className="bg-[#F6F7F5] border border-[#E1E5E0] rounded-lg px-6 py-12 sm:py-16 text-center max-w-2xl mx-auto">
      <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#163827]">
        {title}
      </h3>
      <p className="mt-3 text-sm sm:text-base text-[#525E56] leading-relaxed max-w-xl mx-auto">
        {description}
      </p>
      <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-6 rounded-md bg-[#163827] text-white text-sm font-medium hover:bg-[#1E4A34] transition-colors whitespace-nowrap"
        >
          <MessageCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          Écrire sur WhatsApp
        </a>
        <a
          href={sanitizeTelHref(settings.phone_primary)}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-6 rounded-md border border-[#163827]/25 bg-white text-[#163827] text-sm font-medium hover:border-[#163827] transition-colors whitespace-nowrap tabular-nums"
        >
          <Phone className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          {settings.phone_primary}
        </a>
      </div>
    </div>
  );
}
