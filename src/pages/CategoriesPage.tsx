import { CategoryCard } from '../components/CategoryCard';
import { useFarm } from '../context/FarmContext';
import { useSeo } from '../utils/seo';

export function CategoriesPage() {
  const { settings, categories } = useFarm();

  useSeo({
    title: `Nos catégories — ${settings.farm_name}`,
    description:
      'Toutes les catégories de FERME ISHAN à Niamey : poules et volailles, poussins, chèvres, vaches et bovins, poissons vivants.',
    path: '/categories',
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="max-w-2xl">
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#163827]">
          Nos catégories
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#525E56] leading-relaxed">
          Sélectionnez une catégorie pour consulter les animaux et produits disponibles. Les poissons sont vendus vivants et à l’unité.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category) => (
          <CategoryCard key={category.id} category={category} />
        ))}
      </div>
    </div>
  );
}
