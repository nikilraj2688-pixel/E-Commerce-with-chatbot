import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const productsPath = path.join(__dirname, 'products.json');
const publicDir = path.resolve(__dirname, '../../frontend/public');
const needsImagePath = path.resolve(__dirname, '../../needs-image.md');

export function validateImages(products) {
  const errors = [];
  const seenFiles = new Map();
  const placeholderIds = [];
  let localImageCount = 0;

  let needsImageContent = '';
  if (fs.existsSync(needsImagePath)) {
    needsImageContent = fs.readFileSync(needsImagePath, 'utf-8');
  }

  for (const p of products) {
    const imgPath = p.imageUrl || p.image;
    if (!imgPath || typeof imgPath !== 'string') {
      errors.push(`Product ${p.id} missing imageUrl`);
      continue;
    }

    if (imgPath.startsWith('http://') || imgPath.startsWith('https://')) {
      errors.push(`Product ${p.id} uses external hotlink: ${imgPath}`);
      continue;
    }

    const rel = imgPath.startsWith('/') ? imgPath.slice(1) : imgPath;
    const fullPath = path.join(publicDir, rel);
    if (!fs.existsSync(fullPath)) {
      errors.push(`Product ${p.id} image file does not exist: ${fullPath}`);
      continue;
    }

    if (rel === 'images/placeholder.svg') {
      placeholderIds.push(p.id);
      if (!needsImageContent.includes(p.id)) {
        errors.push(`Product ${p.id} uses placeholder but is not listed in needs-image.md`);
      }
    } else {
      const stat = fs.statSync(fullPath);
      if (stat.size < 5120) {
        errors.push(`Product ${p.id} image file ${rel} is too small (${stat.size} bytes < 5KB)`);
      }
      localImageCount++;
      if (seenFiles.has(rel)) {
        errors.push(`Duplicate image file ${rel} shared by ${seenFiles.get(rel)} and ${p.id}`);
      } else {
        seenFiles.set(rel, p.id);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    stats: {
      total: products.length,
      localImageCount,
      placeholderCount: placeholderIds.length,
      placeholderIds
    }
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const products = JSON.parse(fs.readFileSync(productsPath, 'utf-8'));
  const result = validateImages(products);
  console.log('Image Stats:', result.stats);
  if (result.valid) {
    console.log('✅ All product images valid!');
  } else {
    console.error('❌ Image validation failed:', result.errors);
    process.exit(1);
  }
}
