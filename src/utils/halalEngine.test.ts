import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeIngredientText,
  filterProducts,
  findProductByBarcode,
  getHalalAlternatives,
  validateBarcode,
} from './halalEngine';
import { SEED_PRODUCTS } from '../data/products';

test('validateBarcode rejects empty, alphabetic, and too-short barcodes', () => {
  assert.equal(validateBarcode('').valid, false);
  assert.equal(validateBarcode('abc12345').valid, false);
  assert.equal(validateBarcode('123').valid, false);
  const ok = validateBarcode('038000-138430');
  assert.equal(ok.valid, true);
  assert.equal(ok.normalized, '038000138430');
});

test('findProductByBarcode matches exact and leading-zero UPC/EAN codes', () => {
  const prince = findProductByBarcode(SEED_PRODUCTS, '7622210449283');
  assert.equal(prince?.id, 'lu-prince-chocolate');
  assert.equal(prince?.status, 'Halal');

  const pringles = findProductByBarcode(SEED_PRODUCTS, '38000138430');
  assert.equal(pringles?.id, 'pringles-sour-cream-onion');
  assert.equal(pringles?.status, 'Haram');
});

test('filterProducts supports query, category, brand, country, and status filters', () => {
  const kitkats = filterProducts(SEED_PRODUCTS, { query: 'kitkat' });
  assert.ok(kitkats.length >= 2);

  const haramOnly = filterProducts(SEED_PRODUCTS, { status: 'Haram' });
  assert.ok(haramOnly.length >= 2);
  assert.ok(haramOnly.every((p) => p.status === 'Haram'));

  const malaysiaBiscuits = filterProducts(SEED_PRODUCTS, {
    category: 'Biscuits',
    country: 'Malaysia',
  });
  assert.equal(malaysiaBiscuits.length, 1);
  assert.equal(malaysiaBiscuits[0].id, 'hup-seng-cream-crackers');
});

test('getHalalAlternatives returns only Halal products and never self or Haram items', () => {
  const pringles = SEED_PRODUCTS.find((p) => p.id === 'pringles-sour-cream-onion')!;
  const alts = getHalalAlternatives(SEED_PRODUCTS, pringles);
  assert.ok(alts.length > 0);
  assert.ok(alts.every((a) => a.status === 'Halal' && a.id !== pringles.id));
  assert.equal(alts[0].id, 'lays-classic-chips');
});

test('analyzeIngredientText detects Haram, Mushbooh, and Halal ingredient labels accurately', () => {
  const haramResult = analyzeIngredientText('Sugar, Corn Syrup, Pork Gelatin, Citric Acid');
  assert.equal(haramResult.overallStatus, 'Haram');

  const mushboohResult = analyzeIngredientText('Wheat Flour, Sugar, E471, Whey Powder, Salt');
  assert.equal(mushboohResult.overallStatus, 'Mushbooh');

  const halalResult = analyzeIngredientText('Potatoes, Sunflower Oil, Sea Salt, Citric Acid');
  assert.equal(halalResult.overallStatus, 'Halal');
  assert.equal(halalResult.ingredients.length, 4);
});
