import { useMemo, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { EmptyCatalogState } from '../components/EmptyCatalogState';
import { ProductCard } from '../components/ProductCard';
import { useFarm } from '../context/FarmContext';
import { fetchPublishedProducts } from '../services/farmService';
import type { Product } from '../types';
import { useSeo } from '../utils/seo';

type SortOption = 'newest' | 'price_asc' | 'price_desc';
type AvailabilityFilter = 'all' | 'available' | 'unavailable';

export function ShopPage() {
  const { settings, categories } = useFarm();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const selectedCategorySlug = searchParams.get('categorie') || 'all';
  const [searchQuery, setSearchQuery] = useState('');
  const [availability, setAvailability] = useState<AvailabilityFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  useSeo({
    title: `Boutique — ${settings.farm_name}`,
    description:
      'Découvrez les poules, poussins, chèvres, vaches et poissons vivants disponibles chez FERME ISHAN à Niamey.',
    path: '/boutique',
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchPublishedProducts()
      .then((list) => {
        if (!active) return;
        const visible = settings.show_unavailable_in_shop
          ? list
          : list.filter((p) => p.availability_status === 'available' && p.is_available);
        setProducts(visible);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Impossible de charger les produits de la boutique.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [settings.show_unavailable_in_shop]);

  const setCategoryFilter = (slug: string) => {
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') {
      next.delete('categorie');
    } else {
      next.set('categorie', slug);
    }
    setSearchParams(next);
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matched = products.filter((product) => {
      if (selectedCategorySlug !== 'all') {
        if (product.category?.slug !== selectedCategorySlug) return false;
      }

      if (availability === 'available') {
        if (!(product.availability_status === 'available' && product.is_available)) return false;
      } else if (availability === 'unavailable') {
        if (product.availability_status === 'available' && product.is_available) return false;
      }

      if (q) {
        const haystack = [
          product.name,
          product.category?.name ?? '',
          product.species_or_breed ?? '',
          product.short_description,
          product.reference ?? '',
          product.unit,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return [...matched].sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
      const aHasPrice = !a.price_on_request && a.price !== null && a.price > 0;
      const bHasPrice = !b.price_on_request && b.price !== null && b.price > 0;
      if (aHasPrice !== bHasPrice) return aHasPrice ? -1 : 1;
      if (!aHasPrice && !bHasPrice) return 0;
      return sortBy === 'price_asc'
        ? (a.price as number) - (b.price as number)
        : (b.price as number) - (a.price as number);
    });
  }, [products, selectedCategorySlug, availability, searchQuery, sortBy]);

  const activeCategory = categories.find((c) => c.slug === selectedCategorySlug);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="max-w-2xl">
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#163827]">
          {activeCategory ? activeCategory.name : 'Boutique'}
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[#525E56] leading-relaxed">
          {activeCategory
            ? activeCategory.description
            : 'Recherchez et filtrez les animaux et produits publiés par FERME ISHAN.'}
        </p>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="mt-8 bg-[#F6F7F5] border border-[#E1E5E0] rounded-lg p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Recherche */}
          <div className="md:col-span-5 relative">
            <Search
              className="w-4 h-4 text-[#525E56] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un produit, une race, une catégorie..."
              aria-label="Rechercher un produit"
              className="w-full h-11 pl-10 pr-9 rounded-md border border-[#E1E5E0] bg-white text-sm text-[#18201B] placeholder:text-[#525E56]/70 focus:outline-none focus:border-[#163827]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Effacer la recherche"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#525E56] hover:text-[#18201B]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Disponibilité */}
          <div className="md:col-span-3">
            <label htmlFor="shop-availability" className="sr-only">
              Filtrer par disponibilité
            </label>
            <select
              id="shop-availability"
              value={availability}
              onChange={(e) => setAvailability(e.target.value as AvailabilityFilter)}
              className="w-full h-11 px-3 rounded-md border border-[#E1E5E0] bg-white text-sm text-[#18201B] focus:outline-none focus:border-[#163827]"
            >
              <option value="all">Toutes disponibilités</option>
              <option value="available">Disponibles uniquement</option>
              <option value="unavailable">Indisponibles / épuisés</option>
            </select>
          </div>

          {/* Tri */}
          <div className="md:col-span-4">
            <label htmlFor="shop-sort" className="sr-only">
              Trier les produits
            </label>
            <select
              id="shop-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full h-11 px-3 rounded-md border border-[#E1E5E0] bg-white text-sm text-[#18201B] focus:outline-none focus:border-[#163827]"
            >
              <option value="newest">Trier par : Nouveautés</option>
              <option value="price_asc">Trier par : Prix croissant</option>
              <option value="price_desc">Trier par : Prix décroissant</option>
            </select>
          </div>
        </div>

        {/* Sélecteur interactif de catégories */}
        <div
          role="group"
          aria-label="Filtrer par catégorie"
          className="flex flex-wrap items-center gap-2 pt-1"
        >
          <SlidersHorizontal className="w-4 h-4 text-[#525E56] mr-1 shrink-0" strokeWidth={1.75} />
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`h-9 px-3.5 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              selectedCategorySlug === 'all'
                ? 'bg-[#163827] text-white'
                : 'bg-white border border-[#E1E5E0] text-[#525E56] hover:text-[#163827] hover:border-[#163827]/40'
            }`}
          >
            Toutes
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.slug)}
              className={`h-9 px-3.5 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                selectedCategorySlug === cat.slug
                  ? 'bg-[#163827] text-white'
                  : 'bg-white border border-[#E1E5E0] text-[#525E56] hover:text-[#163827] hover:border-[#163827]/40'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Résultats */}
      <div className="mt-8">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="bg-white border border-[#E1E5E0] rounded-lg overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#E1E5E0]/70" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-28 bg-[#E1E5E0]" />
                  <div className="h-5 w-4/5 bg-[#E1E5E0]" />
                  <div className="h-4 w-1/2 bg-[#E1E5E0]" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <EmptyCatalogState title="Erreur de chargement" description={error} />
        ) : products.length === 0 ? (
          <EmptyCatalogState />
        ) : filteredProducts.length === 0 ? (
          <div className="bg-[#F6F7F5] border border-[#E1E5E0] rounded-lg px-6 py-12 text-center">
            <h2 className="text-lg font-semibold text-[#18201B]">
              Aucun produit ne correspond à votre recherche
            </h2>
            <p className="mt-2 text-sm text-[#525E56]">
              Modifiez vos filtres ou effacez votre recherche pour afficher l’ensemble du catalogue.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setAvailability('all');
                setCategoryFilter('all');
              }}
              className="mt-5 inline-flex items-center justify-center h-10 px-5 rounded-md bg-[#163827] text-white text-sm font-medium hover:bg-[#1E4A34] transition-colors"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <>
            <p className="text-xs sm:text-sm text-[#525E56] mb-5 tabular-nums">
              {filteredProducts.length} produit{filteredProducts.length > 1 ? 's' : ''} affiché
              {filteredProducts.length > 1 ? 's' : ''}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
