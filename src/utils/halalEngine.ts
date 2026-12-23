import type { HalalStatus, IngredientDetail, Product, ProductIngredientRef } from '../types';
import { ECODES_DATA } from '../data/ecodes';

export interface ProductSearchFilters {
  query?: string;
  category?: string;
  brand?: string;
  country?: string;
  status?: HalalStatus | 'All';
}

export interface IngredientScanAnalysis {
  overallStatus: HalalStatus;
  summary: string;
  ingredients: ProductIngredientRef[];
  reasons: string[];
}

/**
 * Validates a manually typed barcode (EAN-8, UPC-A, EAN-13, ITF-14, etc.).
 * Returns trimmed digits or an error message if invalid.
 */
export function validateBarcode(raw: string): { valid: boolean; normalized: string; error?: string } {
  const trimmed = raw.trim().replace(/[\s-]+/g, '');
  if (!trimmed) {
    return { valid: false, normalized: '', error: 'Please enter a barcode number.' };
  }
  if (!/^\d+$/.test(trimmed)) {
    return { valid: false, normalized: '', error: 'Barcode must contain numbers only.' };
  }
  if (trimmed.length < 6 || trimmed.length > 18) {
    return { valid: false, normalized: '', error: 'Enter a valid barcode between 6 and 18 digits.' };
  }
  return { valid: true, normalized: trimmed };
}

/**
 * Finds a product by barcode, handling leading-zero variations between UPC-A (12) and EAN-13 (13).
 */
export function findProductByBarcode(products: Product[], barcode: string): Product | undefined {
  const norm = barcode.trim().replace(/[\s-]+/g, '');
  if (!norm) return undefined;
  const stripped = norm.replace(/^0+/, '');
  return products.find((p) => {
    const pNorm = p.barcode.trim().replace(/[\s-]+/g, '');
    return pNorm === norm || pNorm.replace(/^0+/, '') === stripped;
  });
}

/**
 * Filters products by search query, category, brand, country of origin, and Halal status.
 */
