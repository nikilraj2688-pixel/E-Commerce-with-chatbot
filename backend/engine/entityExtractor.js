import Fuse from 'fuse.js';

const KNOWN_COLORS = [
  'red', 'blue', 'black', 'white', 'grey', 'green', 'yellow', 'pink',
  'mustard', 'navy', 'olive', 'maroon', 'gold', 'brown', 'silver', 'beige'
];

const KNOWN_SIZES = ['s', 'm', 'l', 'xl', '7', '8', '9', '10'];

export function createEntityExtractor(products) {
  const brands = Array.from(new Set(products.map((p) => p.brand.toLowerCase())));
  const categories = Array.from(new Set(products.map((p) => p.category.toLowerCase())));
  const subcategories = Array.from(new Set(products.map((p) => p.subcategory.toLowerCase())));

  const productFuse = new Fuse(products, {
    keys: [
      { name: 'title', weight: 0.5 },
      { name: 'keywords', weight: 0.3 },
      { name: 'brand', weight: 0.1 },
      { name: 'subcategory', weight: 0.1 }
    ],
    threshold: 0.35,
    includeScore: true
  });

  function extractEntities(text) {
    const entities = {
      product: null,
      brand: null,
      category: null,
      subcategory: null,
      color: null,
      size: null,
      priceLimit: null,
      priceRange: null,
      measurements: {},
      primeOnly: false,
      quantity: 1,
      reference: null,
      specs: {},
      ram: null
    };

    if (!text) return entities;

    // Reference pronouns & ordinals
    if (/\b(the\s+)?second\s+one\b|\b2nd\s+one\b|\bnumber\s+2\b/i.test(text)) {
      entities.reference = 'second';
    } else if (/\b(the\s+)?first\s+one\b|\b1st\s+one\b|\bnumber\s+1\b/i.test(text)) {
      entities.reference = 'first';
    } else if (/\b(the\s+)?third\s+one\b|\b3rd\s+one\b|\bnumber\s+3\b/i.test(text)) {
      entities.reference = 'third';
    } else if (/\b(the\s+)?cheaper\s+one\b|\bcheapest\b/i.test(text)) {
      entities.reference = 'cheaper';
    } else if (/\b(it|this|that|this\s+one|that\s+one)\b/i.test(text)) {
      entities.reference = 'current';
    }

    // Prime
    if (/\bprime\b/i.test(text)) {
      entities.primeOnly = true;
    }

    // Price range: "between 500 and 1500"
    const rangeMatch = text.match(/\bbetween\s+(\d+)\s+(?:and|to|-)\s+(\d+)\b/i);
    if (rangeMatch) {
      const min = parseInt(rangeMatch[1], 10);
      const max = parseInt(rangeMatch[2], 10);
      entities.priceRange = { min: Math.min(min, max), max: Math.max(min, max) };
    } else {
      // Price limit: "under 15000", "below 1000", "less than 2000"
      const limitMatch = text.match(/\b(?:under|below|less\s+than|max|upto|up\s+to)\s+(\d+)\b/i);
      if (limitMatch) {
        entities.priceLimit = parseInt(limitMatch[1], 10);
      }
    }

    // Measurements: "38 inch chest", "chest 38", "waist 32"
    const chestMatch = text.match(/(?:(\d+(?:\.\d+)?)\s*(?:inch|cm)?\s*chest|chest\s*(?:is|of)?\s*(\d+(?:\.\d+)?))/i);
    if (chestMatch) {
      entities.measurements.chest = parseFloat(chestMatch[1] || chestMatch[2]);
    }
    const waistMatch = text.match(/(?:(\d+(?:\.\d+)?)\s*(?:inch|cm)?\s*waist|waist\s*(?:is|of)?\s*(\d+(?:\.\d+)?))/i);
    if (waistMatch) {
      entities.measurements.waist = parseFloat(waistMatch[1] || waistMatch[2]);
    }

    // RAM spec: "8gb ram" or "8 gb ram"
    const ramMatch = text.match(/\b(\d+)\s*gb\s*(?:ram)?\b/i);
    if (ramMatch) {
      entities.ram = `${ramMatch[1]}GB`;
      entities.specs.ram = `${ramMatch[1]}GB`;
    }

    // Color
    for (const c of KNOWN_COLORS) {
      if (new RegExp(`\\b${c}\\b`, 'i').test(text)) {
        entities.color = c.charAt(0).toUpperCase() + c.slice(1);
        break;
      }
    }

    // Size
    for (const s of KNOWN_SIZES) {
      if (new RegExp(`\\b(?:size\\s+)?${s}\\b`, 'i').test(text)) {
        // Avoid matching "s" in random words; word boundary handles it, but "7"-"10" could be price/ram if not careful
        if (/^\d+$/.test(s)) {
          if (new RegExp(`\\bsize\\s+${s}\\b`, 'i').test(text)) {
            entities.size = s;
            break;
          }
        } else {
          entities.size = s.toUpperCase();
          break;
        }
      }
    }

    // Brand
    for (const b of brands) {
      const escaped = b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp(`\\b${escaped}\\b`, 'i').test(text)) {
        entities.brand = b;
        break;
      }
    }

    // Category (exact or alias)
    const CATEGORY_ALIASES = {
      'clothing & accessories': ['clothing & accessories', 'clothing', 'clothes', 'apparel'],
      'shoes & handbags': ['shoes & handbags', 'footwear', 'handbags'],
      'electronics': ['electronics'],
      'computers & accessories': ['computers & accessories', 'computers'],
      'home & kitchen': ['home & kitchen', 'kitchen'],
      'appliances': ['appliances', 'appliance'],
      'beauty & personal care': ['beauty & personal care', 'beauty', 'personal care'],
      'books': ['books'],
      'sports, fitness & outdoors': ['sports, fitness & outdoors', 'sports', 'fitness'],
      'toys & games': ['toys & games', 'toys'],
      'baby products': ['baby products', 'baby'],
      'grocery & gourmet foods': ['grocery & gourmet foods', 'grocery', 'gourmet'],
      'car & motorbike': ['car & motorbike', 'car', 'motorbike'],
      'pet supplies': ['pet supplies', 'pet'],
      'office products': ['office products', 'office', 'stationery'],
      'watches & jewellery': ['watches & jewellery', 'jewellery', 'watches'],
      'garden & outdoors': ['garden & outdoors', 'garden'],
      'musical instruments': ['musical instruments', 'music', 'instruments'],
      'video games': ['video games', 'gaming'],
      'tools & home improvement': ['tools & home improvement', 'tools']
    };

    for (const [catName, aliases] of Object.entries(CATEGORY_ALIASES)) {
      const normalizedCat = catName.replace(/[&,]/g, '').replace(/\s+/g, ' ').trim();
      const allAliases = [...aliases, normalizedCat];
      const matched = allAliases.some((a) => new RegExp(`\\b${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text));
      if (matched) {
        entities.category = catName;
        break;
      }
    }

    // Subcategory (skip if it's just a word from the matched category name)
    for (const sub of subcategories) {
      if (entities.category && entities.category.toLowerCase().includes(sub)) continue;
      const plural = sub.endsWith('s') ? sub : `${sub}s`;
      if (new RegExp(`\\b(?:${sub}|${plural})\\b`, 'i').test(text)) {
        entities.subcategory = sub;
        break;
      }
    }

    // Product fuzzy match (strip conversational prefixes/suffixes first)
    const cleanedForProduct = text
      .replace(/^(tell me about|details of|details for|specs of|show me|find|search for|what is the price of|add|put|buy|remove|delete)\s+/i, '')
      .replace(/\s+(to cart|in cart|from cart|to my cart|from my cart)$/i, '')
      .trim();

    if (cleanedForProduct.length >= 3) {
      const exactMatch = products.find((p) => p.title.toLowerCase().includes(cleanedForProduct) || cleanedForProduct.includes(p.title.toLowerCase()));
      if (exactMatch) {
        entities.product = exactMatch;
      } else {
        const searchRes = productFuse.search(cleanedForProduct);
        if (searchRes.length > 0 && searchRes[0].score <= 0.35) {
          entities.product = searchRes[0].item;
        }
      }
    }

    return entities;
  }

  return { extractEntities };
}
