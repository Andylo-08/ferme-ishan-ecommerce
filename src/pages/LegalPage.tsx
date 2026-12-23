import { useFarm } from '../context/FarmContext';
import { SITE_URL } from '../lib/constants';
import { useSeo } from '../utils/seo';

export function LegalPage() {
  const { settings } = useFarm();

  useSeo({
    title: `Mentions légales — ${settings.farm_name}`,
    description: `Mentions légales du site officiel de ${settings.farm_name} à Niamey, Niger.`,
    path: '/mentions-legales',
  });

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#163827]">
        Mentions légales
      </h1>
      <div className="w-12 h-px bg-[#B5944E] mt-4 mb-8" />

      <div className="space-y-8 text-sm sm:text-base text-[#525E56] leading-relaxed">
        <section>
          <h2 className="text-lg font-semibold text-[#18201B] mb-2">
            Éditeur du site
          </h2>
          <p>
            Le présent site (<span className="text-[#18201B]">{SITE_URL}</span>) présente
            l’activité commerciale de <strong className="text-[#18201B]">{settings.farm_name}</strong>,
            entreprise agricole et d’élevage située à : {settings.address}.
          </p>
          <p className="mt-2 tabular-nums">
            Téléphones : {settings.phone_primary}
            {settings.phone_secondary ? ` / ${settings.phone_secondary}` : ''}
          </p>
          {settings.email && <p className="mt-1">E-mail : {settings.email}</p>}
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#18201B] mb-2">
            Nature des commandes
          </h2>
          <p>
            Ce site permet de consulter les produits disponibles et de préparer une demande de
            commande transmise par WhatsApp. Aucun paiement en ligne automatique n’est traité sur
            cette plateforme. Une commande n’est prise en compte qu’après confirmation explicite par{' '}
            {settings.farm_name}.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#18201B] mb-2">
            Prix et disponibilités
          </h2>
          <p>
            Les tarifs affichés sont indiqués en francs CFA (FCFA). Lorsqu’un tarif dépend des
            caractéristiques ou des conditions du moment, la mention « Prix sur demande » est
            affichée. Les frais éventuels de livraison sont confirmés directement lors de l’échange
            avec la ferme.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#18201B] mb-2">
            Propriété intellectuelle
          </h2>
          <p>
            Les contenus textuels et photographiques publiés sur ce site sont la propriété de{' '}
            {settings.farm_name} ou utilisés avec autorisation. Toute reproduction sans accord
            préalable est interdite.
          </p>
        </section>
      </div>
    </div>
  );
}
