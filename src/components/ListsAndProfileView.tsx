import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Check,
  ChevronRight,
  Crown,
  Flag,
  Globe,
  Heart,
  History,
  LogIn,
  LogOut,
  Plus,
  Search,
  Send,
  ShoppingBag,
  Sparkles,
  Trash2,
  User as UserIcon,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  Product,
  ProductReport,
  ProductSuggestion,
  ScanRecord,
  UserList,
} from '../types';
import { LANGUAGES } from '../data/islamicData';
import { EmptyBasketArt, StatusBadge } from './Icons';
import { ProductVisual } from './ProductVisual';

export function MyListsView({
  lists,
  products,
  onCreateList,
  onDeleteList,
  onOpenList,
}: {
  lists: UserList[];
  products: Product[];
  onCreateList: (name: string, description: string) => void;
  onDeleteList: (listId: string) => void;
  onOpenList: (listId: string) => void;
}) {
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreateList(name.trim(), description.trim());
    setName('');
    setDescription('');
    setCreateOpen(false);
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#141210]">My Lists</h1>
          <p className="text-sm text-[#7A7267]">
            Organize verified Halal groceries, snacks, and household staples.
          </p>
        </div>
        {lists.length > 0 && (
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            data-testid="create-list-header-btn"
            className="inline-flex items-center gap-1.5 px-4 h-10 rounded-xl bg-[#141210] text-white text-sm font-semibold hover:bg-[#2B2118]"
          >
            <Plus className="w-4 h-4" />
            <span>New List</span>
          </button>
        )}
      </div>

      {lists.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#ECE7DE] py-14 px-6 text-center max-w-lg mx-auto">
          <EmptyBasketArt />
          <h2 className="text-xl font-extrabold text-[#141210] mt-5">
            No halal lists yet
          </h2>
          <p className="text-sm text-[#7A7267] mt-2 max-w-xs mx-auto leading-relaxed">
            Create your first halal list to organize products you want to keep together.
          </p>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            data-testid="create-first-list-btn"
            className="mt-6 px-7 h-12 rounded-2xl bg-[#141210] text-white font-semibold text-sm hover:bg-[#2B2118] transition-colors"
          >
            Create New List
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {lists.map((list) => {
            const previewProducts = list.productIds
              .map((pid) => products.find((p) => p.id === pid))
              .filter(Boolean) as Product[];
            return (
              <div
                key={list.id}
                onClick={() => onOpenList(list.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onOpenList(list.id);
                }}
                data-testid={`user-list-card-${list.id}`}
                className="bg-white rounded-3xl border border-[#ECE7DE] p-5 flex flex-col justify-between gap-4 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-[#FAF8F4] border border-[#ECE7DE] flex items-center justify-center text-[#5E4A39] shrink-0">
                      <ShoppingBag className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-base text-[#141210] truncate">
                        {list.name}
                      </h3>
                      <p className="text-xs text-[#7A7267]">
                        {list.productIds.length}{' '}
                        {list.productIds.length === 1 ? 'product' : 'products'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete ${list.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteList(list.id);
                    }}
                    className="w-8 h-8 rounded-full bg-[#FAF8F4] text-[#8A8277] hover:text-[#D92D20] hover:bg-[#FDE4E4] flex items-center justify-center shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {list.description && (
                  <p className="text-xs text-[#6F675E] line-clamp-2">{list.description}</p>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-[#F3EFE8]">
                  <div className="flex -space-x-2">
                    {previewProducts.slice(0, 3).map((p) => (
                      <div
                        key={p.id}
                        className="w-8 h-8 rounded-full bg-[#FAF8F4] border-2 border-white overflow-hidden"
                      >
                        <ProductVisual product={p} size="sm" />
                      </div>
                    ))}
                    {previewProducts.length === 0 && (
                      <span className="text-xs text-[#9A9288]">Empty list</span>
                    )}
                  </div>
                  <span className="text-xs font-semibold text-[#2B2118] inline-flex items-center gap-0.5">
                    Open <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create List Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setCreateOpen(false)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl border border-[#ECE7DE] shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#141210]">Create New Halal List</h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="w-8 h-8 rounded-full bg-[#F3EFE8] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5E564C] mb-1.5">
                List Name
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Weekly Groceries, Kids Lunchbox"
                data-testid="new-list-name-input"
                className="w-full h-11 px-3.5 rounded-xl bg-[#F5F2EC] border border-[#E7E0D5] text-sm text-[#141210] focus:outline-none focus:ring-2 focus:ring-[#2B2118]/20"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5E564C] mb-1.5">
                Description (optional)
              </label>
              <textarea
                rows={2}
                maxLength={240}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Notes about this shopping list..."
                className="w-full p-3 rounded-xl bg-[#F5F2EC] border border-[#E7E0D5] text-sm text-[#141210] focus:outline-none focus:ring-2 focus:ring-[#2B2118]/20"
              />
            </div>
            <button
              type="submit"
              data-testid="submit-new-list-btn"
              className="w-full h-12 rounded-2xl bg-[#141210] text-white font-semibold text-sm hover:bg-[#2B2118]"
            >
              Create List
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export function ListDetailView({
  list,
  products,
  onOpenProduct,
  onRemoveProduct,
  onDeleteList,
  onBack,
}: {
  list: UserList;
  products: Product[];
  onOpenProduct: (productId: string) => void;
  onRemoveProduct: (listId: string, productId: string) => void;
  onDeleteList: (listId: string) => void;
  onBack: () => void;
}) {
  const items = list.productIds
    .map((pid) => products.find((p) => p.id === pid))
    .filter(Boolean) as Product[];

  return (
    <div className="space-y-5 pb-10 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#141210]"
          aria-label="Back to My Lists"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <h1 className="text-lg font-bold text-[#141210]">{list.name}</h1>
          <p className="text-xs text-[#7A7267]">
            {items.length} {items.length === 1 ? 'item' : 'items'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onDeleteList(list.id);
            onBack();
          }}
          aria-label="Delete list"
          className="w-10 h-10 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#D92D20] hover:bg-[#FDE4E4]"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {list.description && (
        <p className="text-sm text-[#6F675E] bg-white rounded-2xl border border-[#ECE7DE] px-4 py-3">
          {list.description}
        </p>
      )}

      {items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#ECE7DE] py-12 px-6 text-center">
          <EmptyBasketArt />
          <p className="font-bold text-base text-[#141210] mt-4">No products in this list yet</p>
          <p className="text-xs text-[#7A7267] mt-1">
            Open any product page and tap the menu icon to add it here.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((product) => (
            <div
              key={product.id}
              onClick={() => onOpenProduct(product.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onOpenProduct(product.id);
              }}
              className="bg-white rounded-2xl border border-[#ECE7DE] p-3.5 flex items-center justify-between gap-3 hover:shadow-sm cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-14 h-14 rounded-xl bg-[#FAF8F4] border border-[#ECE7DE] overflow-hidden shrink-0">
                  <ProductVisual product={product} size="sm" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm text-[#141210] truncate">{product.name}</p>
                  <p className="text-xs text-[#7A7267] truncate">{product.brand}</p>
                  <div className="mt-1">
                    <StatusBadge status={product.status} />
                  </div>
                </div>
              </div>
              <button
                type="button"
                aria-label={`Remove ${product.name} from list`}
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveProduct(list.id, product.id);
                }}
                className="w-9 h-9 rounded-full bg-[#FAF8F4] text-[#8A8277] hover:text-[#D92D20] flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function MeProfileView({
  user,
  isPro,
  languageCode,
  favoritesCount,
  suggestionsCount,
  scansCount,
  reportsCount,
  onOpenAuth,
  onSignOut,
  onOpenPaywall,
  onOpenFavorites,
  onOpenSuggestions,
  onOpenScanHistory,
  onOpenReports,
  onOpenLanguage,
  onOpenNotifications,
}: {
  user: User | null;
  isPro: boolean;
  languageCode: string;
  favoritesCount: number;
  suggestionsCount: number;
  scansCount: number;
  reportsCount: number;
  onOpenAuth: () => void;
  onSignOut: () => void;
  onOpenPaywall: () => void;
  onOpenFavorites: () => void;
  onOpenSuggestions: () => void;
  onOpenScanHistory: () => void;
  onOpenReports: () => void;
  onOpenLanguage: () => void;
  onOpenNotifications: () => void;
}) {
  const currentLang =
    LANGUAGES.find((l) => l.code === languageCode) ?? LANGUAGES[0];

  return (
    <div className="space-y-6 pb-10 max-w-3xl mx-auto">
      <h1 className="text-2xl font-extrabold text-[#141210]">Me</h1>

      {/* Account Sync Card */}
      <div className="bg-white rounded-3xl border border-[#ECE7DE] p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName ?? 'Profile'}
              className="w-12 h-12 rounded-full object-cover border border-[#ECE7DE]"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-[#F5F2EC] border border-[#ECE7DE] flex items-center justify-center text-[#5E4A39] shrink-0">
              <UserIcon className="w-6 h-6" />
            </div>
          )}
          <div className="min-w-0">
            <p className="font-bold text-base text-[#141210] truncate">
              {user ? user.displayName || user.email : 'Sign in to sync'}
            </p>
            <p className="text-xs text-[#7A7267] truncate">
              {user
                ? 'Synced across devices with Firebase Cloud'
                : 'Back up your Halal lists, favorites, and saved duas'}
            </p>
          </div>
        </div>

        {user ? (
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 px-4 h-10 rounded-xl border border-[#ECE7DE] text-xs font-semibold text-[#141210] hover:bg-[#FAF8F4] shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenAuth}
            data-testid="profile-login-btn"
            className="inline-flex items-center gap-1.5 px-4 h-10 rounded-xl bg-[#141210] text-white text-xs font-semibold hover:bg-[#2B2118] shrink-0"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Login</span>
          </button>
        )}
      </div>

      {/* Special Offer Banner */}
      <button
        type="button"
        onClick={onOpenPaywall}
        className="w-full text-left rounded-3xl bg-gradient-to-r from-[#F9D648] via-[#F6C83A] to-[#EFB52B] p-5 flex items-center justify-between gap-4 shadow-xs hover:shadow-md transition-shadow"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#2B2118] text-[#F9D648] flex items-center justify-center shrink-0">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#5A3E0A]">
              {isPro ? 'Halal Scanner Pro Active' : 'Special Offer · Save 67%'}
            </p>
            <p className="text-base font-extrabold text-[#141210]">
              {isPro
                ? 'Unlimited AI ingredient scans & ad-free browsing'
                : 'Go Ad-Free & Unlock Unlimited AI Ingredient Scans'}
            </p>
          </div>
        </div>
        <span className="px-3.5 py-2 rounded-xl bg-[#141210] text-white text-xs font-bold shrink-0">
          {isPro ? 'Active' : 'Claim'}
        </span>
      </button>

      {/* Your Activity */}
      <section className="space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#8A8277] px-1">
          Your Activity
        </h2>
        <div className="bg-white rounded-3xl border border-[#ECE7DE] divide-y divide-[#ECE7DE] overflow-hidden">
          {[
            {
              label: 'Favorites',
              icon: <Heart className="w-4 h-4 text-[#D92D20]" />,
              count: favoritesCount,
              onClick: onOpenFavorites,
            },
            {
              label: 'My Suggested Products',
              icon: <Sparkles className="w-4 h-4 text-[#0A8A54]" />,
              count: suggestionsCount,
              onClick: onOpenSuggestions,
            },
            {
              label: 'Scan History',
              icon: <History className="w-4 h-4 text-[#2563EB]" />,
              count: scansCount,
              onClick: onOpenScanHistory,
            },
            {
              label: 'Reports',
              icon: <Flag className="w-4 h-4 text-[#B4690E]" />,
              count: reportsCount,
              onClick: onOpenReports,
            },
          ].map((row) => (
            <button
              key={row.label}
              type="button"
              onClick={row.onClick}
              className="w-full px-5 py-4 flex items-center justify-between hover:bg-[#FAF8F4] transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#FAF8F4] flex items-center justify-center">
                  {row.icon}
                </div>
                <span className="font-semibold text-sm text-[#141210]">{row.label}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold font-mono-tabular text-[#7A7267]">
                  {row.count}
                </span>
                <ChevronRight className="w-4 h-4 text-[#8A8277]" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Settings */}
      <section className="space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#8A8277] px-1">
          Settings
        </h2>
        <div className="bg-white rounded-3xl border border-[#ECE7DE] divide-y divide-[#ECE7DE] overflow-hidden">
          <button
            type="button"
            onClick={onOpenLanguage}
            className="w-full px-5 py-4 flex items-center justify-between hover:bg-[#FAF8F4]"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#FAF8F4] flex items-center justify-center text-[#5E4A39]">
                <Globe className="w-4 h-4" />
              </div>
              <span className="font-semibold text-sm text-[#141210]">Language</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#7A7267]">{currentLang.name}</span>
              <ChevronRight className="w-4 h-4 text-[#8A8277]" />
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            className="w-full px-5 py-4 flex items-center justify-between hover:bg-[#FAF8F4]"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#FAF8F4] flex items-center justify-center text-[#5E4A39]">
                <Bell className="w-4 h-4" />
              </div>
              <span className="font-semibold text-sm text-[#141210]">
                Notification Preferences
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#8A8277]" />
          </button>
        </div>
      </section>
    </div>
  );
}

export function FavoritesView({
  products,
  favoriteIds,
  onOpenProduct,
  onToggleFavorite,
  onBack,
}: {
  products: Product[];
  favoriteIds: string[];
  onOpenProduct: (productId: string) => void;
  onToggleFavorite: (product: Product) => void;
  onBack: () => void;
}) {
  const favs = products.filter((p) => favoriteIds.includes(p.id));

  return (
    <div className="space-y-5 pb-10 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#141210]"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-[#141210]">Favorites</h1>
        <div className="w-10" />
      </div>

      {favs.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#ECE7DE] py-14 px-6 text-center">
          <Heart className="w-10 h-10 text-[#D4CCC0] mx-auto" />
          <h2 className="text-base font-bold text-[#141210] mt-3">No favorite products yet</h2>
          <p className="text-xs text-[#7A7267] mt-1">
            Tap the heart icon on any product to save it here for quick access.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {favs.map((product) => (
            <div
              key={product.id}
              onClick={() => onOpenProduct(product.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onOpenProduct(product.id);
              }}
              className="bg-white rounded-2xl border border-[#ECE7DE] p-3.5 flex items-center justify-between gap-3 hover:shadow-sm cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-14 h-14 rounded-xl bg-[#FAF8F4] border border-[#ECE7DE] overflow-hidden shrink-0">
                  <ProductVisual product={product} size="sm" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm text-[#141210] truncate">{product.name}</p>
                  <p className="text-xs text-[#7A7267] truncate">{product.brand}</p>
                  <div className="mt-1">
                    <StatusBadge status={product.status} />
                  </div>
                </div>
              </div>
              <button
                type="button"
                aria-label="Remove favorite"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite(product);
                }}
                className="w-9 h-9 rounded-full bg-[#FDE4E4] text-[#D92D20] flex items-center justify-center shrink-0"
              >
                <Heart className="w-4 h-4" fill="currentColor" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ScanHistoryView({
  records,
  onOpenProduct,
  onClearHistory,
  onBack,
}: {
  records: ScanRecord[];
  onOpenProduct: (productId: string) => void;
  onClearHistory: () => void;
  onBack: () => void;
}) {
  return (
    <div className="space-y-5 pb-10 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#141210]"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-[#141210]">Scan History</h1>
        {records.length > 0 ? (
          <button
            type="button"
            onClick={onClearHistory}
            className="text-xs font-semibold text-[#D92D20] px-2"
          >
            Clear
          </button>
        ) : (
          <div className="w-10" />
        )}
      </div>

      {records.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#ECE7DE] py-14 px-6 text-center">
          <History className="w-10 h-10 text-[#D4CCC0] mx-auto" />
          <h2 className="text-base font-bold text-[#141210] mt-3">No scans yet</h2>
          <p className="text-xs text-[#7A7267] mt-1">
            Scan a barcode or ingredient label to track your recent checks here.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {records.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => r.productId && onOpenProduct(r.productId)}
              className="w-full text-left bg-white rounded-2xl border border-[#ECE7DE] p-4 flex items-center justify-between gap-3 hover:shadow-sm"
            >
              <div className="min-w-0">
                <p className="font-bold text-sm text-[#141210] truncate">{r.productName}</p>
                <p className="text-xs text-[#7A7267] mt-0.5">
                  {r.brand} · <span className="font-mono-tabular">{r.barcode}</span>
                </p>
              </div>
              <StatusBadge status={r.status} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function SuggestionsView({
  suggestions,
  onSubmitSuggestion,
  onBack,
}: {
  suggestions: ProductSuggestion[];
  onSubmitSuggestion: (input: {
    barcode: string;
    productName: string;
    brand: string;
    category: string;
    ingredientsText: string;
  }) => void;
  onBack: () => void;
}) {
  const [barcode, setBarcode] = useState('');
  const [productName, setProductName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('Snacks & Bars');
  const [ingredientsText, setIngredientsText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName.trim() || !brand.trim()) return;
    onSubmitSuggestion({
      barcode: barcode.trim() || '000000000000',
      productName: productName.trim(),
      brand: brand.trim(),
      category,
      ingredientsText: ingredientsText.trim(),
    });
    setBarcode('');
    setProductName('');
    setBrand('');
    setIngredientsText('');
  };

  return (
    <div className="space-y-6 pb-10 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#141210]"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-[#141210]">My Suggested Products</h1>
        <div className="w-10" />
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl border border-[#ECE7DE] p-5 space-y-4"
      >
        <h2 className="text-base font-bold text-[#141210]">Suggest a Product for Review</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            placeholder="Product name *"
            className="h-11 px-3.5 rounded-xl bg-[#F5F2EC] border border-[#E7E0D5] text-sm"
          />
          <input
            type="text"
            required
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="Brand name *"
            className="h-11 px-3.5 rounded-xl bg-[#F5F2EC] border border-[#E7E0D5] text-sm"
          />
          <input
            type="text"
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
            placeholder="Barcode (EAN / UPC)"
            className="h-11 px-3.5 rounded-xl bg-[#F5F2EC] border border-[#E7E0D5] text-sm font-mono-tabular"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-11 px-3.5 rounded-xl bg-[#F5F2EC] border border-[#E7E0D5] text-sm"
          >
            {['Snacks & Bars', 'Biscuits', 'Beverages', 'Chocolate & Confectionery', 'Dairy & Cheese', 'Cereals', 'Other'].map(
              (c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              )
            )}
          </select>
        </div>
        <textarea
          rows={3}
          value={ingredientsText}
          onChange={(e) => setIngredientsText(e.target.value)}
          placeholder="Paste ingredients list from packaging..."
          className="w-full p-3.5 rounded-xl bg-[#F5F2EC] border border-[#E7E0D5] text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-5 h-11 rounded-xl bg-[#141210] text-white text-sm font-semibold hover:bg-[#2B2118]"
        >
          <Send className="w-4 h-4" />
          <span>Submit Suggestion</span>
        </button>
      </form>

      {suggestions.length > 0 && (
        <div className="space-y-2.5">
          {suggestions.map((s) => (
            <div
              key={s.id}
              className="bg-white rounded-2xl border border-[#ECE7DE] p-4 flex items-center justify-between gap-3"
            >
              <div>
                <p className="font-bold text-sm text-[#141210]">{s.productName}</p>
                <p className="text-xs text-[#7A7267]">
                  {s.brand} · {s.category}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-[#DDF8EB] text-[#0A8A54] text-xs font-semibold">
                {s.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ReportsView({
  reports,
  onBack,
}: {
  reports: ProductReport[];
  onBack: () => void;
}) {
  return (
    <div className="space-y-5 pb-10 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#141210]"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-[#141210]">My Reports</h1>
        <div className="w-10" />
      </div>

      {reports.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#ECE7DE] py-14 px-6 text-center">
          <Flag className="w-10 h-10 text-[#D4CCC0] mx-auto" />
          <h2 className="text-base font-bold text-[#141210] mt-3">No accuracy reports yet</h2>
          <p className="text-xs text-[#7A7267] mt-1">
            If you spot an ingredient change on any product page, tap &quot;Not accurate?&quot; to report it.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {reports.map((rep) => (
            <div
              key={rep.id}
              className="bg-white rounded-2xl border border-[#ECE7DE] p-4 flex items-start justify-between gap-3"
            >
              <div>
                <p className="font-bold text-sm text-[#141210]">{rep.productName}</p>
                <p className="text-xs font-semibold text-[#B4690E] mt-0.5">{rep.reason}</p>
                {rep.details && (
                  <p className="text-xs text-[#6F675E] mt-1">{rep.details}</p>
                )}
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-[#FEF0D7] text-[#B4690E] text-xs font-semibold shrink-0">
                {rep.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function LanguageView({
  selectedCode,
  onSelectLanguage,
  onBack,
}: {
  selectedCode: string;
  onSelectLanguage: (code: string) => void;
  onBack: () => void;
}) {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return LANGUAGES;
    return LANGUAGES.filter((l) => l.name.toLowerCase().includes(q));
  }, [query]);

  return (
    <div className="space-y-5 pb-10 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#141210]"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-[#141210]">Change Language</h1>
        <div className="w-10" />
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-[#7A7267] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search language..."
          className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white border border-[#ECE7DE] text-sm"
        />
      </div>

      <div className="bg-white rounded-3xl border border-[#ECE7DE] divide-y divide-[#ECE7DE] overflow-hidden">
        {filtered.map((lang) => {
          const active = lang.code === selectedCode;
          return (
            <button
              key={lang.code}
              type="button"
              onClick={() => onSelectLanguage(lang.code)}
              className="w-full px-5 py-3.5 flex items-center justify-between hover:bg-[#FAF8F4]"
            >
              <div className="flex items-center gap-3">
                <span className="w-8 h-6 rounded-md bg-[#F5F2EC] border border-[#E7E0D5] text-[11px] font-bold font-mono-tabular flex items-center justify-center text-[#5E4A39]">
                  {lang.flag}
                </span>
                <span className="font-semibold text-sm text-[#141210]">{lang.name}</span>
              </div>
              {active && <Check className="w-4 h-4 text-[#0A8A54]" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function NotificationsView({
  prayerEnabled,
  productUpdates,
  dailyDuaReminder,
  onTogglePrayer,
  onToggleProductUpdates,
  onToggleDailyDua,
  onBack,
}: {
  prayerEnabled: boolean;
  productUpdates: boolean;
  dailyDuaReminder: boolean;
  onTogglePrayer: () => void;
  onToggleProductUpdates: () => void;
  onToggleDailyDua: () => void;
  onBack: () => void;
}) {
  const rows = [
    {
      title: 'Prayer Time Reminders',
      desc: 'Notify before Fajr, Dhuhr, Asr, Maghrib, and Isha',
      checked: prayerEnabled,
      onToggle: onTogglePrayer,
    },
    {
      title: 'Product Verification Updates',
      desc: 'Alerts when a reported or suggested product status changes',
      checked: productUpdates,
      onToggle: onToggleProductUpdates,
    },
    {
      title: 'Daily Dua Inspiration',
      desc: 'Receive the Dua of the Day every morning',
      checked: dailyDuaReminder,
      onToggle: onToggleDailyDua,
    },
  ];

  return (
    <div className="space-y-5 pb-10 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white border border-[#ECE7DE] flex items-center justify-center text-[#141210]"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-[#141210]">Notification Preferences</h1>
        <div className="w-10" />
      </div>

      <div className="bg-white rounded-3xl border border-[#ECE7DE] divide-y divide-[#ECE7DE] overflow-hidden">
        {rows.map((row) => (
          <div key={row.title} className="px-5 py-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-sm text-[#141210]">{row.title}</p>
              <p className="text-xs text-[#7A7267] mt-0.5">{row.desc}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={row.checked}
              onClick={row.onToggle}
              className={`w-12 h-7 rounded-full transition-colors p-1 shrink-0 ${
                row.checked ? 'bg-[#0A8A54]' : 'bg-[#D6CFC5]'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                  row.checked ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
