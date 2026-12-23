import { useState } from 'react';
import { Sprout } from 'lucide-react';
import { isSafeUrl } from '../utils/format';

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  loading = 'lazy',
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);
  const validSrc = isSafeUrl(src) ? src : null;

  if (!validSrc || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#EEF1EC] text-[#525E56] select-none ${className}`}
      >
        <Sprout className="w-7 h-7 text-[#2E6A48]/60 mb-2" strokeWidth={1.5} />
        {fallbackLabel && (
          <span className="text-xs font-medium tracking-wide text-[#525E56] px-4 text-center line-clamp-2">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={validSrc}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
