import { useFarm } from '../context/FarmContext';
import { useSeo } from '../utils/seo';

export function PrivacyPage() {
  const { settings } = useFarm();

  useSeo({
    title: `Politique de confidentialité — ${settings.farm_name}`,
    description: `Politique de confidentialité et gestion des données personnelles sur le site de ${settings.farm_name}.`,
    path: '/politique-confidentialite',
  });

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#163827]">
        Politique de confidentialité
      </h1>
      <div className="w-12 h-px bg-[#B5944E] mt-4 mb-8" />

      <div className="space-y-8 text-sm sm:text-base text-[#525E56] leading-relaxed">
        <section>
          <h2 className="text-lg font-semibold text-[#18201B] mb-2">
            Données collectées
          </h2>
          <p>
            Lorsque vous préparez une demande de commande, seules les informations nécessaires à
            son traitement sont demandées : votre nom complet, votre numéro de téléphone, le mode
            de réception choisi, l’adresse de livraison si applicable, le moyen de paiement préféré
            et un commentaire facultatif.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#18201B] mb-2">
            Absence de données bancaires ou sensibles
          </h2>
          <p>
            {settings.farm_name} ne collecte jamais de codes secrets, mots de passe bancaires,
            codes PIN ou codes de validation NITA / AMANA sur ce site.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#18201B] mb-2">
            Utilisation du stockage local (panier)
          </h2>
          <p>
            Le contenu de votre panier est enregistré localement dans votre navigateur afin de
            conserver votre sélection lorsque vous changez de page ou actualisez le site. Ces
            données restent sur votre appareil tant que vous n’envoyez pas de demande.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#18201B] mb-2">
            Envoi vers WhatsApp et conservation
          </h2>
          <p>
            Lorsque vous choisissez d’envoyer une commande, un message prérempli est ouvert dans
            WhatsApp. Si l’enregistrement des demandes est activé sur le site, les informations de
            la demande sont conservées de manière sécurisée afin que l’équipe de{' '}
            {settings.farm_name} puisse assurer le suivi. Seuls les administrateurs autorisés
            peuvent consulter ces demandes.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#18201B] mb-2">
            Vos droits et contact
          </h2>
          <p>
            Vous pouvez demander la modification ou la suppression de vos informations en
            contactant {settings.farm_name} aux numéros suivants : {settings.phone_primary}
            {settings.phone_secondary ? ` / ${settings.phone_secondary}` : ''}.
          </p>
        </section>
      </div>
    </div>
  );
}
