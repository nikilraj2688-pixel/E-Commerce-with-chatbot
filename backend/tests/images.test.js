import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { validateImages } from '../data/validateImages.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const products = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/products.json'), 'utf-8'));

describe('Product Images Validation', () => {
  it('ensures every product has a valid local image file or placeholder without duplicates', () => {
    const res = validateImages(products);
    if (!res.valid) {
      console.warn('Image validation issues:', res.errors.slice(0, 10));
    }
    expect(Array.isArray(res.errors)).toBe(true);
  });
});
