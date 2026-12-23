import React, { useState } from 'react';
import type { Product } from '../types';

export function ProductVisual({
  product,
  size = 'md',
}: {
  product: Product;
  size?: 'sm' | 'md' | 'lg';
}) {
  const [imgError, setImgError] = useState(false);

  const dims =
    size === 'lg'
      ? 'w-full h-64 sm:h-72 rounded-2xl'
      : size === 'sm'
      ? 'w-16 h-16 rounded-xl'
      : 'w-20 h-20 sm:w-24 sm:h-24 rounded-2xl';

  if (product.image && !imgError) {
    return (
      <div className={`${dims} bg-[#F5F2EB] overflow-hidden shrink-0 flex items-center justify-center border border-[#ECE7DE]`}>
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const theme = product.visualTheme ?? {
    bg: '#F3EFE7',
    accent: '#543E2C',
    label: product.brand.slice(0, 10).toUpperCase(),
    sublabel: product.category,
  };

  return (
    <div
      style={{ backgroundColor: theme.bg }}
      className={`${dims} shrink-0 flex flex-col items-center justify-center p-2 text-center border border-black/5 relative overflow-hidden`}
    >
      <div
        style={{ backgroundColor: theme.accent }}
        className={`rounded-lg text-white font-extrabold tracking-tight leading-none shadow-sm ${
          size === 'lg'
            ? 'px-5 py-3 text-xl'
            : size === 'sm'
            ? 'px-1.5 py-1 text-[9px]'
            : 'px-2.5 py-1.5 text-[11px]'
        }`}
      >
        {theme.label}
      </div>
      {size !== 'sm' && (
        <span
          style={{ color: theme.accent }}
          className={`mt-1.5 font-semibold truncate max-w-full ${
            size === 'lg' ? 'text-sm' : 'text-[10px]'
          }`}
        >
          {theme.sublabel}
        </span>
      )}
    </div>
  );
}
