import { Link } from 'react-router-dom';
import { useSeo } from '../utils/seo';

export function NotFoundPage() {
  useSeo({
    title: 'Page introuvable — FERME ISHAN',
    description: "La page demandée n'existe pas ou a été déplacée.",
    noIndex: true,
  });

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-20 sm:py-28 text-center">
      <p className="tabular-nums text-sm font-semibold text-[#7F6428]">404</p>
      <h1 className="font-display mt-2 text-3xl sm:text-4xl font-semibold text-[#163827]">
        Page introuvable
      </h1>
      <p className="mt-3 text-sm sm:text-base text-[#525E56]">
        La page que vous recherchez n’est plus disponible ou l’adresse saisie est incorrecte.
      </p>
      <div className="mt-7 flex flex-col sm:flex-row justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center justify-center h-11 px-6 rounded-md bg-[#163827] text-white text-sm font-medium hover:bg-[#1E4A34] transition-colors"
        >
          Retour à l’accueil
        </Link>
        <Link
          to="/boutique"
          className="inline-flex items-center justify-center h-11 px-6 rounded-md border border-[#E1E5E0] text-[#18201B] text-sm font-medium hover:border-[#163827] transition-colors"
        >
          Voir la boutique
        </Link>
      </div>
    </div>
  );
}
