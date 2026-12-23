import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Barcode,
  Calendar,
  Check,
  ChevronRight,
  Copy,
  Flag,
  Globe,
  Heart,
  MapPin,
  MoreHorizontal,
  Package,
  Plus,
  ScanLine,
  Search,
  Share2,
  ShoppingBag,
  X,
} from 'lucide-react';
import type { HalalStatus, IngredientDetail, Product, UserList } from '../types';
import { findIngredientByNameOrCode } from '../data/ecodes';
import { getHalalAlternatives } from '../utils/halalEngine';
import { StatusBadge, StatusIconBox } from './Icons';
import { ProductVisual } from './ProductVisual';

export function ProductDetailView({
  product,
  allProducts,
  isFavorite,
  lists,
  initialTab = 'overview',
  onToggleFavorite,
  onOpenProduct,
  onOpenIngredient,
  onAddToList,
  onCreateListWithProduct,
  onSubmitReport,
  onOpenPaywall,
  onBack,
  onNotify,
}: {
  product: Product;
  allProducts: Product[];
  isFavorite: boolean;
  lists: UserList[];
  initialTab?: 'overview' | 'ingredients';
  onToggleFavorite: (product: Product) => void;
  onOpenProduct: (productId: string) => void;
  onOpenIngredient: (ingredientId: string, fallbackName?: string, fallbackStatus?: HalalStatus) => void;
  onAddToList: (listId: string, productId: string) => void;
  onCreateListWithProduct: (name: string, productId: string) => void;
  onSubmitReport: (product: Product, reason: string, details: string) => void;
  onOpenPaywall: () => void;
  onBack: () => void;
  onNotify: (msg: string) => void;
}) {
  const [activeTab, setActiveTab] = useState<'overview' | 'ingredients'>(initialTab);
  const [menuOpen, setMenuOpen] = useState(false);
  const [copiedBarcode, setCopiedBarcode] = useState(false);
  const [listModalOpen, setListModalOpen] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Incorrect Halal status');
  const [reportDetails, setReportDetails] = useState('');
  const [reportError, setReportError] = useState('');

  const alternatives = useMemo(
    () => getHalalAlternatives(allProducts, product),
    [allProducts, product]
  );

  const handleCopyBarcode = async () => {
    try {
      await navigator.clipboard.writeText(product.barcode);
      setCopiedBarcode(true);
      onNotify(`Copied barcode ${product.barcode}`);
      setTimeout(() => setCopiedBarcode(false), 2000);
    } catch {
      onNotify(`Barcode: ${product.barcode}`);
    }
  };

  const handleShare = async () => {
    setMenuOpen(false);
    const text = `${product.name} by ${product.brand} — Status: ${product.status} (Barcode: ${product.barcode})`;
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, text });
        return;
      } catch {
        // user cancelled
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Product summary copied to clipboard');
    } catch {
      onNotify('Ready to share product summary');
    }
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportDetails.trim()) {
      setReportError('Please describe what needs to be updated.');
      return;
    }
    onSubmitReport(product, reportReason, reportDetails.trim());
    setReportDetails('');
    setReportError('');
    setReportModalOpen(false);
  };

  return (
    <div className="space-y-5 pb-8">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 relative">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="w-11 h-11 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#1A1613] hover:bg-[#F3EFE7] shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold text-[#1A1613]">Product Details</h1>
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Product options menu"
            aria-expanded={menuOpen}
            className="w-11 h-11 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#1A1613] hover:bg-[#F3EFE7] shrink-0"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-[#ECE7DE] shadow-xl py-1.5 z-40">
              <button
                type="button"
                onClick={handleShare}
                className="w-full px-4 py-3 text-left text-sm font-medium text-[#1A1613] hover:bg-[#FAF8F4] flex items-center gap-3"
              >
                <Share2 className="w-4 h-4 text-[#6D6358]" />
                <span>Share Product</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setListModalOpen(true);
                }}
                className="w-full px-4 py-3 text-left text-sm font-medium text-[#1A1613] hover:bg-[#FAF8F4] flex items-center gap-3"
              >
                <ShoppingBag className="w-4 h-4 text-[#6D6358]" />
                <span>Add to Halal Lists</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setReportModalOpen(true);
                }}
                className="w-full px-4 py-3 text-left text-sm font-medium text-[#D92D20] hover:bg-[#FEF2F2] flex items-center gap-3"
              >
                <Flag className="w-4 h-4" />
                <span>Report Product</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Desktop 2-col split: Left Hero Card, Right Overview/Ingredients */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Product Hero Visual */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#ECE7DE] p-4 sm:p-5 relative">
          <div className="relative">
            <ProductVisual product={product} size="lg" />
            <button
              type="button"
              onClick={() => onToggleFavorite(product)}
              aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
              className="absolute top-3 right-3 w-11 h-11 rounded-full bg-white/95 border border-[#ECE7DE] shadow-sm flex items-center justify-center hover:scale-105 transition-transform"
            >
              <Heart
                className={`w-5 h-5 ${
                  isFavorite ? 'text-[#C8232C] fill-[#C8232C]' : 'text-[#5C5248]'
                }`}
              />
            </button>
            <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-xs rounded-xl p-1 shadow-md border border-[#ECE7DE]">
              <StatusBadge status={product.status} variant="product" size="md" />
            </div>
          </div>

          <div className="mt-4 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-xl font-extrabold text-[#1A1613]">{product.name}</h2>
              <p className="text-sm text-[#7D7368]">By {product.brand}</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#6D6358] shrink-0 pt-1 tabular-nums">
              <ScanLine className="w-4 h-4" />
              <span>{product.scansCount} Scans</span>
            </div>
          </div>

          <div className="mt-4 flex gap-2.5">
            <button
              type="button"
              onClick={() => setListModalOpen(true)}
              className="flex-1 h-11 rounded-xl bg-[#141210] hover:bg-[#2B2118] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Add to Halal List</span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share product"
              className="w-11 h-11 rounded-xl bg-[#F3EFE7] hover:bg-[#E7E0D5] text-[#1A1613] flex items-center justify-center shrink-0"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Column: Tabs + Content */}
        <div className="lg:col-span-7 space-y-5">
          {/* Tabs: Overview | Ingredients (N) */}
          <div className="bg-white rounded-2xl border border-[#ECE7DE] p-1.5 grid grid-cols-2 gap-1.5" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'overview'}
              onClick={() => setActiveTab('overview')}
              className={`h-11 rounded-xl text-sm font-bold transition-colors ${
                activeTab === 'overview'
                  ? 'bg-[#141210] text-white'
                  : 'text-[#6D6358] hover:text-[#1A1613]'
              }`}
            >
              Overview
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'ingredients'}
              onClick={() => setActiveTab('ingredients')}
              className={`h-11 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors ${
                activeTab === 'ingredients'
                  ? 'bg-[#141210] text-white'
                  : 'text-[#6D6358] hover:text-[#1A1613]'
              }`}
            >
              <span>Ingredients</span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs tabular-nums ${
                  activeTab === 'ingredients'
                    ? 'bg-white/20 text-white'
                    : 'bg-[#EFEAE1] text-[#4A4138]'
                }`}
              >
                {product.ingredients.length}
              </span>
            </button>
          </div>

          {activeTab === 'overview' ? (
            <div className="space-y-5">
              {/* Compact Promo Strip */}
              <div className="rounded-2xl bg-gradient-to-r from-[#F4DF83] to-[#EED56B] border border-[#E5CA5E] px-4 py-3.5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-extrabold text-[#1A1613]">Special Offer</p>
                  <p className="text-xs font-medium text-[#4A3A13]">Ad-free Halal guide · Just for you</p>
                </div>
                <button
                  type="button"
                  onClick={onOpenPaywall}
                  className="px-3.5 py-2 rounded-xl bg-[#198754] hover:bg-[#146C43] text-white text-xs font-bold whitespace-nowrap"
                >
                  Claim Offer
                </button>
              </div>

              {/* Metadata Rows */}
              <div className="bg-white rounded-3xl border border-[#ECE7DE] divide-y divide-[#F2EDE4]">
                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <Barcode className="w-5 h-5 text-[#8B8176] mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#7D7368]">Barcode</p>
                      <p className="text-sm font-bold text-[#1A1613] font-mono-tabular">
                        {product.barcode}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyBarcode}
                    aria-label="Copy barcode"
                    className="w-10 h-10 rounded-xl hover:bg-[#FAF8F4] flex items-center justify-center text-[#6D6358] shrink-0"
                  >
                    {copiedBarcode ? (
                      <Check className="w-4 h-4 text-[#0A8A54]" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <div className="p-4 flex items-start gap-3.5">
                  <Package className="w-5 h-5 text-[#8B8176] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-[#7D7368]">Category</p>
                    <p className="text-sm font-bold text-[#1A1613]">{product.category}</p>
                  </div>
                </div>

                <div className="p-4 flex items-start gap-3.5">
                  <MapPin className="w-5 h-5 text-[#8B8176] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-[#7D7368]">Manufactured In</p>
                    <p className="text-sm font-bold text-[#1A1613]">{product.manufacturedIn}</p>
                  </div>
                </div>

                <div className="p-4 flex items-start gap-3.5">
                  <Globe className="w-5 h-5 text-[#8B8176] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-[#7D7368]">Sold In</p>
                    <p className="text-sm font-semibold text-[#1A1613] leading-relaxed">
                      {product.soldIn.join(', ')}
                    </p>
                  </div>
                </div>

                <div className="p-4 flex items-start gap-3.5">
                  <Calendar className="w-5 h-5 text-[#8B8176] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-[#7D7368]">Last Review Date</p>
                    <p className="text-sm font-bold text-[#1A1613] tabular-nums">
                      {product.lastReviewDate}
                    </p>
                  </div>
                </div>
              </div>

              {/* Why This Rating? */}
              <div className="bg-white rounded-3xl border border-[#ECE7DE] p-5 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-[#1A1613]">Why This Rating?</h3>
                  <button
                    type="button"
                    onClick={() => setReportModalOpen(true)}
                    className="text-xs font-semibold text-[#6D6358] underline hover:text-[#1A1613]"
                  >
                    Not accurate?
                  </button>
                </div>
                <ul className="space-y-2.5">
                  {product.ratingReasons.map((reason, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-[#4A4138] leading-relaxed">
                      <StatusIconBox status={product.status} size="sm" />
                      <span className="pt-1">{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Halal Alternatives */}
              {alternatives.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-[#1A1613]">Halal Alternatives</h3>
                    <span className="text-xs font-medium text-[#7D7368]">Verified choices</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {alternatives.map((alt) => (
                      <button
                        key={alt.id}
                        type="button"
                        onClick={() => onOpenProduct(alt.id)}
                        className="bg-white rounded-2xl border border-[#ECE7DE] p-3 flex items-center gap-3 text-left hover:border-[#D4C7B4] transition-colors"
                      >
                        <ProductVisual product={alt} size="sm" />
                        <div className="flex-1 min-w-0 space-y-1">
                          <StatusBadge status={alt.status} variant="product" />
                          <p className="text-sm font-bold text-[#1A1613] truncate">{alt.name}</p>
                          <p className="text-xs text-[#7D7368] truncate">By {alt.brand}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Ingredients List Tab */
            <div className="space-y-2.5">
              {product.ingredients.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#ECE7DE] p-8 text-center text-sm text-[#7D7368]">
                  No detailed ingredient breakdown available for this item yet.
                </div>
              ) : (
                product.ingredients.map((ing, idx) => {
                  const matched = ing.ingredientId
                    ? findIngredientByNameOrCode(ing.ingredientId)
                    : findIngredientByNameOrCode(ing.name);
                  return (
                    <button
                      key={`${ing.name}-${idx}`}
                      type="button"
                      onClick={() =>
                        onOpenIngredient(matched?.id ?? `custom-${ing.name}`, ing.name, ing.status)
                      }
                      className="w-full bg-white rounded-2xl border border-[#ECE7DE] px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:border-[#D4C7B4] transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <StatusIconBox status={ing.status} size="sm" />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#1A1613] truncate">{ing.name}</p>
                          <p className="text-xs text-[#7D7368]">{ing.status}</p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#8B8176] shrink-0" />
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>

      {/* Add to Halal Lists Modal */}
      {listModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Add to Halal Lists"
        >
          <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#1A1613]">Add to Halal Lists</h3>
              <button
                type="button"
                onClick={() => setListModalOpen(false)}
                aria-label="Close modal"
                className="w-9 h-9 rounded-full bg-[#F3EFE7] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {lists.length > 0 && (
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {lists.map((list) => {
                  const alreadyIn = list.productIds.includes(product.id);
                  return (
                    <button
                      key={list.id}
                      type="button"
                      onClick={() => {
                        onAddToList(list.id, product.id);
                        setListModalOpen(false);
                      }}
                      className="w-full p-3.5 rounded-2xl bg-[#FAF8F4] border border-[#ECE7DE] flex items-center justify-between hover:border-[#C9BCAA]"
                    >
                      <div className="text-left">
                        <p className="text-sm font-bold text-[#1A1613]">{list.name}</p>
                        <p className="text-xs text-[#7D7368] tabular-nums">
                          {list.productIds.length} items
                        </p>
                      </div>
                      <span className="text-xs font-bold text-[#0A8A54]">
                        {alreadyIn ? 'Added' : '+ Add'}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newListName.trim()) return;
                onCreateListWithProduct(newListName.trim(), product.id);
                setNewListName('');
                setListModalOpen(false);
              }}
              className="space-y-2.5 pt-2 border-t border-[#F0EAE0]"
            >
              <label htmlFor="quick-list-name" className="block text-xs font-bold text-[#6D6358]">
                Or create a new list
              </label>
              <div className="flex gap-2">
                <input
                  id="quick-list-name"
                  type="text"
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  placeholder="e.g. Weekly Groceries"
                  maxLength={80}
                  className="flex-1 h-11 px-3.5 rounded-xl bg-[#FAF8F4] border border-[#DCD5C9] text-sm"
                />
                <button
                  type="submit"
                  className="px-4 h-11 rounded-xl bg-[#141210] text-white text-sm font-semibold inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report Inaccuracy Modal */}
      {reportModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Report an issue"
        >
          <form
            onSubmit={handleReportSubmit}
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#1A1613]">Report an issue</h3>
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                aria-label="Close report dialog"
                className="w-9 h-9 rounded-full bg-[#F3EFE7] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#7D7368]">
              Help keep <strong className="text-[#1A1613]">{product.name}</strong> accurate for the community.
            </p>

            <div>
              <label htmlFor="report-reason" className="block text-xs font-bold text-[#1A1613] mb-1.5">
                Issue type
              </label>
              <select
                id="report-reason"
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] border border-[#DCD5C9] text-sm"
              >
                <option value="Incorrect Halal status">Incorrect Halal status</option>
                <option value="Updated ingredients on package">Updated ingredients on package</option>
                <option value="Regional Halal certification available">Regional Halal certification available</option>
                <option value="Wrong product info or brand">Wrong product info or brand</option>
              </select>
            </div>

            <div>
              <label htmlFor="report-details" className="block text-xs font-bold text-[#1A1613] mb-1.5">
                Details
              </label>
              <textarea
                id="report-details"
                rows={3}
                value={reportDetails}
                onChange={(e) => {
                  setReportDetails(e.target.value);
                  setReportError('');
                }}
                placeholder="Share ingredient changes, certification body, or country details..."
                maxLength={600}
                className="w-full p-3.5 rounded-xl bg-[#FAF8F4] border border-[#DCD5C9] text-sm"
              />
              {reportError && <p className="text-xs font-medium text-[#D92D20] mt-1">{reportError}</p>}
            </div>

            <button
              type="submit"
              className="w-full h-12 rounded-2xl bg-[#141210] hover:bg-[#2B2118] text-white font-semibold text-sm"
            >
              Submit Report
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export function IngredientDetailView({
  ingredientId,
  fallbackName,
  fallbackStatus = 'Halal',
  onBack,
}: {
  ingredientId: string;
  fallbackName?: string;
  fallbackStatus?: HalalStatus;
  onBack: () => void;
}) {
  const item: IngredientDetail = useMemo(() => {
    const found = findIngredientByNameOrCode(ingredientId) ?? (fallbackName ? findIngredientByNameOrCode(fallbackName) : undefined);
    if (found) return found;
    return {
      id: ingredientId,
      name: fallbackName || ingredientId,
      status: fallbackStatus,
      shortDesc: `Standard food ingredient classified as ${fallbackStatus}.`,
      description:
        fallbackStatus === 'Halal'
          ? `${fallbackName || ingredientId} is a commonly used food ingredient derived from plant, mineral, or permissible dairy sources and meets Halal dietary guidelines.`
          : fallbackStatus === 'Mushbooh'
          ? `${fallbackName || ingredientId} is classified as Mushbooh (doubtful) because its industrial source can vary between plant and animal origins. Confirm with the product manufacturer.`
          : `${fallbackName || ingredientId} is classified as ${fallbackStatus} under Islamic dietary standards.`,
      uses: ['Food formulation ingredient'],
    };
  }, [ingredientId, fallbackName, fallbackStatus]);

  const tileBg =
    item.status === 'Halal'
      ? 'bg-[#D3F9E6] text-[#143627]'
      : item.status === 'Mushbooh'
      ? 'bg-[#FCEAD0] text-[#5B3606]'
      : 'bg-[#FDE4E4] text-[#7A1710]';

  return (
    <div className="space-y-5 max-w-3xl mx-auto pb-8">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="w-11 h-11 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#1A1613] hover:bg-[#F3EFE7]"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold text-[#1A1613]">Ingredient Detail</h1>
        <div className="w-11" />
      </div>

      {/* Top Hero Card */}
      <div className="bg-white rounded-3xl border border-[#ECE7DE] p-5 flex items-center gap-4">
        {item.code ? (
          <div className={`w-24 h-24 rounded-2xl flex items-center justify-center font-extrabold text-xl shrink-0 tabular-nums ${tileBg}`}>
            {item.code}
          </div>
        ) : (
          <StatusIconBox status={item.status} size="lg" />
        )}
        <div className="space-y-2 min-w-0">
          <h2 className="text-xl font-extrabold text-[#1A1613] leading-snug">{item.name}</h2>
          <StatusBadge status={item.status} variant="ingredient" size="md" />
        </div>
      </div>

      {/* Description Card */}
      <div className="bg-white rounded-3xl border border-[#ECE7DE] p-6 space-y-3">
        <h3 className="text-base font-bold text-[#1A1613]">Description</h3>
        <p className="text-sm text-[#3E3730] leading-7">{item.description}</p>
      </div>

      {/* Uses Card */}
      <div className="bg-white rounded-3xl border border-[#ECE7DE] p-6 space-y-3">
        <h3 className="text-base font-bold text-[#1A1613]">Uses</h3>
        <ul className="space-y-2">
          {item.uses.map((u, i) => (
            <li key={i} className="flex items-center gap-2.5 text-sm font-medium text-[#3E3730]">
              <Check className="w-4 h-4 text-[#0A8A54] shrink-0" />
              <span>{u}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ECodesCatalogView({
  ecodes,
  onOpenIngredient,
  onBack,
}: {
  ecodes: IngredientDetail[];
  onOpenIngredient: (ingredientId: string) => void;
  onBack: () => void;
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<HalalStatus | 'All'>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ecodes.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.code?.toLowerCase().includes(q) ?? false) ||
        item.shortDesc.toLowerCase().includes(q)
      );
    });
  }, [ecodes, search, statusFilter]);

  return (
    <div className="space-y-5 pb-8">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="w-11 h-11 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#1A1613] hover:bg-[#F3EFE7]"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold text-[#1A1613]">E-Codes Catalog</h1>
        <div className="w-11" />
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#7D7368] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search E-code (e.g. E471, E120, Gelatin)..."
            aria-label="Search E-codes and additives"
            className="w-full h-12 pl-11 pr-4 rounded-2xl bg-white border border-[#E5DEC9] text-sm text-[#1A1613] placeholder:text-[#8B8176]"
          />
        </div>
        <div className="flex items-center gap-1 p-1 bg-[#F1ECE3] rounded-xl shrink-0">
          {(['All', 'Halal', 'Mushbooh', 'Haram'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                statusFilter === st ? 'bg-white text-[#1A1613] shadow-xs' : 'text-[#6D6358]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filtered.map((item) => {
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
              <div className={`w-20 h-20 rounded-xl flex items-center justify-center font-bold text-base shrink-0 tabular-nums ${tileBg}`}>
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
    </div>
  );
}
