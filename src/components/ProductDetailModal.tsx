import React, { useState } from 'react';
import {
  Check,
  Minus,
  Plus,
  ShieldCheck,
  Star,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { formatINR } from '../data/products';
import { Product } from '../types';
import { ProductImage } from './ProductImage';

interface ProductDetailModalProps {
  product: Product | null;
  isDealerPricing: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, qty: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isDealerPricing,
  onClose,
  onAddToCart,
}) => {
  const [qty, setQty] = useState(1);
  const [zoomed, setZoomed] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1.8);
  const [pan, setPan] = useState({ x: 50, y: 50 });
  const [added, setAdded] = useState(false);

  if (!product) return null;

  const activePrice = isDealerPricing ? product.wholesalePrice : product.price;
  const savings = product.mrp - activePrice;
  const minQty = isDealerPricing ? product.moq : 1;
  const effectiveQty = Math.max(qty, minQty);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setPan({ x, y });
  };

  const handleAdd = () => {
    onAddToCart(product, effectiveQty);
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      onClose();
    }, 550);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl grid md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-3 right-3 z-20 w-10 h-10 rounded-full bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left: Interactive Image Lightbox / Zoom */}
        <div className="relative bg-slate-100 dark:bg-slate-800/60 flex flex-col justify-between p-4 sm:p-6">
          <div
            onClick={() => setZoomed((z) => !z)}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setPan({ x: 50, y: 50 })}
            className={`relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-200/70 dark:bg-slate-800 ${
              zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
            }`}
          >
            <div
              className="w-full h-full transition-transform duration-200 ease-out"
              style={{
                transform: zoomed ? `scale(${zoomLevel})` : 'scale(1)',
                transformOrigin: `${pan.x}% ${pan.y}%`,
              }}
            >
              <ProductImage src={product.image} alt={product.name} category={product.category} />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
            <button
              onClick={() => setZoomed((z) => !z)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-medium text-slate-800 dark:text-slate-200 hover:border-sky-600 transition-colors cursor-pointer"
            >
              {zoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
              <span>{zoomed ? 'Reset Zoom' : 'Zoom Image'}</span>
            </button>

            {zoomed && (
              <div className="flex items-center gap-2">
                <span>Scale</span>
                <input
                  type="range"
                  min="1.4"
                  max="2.8"
                  step="0.2"
                  value={zoomLevel}
                  onChange={(e) => setZoomLevel(Number(e.target.value))}
                  className="w-20 accent-sky-600"
                />
                <span className="font-mono tabular-nums">{zoomLevel.toFixed(1)}×</span>
              </div>
            )}

            {!zoomed && <span>Click image to inspect finish</span>}
          </div>
        </div>

        {/* Right: Purchase module */}
        <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{product.sku}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                {product.rating} ({product.reviewCount})
              </span>
            </div>

            <h2 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight text-balance">
              {product.name}
            </h2>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {product.shortDesc}
            </p>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-baseline gap-3">
              <span className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {formatINR(activePrice)}
              </span>
              <span className="text-sm font-mono tabular-nums line-through text-slate-400">
                {formatINR(product.mrp)}
              </span>
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                Save {formatINR(savings)}
              </span>
            </div>

            {isDealerPricing && (
              <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
                Wholesale Dealer Rate active · Minimum order {product.moq} units
              </p>
            )}

            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Purification</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">{product.stages}</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Capacity</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">{product.capacity}</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">TDS Compatibility</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">{product.tdsRange}</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Warranty</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">{product.warranty}</dd>
              </div>
            </dl>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-slate-300 dark:border-slate-700 rounded-lg overflow-hidden">
                <button
                  onClick={() => setQty((q) => Math.max(minQty, q - 1))}
                  className="w-10 h-11 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center font-mono text-sm font-semibold tabular-nums">
                  {effectiveQty}
                </span>
                <button
                  onClick={() => setQty((q) => Math.max(minQty, q + 1))}
                  className="w-10 h-11 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={handleAdd}
                className={`flex-1 h-11 px-4 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                  added
                    ? 'bg-emerald-600 text-white'
                    : 'bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 text-white'
                }`}
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4" />
                    Added to Cart
                  </>
                ) : (
                  <span>
                    Add {effectiveQty} · {formatINR(activePrice * effectiveQty)}
                  </span>
                )}
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Free installation in Chennai · {product.stockCount} units ready to dispatch</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
