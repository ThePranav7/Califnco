import React, { useMemo, useState } from 'react';
import {
  Bell,
  Moon,
  Plus,
  Search,
  Star,
  Sun,
  User as UserIcon,
  ZoomIn,
} from 'lucide-react';
import { formatINR, HERO_IMAGE, PRODUCT_CATEGORIES, PRODUCTS } from '../data/products';
import { Product, ProductCategory } from '../types';
import { ProductImage } from './ProductImage';

interface CatalogViewProps {
  darkMode: boolean;
  onToggleDark: () => void;
  isDealerPricing: boolean;
  userEmail: string | null;
  userDisplayName: string | null;
  unreadNotifications: number;
  onSignIn: () => void;
  onOpenProfile: () => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product, qty: number) => void;
  onNavigateService: () => void;
}

export const CatalogView: React.FC<CatalogViewProps> = ({
  darkMode,
  onToggleDark,
  isDealerPricing,
  userEmail,
  userDisplayName,
  unreadNotifications,
  onSignIn,
  onOpenProfile,
  onSelectProduct,
  onQuickAdd,
  onNavigateService,
}) => {
  const [category, setCategory] = useState<'All' | ProductCategory>('All');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'featured' | 'price_asc' | 'price_desc' | 'rating'>('featured');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      const catMatch = category === 'All' || p.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      const priceA = isDealerPricing ? a.wholesalePrice : a.price;
      const priceB = isDealerPricing ? b.wholesalePrice : b.price;
      if (sort === 'price_asc') return priceA - priceB;
      if (sort === 'price_desc') return priceB - priceA;
      if (sort === 'rating') return b.rating - a.rating;
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    });
  }, [category, query, sort, isDealerPricing]);

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Split — balanced 2-column grid */}
      <section className="grid lg:grid-cols-12 gap-8 items-stretch pt-6">
        <div className="lg:col-span-5 flex flex-col justify-between gap-6 py-2">
          <div className="space-y-4">
            <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
              Saidapet, Chennai · ISO-grade hydration hardware
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.08] text-balance">
              Pure drinking water, engineered for every tap.
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-md">
              Explore 56 calibrated RO purifiers, office dispensers, booster pumps, membranes, and genuine spares with live order tracking and doorstep installation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#catalog-grid"
              className="px-5 py-3 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 rounded-lg transition-colors"
            >
              Browse 56 Products
            </a>
            <button
              onClick={onNavigateService}
              className="px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              Book Installation
            </button>
          </div>

          <dl className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-200 dark:border-slate-800 text-xs">
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Catalog SKUs</dt>
              <dd className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                56
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Max TDS</dt>
              <dd className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                4000 ppm
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Dispatch</dt>
              <dd className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                Same Day
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7 rounded-2xl overflow-hidden bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 aspect-[16/9] lg:aspect-auto lg:min-h-[420px]">
          <ProductImage
            src={HERO_IMAGE}
            alt="Califnco wall-mounted RO water purifier in a sunlit modern kitchen"
            category="Purifiers"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Workspace Utility Bar (Search, Categories, Sort, Theme, Account) */}
      <section id="catalog-grid" className="space-y-5 scroll-mt-20">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg overflow-x-auto max-w-full">
            {PRODUCT_CATEGORIES.map((cat) => {
              const count =
                cat === 'All'
                  ? PRODUCTS.length
                  : PRODUCTS.filter((p) => p.category === cat).length;
              const active = category === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {cat} <span className="font-mono font-normal opacity-70">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search SKU or model..."
                className="w-full h-9 pl-9 pr-3 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              aria-label="Sort products"
              className="h-9 px-3 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>

            <button
              onClick={onToggleDark}
              aria-label="Toggle dark mode"
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="w-9 h-9 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={onOpenProfile}
              aria-label="Notifications and Profile"
              className="relative w-9 h-9 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-sky-700 text-white text-[10px] font-mono flex items-center justify-center">
                  {unreadNotifications}
                </span>
              )}
            </button>

            {userEmail ? (
              <button
                onClick={onOpenProfile}
                className="h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer max-w-[140px]"
              >
                <UserIcon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{userDisplayName || userEmail.split('@')[0]}</span>
              </button>
            ) : (
              <button
                onClick={onSignIn}
                className="h-9 px-3 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap"
              >
                Sign In
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>
            Showing <span className="font-mono font-semibold text-slate-900 dark:text-white">{filtered.length}</span>{' '}
            {category === 'All' ? 'items across 5 categories' : category.toLowerCase()}
          </span>
          {isDealerPricing && (
            <span className="font-medium text-sky-700 dark:text-sky-400">
              Showing Wholesale Dealer Pricing
            </span>
          )}
        </div>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl space-y-2">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">No matching products</p>
            <p className="text-xs text-slate-500">Try clearing your search or selecting another category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((product) => {
              const displayPrice = isDealerPricing ? product.wholesalePrice : product.price;
              const qtyToAdd = isDealerPricing ? product.moq : 1;
              return (
                <article
                  key={product.id}
                  className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <button
                    onClick={() => onSelectProduct(product)}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-zoom-in text-left"
                  >
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      category={product.category}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-white/85 dark:bg-slate-950/75 text-slate-700 dark:text-slate-200 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <ZoomIn className="w-4 h-4" />
                    </span>
                  </button>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        <span>{product.category} · {product.sku}</span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                          {product.rating}
                        </span>
                      </div>
                      <button
                        onClick={() => onSelectProduct(product)}
                        className="text-left block w-full cursor-pointer"
                      >
                        <h3 className="text-[15px] font-semibold text-slate-900 dark:text-white leading-snug line-clamp-2 group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors">
                          {product.name}
                        </h3>
                      </button>
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {product.shortDesc}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                      <div>
                        <p className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                          {formatINR(displayPrice)}
                        </p>
                        <p className="text-[11px] font-mono tabular-nums text-slate-400">
                          <span className="line-through">{formatINR(product.mrp)}</span>
                          {isDealerPricing && ` · MOQ ${product.moq}`}
                        </p>
                      </div>

                      <button
                        onClick={() => onQuickAdd(product, qtyToAdd)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 hover:bg-sky-700 dark:hover:bg-sky-400 transition-colors cursor-pointer min-h-[38px]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{isDealerPricing ? `Add ${qtyToAdd}` : 'Add'}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Referral & Craftsmanship Strip */}
      <section className="grid md:grid-cols-3 gap-6 pt-8 border-t border-slate-200 dark:border-slate-800">
        <div className="space-y-1.5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Free-Tier Architecture</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Powered by Firebase Auth &amp; Firestore Spark, OpenStreetMap geocoding, Razorpay Test Mode, and Gemini AI automation.
          </p>
        </div>
        <div className="space-y-1.5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Referral Savings (PURE100)</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Share your personal referral code inside Profile or apply <span className="font-mono font-semibold">PURE100</span> at checkout for 5% instant savings.
          </p>
        </div>
        <div className="space-y-1.5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">24-Hour Service Guarantee</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Book wall-mount installation, AMC care, membrane replacement, or leak diagnostics directly to our live service desk.
          </p>
        </div>
      </section>
    </div>
  );
};
