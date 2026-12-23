import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Heart,
  MoreHorizontal,
  RotateCcw,
  ScanLine,
  Search,
  Send,
  SlidersHorizontal,
  Star,
  X,
  Eye,
  EyeOff,
} from 'lucide-react';
import type { HalalStatus, IngredientDetail, Product } from '../types';
import { filterProducts } from '../utils/halalEngine';
import {
  BarcodeScanArt,
  IngredientsScanArt,
  StatusBadge,
  TypeBarcodeArt,
} from './Icons';
import { ProductVisual } from './ProductVisual';

const QUICK_SEARCH_CHIPS = [
  'Nestle KitKat',
  "Hershey's Bar",
  'Malt-O-Meal',
  'Cheez-It',
  'Pringles',
  'Prince',
];

const CATEGORIES = [
  'All',
  'Biscuits',
  'Beverages',
  'Chips & Crisps',
  'Chocolate & Confectionery',
  'Dairy & Cheese',
  'Snacks & Bars',
  'Spreads',
  'Supplements',
  'Cereals',
];

export function HomeView({
  products,
  ecodes,
  favoriteIds,
  onToggleFavorite,
  onOpenProduct,
  onOpenIngredient,
  onOpenSearch,
  onOpenTrending,
  onOpenEcodes,
  onOpenFavorites,
  onOpenScanner,
  onOpenManualBarcode,
  onOpenPaywall,
}: {
  products: Product[];
  ecodes: IngredientDetail[];
  favoriteIds: string[];
  onToggleFavorite: (product: Product) => void;
  onOpenProduct: (productId: string) => void;
  onOpenIngredient: (ingredientId: string) => void;
  onOpenSearch: (initialQuery?: string) => void;
  onOpenTrending: () => void;
  onOpenEcodes: () => void;
  onOpenFavorites: () => void;
  onOpenScanner: (mode: 'barcode' | 'ingredients') => void;
  onOpenManualBarcode: () => void;
  onOpenPaywall: () => void;
}) {
  const [showRatingCard, setShowRatingCard] = useState(true);
  const topTrending = useMemo(
    () => [...products].sort((a, b) => b.scansCount - a.scansCount).slice(0, 6),
    [products]
  );
  const previewEcodes = useMemo(() => ecodes.slice(0, 6), [ecodes]);

  return (
    <div className="space-y-7 pb-6">
      {/* Search + Favorites Row */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onOpenSearch()}
          className="flex-1 h-12 px-4 rounded-2xl bg-white border border-[#E7E0D5] flex items-center gap-3 text-left text-[#8B8176] hover:border-[#C9BCAA] transition-colors shadow-xs"
        >
          <Search className="w-5 h-5 text-[#6D6358] shrink-0" />
          <span className="text-sm font-medium truncate">Search products...</span>
        </button>
        <button
          type="button"
          onClick={onOpenFavorites}
          aria-label="Open favorite products"
          className="w-12 h-12 rounded-2xl bg-white border border-[#E7E0D5] flex items-center justify-center hover:border-[#C9BCAA] transition-colors shadow-xs shrink-0 relative"
        >
          <Heart className="w-5 h-5 text-[#C8232C] fill-[#C8232C]" />
          {favoriteIds.length > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#2B2118] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
              {favoriteIds.length}
            </span>
          )}
        </button>
      </div>

      {/* Desktop 2-column hero split: Scan Product + Special Offer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Scan Product 3-Way Launcher */}
        <section className="lg:col-span-7 bg-white rounded-3xl border border-[#ECE7DE] p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#1A1613] tracking-tight">Scan Product</h2>
            <span className="text-xs font-medium text-[#7D7368]">Instant Halal check</span>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => onOpenScanner('barcode')}
              className="group flex flex-col items-center gap-2.5 p-3 rounded-2xl hover:bg-[#FAF8F4] transition-colors"
            >
              <span className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full bg-[#FAF8F4] border border-[#EAE3D8] flex items-center justify-center group-hover:scale-105 transition-transform shadow-xs">
                <BarcodeScanArt />
              </span>
              <span className="text-xs sm:text-sm font-semibold text-[#2B2118] whitespace-nowrap">
                Barcode
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenScanner('ingredients')}
              className="group flex flex-col items-center gap-2.5 p-3 rounded-2xl hover:bg-[#FAF8F4] transition-colors"
            >
              <span className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full bg-[#FAF8F4] border border-[#EAE3D8] flex items-center justify-center group-hover:scale-105 transition-transform shadow-xs">
                <IngredientsScanArt />
              </span>
              <span className="text-xs sm:text-sm font-semibold text-[#2B2118] whitespace-nowrap">
                Ingredients
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenManualBarcode}
              className="group flex flex-col items-center gap-2.5 p-3 rounded-2xl hover:bg-[#FAF8F4] transition-colors"
            >
              <span className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full bg-[#FAF8F4] border border-[#EAE3D8] flex items-center justify-center group-hover:scale-105 transition-transform shadow-xs">
                <TypeBarcodeArt />
              </span>
              <span className="text-xs sm:text-sm font-semibold text-[#2B2118] whitespace-nowrap">
                Type barcode
              </span>
            </button>
          </div>
        </section>

        {/* Special Offer Banner */}
        <section className="lg:col-span-5 rounded-3xl bg-gradient-to-r from-[#F3DC7B] via-[#F5E18D] to-[#EED56B] border border-[#E5CA5E] p-5 sm:p-6 flex items-center justify-between gap-4 islamic-pattern-bg relative overflow-hidden">
          <div className="space-y-1.5 relative z-10">
            <p className="text-xs font-semibold text-[#5C4612]">Halal Scanner Pro</p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1A1613] leading-tight">
              Special Offer
            </h2>
            <p className="text-sm font-medium text-[#463612]">
              Unlimited scans &amp; ad-free shopping — just for you
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenPaywall}
            className="relative z-10 px-4 py-3 rounded-2xl bg-[#198754] hover:bg-[#146C43] text-white font-extrabold text-sm leading-tight shadow-sm transition-colors shrink-0 whitespace-nowrap"
          >
            <span className="block text-[10px] font-semibold opacity-90">Claim</span>
            <span>OFFER</span>
          </button>
        </section>
      </div>

      {/* Trending Products Section */}
      <section>
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="text-lg font-bold text-[#1A1613] tracking-tight">Trending Products</h2>
          <button
            type="button"
            onClick={onOpenTrending}
            className="text-sm font-semibold text-[#543E2C] hover:text-[#1A1613] px-2 py-1 transition-colors whitespace-nowrap"
          >
            See All
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {topTrending.map((product) => {
            const isFav = favoriteIds.includes(product.id);
            return (
              <div
                key={product.id}
                className="bg-white rounded-2xl border border-[#ECE7DE] p-3.5 flex items-center gap-3.5 hover:border-[#D4C7B4] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onOpenProduct(product.id)}
                  className="flex items-center gap-3.5 flex-1 min-w-0 text-left"
                >
                  <ProductVisual product={product} size="md" />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <StatusBadge status={product.status} variant="product" />
                    <h3 className="text-base font-bold text-[#1A1613] truncate">{product.name}</h3>
                    <p className="text-xs text-[#7D7368] truncate">By {product.brand}</p>
                  </div>
                </button>
                <div className="flex flex-col items-end justify-between self-stretch shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(product)}
                    aria-label={isFav ? `Remove ${product.name} from favorites` : `Save ${product.name} to favorites`}
                    className="w-10 h-10 -mr-1.5 -mt-1 flex items-center justify-center rounded-full hover:bg-[#FAF8F4] transition-colors"
                  >
                    <Heart
                      className={`w-5 h-5 transition-colors ${
                        isFav ? 'text-[#C8232C] fill-[#C8232C]' : 'text-[#7D7368]'
                      }`}
                    />
                  </button>
                  <div className="flex items-center gap-1 text-xs font-medium text-[#7D7368] tabular-nums">
                    <ScanLine className="w-3.5 h-3.5" />
                    <span>{product.scansCount}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Ingredients / E-Codes Section */}
      <section>
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="text-lg font-bold text-[#1A1613] tracking-tight">Ingredients &amp; E-Codes</h2>
          <button
            type="button"
            onClick={onOpenEcodes}
            className="text-sm font-semibold text-[#543E2C] hover:text-[#1A1613] px-2 py-1 transition-colors whitespace-nowrap"
          >
            See All
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {previewEcodes.map((item) => {
            const tileBg =
              item.status === 'Halal'
                ? 'bg-[#D3F9E6] text-[#143627]'
                : item.status === 'Mushbooh'
                ? 'bg-[#FCEAD0] text-[#5B3606]'
                : 'bg-[#FDE4E4] text-[#7A1710]';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenIngredient(item.id)}
                className="bg-white rounded-2xl border border-[#ECE7DE] p-3 flex items-center gap-3.5 text-left hover:border-[#D4C7B4] transition-colors"
              >
                <div
                  className={`w-20 h-20 rounded-xl flex items-center justify-center font-bold text-base shrink-0 tabular-nums ${tileBg}`}
                >
                  {item.code ?? item.name.slice(0, 4)}
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <StatusBadge status={item.status} variant="ingredient" />
                  <h3 className="text-sm font-bold text-[#1A1613] truncate">{item.name}</h3>
                  <p className="text-xs text-[#7D7368] line-clamp-2">{item.shortDesc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Community Rating Card (dismissible) */}
      {showRatingCard && (
        <section className="relative bg-white rounded-3xl border border-[#ECE7DE] p-6 islamic-pattern-bg flex items-center justify-center text-center">
          <button
            type="button"
            onClick={() => setShowRatingCard(false)}
            aria-label="Dismiss rating card"
            className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center text-[#8B8176] hover:bg-[#F3EFE7] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="space-y-1.5">
            <p className="text-2xl font-extrabold text-[#2B2118] tabular-nums">4.9+</p>
            <div className="flex items-center justify-center gap-1 text-[#F5B324]" aria-label="4.9 out of 5 stars">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-current" />
              ))}
            </div>
            <p className="text-sm font-medium text-[#7D7368]">
              Average Community Rating · 2M+ Verified Products
            </p>
          </div>
        </section>
      )}
    </div>
  );
}

export function TrendingProductsView({
  products,
  favoriteIds,
  onToggleFavorite,
  onOpenProduct,
  onOpenSearch,
  onBack,
}: {
  products: Product[];
  favoriteIds: string[];
  onToggleFavorite: (product: Product) => void;
  onOpenProduct: (productId: string) => void;
  onOpenSearch: () => void;
  onBack: () => void;
}) {
  const [statusFilter, setStatusFilter] = useState<HalalStatus | 'All'>('All');
  const sorted = useMemo(() => {
    const base = [...products].sort((a, b) => b.scansCount - a.scansCount);
    return statusFilter === 'All' ? base : base.filter((p) => p.status === statusFilter);
  }, [products, statusFilter]);

  return (
    <div className="space-y-5 pb-6">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="w-11 h-11 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#1A1613] hover:bg-[#F3EFE7] transition-colors shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold text-[#1A1613] truncate">Trending Products</h1>
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Search products"
          className="w-11 h-11 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#1A1613] hover:bg-[#F3EFE7] transition-colors shrink-0"
        >
          <Search className="w-5 h-5" />
        </button>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-[#F1ECE3] rounded-xl overflow-x-auto no-scrollbar">
        {(['All', 'Halal', 'Mushbooh', 'Haram', 'Unknown'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              statusFilter === tab
                ? 'bg-white text-[#1A1613] shadow-xs'
                : 'text-[#6D6358] hover:text-[#1A1613]'
            }`}
          >
            {tab === 'All' ? `All (${products.length})` : tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {sorted.map((product) => {
          const isFav = favoriteIds.includes(product.id);
          return (
            <div
              key={product.id}
              className="bg-white rounded-2xl border border-[#ECE7DE] p-3.5 flex items-center gap-3.5 hover:border-[#D4C7B4] transition-colors"
            >
              <button
                type="button"
                onClick={() => onOpenProduct(product.id)}
                className="flex items-center gap-3.5 flex-1 min-w-0 text-left"
              >
                <ProductVisual product={product} size="md" />
                <div className="flex-1 min-w-0 space-y-1.5">
                  <StatusBadge status={product.status} variant="product" />
                  <h3 className="text-base font-bold text-[#1A1613] truncate">{product.name}</h3>
                  <p className="text-xs text-[#7D7368] truncate">By {product.brand}</p>
                </div>
              </button>
              <div className="flex flex-col items-end justify-between self-stretch shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(product)}
                  aria-label={isFav ? `Unfavorite ${product.name}` : `Favorite ${product.name}`}
                  className="w-10 h-10 -mr-1.5 -mt-1 flex items-center justify-center rounded-full hover:bg-[#FAF8F4]"
                >
                  <Heart
                    className={`w-5 h-5 ${
                      isFav ? 'text-[#C8232C] fill-[#C8232C]' : 'text-[#7D7368]'
                    }`}
                  />
                </button>
                <span className="flex items-center gap-1 text-xs font-medium text-[#7D7368] tabular-nums">
                  <ScanLine className="w-3.5 h-3.5" />
                  {product.scansCount}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SearchProductsView({
  products,
  favoriteIds,
  initialQuery = '',
  onToggleFavorite,
  onOpenProduct,
  onBack,
}: {
  products: Product[];
  favoriteIds: string[];
  initialQuery?: string;
  onToggleFavorite: (product: Product) => void;
  onOpenProduct: (productId: string) => void;
  onBack: () => void;
}) {
  const [queryText, setQueryText] = useState(initialQuery);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  // Active filters
  const [category, setCategory] = useState('All');
  const [brand, setBrand] = useState('');
  const [country, setCountry] = useState('');
  const [status, setStatus] = useState<HalalStatus | 'All'>('All');

  // Draft filters inside sheet
  const [draftCategory, setDraftCategory] = useState('All');
  const [draftBrand, setDraftBrand] = useState('');
  const [draftCountry, setDraftCountry] = useState('');
  const [draftStatus, setDraftStatus] = useState<HalalStatus | 'All'>('All');

  const hasActiveSearch =
    queryText.trim().length > 0 ||
    category !== 'All' ||
    brand.trim().length > 0 ||
    country.trim().length > 0 ||
    status !== 'All';

  const results = useMemo(() => {
    if (!hasActiveSearch) return [];
    return filterProducts(products, {
      query: queryText,
      category: category === 'All' ? '' : category,
      brand,
      country,
      status,
    });
  }, [products, hasActiveSearch, queryText, category, brand, country, status]);

  const activeFilterCount =
    (category !== 'All' ? 1 : 0) +
    (brand.trim() ? 1 : 0) +
    (country.trim() ? 1 : 0) +
    (status !== 'All' ? 1 : 0);

  const openFilters = () => {
    setDraftCategory(category);
    setDraftBrand(brand);
    setDraftCountry(country);
    setDraftStatus(status);
    setFilterSheetOpen(true);
  };

  const applyFilters = () => {
    setCategory(draftCategory);
    setBrand(draftBrand);
    setCountry(draftCountry);
    setStatus(draftStatus);
    setFilterSheetOpen(false);
  };

  const resetDraftFilters = () => {
    setDraftCategory('All');
    setDraftBrand('');
    setDraftCountry('');
    setDraftStatus('All');
  };

  return (
    <div className="space-y-5 pb-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="w-11 h-11 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#1A1613] hover:bg-[#F3EFE7] shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-[#7D7368] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search products..."
            aria-label="Search products by name, brand, or barcode"
            className="w-full h-12 pl-11 pr-12 rounded-2xl bg-white border-2 border-[#1A1613] text-sm font-medium text-[#1A1613] placeholder:text-[#8B8176] focus:outline-none"
          />
          {queryText ? (
            <button
              type="button"
              onClick={() => setQueryText('')}
              aria-label="Clear search query"
              className="w-8 h-8 rounded-full flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 text-[#6D6358] hover:bg-[#F3EFE7]"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <span className="w-9 h-9 rounded-xl bg-[#1A1613] text-white flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none">
              <Send className="w-4 h-4" />
            </span>
          )}
        </div>
      </div>

      {!hasActiveSearch ? (
        <div className="space-y-4">
          <p className="text-xs text-[#7D7368]">Try searching for a product name, brand, or barcode</p>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#1A1613]">Try Searching</h2>
            <button
              type="button"
              onClick={() => setShowSuggestions((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6D6358] hover:text-[#1A1613]"
            >
              <span>{showSuggestions ? 'Hide' : 'Show'}</span>
              {showSuggestions ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          </div>
          {showSuggestions && (
            <div className="flex flex-wrap gap-2.5">
              {QUICK_SEARCH_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setQueryText(chip)}
                  className="px-4 py-2.5 rounded-xl bg-[#F0ECE4] hover:bg-[#E5DEC9] text-sm font-medium text-[#4A4138] transition-colors whitespace-nowrap"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#1A1613]">
                {queryText.trim() || 'Filtered Products'}
              </h2>
              <p className="text-xs text-[#7D7368] tabular-nums">
                {results.length} {results.length === 1 ? 'result' : 'results'} found
              </p>
            </div>
            <button
              type="button"
              onClick={openFilters}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-[#ECE7DE] text-sm font-semibold text-[#1A1613] hover:bg-[#F3EFE7] transition-colors whitespace-nowrap"
            >
              <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>

          {results.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#ECE7DE] p-10 text-center space-y-3">
              <p className="text-base font-bold text-[#1A1613]">No matching products found</p>
              <p className="text-sm text-[#7D7368]">
                Try another brand name, clear your filters, or scan the ingredient list directly.
              </p>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setCategory('All');
                    setBrand('');
                    setCountry('');
                    setStatus('All');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#1A1613] text-white text-sm font-semibold"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {results.map((product) => {
                const isFav = favoriteIds.includes(product.id);
                return (
                  <div
                    key={product.id}
                    className="bg-white rounded-2xl border border-[#ECE7DE] p-3.5 flex items-center gap-3.5 hover:border-[#D4C7B4] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product.id)}
                      className="flex items-center gap-3.5 flex-1 min-w-0 text-left"
                    >
                      <ProductVisual product={product} size="md" />
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <StatusBadge status={product.status} variant="product" />
                        <h3 className="text-base font-bold text-[#1A1613] truncate">
                          {product.name}
                        </h3>
                        <p className="text-xs text-[#7D7368] truncate">By {product.brand}</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(product)}
                      aria-label={isFav ? `Unfavorite ${product.name}` : `Favorite ${product.name}`}
                      className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#FAF8F4] shrink-0"
                    >
                      <Heart
                        className={`w-5 h-5 ${
                          isFav ? 'text-[#C8232C] fill-[#C8232C]' : 'text-[#7D7368]'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Search By Filter Bottom Sheet / Dialog */}
      {filterSheetOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Search By Filter"
        >
          <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="w-10 h-1.5 bg-[#DDD6CB] rounded-full mx-auto sm:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#1A1613]">Search By Filter</h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={resetDraftFilters}
                  aria-label="Reset filters"
                  className="w-10 h-10 rounded-full bg-[#F3EFE7] flex items-center justify-center text-[#1A1613] hover:bg-[#E7E0D5]"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setFilterSheetOpen(false)}
                  aria-label="Close filter dialog"
                  className="w-10 h-10 rounded-full bg-[#F3EFE7] flex items-center justify-center text-[#1A1613] hover:bg-[#E7E0D5]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="filter-category" className="block text-sm font-bold text-[#1A1613] mb-1.5">
                  Category
                </label>
                <select
                  id="filter-category"
                  value={draftCategory}
                  onChange={(e) => setDraftCategory(e.target.value)}
                  className="w-full h-12 px-4 rounded-xl bg-[#FAF8F4] border border-[#E5DEC9] text-sm font-medium text-[#1A1613]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === 'All' ? 'All categories' : cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="filter-status" className="block text-sm font-bold text-[#1A1613] mb-1.5">
                  Halal Status
                </label>
                <div id="filter-status" className="grid grid-cols-3 gap-2">
                  {(['All', 'Halal', 'Mushbooh', 'Haram', 'Unknown'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setDraftStatus(st)}
                      className={`h-10 rounded-xl text-xs font-semibold border transition-colors ${
                        draftStatus === st
                          ? 'bg-[#1A1613] text-white border-[#1A1613]'
                          : 'bg-[#FAF8F4] text-[#4A4138] border-[#E5DEC9]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="filter-brand" className="block text-sm font-bold text-[#1A1613] mb-1.5">
                  Brand name
                </label>
                <input
                  id="filter-brand"
                  type="text"
                  value={draftBrand}
                  onChange={(e) => setDraftBrand(e.target.value)}
                  placeholder="e.g. Nestle, Pringles, LU"
                  className="w-full h-12 px-4 rounded-xl bg-white border border-[#DCD5C9] text-sm text-[#1A1613] placeholder:text-[#9A9084]"
                />
              </div>

              <div>
                <label htmlFor="filter-country" className="block text-sm font-bold text-[#1A1613] mb-1.5">
                  Country of Origin
                </label>
                <input
                  id="filter-country"
                  type="text"
                  value={draftCountry}
                  onChange={(e) => setDraftCountry(e.target.value)}
                  placeholder="Search by country name"
                  className="w-full h-12 px-4 rounded-xl bg-white border border-[#DCD5C9] text-sm text-[#1A1613] placeholder:text-[#9A9084]"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={applyFilters}
              className="w-full h-13 rounded-2xl bg-[#141210] hover:bg-[#2B2118] text-white font-semibold text-sm transition-colors"
            >
              Apply Filter
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
