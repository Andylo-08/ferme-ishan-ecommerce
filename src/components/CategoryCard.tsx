import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { Category } from '../types';
import { SafeImage } from './SafeImage';

interface CategoryCardProps {
  category: Category;
}

export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link
      to={`/boutique?categorie=${encodeURIComponent(category.slug)}`}
      className="group flex flex-col bg-white border border-[#E1E5E0] rounded-lg overflow-hidden hover:border-[#2E6A48]/40 transition-colors"
    >
      <div className="aspect-[4/3] overflow-hidden bg-[#F6F7F5]">
        <SafeImage
          src={category.image_url}
          alt={category.name}
          fallbackLabel={category.name}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-[#18201B] group-hover:text-[#163827] transition-colors">
            {category.name}
          </h3>
          {category.description && (
            <p className="text-sm text-[#525E56] mt-1 leading-relaxed">
              {category.description}
            </p>
          )}
        </div>
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#163827] pt-1">
          Découvrir
          <ArrowRight
            className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
            strokeWidth={1.75}
          />
        </span>
      </div>
    </Link>
  );
}
