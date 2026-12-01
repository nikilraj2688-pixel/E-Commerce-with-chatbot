import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const productsPath = path.join(__dirname, 'products.json');

export const VALID_CATEGORIES = [
  'Electronics',
  'Clothing & Accessories',
  'Computers & Accessories',
  'Home & Kitchen',
  'Appliances',
  'Beauty & Personal Care',
  'Books',
  'Shoes & Handbags',
  'Sports, Fitness & Outdoors',
  'Toys & Games',
  'Baby Products',
  'Grocery & Gourmet Foods',
  'Car & Motorbike',
  'Pet Supplies',
  'Office Products',
  'Watches & Jewellery',
  'Garden & Outdoors',
  'Musical Instruments',
  'Video Games',
  'Tools & Home Improvement'
];

const REQUIRED_FIELDS = [
  'id', 'title', 'brand', 'category', 'subcategory',
  'price', 'originalPrice', 'discount', 'rating', 'reviewCount',
  'description', 'features', 'colors', 'sizes', 'stockStatus',
  'prime', 'deliveryEstimate', 'returnPolicy', 'seller',
  'keywords', 'synonyms', 'imageUrl'
];

export function validateProducts(products) {
  const errors = [];
  const ids = new Set();
  const categoryCounts = Object.fromEntries(VALID_CATEGORIES.map((c) => [c, 0]));

  if (!Array.isArray(products) || products.length < 46) {
    errors.push(`Expected at least 46 products, found ${Array.isArray(products) ? products.length : 'non-array'}`);
    return { valid: false, errors, stats: {} };
  }

  let outOfStockCount = 0;
  let missingOptionalCount = 0;
  let outOfStockVariantCount = 0;

  for (const p of products) {
    if (ids.has(p.id)) errors.push(`Duplicate product id: ${p.id}`);
    ids.add(p.id);

    for (const field of REQUIRED_FIELDS) {
      if (p[field] === undefined) {
        errors.push(`Product ${p.id} missing required field: ${field}`);
      }
    }

    if (!VALID_CATEGORIES.includes(p.category)) {
      errors.push(`Product ${p.id} has invalid category: ${p.category}`);
    } else {
      categoryCounts[p.category]++;
    }

    if (p.price > p.originalPrice) {
      errors.push(`Product ${p.id} price (${p.price}) > originalPrice (${p.originalPrice})`);
    }
    const expectedDiscount = Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100);
    if (Math.abs(p.discount - expectedDiscount) > 2) {
      errors.push(`Product ${p.id} discount (${p.discount}%) inconsistent with expected (${expectedDiscount}%)`);
    }

    if (p.stockStatus === 'out_of_stock' || p.inStock === false) outOfStockCount++;
    if (!p.warranty || !p.material) missingOptionalCount++;

    if (p.variants) {
      for (const color of Object.keys(p.variants)) {
        for (const size of Object.keys(p.variants[color])) {
          if (!p.variants[color][size].inStock) outOfStockVariantCount++;
        }
      }
    }
  }

  for (const [cat, count] of Object.entries(categoryCounts)) {
    if (count < 2) errors.push(`Category "${cat}" has only ${count} products (expected >= 2)`);
  }

  if (outOfStockCount < 4) errors.push(`Expected >= 4 out-of-stock products, found ${outOfStockCount}`);
  if (missingOptionalCount < 3) errors.push(`Expected >= 3 products with missing optional field, found ${missingOptionalCount}`);
  if (outOfStockVariantCount < 2) errors.push(`Expected >= 2 out-of-stock color-size variants, found ${outOfStockVariantCount}`);

  return {
    valid: errors.length === 0,
    errors,
    stats: {
      total: products.length,
      categories: Object.keys(categoryCounts).length,
      outOfStockCount,
      missingOptionalCount,
      outOfStockVariantCount,
      categoryCounts
    }
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const raw = fs.readFileSync(productsPath, 'utf-8');
  const products = JSON.parse(raw);
  const result = validateProducts(products);
  if (result.valid) {
    console.log('✅ products.json is valid!', result.stats);
  } else {
    console.error('❌ products.json validation failed:', result.errors);
    process.exit(1);
  }
}
