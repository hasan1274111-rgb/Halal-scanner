import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Crown,
  Film,
  Home,
  Landmark,
  ScanLine,
  ShoppingBag,
  User as UserIcon,
} from 'lucide-react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import type {
  AppScreen,
  City,
  DuaItem,
  HalalStatus,
  MainTab,
  PrayerSettings,
  Product,
  ProductIngredientRef,
  ProductReport,
  ProductSuggestion,
  ScanRecord,
  UserList,
} from './types';
import { SEED_PRODUCTS } from './data/products';
import { ECODES_DATA } from './data/ecodes';
import { CITIES, DUAS_DATA } from './data/islamicData';
import { analyzeIngredientText } from './utils/halalEngine';
import {
  auth,
  createListInCloud,
  deleteListInCloud,
  fetchUserCloudState,
  removeDuaBookmarkFromCloud,
  removeFavoriteFromCloud,
  saveDuaBookmarkToCloud,
  saveFavoriteToCloud,
  saveReportToCloud,
  saveScanRecordToCloud,
  saveSuggestionToCloud,
  signInWithGoogle,
  signOutUser,
  syncUserProfileToCloud,
  updateListInCloud,
} from './lib/firebase';
import {
  HomeView,
  SearchProductsView,
  TrendingProductsView,
} from './components/HomeView';
import {
  ECodesCatalogView,
  IngredientDetailView,
  ProductDetailView,
} from './components/ProductDetailView';
import { ManualBarcodeModal, ScannerView } from './components/ScannerView';
import {
  CityPickerModal,
  IslamicToolsHubView,
  PrayerSettingsView,
  PrayerTimesView,
  QiblaView,
} from './components/IslamicToolsView';
import {
  AllahNameDetailView,
  AllahNamesGridView,
  DuaCategoryView,
  DuaDetailView,
  DuasHubView,
  IslamicCalendarView,
  SavedDuasView,
  TasbihView,
} from './components/SpiritualToolsView';
import {
  FavoritesView,
  LanguageView,
  ListDetailView,
  MeProfileView,
  MyListsView,
  NotificationsView,
  ReportsView,
  ScanHistoryView,
  SuggestionsView,
} from './components/ListsAndProfileView';
import {
  AuthModal,
  ErrorBoundary,
  FounderLetterModal,
  PaywallModal,
} from './components/Modals';

const STORAGE_PREFIX = 'halal_scanner_v1_';

function loadStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

const DEFAULT_PRAYER_SETTINGS: PrayerSettings = {
  notificationsEnabled: false,
  prayerAlerts: {
    fajr: true,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true,
  },
  calculationMethod: 'Automatic',
  asrMethod: 'Standard',
  adjustments: {
    fajr: 0,
    sunrise: 0,
    dhuhr: 0,
    asr: 0,
    maghrib: 0,
    isha: 0,
  },
};

