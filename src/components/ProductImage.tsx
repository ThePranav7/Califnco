import React, { useState } from 'react';
import { Droplets } from 'lucide-react';
import { ProductCategory } from '../types';

interface ProductImageProps {
  src: string;
  alt: string;
  category?: ProductCategory;
  className?: string;
}

export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt,
  category,
  className = 'w-full h-full object-cover',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-sky-50 dark:from-slate-800 dark:to-slate-900 text-slate-400 dark:text-slate-500 p-4 text-center">
        <Droplets className="w-8 h-8 mb-2 text-sky-600/70 dark:text-sky-400/70" />
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300 line-clamp-2">
          {category || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
};
