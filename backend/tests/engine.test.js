import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { normalizeText } from '../engine/normalizer.js';
import { createSpellCorrector } from '../engine/spellCorrector.js';
import { classifyIntent } from '../engine/intentClassifier.js';
import { createEntityExtractor } from '../engine/entityExtractor.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const products = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/products.json'), 'utf-8'));

const spellCorrector = createSpellCorrector(products);
const entityExtractor = createEntityExtractor(products);

describe('Phase 2: NLP Engine', () => {
  describe('Normalizer', () => {
    it('normalizes currency formats like ₹1,500, rs 1500, and 1.5k', () => {
      expect(normalizeText('under ₹1,500')).toBe('under 1500');
      expect(normalizeText('below Rs. 1,000')).toBe('below 1000');
      expect(normalizeText('phone under 15k')).toBe('phone under 15000');
      expect(normalizeText('under 1.5k')).toBe('under 1500');
    });

    it('standardizes measurement units', () => {
      expect(normalizeText('38" chest')).toBe('38 inch chest');
      expect(normalizeText('38in chest')).toBe('38 inch chest');
      expect(normalizeText('97 cm')).toBe('97 cm');
    });
  });

  describe('Spell Corrector & Synonym Expander', () => {
    it('corrects common typos and expands synonyms', () => {
      expect(spellCorrector.correctAndExpand(normalizeText('wat colurs avilable'))).toBe('what colors available');
      expect(spellCorrector.correctAndExpand(normalizeText('shw me blak shirts'))).toBe('show me black shirts');
      expect(spellCorrector.correctAndExpand(normalizeText('cotton kurthi'))).toBe('cotton kurti');
      expect(spellCorrector.correctAndExpand(normalizeText('black tee'))).toBe('black t-shirt');
      expect(spellCorrector.correctAndExpand(normalizeText('samsung mobile'))).toBe('samsung phone');
    });
  });

  describe('Intent Classifier', () => {
    it('classifies core intents accurately', () => {
      expect(classifyIntent('hello').intent).toBe('greeting');
      expect(classifyIntent('show me black shirts').intent).toBe('product_search');
      expect(classifyIntent('what colors are available').intent).toBe('color_options');
      expect(classifyIntent('is red available in m').intent).toBe('availability');
      expect(classifyIntent('add it to cart').intent).toBe('cart_add');
      expect(classifyIntent('show my cart').intent).toBe('cart_view');
      expect(classifyIntent('size chart').intent).toBe('size_chart');
      expect(classifyIntent('i am 38 inch chest which size should i buy').intent).toBe('size_recommendation');
      expect(classifyIntent('asdfghjkl qwerty').intent).toBe('unknown');
    });
  });

  describe('Entity Extractor', () => {
    it('extracts price limits, ranges, colors, sizes, RAM, and references', () => {
      const e1 = entityExtractor.extractEntities('find a phone under 15000');
      expect(e1.subcategory).toBe('phone');
      expect(e1.priceLimit).toBe(15000);

      const e2 = entityExtractor.extractEntities('between 500 and 1500');
      expect(e2.priceRange).toEqual({ min: 500, max: 1500 });

      const e3 = entityExtractor.extractEntities('phones with 8gb ram');
      expect(e3.ram).toBe('8GB');

      const e4 = entityExtractor.extractEntities('is red available in m');
      expect(e4.color).toBe('Red');
      expect(e4.size).toBe('M');

      const e5 = entityExtractor.extractEntities('show me the second one');
      expect(e5.reference).toBe('second');
    });
  });
});
