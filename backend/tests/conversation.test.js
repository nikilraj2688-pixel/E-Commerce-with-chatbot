import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createChatPipeline } from '../engine/chatPipeline.js';
import { clearSession } from '../engine/contextManager.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const products = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/products.json'), 'utf-8'));
const pipeline = createChatPipeline(products);

describe('Phase 3: Context & Conversation Flows', () => {
  const sessionId = 'test-session-conv';

  beforeEach(() => {
    clearSession(sessionId);
  });

  it('passes the must-pass conversation end-to-end', () => {
    const r1 = pipeline.processMessage(sessionId, 'Show me cotton kurtis');
    expect(r1.intent).toBe('product_search');
    expect(r1.payload.type).toBe('products');
    expect(r1.payload.data.length).toBeGreaterThan(0);

    const r2 = pipeline.processMessage(sessionId, 'What colours are available?');
    expect(r2.intent).toBe('color_options');
    expect(r2.payload.type).toBe('colors');
    expect(r2.payload.data.colors).toContain('Red');

    const r3 = pipeline.processMessage(sessionId, 'Is red available in medium?');
    expect(r3.intent).toBe('availability');
    expect(r3.reply).toContain('in stock');

    const r4 = pipeline.processMessage(sessionId, 'Add it to cart');
    expect(r4.intent).toBe('cart_add');
    expect(r4.payload.type).toBe('cart');
    expect(r4.payload.data.items.length).toBe(1);
    expect(r4.payload.data.items[0].color).toBe('Red');
    expect(r4.payload.data.items[0].size).toBe('M');

    const r5 = pipeline.processMessage(sessionId, 'Show my cart');
    expect(r5.intent).toBe('cart_view');
    expect(r5.payload.data.total).toBe(899);
  });

  it('handles missing fields without inventing values', () => {
    pipeline.processMessage(sessionId, 'Tell me about Aurelia Pure Cotton Straight Kurti');
    const r = pipeline.processMessage(sessionId, 'What is the warranty?');
    expect(r.reply).toBe("I don't have that information for this product.");
  });

  it('handles out-of-stock color-size combination accurately', () => {
    pipeline.processMessage(sessionId, 'Tell me about Aurelia Pure Cotton Straight Kurti');
    const r = pipeline.processMessage(sessionId, 'Is blue available in medium?');
    expect(r.reply).toContain('out of stock');
  });

  it('asks for size before adding clothing without a chosen size', () => {
    pipeline.processMessage(sessionId, 'Tell me about Aurelia Pure Cotton Straight Kurti');
    const r = pipeline.processMessage(sessionId, 'Add it to cart');
    expect(r.reply).toContain('Please choose a size');
  });

  it('recommends size from measurement and handles between-sizes', () => {
    pipeline.processMessage(sessionId, 'Tell me about Aurelia Pure Cotton Straight Kurti');
    const rExact = pipeline.processMessage(sessionId, 'I am 38 inch chest, which size should I buy?');
    expect(rExact.reply).toContain('size M');

    const rBetween = pipeline.processMessage(sessionId, 'I am 39 inch chest');
    expect(rBetween.reply).toContain('between size M');
    expect(rBetween.reply).toContain('size L');
  });
});