function HalalScannerApp() {
  // Navigation stack
  const [navStack, setNavStack] = useState<AppScreen[]>([
    { type: 'tab', tab: 'home' },
  ]);
  const currentScreen = navStack[navStack.length - 1];

  // Dynamic products catalog (seed + scanned/Open Food Facts additions)
  const [customProducts, setCustomProducts] = useState<Product[]>(() =>
    loadStorage<Product[]>('custom_products', [])
  );
  const allProducts = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of SEED_PRODUCTS) map.set(p.id, p);
    for (const p of customProducts) map.set(p.id, p);
    return Array.from(map.values());
  }, [customProducts]);

  // Persistent user data
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    loadStorage<string[]>('favorites', [])
  );
  const [lists, setLists] = useState<UserList[]>(() =>
    loadStorage<UserList[]>('lists', [])
  );
  const [scanHistory, setScanHistory] = useState<ScanRecord[]>(() =>
    loadStorage<ScanRecord[]>('scan_history', [])
  );
  const [savedDuaIds, setSavedDuaIds] = useState<string[]>(() =>
    loadStorage<string[]>('saved_duas', [])
  );
  const [reports, setReports] = useState<ProductReport[]>(() =>
    loadStorage<ProductReport[]>('reports', [])
  );
  const [suggestions, setSuggestions] = useState<ProductSuggestion[]>(() =>
    loadStorage<ProductSuggestion[]>('suggestions', [])
  );

  // Islamic tools & app settings
  const [cityId, setCityId] = useState<string>(() =>
    loadStorage<string>('city_id', CITIES[0].id)
  );
  const [prayerSettings, setPrayerSettings] = useState<PrayerSettings>(() =>
    loadStorage<PrayerSettings>('prayer_settings', DEFAULT_PRAYER_SETTINGS)
  );
  const [hijriAdjustment, setHijriAdjustment] = useState<number>(() =>
    loadStorage<number>('hijri_adjustment', 0)
  );
  const [tasbihCount, setTasbihCount] = useState<number>(() =>
    loadStorage<number>('tasbih_count', 0)
  );
  const [tasbihTarget, setTasbihTarget] = useState<number>(() =>
    loadStorage<number>('tasbih_target', 33)
  );
  const [tasbihPresetId, setTasbihPresetId] = useState<string>(() =>
    loadStorage<string>('tasbih_preset', 'day-start')
  );
  const [languageCode, setLanguageCode] = useState<string>(() =>
    loadStorage<string>('language', 'en-US')
  );
  const [productUpdatesNotif, setProductUpdatesNotif] = useState<boolean>(() =>
    loadStorage<boolean>('notif_product', true)
  );
  const [dailyDuaNotif, setDailyDuaNotif] = useState<boolean>(() =>
    loadStorage<boolean>('notif_dua', true)
  );
  const [isPro, setIsPro] = useState<boolean>(() =>
    loadStorage<boolean>('is_pro', false)
  );

  // Modals & UI states
  const [manualBarcodeOpen, setManualBarcodeOpen] = useState(false);
  const [barcodeLoading, setBarcodeLoading] = useState(false);
  const [barcodeError, setBarcodeError] = useState('');
  const [cityPickerOpen, setCityPickerOpen] = useState(false);
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [founderLetterOpen, setFounderLetterOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const city: City = useMemo(
    () => CITIES.find((c) => c.id === cityId) ?? CITIES[0],
    [cityId]
  );

  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Persist to localStorage
  useEffect(() => saveStorage('custom_products', customProducts), [customProducts]);
  useEffect(() => saveStorage('favorites', favoriteIds), [favoriteIds]);
  useEffect(() => saveStorage('lists', lists), [lists]);
  useEffect(() => saveStorage('scan_history', scanHistory), [scanHistory]);
  useEffect(() => saveStorage('saved_duas', savedDuaIds), [savedDuaIds]);
  useEffect(() => saveStorage('reports', reports), [reports]);
  useEffect(() => saveStorage('suggestions', suggestions), [suggestions]);
  useEffect(() => saveStorage('city_id', cityId), [cityId]);
  useEffect(() => saveStorage('prayer_settings', prayerSettings), [prayerSettings]);
  useEffect(() => saveStorage('hijri_adjustment', hijriAdjustment), [hijriAdjustment]);
  useEffect(() => saveStorage('tasbih_count', tasbihCount), [tasbihCount]);
  useEffect(() => saveStorage('tasbih_target', tasbihTarget), [tasbihTarget]);
  useEffect(() => saveStorage('tasbih_preset', tasbihPresetId), [tasbihPresetId]);
  useEffect(() => saveStorage('language', languageCode), [languageCode]);
  useEffect(() => saveStorage('notif_product', productUpdatesNotif), [productUpdatesNotif]);
  useEffect(() => saveStorage('notif_dua', dailyDuaNotif), [dailyDuaNotif]);
  useEffect(() => saveStorage('is_pro', isPro), [isPro]);

  // Firebase Auth listener & cloud sync
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) return;
      try {
        await syncUserProfileToCloud(nextUser, {
          languageCode,
          cityId,
          hijriAdjustment,
          calculationMethod: prayerSettings.calculationMethod,
          asrMethod: prayerSettings.asrMethod,
          notificationsEnabled: prayerSettings.notificationsEnabled,
        });
        const cloud = await fetchUserCloudState(nextUser.uid);
        if (cloud.favoriteIds.length > 0) {
          setFavoriteIds((prev) => Array.from(new Set([...prev, ...cloud.favoriteIds])));
        }
        if (cloud.lists.length > 0) {
          setLists((prev) => {
            const byId = new Map(prev.map((l) => [l.id, l]));
            for (const l of cloud.lists) byId.set(l.id, l);
            return Array.from(byId.values());
          });
        }
        if (cloud.scanHistory.length > 0) {
          setScanHistory((prev) => {
            const byId = new Map(prev.map((r) => [r.id, r]));
            for (const r of cloud.scanHistory) byId.set(r.id, r);
            return Array.from(byId.values()).slice(0, 50);
          });
        }
        if (cloud.savedDuaIds.length > 0) {
          setSavedDuaIds((prev) => Array.from(new Set([...prev, ...cloud.savedDuaIds])));
        }
        if (cloud.reports.length > 0) {
          setReports((prev) => {
            const byId = new Map(prev.map((r) => [r.id, r]));
            for (const r of cloud.reports) byId.set(r.id, r);
            return Array.from(byId.values());
          });
        }
        if (cloud.suggestions.length > 0) {
          setSuggestions((prev) => {
            const byId = new Map(prev.map((s) => [s.id, s]));
            for (const s of cloud.suggestions) byId.set(s.id, s);
            return Array.from(byId.values());
          });
        }
      } catch {
        // Cloud sync errors are logged by handleFirestoreError; local state stays functional
      }
    });
    return () => unsub();
  }, []);

  // Navigation helpers
  const pushScreen = useCallback((screen: AppScreen) => {
    setNavStack((prev) => [...prev, screen]);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const switchTab = useCallback((tab: MainTab) => {
    setNavStack([{ type: 'tab', tab }]);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const goBack = useCallback(() => {
    setNavStack((prev) =>
      prev.length > 1 ? prev.slice(0, -1) : [{ type: 'tab', tab: 'home' }]
    );
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const activeMainTab: MainTab = useMemo(() => {
    for (let i = navStack.length - 1; i >= 0; i--) {
      const s = navStack[i];
      if (s.type === 'tab') return s.tab;
    }
    return 'home';
  }, [navStack]);

  // Actions
  const handleToggleFavorite = (product: Product) => {
    const exists = favoriteIds.includes(product.id);
    setFavoriteIds((prev) =>
      exists ? prev.filter((id) => id !== product.id) : [product.id, ...prev]
    );
    notify(exists ? `Removed ${product.name} from favorites` : `Saved ${product.name} to favorites`);
    if (user) {
      if (exists) {
        void removeFavoriteFromCloud(user.uid, product.id).catch(() => {});
      } else {
        void saveFavoriteToCloud(user.uid, product).catch(() => {});
      }
    }
  };

  const handleCreateList = (name: string, description: string, initialProductId?: string) => {
    const nowIso = new Date().toISOString();
    const newList: UserList = {
      id: `list_${Date.now()}`,
      name,
      description,
      productIds: initialProductId ? [initialProductId] : [],
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setLists((prev) => [newList, ...prev]);
    notify(`Created list "${name}"`);
    if (user) {
      void createListInCloud(user.uid, newList).catch(() => {});
    }
  };

  const handleAddToList = (listId: string, productId: string) => {
    let targetName = '';
    setLists((prev) =>
      prev.map((l) => {
        if (l.id !== listId) return l;
        targetName = l.name;
        if (l.productIds.includes(productId)) return l;
        const nextIds = [...l.productIds, productId];
        if (user) {
          void updateListInCloud(user.uid, listId, { productIds: nextIds }).catch(() => {});
        }
        return { ...l, productIds: nextIds, updatedAt: new Date().toISOString() };
      })
    );
    if (targetName) notify(`Added to "${targetName}"`);
  };

  const handleRemoveFromList = (listId: string, productId: string) => {
    setLists((prev) =>
      prev.map((l) => {
        if (l.id !== listId) return l;
        const nextIds = l.productIds.filter((id) => id !== productId);
        if (user) {
          void updateListInCloud(user.uid, listId, { productIds: nextIds }).catch(() => {});
        }
        return { ...l, productIds: nextIds, updatedAt: new Date().toISOString() };
      })
    );
    notify('Removed product from list');
  };

  const handleDeleteList = (listId: string) => {
    setLists((prev) => prev.filter((l) => l.id !== listId));
    notify('List deleted');
    if (user) {
      void deleteListInCloud(user.uid, listId).catch(() => {});
    }
  };

  const recordScan = (product: Product, scanType: 'barcode' | 'manual' | 'ingredients') => {
    const record: ScanRecord = {
      id: `scan_${Date.now()}`,
      productId: product.id,
      productName: product.name,
      brand: product.brand,
      barcode: product.barcode,
      status: product.status,
      scanType,
      scannedAt: new Date().toISOString(),
    };
    setScanHistory((prev) => [record, ...prev].slice(0, 50));
    if (user) {
      void saveScanRecordToCloud(user.uid, record).catch(() => {});
    }
  };

  const handleBarcodeLookup = async (
    rawCode: string,
    source: 'barcode' | 'manual'
  ) => {
    const code = rawCode.replace(/\D/g, '');
    setBarcodeError('');
    setBarcodeLoading(true);

    try {
      // 1. Check local catalog first
      const localMatch = allProducts.find(
        (p) => p.barcode.replace(/\D/g, '') === code
      );
      if (localMatch) {
        recordScan(localMatch, source);
        setManualBarcodeOpen(false);
        setBarcodeLoading(false);
        pushScreen({ type: 'product', productId: localMatch.id });
        return;
      }

      // 2. Fallback to live Open Food Facts proxy
      const resp = await fetch(`/api/barcode/${encodeURIComponent(code)}`);
      if (!resp.ok) {
        setBarcodeError(
          `Barcode ${code} was not found. Try a sample code like 038000138430 or scan the ingredients label.`
        );
        setBarcodeLoading(false);
        return;
      }
      const data = await resp.json();
      const analyzed = analyzeIngredientText(data.ingredientsText || '');
      const dynamicProduct: Product = {
        id: `off_${code}`,
        barcode: code,
        name: data.name || `Product ${code}`,
        brand: data.brand || 'Unknown Brand',
        status: data.ingredientsText ? analyzed.overallStatus : 'Unknown',
        scansCount: 1,
        category: data.category || 'Packaged Foods',
        manufacturedIn: data.manufacturedIn || 'Not specified',
        soldIn: Array.isArray(data.soldIn) && data.soldIn.length > 0 ? data.soldIn : ['International'],
        lastReviewDate: new Date().toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
        image: data.image || undefined,
        ratingReasons: data.ingredientsText
          ? analyzed.reasons
          : ['Product found via Open Food Facts, but full ingredients were not provided.'],
        ingredients: analyzed.ingredients,
      };

      setCustomProducts((prev) => [
        dynamicProduct,
        ...prev.filter((p) => p.id !== dynamicProduct.id),
      ]);
      recordScan(dynamicProduct, source);
      setManualBarcodeOpen(false);
      setBarcodeLoading(false);
      pushScreen({ type: 'product', productId: dynamicProduct.id });
    } catch {
      setBarcodeError('Network error checking barcode. Please try again.');
      setBarcodeLoading(false);
    }
  };

  const handleSaveScannedIngredients = (result: {
    productName: string;
    overallStatus: HalalStatus;
    summary: string;
    reasons: string[];
    ingredients: ProductIngredientRef[];
  }) => {
    const scannedProduct: Product = {
      id: `ing_${Date.now()}`,
      barcode: 'AI-LABEL-SCAN',
      name: result.productName || 'Scanned Ingredient Label',
      brand: 'Ingredient Scan',
      status: result.overallStatus,
      scansCount: 1,
      category: 'Scanned Labels',
      manufacturedIn: 'Label Scan',
      soldIn: ['Personal Scan'],
      lastReviewDate: new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      ratingReasons: result.reasons.length > 0 ? result.reasons : [result.summary],
      ingredients: result.ingredients,
    };
    setCustomProducts((prev) => [scannedProduct, ...prev]);
    recordScan(scannedProduct, 'ingredients');
    pushScreen({ type: 'product', productId: scannedProduct.id, initialTab: 'ingredients' });
    notify('Saved scanned product analysis');
  };

  const handleSubmitReport = (product: Product, reason: string, details: string) => {
    const rep: ProductReport = {
      id: `rep_${Date.now()}`,
      productId: product.id,
      productName: product.name,
      reason,
      details,
      status: 'Pending Review',
      createdAt: new Date().toISOString(),
    };
    setReports((prev) => [rep, ...prev]);
    notify('Thank you — your report has been submitted for review');
    if (user) {
      void saveReportToCloud(user.uid, rep).catch(() => {});
    }
  };

  const handleSubmitSuggestion = (input: {
    barcode: string;
    productName: string;
    brand: string;
    category: string;
    ingredientsText: string;
  }) => {
    const sug: ProductSuggestion = {
      id: `sug_${Date.now()}`,
      ...input,
      status: 'Submitted',
      createdAt: new Date().toISOString(),
    };
    setSuggestions((prev) => [sug, ...prev]);
    notify(`Submitted "${input.productName}" for Halal review`);
    if (user) {
      void saveSuggestionToCloud(user.uid, sug).catch(() => {});
    }
  };

  const handleToggleSaveDua = (dua: DuaItem) => {
    const exists = savedDuaIds.includes(dua.id);
    setSavedDuaIds((prev) =>
      exists ? prev.filter((id) => id !== dua.id) : [dua.id, ...prev]
    );
    notify(exists ? 'Removed from Saved Duas' : `Saved "${dua.title}"`);
    if (user) {
      if (exists) {
        void removeDuaBookmarkFromCloud(user.uid, dua.id).catch(() => {});
      } else {
        void saveDuaBookmarkToCloud(user.uid, dua).catch(() => {});
      }
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthLoading(true);
    try {
      const signedIn = await signInWithGoogle();
      setAuthModalOpen(false);
      notify(`Welcome, ${signedIn.displayName || signedIn.email}`);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Sign-in cancelled or unavailable in this frame.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
      notify('Signed out');
    } catch {
      notify('Could not sign out');
    }
  };

  const isFullscreenScanner = currentScreen.type === 'scanner';

  const renderMainContent = () => {
    switch (currentScreen.type) {
      case 'tab':
        if (currentScreen.tab === 'home') {
          return (
            <HomeView
              products={allProducts}
              ecodes={ECODES_DATA}
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
              onOpenProduct={(id) => pushScreen({ type: 'product', productId: id })}
              onOpenIngredient={(id) => pushScreen({ type: 'ingredient', ingredientId: id })}
              onOpenSearch={(q) => pushScreen({ type: 'search', initialQuery: q })}
              onOpenTrending={() => pushScreen({ type: 'trending' })}
              onOpenEcodes={() => pushScreen({ type: 'ecodes' })}
              onOpenFavorites={() => pushScreen({ type: 'favorites' })}
              onOpenScanner={(mode) => pushScreen({ type: 'scanner', mode })}
              onOpenManualBarcode={() => {
                setBarcodeError('');
                setManualBarcodeOpen(true);
              }}
              onOpenPaywall={() => setPaywallOpen(true)}
            />
          );
        }
        if (currentScreen.tab === 'tools') {
          return (
            <IslamicToolsHubView
              city={city}
              prayerSettings={prayerSettings}
              hijriAdjustment={hijriAdjustment}
              onOpenCityPicker={() => setCityPickerOpen(true)}
              onOpenPrayerTimes={() => pushScreen({ type: 'prayer_times' })}
              onOpenQibla={() => pushScreen({ type: 'qibla' })}
              onOpenTasbih={() => pushScreen({ type: 'tasbih' })}
              onOpenCalendar={() => pushScreen({ type: 'calendar' })}
              onOpenAllahNames={() => pushScreen({ type: 'allah_names' })}
              onOpenDuas={() => pushScreen({ type: 'duas' })}
            />
          );
        }
        if (currentScreen.tab === 'lists') {
          return (
            <MyListsView
              lists={lists}
              products={allProducts}
              onCreateList={(name, desc) => handleCreateList(name, desc)}
              onDeleteList={handleDeleteList}
              onOpenList={(listId) => pushScreen({ type: 'list_detail', listId })}
            />
          );
        }
        return (
          <MeProfileView
            user={user}
            isPro={isPro}
            languageCode={languageCode}
            favoritesCount={favoriteIds.length}
            suggestionsCount={suggestions.length}
            scansCount={scanHistory.length}
            reportsCount={reports.length}
            onOpenAuth={() => {
              setAuthError('');
              setAuthModalOpen(true);
            }}
            onSignOut={handleSignOut}
            onOpenPaywall={() => setPaywallOpen(true)}
            onOpenFavorites={() => pushScreen({ type: 'favorites' })}
            onOpenSuggestions={() => pushScreen({ type: 'suggestions' })}
            onOpenScanHistory={() => pushScreen({ type: 'scan_history' })}
            onOpenReports={() => pushScreen({ type: 'reports' })}
            onOpenLanguage={() => pushScreen({ type: 'language' })}
            onOpenNotifications={() => pushScreen({ type: 'notifications' })}
          />
        );

      case 'search':
        return (
          <SearchProductsView
            products={allProducts}
            favoriteIds={favoriteIds}
            initialQuery={currentScreen.initialQuery}
            onToggleFavorite={handleToggleFavorite}
            onOpenProduct={(id) => pushScreen({ type: 'product', productId: id })}
            onBack={goBack}
          />
        );

      case 'trending':
        return (
          <TrendingProductsView
            products={allProducts}
            favoriteIds={favoriteIds}
            onToggleFavorite={handleToggleFavorite}
            onOpenProduct={(id) => pushScreen({ type: 'product', productId: id })}
            onOpenSearch={() => pushScreen({ type: 'search' })}
            onBack={goBack}
          />
        );

      case 'ecodes':
        return (
          <ECodesCatalogView
            ecodes={ECODES_DATA}
            onOpenIngredient={(id) => pushScreen({ type: 'ingredient', ingredientId: id })}
            onBack={goBack}
          />
        );

      case 'product': {
        const product =
          allProducts.find((p) => p.id === currentScreen.productId) ?? allProducts[0];
        return (
          <ProductDetailView
            product={product}
            allProducts={allProducts}
            isFavorite={favoriteIds.includes(product.id)}
            lists={lists}
            initialTab={currentScreen.initialTab}
            onToggleFavorite={handleToggleFavorite}
            onOpenProduct={(id) => pushScreen({ type: 'product', productId: id })}
            onOpenIngredient={(id, fallbackName, fallbackStatus) =>
              pushScreen({
                type: 'ingredient',
                ingredientId: id,
                fallbackName,
                fallbackStatus,
              })
            }
            onAddToList={handleAddToList}
            onCreateListWithProduct={(name, pid) => handleCreateList(name, '', pid)}
            onSubmitReport={handleSubmitReport}
            onOpenPaywall={() => setPaywallOpen(true)}
            onBack={goBack}
            onNotify={notify}
          />
        );
      }

      case 'ingredient':
        return (
          <IngredientDetailView
            ingredientId={currentScreen.ingredientId}
            fallbackName={currentScreen.fallbackName}
            fallbackStatus={currentScreen.fallbackStatus}
            onBack={goBack}
          />
        );

      case 'scanner':
        return (
          <ScannerView
            initialMode={currentScreen.mode}
            products={allProducts}
            onBarcodeFound={handleBarcodeLookup}
            onOpenManualBarcode={() => {
              setBarcodeError('');
              setManualBarcodeOpen(true);
            }}
            onSaveScannedIngredients={handleSaveScannedIngredients}
            onClose={goBack}
          />
        );

      case 'prayer_times':
        return (
          <PrayerTimesView
            city={city}
            prayerSettings={prayerSettings}
            hijriAdjustment={hijriAdjustment}
            onOpenCityPicker={() => setCityPickerOpen(true)}
            onOpenSettings={() => pushScreen({ type: 'prayer_settings' })}
            onToggleNotifications={() => {
              setPrayerSettings((prev) => ({
                ...prev,
                notificationsEnabled: !prev.notificationsEnabled,
              }));
              notify('Prayer notifications enabled');
            }}
            onTogglePrayerAlert={(prayer) => {
              setPrayerSettings((prev) => ({
                ...prev,
                notificationsEnabled: true,
                prayerAlerts: {
                  ...prev.prayerAlerts,
                  [prayer]: !prev.prayerAlerts[prayer],
                },
              }));
            }}
            onBack={goBack}
          />
        );

      case 'prayer_settings':
        return (
          <PrayerSettingsView
            settings={prayerSettings}
            onUpdateSettings={setPrayerSettings}
            onBack={goBack}
            onNotify={notify}
          />
        );

      case 'qibla':
        return (
          <QiblaView
            city={city}
            onOpenCityPicker={() => setCityPickerOpen(true)}
            onBack={goBack}
            onNotify={notify}
          />
        );

      case 'tasbih':
        return (
          <TasbihView
            count={tasbihCount}
            target={tasbihTarget}
            presetId={tasbihPresetId}
            onIncrement={() => setTasbihCount((c) => c + 1)}
            onUndo={() => setTasbihCount((c) => Math.max(0, c - 1))}
            onReset={() => setTasbihCount(0)}
            onChangeTarget={(t) => setTasbihTarget(t)}
            onChangePreset={(id) => {
              setTasbihPresetId(id);
              setTasbihCount(0);
            }}
            onBack={goBack}
          />
        );

      case 'calendar':
        return (
          <IslamicCalendarView
            hijriAdjustment={hijriAdjustment}
            onChangeAdjustment={setHijriAdjustment}
            onBack={goBack}
            onNotify={notify}
          />
        );

      case 'allah_names':
        return (
          <AllahNamesGridView
            onSelectName={(num) => pushScreen({ type: 'allah_name_detail', number: num })}
            onBack={goBack}
            onNotify={notify}
          />
        );

      case 'allah_name_detail':
        return (
          <AllahNameDetailView
            number={currentScreen.number}
            onSelectNumber={(num) =>
              setNavStack((prev) => [
                ...prev.slice(0, -1),
                { type: 'allah_name_detail', number: num },
              ])
            }
            onBack={goBack}
            onNotify={notify}
          />
        );

      case 'duas':
        return (
          <DuasHubView
            savedDuaIds={savedDuaIds}
            onOpenCategory={(categoryId) => pushScreen({ type: 'dua_category', categoryId })}
            onOpenDua={(duaId) => pushScreen({ type: 'dua_detail', duaId })}
            onOpenSavedDuas={() => pushScreen({ type: 'saved_duas' })}
            onBack={goBack}
          />
        );

      case 'dua_category':
        return (
          <DuaCategoryView
            categoryId={currentScreen.categoryId}
            savedDuaIds={savedDuaIds}
            onToggleSaveDua={handleToggleSaveDua}
            onOpenDua={(duaId) => pushScreen({ type: 'dua_detail', duaId })}
            onBack={goBack}
            onNotify={notify}
          />
        );

      case 'dua_detail':
        return (
          <DuaDetailView
            duaId={currentScreen.duaId}
            isSaved={savedDuaIds.includes(currentScreen.duaId)}
            onToggleSave={handleToggleSaveDua}
            onOpenDua={(duaId) =>
              setNavStack((prev) => [...prev.slice(0, -1), { type: 'dua_detail', duaId }])
            }
            onBack={goBack}
            onNotify={notify}
          />
        );

      case 'saved_duas':
        return (
          <SavedDuasView
            savedDuaIds={savedDuaIds}
            onOpenDua={(duaId) => pushScreen({ type: 'dua_detail', duaId })}
            onToggleSave={handleToggleSaveDua}
            onBack={goBack}
          />
        );

      case 'favorites':
        return (
          <FavoritesView
            products={allProducts}
            favoriteIds={favoriteIds}
            onOpenProduct={(id) => pushScreen({ type: 'product', productId: id })}
            onToggleFavorite={handleToggleFavorite}
            onBack={goBack}
          />
        );

      case 'scan_history':
        return (
          <ScanHistoryView
            records={scanHistory}
            onOpenProduct={(id) => pushScreen({ type: 'product', productId: id })}
            onClearHistory={() => {
              setScanHistory([]);
              notify('Scan history cleared');
            }}
            onBack={goBack}
          />
        );

      case 'suggestions':
        return (
          <SuggestionsView
            suggestions={suggestions}
            onSubmitSuggestion={handleSubmitSuggestion}
            onBack={goBack}
          />
        );

      case 'reports':
        return <ReportsView reports={reports} onBack={goBack} />;

      case 'list_detail': {
        const list = lists.find((l) => l.id === currentScreen.listId);
        if (!list) {
          return (
            <MyListsView
              lists={lists}
              products={allProducts}
              onCreateList={(name, desc) => handleCreateList(name, desc)}
              onDeleteList={handleDeleteList}
              onOpenList={(listId) => pushScreen({ type: 'list_detail', listId })}
            />
          );
        }
        return (
          <ListDetailView
            list={list}
            products={allProducts}
            onOpenProduct={(id) => pushScreen({ type: 'product', productId: id })}
            onRemoveProduct={handleRemoveFromList}
            onDeleteList={handleDeleteList}
            onBack={goBack}
          />
        );
      }

      case 'language':
        return (
          <LanguageView
            selectedCode={languageCode}
            onSelectLanguage={(code) => {
              setLanguageCode(code);
              notify('Language preference updated');
            }}
            onBack={goBack}
          />
        );

      case 'notifications':
        return (
          <NotificationsView
            prayerEnabled={prayerSettings.notificationsEnabled}
            productUpdates={productUpdatesNotif}
            dailyDuaReminder={dailyDuaNotif}
            onTogglePrayer={() =>
              setPrayerSettings((prev) => ({
                ...prev,
                notificationsEnabled: !prev.notificationsEnabled,
              }))
            }
            onToggleProductUpdates={() => setProductUpdatesNotif((v) => !v)}
            onToggleDailyDua={() => setDailyDuaNotif((v) => !v)}
            onBack={goBack}
          />
        );
    }
  };

  const navItems: { id: MainTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
    { id: 'tools', label: 'Tools', icon: <Landmark className="w-5 h-5" /> },
    { id: 'lists', label: 'My Lists', icon: <ShoppingBag className="w-5 h-5" /> },
    { id: 'me', label: 'Me', icon: <UserIcon className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#141210] flex flex-col">
      {/* Top Navigation Bar */}
      {!isFullscreenScanner && (
        <header className="sticky top-0 z-30 bg-[#FAF8F4]/95 backdrop-blur-md border-b border-[#ECE7DE]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 lg:h-16 flex items-center justify-between gap-4">
            {/* Left: Brand Wordmark */}
            <button
              type="button"
              onClick={() => switchTab('home')}
              className="flex items-center gap-2 focus:outline-none shrink-0"
            >
              <span className="font-arabic text-2xl font-bold text-[#0A8A54] leading-none">
                حلال
              </span>
              <span className="text-lg font-extrabold tracking-tight text-[#141210]">
                Scanner
              </span>
            </button>

            {/* Center: Desktop Primary Navigation */}
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-1 bg-[#F2EDE4] p-1 rounded-2xl border border-[#E7E0D5]"
            >
              {navItems.map((item) => {
                const active = activeMainTab === item.id && currentScreen.type === 'tab';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => switchTab(item.id)}
                    data-testid={`desktop-nav-${item.id}`}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${
                      active
                        ? 'bg-white text-[#141210] shadow-xs'
                        : 'text-[#6F675E] hover:text-[#141210]'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Right: Ad Free + Desktop Scan CTA */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setPaywallOpen(true)}
                data-testid="ad-free-btn"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E5DFD3] text-xs font-bold text-[#2B2118] hover:bg-[#F3EFE8] transition-colors"
              >
                {isPro ? (
                  <>
                    <Crown className="w-3.5 h-3.5 text-[#D97706]" />
                    <span>Pro</span>
                  </>
                ) : (
                  <>
                    <Film className="w-3.5 h-3.5 text-[#2B2118]" />
                    <span>Ad Free</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => pushScreen({ type: 'scanner', mode: 'barcode' })}
                data-testid="desktop-scan-cta"
                className="hidden lg:inline-flex items-center gap-2 px-4 h-10 rounded-xl bg-[#2B2118] text-white text-sm font-semibold hover:bg-[#3F3124] transition-colors"
              >
                <ScanLine className="w-4 h-4" />
                <span>Scan Product</span>
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Main Content Container */}
      <main
        className={
          isFullscreenScanner
            ? 'flex-1'
            : 'flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24 lg:pb-12'
        }
      >
        {renderMainContent()}
      </main>

      {/* Mobile Bottom Navigation Bar + Floating Center Scan FAB */}
      {!isFullscreenScanner && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#ECE7DE] px-2 pb-[env(safe-area-inset-bottom)]"
        >
          <div className="max-w-md mx-auto h-[66px] grid grid-cols-5 items-center relative">
            {navItems.slice(0, 2).map((item) => {
              const active = activeMainTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTab(item.id)}
                  data-testid={`mobile-nav-${item.id}`}
                  className={`flex flex-col items-center justify-center gap-1 h-full relative ${
                    active ? 'text-[#141210]' : 'text-[#8A8277]'
                  }`}
                >
                  {active && (
                    <span className="absolute top-0 w-9 h-1 rounded-full bg-[#3D2B1E]" />
                  )}
                  {item.icon}
                  <span className={`text-[11px] ${active ? 'font-bold' : 'font-medium'}`}>
                    {item.label}
                  </span>
                </button>
              );
            })}

            {/* Center Elevated Floating Scan FAB */}
            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={() => pushScreen({ type: 'scanner', mode: 'barcode' })}
                data-testid="mobile-scan-fab"
                aria-label="Scan barcode or ingredients"
                className="scan-fab-gradient -mt-7 w-14 h-14 rounded-full text-white shadow-lg ring-4 ring-[#FAF8F4] flex items-center justify-center active:scale-95 transition-transform"
              >
                <ScanLine className="w-6 h-6" />
              </button>
            </div>

            {navItems.slice(2, 4).map((item) => {
              const active = activeMainTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTab(item.id)}
                  data-testid={`mobile-nav-${item.id}`}
                  className={`flex flex-col items-center justify-center gap-1 h-full relative ${
                    active ? 'text-[#141210]' : 'text-[#8A8277]'
                  }`}
                >
                  {active && (
                    <span className="absolute top-0 w-9 h-1 rounded-full bg-[#3D2B1E]" />
                  )}
                  {item.icon}
                  <span className={`text-[11px] ${active ? 'font-bold' : 'font-medium'}`}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Global Modals */}
      <ManualBarcodeModal
        open={manualBarcodeOpen}
        loading={barcodeLoading}
        error={barcodeError}
        onSubmit={(code) => void handleBarcodeLookup(code, 'manual')}
        onClose={() => {
          setManualBarcodeOpen(false);
          setBarcodeError('');
        }}
      />

      <CityPickerModal
        open={cityPickerOpen}
        selectedCity={city}
        onSelectCity={(c) => setCityId(c.id)}
        onClose={() => setCityPickerOpen(false)}
        onNotify={notify}
      />

      <PaywallModal
        open={paywallOpen}
        isPro={isPro}
        onActivatePro={(plan) => {
          setIsPro(true);
          setPaywallOpen(false);
          notify(`Halal Scanner Pro (${plan}) activated`);
        }}
        onCloseToFounderLetter={() => {
          setPaywallOpen(false);
          if (!isPro) setFounderLetterOpen(true);
        }}
      />

      <FounderLetterModal
        open={founderLetterOpen}
        onSupport={() => {
          setFounderLetterOpen(false);
          setPaywallOpen(true);
        }}
        onDismiss={() => setFounderLetterOpen(false)}
      />

      <AuthModal
        open={authModalOpen}
        loading={authLoading}
        error={authError}
        onGoogleSignIn={() => void handleGoogleSignIn()}
        onClose={() => setAuthModalOpen(false)}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-[#141210] text-white text-xs sm:text-sm font-semibold shadow-xl border border-white/10 max-w-[90vw] text-center"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <HalalScannerApp />
    </ErrorBoundary>
  );
}
