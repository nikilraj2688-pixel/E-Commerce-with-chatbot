import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { validateProducts, VALID_CATEGORIES } from '../data/validateProducts.js';
import { createChatPipeline } from '../engine/chatPipeline.js';
import { clearSession } from '../engine/contextManager.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const products = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/products.json'), 'utf-8'));
const pipeline = createChatPipeline(products);

describe('20-Category Catalog & Chatbot Tests', () => {
  const sid = 'test-20cat';

  beforeEach(() => {
    clearSession(sid);
  });

  it('validates products.json across all 20 categories', () => {
    const res = validateProducts(products);
    expect(res.valid).toBe(true);
    expect(res.stats.categories).toBe(20);
    expect(res.stats.total).toBeGreaterThanOrEqual(46);
  });

  it('lists all 20 categories when asked "what categories do you have?"', () => {
    const res = pipeline.processMessage(sid, 'what categories do you have?');
    expect(res.intent).toBe('list_categories');
    expect(res.reply).toContain('20 categories');
    expect(res.quickReplies.length).toBeGreaterThan(0);
  });

  it('searches across all 20 categories', () => {
    for (const cat of VALID_CATEGORIES) {
      const res = pipeline.processMessage(sid, `show me ${cat}`);
      expect(res.intent).toBe('product_search');
      expect(res.payload.type).toBe('products');
      expect(res.payload.data.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('handles typos and specs like "sho me fridgs under 30000" and "1.5 ton AC"', () => {
    const r1 = pipeline.processMessage(sid, 'sho me fridgs under 30000');
    expect(r1.intent).toBe('product_search');
    expect(r1.payload.data.some((p) => p.id === 'app-002')).toBe(true);

    const r2 = pipeline.processMessage(sid, 'show me 1.5 ton AC');
    expect(r2.intent).toBe('product_search');
    expect(r2.payload.data.some((p) => p.id === 'app-003')).toBe(true);
  });

  it('adds non-sized product directly to cart without asking for size', () => {
    const r = pipeline.processMessage(sid, 'Add Logitech MX Master 3S Wireless Mouse to cart');
    expect(r.intent).toBe('cart_add');
    expect(r.payload.type).toBe('cart');
    expect(r.payload.data.items.length).toBe(1);
  });

  it('rejects out-of-stock product add-to-cart', () => {
    const r = pipeline.processMessage(sid, 'Add Hero Sprint 26T Mountain Bicycle to cart');
    expect(r.reply).toContain('out of stock');
  });
});
