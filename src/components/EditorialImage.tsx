import { useEffect, useState } from 'react';

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClassName?: string;
  fallbackTitle?: string;
  priority?: boolean;
}

export function EditorialImage({
  src,
  alt,
  className = '',
  aspectClassName = 'aspect-[4/3]',
  fallbackTitle = 'INTERACTUP',
  priority = false,
}: EditorialImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError) {
    return (
      <div
        className={`relative flex flex-col justify-between overflow-hidden bg-[#0B1220] p-6 text-[#F6F4EF] ${aspectClassName} ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="swiss-grid-dark absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="relative z-10 flex items-center justify-between text-xs font-mono-tabular text-[#C7F36B]">
          <span>INTERACTUP ARCHIVE</span>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.25" />
            <path d="M10 2V18M2 10H18" stroke="currentColor" strokeWidth="1.25" />
          </svg>
        </div>
        <div className="relative z-10">
          <p className="font-display text-xl font-semibold tracking-tight text-[#F6F4EF]">
            {fallbackTitle}
          </p>
          <p className="mt-1 text-xs text-[#F6F4EF]/65">{alt}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#EAE6DC] ${aspectClassName} ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        onError={() => setHasError(true)}
        className="h-full w-full object-cover transition-transform duration-700 ease-out"
      />
    </div>
  );
}