export function filterProducts(products: Product[], filters: ProductSearchFilters): Product[] {
  const q = (filters.query ?? '').trim().toLowerCase();
  const cat = (filters.category ?? '').trim().toLowerCase();
  const brand = (filters.brand ?? '').trim().toLowerCase();
  const country = (filters.country ?? '').trim().toLowerCase();
  const status = filters.status ?? 'All';

  return products.filter((p) => {
    if (status !== 'All' && p.status !== status) return false;
    if (cat && cat !== 'all' && !p.category.toLowerCase().includes(cat)) return false;
    if (brand && !p.brand.toLowerCase().includes(brand)) return false;
    if (country) {
      const matchMfg = p.manufacturedIn.toLowerCase().includes(country);
      const matchSold = p.soldIn.some((c) => c.toLowerCase().includes(country));
      if (!matchMfg && !matchSold) return false;
    }
    if (q) {
      const hay = `${p.name} ${p.brand} ${p.category} ${p.barcode}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

/**
 * Returns same-category Halal alternatives (never includes Haram, Mushbooh, or the product itself).
 */
export function getHalalAlternatives(products: Product[], product: Product): Product[] {
  const explicitIds = product.alternativeIds ?? [];
  const explicit = explicitIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p && p.id !== product.id && p.status === 'Halal'));

  const sameCat = products.filter(
    (p) =>
      p.id !== product.id &&
      p.status === 'Halal' &&
      p.category.toLowerCase() === product.category.toLowerCase() &&
      !explicit.some((e) => e.id === p.id)
  );

  const combined = [...explicit, ...sameCat];
  if (combined.length > 0) return combined.slice(0, 4);

  return products
    .filter((p) => p.id !== product.id && p.status === 'Halal')
    .sort((a, b) => b.scansCount - a.scansCount)
    .slice(0, 4);
}

const KNOWN_HARAM_KEYWORDS = [
  'pork',
  'lard',
  'bacon',
  'ham',
  'porcine',
  'gelatin',
  'gelatine',
  'e441',
  'carmine',
  'cochineal',
  'e120',
  'caseinate',
  'ethanol',
  'alcohol',
  'wine',
  'rum',
  'liqueur',
  'brandy',
  'beer',
  'pepsin',
];

const KNOWN_MUSHBOOH_KEYWORDS = [
  'whey',
  'rennet',
  'enzymes',
  'enzyme',
  'e471',
  'e472',
  'e472a',
  'mono and diglycerides',
  'mono- and diglycerides',
  'disodium inosinate',
  'e631',
  'glycerin',
  'glycerol',
  'e422',
  'l-cysteine',
  'e920',
  'shellac',
  'e904',
  'natural flavor',
  'natural flavour',
  'vanilla extract',
  'shortening',
  'e929',
  'magnesium stearate',
];

function matchECode(token: string): IngredientDetail | undefined {
  const lower = token.toLowerCase();
  return ECODES_DATA.find((e) => {
    if (e.code && lower.includes(e.code.toLowerCase())) return true;
    if (lower.includes(e.name.toLowerCase())) return true;
    return e.aliases?.some((a) => lower.includes(a.toLowerCase()));
  });
}

/**
 * Deterministic ingredient list analyzer: parses comma/semicolon-separated labels
 * and determines overall Halal / Mushbooh / Haram / Unknown verdict.
 */
export function analyzeIngredientText(rawText: string): IngredientScanAnalysis {
  const cleaned = rawText
    .replace(/^ingredients\s*:\s*/i, '')
    .replace(/\([^)]*\)/g, (m) => `, ${m.slice(1, -1)}, `)
    .trim();

  if (!cleaned) {
    return {
      overallStatus: 'Unknown',
      summary: 'No ingredients were provided to analyze.',
      ingredients: [],
      reasons: ['Enter or scan a readable ingredient label.'],
    };
  }

  const tokens = cleaned
    .split(/[,;\n•]+/)
    .map((t) => t.replace(/\.$/, '').trim())
    .filter((t) => t.length >= 2);

  if (tokens.length === 0) {
    return {
      overallStatus: 'Unknown',
      summary: 'Could not extract individual ingredients.',
      ingredients: [],
      reasons: ['Try separating ingredients with commas.'],
    };
  }

  const seen = new Set<string>();
  const ingredients: ProductIngredientRef[] = [];

  for (const token of tokens) {
    const key = token.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const ecode = matchECode(token);
    if (ecode) {
      ingredients.push({
        name: token,
        status: ecode.status,
        ingredientId: ecode.id,
      });
      continue;
    }

    if (KNOWN_HARAM_KEYWORDS.some((kw) => key.includes(kw))) {
      ingredients.push({ name: token, status: 'Haram' });
    } else if (KNOWN_MUSHBOOH_KEYWORDS.some((kw) => key.includes(kw))) {
      ingredients.push({ name: token, status: 'Mushbooh' });
    } else {
      ingredients.push({ name: token, status: 'Halal' });
    }
  }

  const haramList = ingredients.filter((i) => i.status === 'Haram');
  const mushboohList = ingredients.filter((i) => i.status === 'Mushbooh');

  if (haramList.length > 0) {
    return {
      overallStatus: 'Haram',
      summary: `Flagged Haram due to ${haramList.map((i) => i.name).join(', ')}.`,
      ingredients,
      reasons: [
        `Contains prohibited ingredient(s): ${haramList.map((i) => i.name).join(', ')}.`,
        ...(mushboohList.length > 0
          ? [`Also contains doubtful additive(s): ${mushboohList.map((i) => i.name).join(', ')}.`]
          : []),
      ],
    };
  }

  if (mushboohList.length > 0) {
    return {
      overallStatus: 'Mushbooh',
      summary: `Marked Mushbooh (Doubtful) — verify sourcing of ${mushboohList.map((i) => i.name).join(', ')}.`,
      ingredients,
      reasons: [
        `Contains ingredient(s) that may be animal- or alcohol-derived: ${mushboohList.map((i) => i.name).join(', ')}.`,
        'Check packaging for a recognized Halal certification mark or contact the manufacturer.',
      ],
    };
  }

  return {
    overallStatus: 'Halal',
    summary: `All ${ingredients.length} scanned ingredients appear Halal suitable.`,
    ingredients,
    reasons: [
      'No known Haram or doubtful animal/alcohol additives were detected.',
      'All detected ingredients meet standard Halal suitability criteria.',
    ],
  };
}
