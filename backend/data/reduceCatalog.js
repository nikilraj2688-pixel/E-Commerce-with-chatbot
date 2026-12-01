import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const productsPath = path.join(__dirname, 'products.json');
const imagesDir = path.resolve(__dirname, '../../frontend/public/images/products');

const KEEP_IDS = new Set([
  // Clothing & Accessories (8)
  'cloth-001', 'cloth-002', 'cloth-003', 'cloth-004', 'cloth-005', 'cloth-006', 'cloth-007', 'cloth-008',
  // Electronics (3)
  'elec-001', 'elec-003', 'elec-004',
  // Computers & Accessories (3)
  'elec-005', 'comp-002', 'comp-003',
  // Home & Kitchen (2)
  'home-002', 'home-004',
  // Appliances (3)
  'home-001', 'app-002', 'app-003',
  // Beauty & Personal Care (2)
  'beau-001', 'beau-003',
  // Books (2)
  'book-001', 'book-002',
  // Shoes & Handbags (3)
  'shoe-001', 'shoe-002', 'shoe-004',
  // Sports, Fitness & Outdoors (2)
  'sprt-003', 'sprt-004',
  // Toys & Games (2)
  'toy-001', 'toy-002',
  // Baby Products (2)
  'baby-001', 'baby-002',
  // Grocery & Gourmet Foods (2)
  'groc-002', 'groc-004',
  // Car & Motorbike (2)
  'car-001', 'car-002',
  // Pet Supplies (2)
  'pet-001', 'pet-003',
  // Office Products (2)
  'off-001', 'off-002',
  // Watches & Jewellery (2)
  'watch-001', 'watch-003',
  // Garden & Outdoors (2)
  'gard-001', 'gard-003',
  // Musical Instruments (2)
  'mus-001', 'mus-003',
  // Video Games (2)
  'game-001', 'game-002',
  // Tools & Home Improvement (2)
  'home-003', 'tool-002'
]);

const products = JSON.parse(fs.readFileSync(productsPath, 'utf-8'));
const kept = products.filter((p) => KEEP_IDS.has(p.id));
const removed = products.filter((p) => !KEEP_IDS.has(p.id));

fs.writeFileSync(productsPath, JSON.stringify(kept, null, 2));

let deletedImages = 0;
for (const p of removed) {
  const imgFile = path.join(imagesDir, `${p.id}.jpg`);
  if (fs.existsSync(imgFile)) {
    fs.unlinkSync(imgFile);
    deletedImages++;
  }
}

console.log(`Kept: ${kept.length}, Removed: ${removed.length}, Deleted orphaned images: ${deletedImages}`);
