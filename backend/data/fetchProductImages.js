import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const productsPath = path.join(__dirname, 'products.json');
const outDir = path.resolve(__dirname, '../../frontend/public/images/products');
fs.mkdirSync(outDir, { recursive: true });

// Curated Wikimedia Commons / Unsplash direct image URLs matched to each product's type, color, and style
const IMAGE_MAP = {
  'cloth-001': 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=800&q=80',
  'cloth-002': 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80',
  'cloth-003': 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&q=80',
  'cloth-004': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80',
  'cloth-005': 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&q=80',
  'cloth-006': 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=800&q=80',
  'cloth-007': 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80',
  'cloth-008': 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800&q=80',
  'cloth-009': 'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?w=800&q=80',
  'cloth-010': 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800&q=80',
  'shoe-001': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80',
  'shoe-002': 'https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=800&q=80',
  'shoe-003': 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=800&q=80',
  'shoe-004': 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=800&q=80',
  'elec-001': 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800&q=80',
  'elec-002': 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&q=80',
  'elec-003': 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80',
  'elec-004': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80',
  'elec-005': 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80',
  'elec-006': 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80',
  'elec-007': 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=800&q=80',
  'comp-002': 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&q=80',
  'comp-003': 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80',
  'comp-004': 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80',
  'off-001': 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=800&q=80',
  'off-002': 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=800&q=80',
  'off-003': 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=800&q=80',
  'off-004': 'https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=800&q=80',
  'book-001': 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&q=80',
  'book-002': 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&q=80',
  'book-003': 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=800&q=80',
  'book-004': 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&q=80',
  'home-001': 'https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=800&q=80',
  'home-002': 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800&q=80',
  'home-003': 'https://images.unsplash.com/photo-1550985616-10810253b84d?w=800&q=80',
  'home-004': 'https://images.unsplash.com/photo-1584990347449-a2d4c2c044c9?w=800&q=80',
  'home-005': 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&q=80',
  'home-006': 'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=800&q=80',
  'groc-001': 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800&q=80',
  'groc-002': 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=800&q=80',
  'groc-003': 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=800&q=80',
  'groc-004': 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800&q=80'
};

async function run() {
  const products = JSON.parse(fs.readFileSync(productsPath, 'utf-8'));
  let downloaded = 0;

  for (const p of products) {
    const url = IMAGE_MAP[p.id];
    if (!url) continue;

    const dest = path.join(outDir, `${p.id}.jpg`);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(dest, buf);
      p.imageUrl = `/images/products/${p.id}.jpg`;
      downloaded++;
    } catch (err) {
      console.error(`Failed ${p.id}:`, err.message);
    }
  }

  fs.writeFileSync(productsPath, JSON.stringify(products, null, 2));
  console.log(`Downloaded ${downloaded} local product images.`);
}

run();
