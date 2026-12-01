import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const productsPath = path.join(__dirname, 'products.json');
const existing = JSON.parse(fs.readFileSync(productsPath, 'utf-8'));

const CATEGORY_MAP = {
  clothing: 'Clothing & Accessories',
  shoes: 'Shoes & Handbags',
  electronics: 'Electronics',
  books: 'Books',
  home: 'Home & Kitchen',
  grocery: 'Grocery & Gourmet Foods'
};

// Keep existing products, map category to canonical 20-category name
const baseProducts = existing.map((p) => {
  const mappedCat = CATEGORY_MAP[p.category] || p.category;
  // Move laptop to Computers & Accessories
  if (p.id === 'elec-005') {
    return { ...p, category: 'Computers & Accessories' };
  }
  // Move mixer grinder to Appliances
  if (p.id === 'home-001') {
    return { ...p, category: 'Appliances', capacity: '750W / 4 Jars', energyRating: 'N/A' };
  }
  // Move LED bulb to Tools & Home Improvement
  if (p.id === 'home-003') {
    return { ...p, category: 'Tools & Home Improvement', subcategory: 'lighting' };
  }
  return { ...p, category: mappedCat };
});

function makeProduct(overrides) {
  const price = overrides.price;
  const originalPrice = overrides.originalPrice || Math.round(price * 1.25);
  const discount = Math.round(((originalPrice - price) / originalPrice) * 100);
  return {
    colors: [],
    sizes: [],
    stockStatus: 'in_stock',
    inStock: true,
    prime: true,
    deliveryEstimate: 'Tomorrow',
    returnPolicy: '10-day easy returns',
    warranty: '1 year manufacturer warranty',
    seller: `${overrides.brand} Official`,
    keywords: [overrides.subcategory, overrides.category.toLowerCase(), overrides.brand.toLowerCase()],
    synonyms: [],
    imageUrl: '/images/placeholder.svg',
    rating: 4.3,
    reviewCount: 450,
    features: ['Top Rated', 'Quality Assured'],
    ...overrides,
    originalPrice,
    discount
  };
}

const newProducts = [
  // Computers & Accessories (3 more -> 4 total)
  makeProduct({
    id: 'comp-002', title: 'Logitech MX Master 3S Wireless Mouse', brand: 'Logitech',
    category: 'Computers & Accessories', subcategory: 'mice', price: 8995, originalPrice: 10995,
    description: 'Ergonomic wireless performance mouse with 8000 DPI sensor and quiet clicks.',
    colors: ['Black', 'Grey'], specs: { connectivity: 'Bluetooth / Logi Bolt', dpi: '8000' }
  }),
  makeProduct({
    id: 'comp-003', title: 'Keychron K2 Mechanical Keyboard', brand: 'Keychron',
    category: 'Computers & Accessories', subcategory: 'keyboards', price: 7499, originalPrice: 8999,
    description: 'Compact 75% wireless mechanical keyboard with RGB backlight.',
    colors: ['Black'], specs: { connectivity: 'Bluetooth / USB-C', switches: 'Gateron Brown' }
  }),
  makeProduct({
    id: 'comp-004', title: 'LG 24-inch Full HD IPS Monitor', brand: 'LG',
    category: 'Computers & Accessories', subcategory: 'monitors', price: 9999, originalPrice: 13500,
    description: '24-inch borderless IPS display with 75Hz refresh rate and AMD FreeSync.',
    colors: ['Black'], specs: { display: '24-inch FHD IPS', refreshRate: '75Hz' }
  }),

  // Home & Kitchen (2 more -> 4 total)
  makeProduct({
    id: 'home-004', title: 'Hawkins Contura 3L Pressure Cooker', brand: 'Hawkins',
    category: 'Home & Kitchen', subcategory: 'cookware', price: 1650, originalPrice: 1950,
    description: 'Hard anodized aluminium pressure cooker for fast and even cooking.',
    colors: ['Black'], material: 'Hard Anodized Aluminium', warranty: '5 years warranty'
  }),
  makeProduct({
    id: 'home-005', title: 'Story@Home Cotton Double Bedsheet', brand: 'Story@Home',
    category: 'Home & Kitchen', subcategory: 'bedsheets', price: 799, originalPrice: 1599,
    description: 'Soft 180 TC 100% cotton double bedsheet with 2 pillow covers.',
    colors: ['Blue', 'White'], material: '100% Cotton', warranty: null
  }),
  makeProduct({
    id: 'home-006', title: 'Solimo Stainless Steel Storage Containers (Set of 6)', brand: 'Solimo',
    category: 'Home & Kitchen', subcategory: 'storage', price: 649, originalPrice: 999,
    description: 'Airtight food-grade stainless steel kitchen storage canisters.',
    colors: ['Silver'], material: 'Stainless Steel'
  }),

  // Appliances (3 more -> 4 total)
  makeProduct({
    id: 'app-002', title: 'LG 242L 3 Star Frost-Free Refrigerator', brand: 'LG',
    category: 'Appliances', subcategory: 'refrigerators', price: 24990, originalPrice: 30990,
    description: 'Smart inverter frost-free double door refrigerator.',
    colors: ['Silver'], capacity: '242 Litres', energyRating: '3 Star', warranty: '1 year on product, 10 years on compressor',
    keywords: ['refrigerators', 'refrigerator', 'fridge', 'lg fridge']
  }),
  makeProduct({
    id: 'app-003', title: 'Voltas 1.5 Ton 3 Star Split AC', brand: 'Voltas',
    category: 'Appliances', subcategory: 'air conditioners', price: 31990, originalPrice: 45990,
    description: '1.5 Ton inverter split air conditioner with copper condenser.',
    colors: ['White'], capacity: '1.5 Ton', energyRating: '3 Star', warranty: '1 year comprehensive, 5 years compressor',
    keywords: ['air conditioners', 'ac', '1.5 ton ac', 'split ac']
  }),
  makeProduct({
    id: 'app-004', title: 'IFB 6kg Front Load Washing Machine', brand: 'IFB',
    category: 'Appliances', subcategory: 'washing machines', price: 22990, originalPrice: 28990,
    description: 'Fully automatic front load washing machine with cradle wash.',
    colors: ['White', 'Silver'], capacity: '6 kg', energyRating: '5 Star', warranty: '4 years comprehensive'
  }),

  // Beauty & Personal Care (4)
  makeProduct({
    id: 'beau-001', title: 'Cetaphil Gentle Skin Cleanser (250ml)', brand: 'Cetaphil',
    category: 'Beauty & Personal Care', subcategory: 'skincare', price: 549, originalPrice: 649,
    description: 'Soap-free, fragrance-free daily facial cleanser for sensitive skin.',
    warranty: null
  }),
  makeProduct({
    id: 'beau-002', title: 'Maybelline Fit Me Matte Foundation', brand: 'Maybelline',
    category: 'Beauty & Personal Care', subcategory: 'makeup', price: 499, originalPrice: 649,
    description: 'Lightweight matte + poreless liquid foundation.',
    colors: ['Beige'], warranty: null
  }),
  makeProduct({
    id: 'beau-003', title: 'Philips Beard Trimmer Series 3000', brand: 'Philips',
    category: 'Beauty & Personal Care', subcategory: 'grooming', price: 1499, originalPrice: 1995,
    description: 'Cordless beard trimmer with 20 lock-in length settings.',
    colors: ['Black'], warranty: '2 years Philips India warranty'
  }),
  makeProduct({
    id: 'beau-004', title: 'Mamaearth Onion Hair Oil (150ml)', brand: 'Mamaearth',
    category: 'Beauty & Personal Care', subcategory: 'haircare', price: 399, originalPrice: 449,
    description: 'Nourishing hair oil for hair fall control.',
    warranty: null
  }),

  // Books (1 more -> 4 total)
  makeProduct({
    id: 'book-004', title: 'The Very Hungry Caterpillar', brand: 'Puffin',
    category: 'Books', subcategory: "children's books", price: 299, originalPrice: 399,
    description: 'Classic illustrated children board book.',
    author: 'Eric Carle', pages: 26, language: 'English', publisher: 'Puffin Books', warranty: null
  }),

  // Sports, Fitness & Outdoors (4)
  makeProduct({
    id: 'sprt-001', title: 'SG Scorer Classic Kashmir Willow Cricket Bat', brand: 'SG',
    category: 'Sports, Fitness & Outdoors', subcategory: 'cricket equipment', price: 1799, originalPrice: 2299,
    description: 'Full-size Kashmir willow cricket bat for club and practice matches.'
  }),
  makeProduct({
    id: 'sprt-002', title: 'Nivia Storm Football (Size 5)', brand: 'Nivia',
    category: 'Sports, Fitness & Outdoors', subcategory: 'footballs', price: 599, originalPrice: 799,
    description: 'Durable rubberized molded football for all-weather play.',
    colors: ['White', 'Yellow']
  }),
  makeProduct({
    id: 'sprt-003', title: 'Boldfit 6mm EVA Yoga Mat', brand: 'Boldfit',
    category: 'Sports, Fitness & Outdoors', subcategory: 'yoga mats', price: 699, originalPrice: 1299,
    description: 'Anti-slip 6mm thick yoga mat with carrying strap.',
    colors: ['Blue', 'Black']
  }),
  makeProduct({
    id: 'sprt-004', title: 'Hero Sprint 26T Mountain Bicycle', brand: 'Hero',
    category: 'Sports, Fitness & Outdoors', subcategory: 'bicycles', price: 8999, originalPrice: 11499,
    description: '26-inch single-speed mountain bike with front suspension.',
    colors: ['Black', 'Red'], stockStatus: 'out_of_stock', inStock: false
  }),

  // Toys & Games (4)
  makeProduct({
    id: 'toy-001', title: 'Monopoly Classic Board Game', brand: 'Hasbro',
    category: 'Toys & Games', subcategory: 'board games', price: 899, originalPrice: 1199,
    description: 'Fast-dealing property trading family board game.'
  }),
  makeProduct({
    id: 'toy-002', title: 'LEGO Classic Creative Brick Box', brand: 'LEGO',
    category: 'Toys & Games', subcategory: 'building blocks', price: 2499, originalPrice: 2999,
    description: '484-piece LEGO building blocks set for creative play.'
  }),
  makeProduct({
    id: 'toy-003', title: 'Rubik’s Cube 3x3 Speed Cube', brand: 'Rubik',
    category: 'Toys & Games', subcategory: 'puzzles', price: 399, originalPrice: 499,
    description: 'Smooth-turning classic 3x3 puzzle cube.'
  }),
  makeProduct({
    id: 'toy-004', title: 'Barbie Fashionista Doll', brand: 'Mattel',
    category: 'Toys & Games', subcategory: 'dolls', price: 699, originalPrice: 899,
    description: 'Fashion doll with stylish outfit and accessories.'
  }),

  // Baby Products (4)
  makeProduct({
    id: 'baby-001', title: 'Pampers Active Baby Diapers (Large, 64 Count)', brand: 'Pampers',
    category: 'Baby Products', subcategory: 'diapers', price: 999, originalPrice: 1299,
    description: 'Soft breathable diapers with up to 12 hours dryness.', warranty: null
  }),
  makeProduct({
    id: 'baby-002', title: 'Philips Avent Anti-Colic Feeding Bottle', brand: 'Philips Avent',
    category: 'Baby Products', subcategory: 'feeding accessories', price: 449, originalPrice: 549,
    description: '260ml BPA-free baby feeding bottle.'
  }),
  makeProduct({
    id: 'baby-003', title: 'Johnson’s Baby Gentle Wash (500ml)', brand: 'Johnson’s',
    category: 'Baby Products', subcategory: 'baby care', price: 349, originalPrice: 425,
    description: 'No-more-tears gentle baby body wash.', warranty: null
  }),
  makeProduct({
    id: 'baby-004', title: 'Hopscotch Cotton Baby Romper', brand: 'Hopscotch',
    category: 'Baby Products', subcategory: 'baby clothes', price: 499, originalPrice: 799,
    description: '100% soft cotton romper for infants.', colors: ['Pink', 'Blue'], sizes: ['S', 'M']
  }),

  // Grocery & Gourmet Foods (1 more -> 4 total)
  makeProduct({
    id: 'groc-004', title: 'India Gate Basmati Rice (5kg)', brand: 'India Gate',
    category: 'Grocery & Gourmet Foods', subcategory: 'rice', price: 549, originalPrice: 699,
    description: 'Aged long-grain basmati rice for biryani and daily meals.',
    weight: '5 kg', expiry: '12 months', ingredients: '100% Basmati Rice', warranty: null
  }),

  // Car & Motorbike (4)
  makeProduct({
    id: 'car-001', title: '3M Car Wash Shampoo (500ml)', brand: '3M',
    category: 'Car & Motorbike', subcategory: 'cleaning products', price: 349, originalPrice: 450,
    description: 'pH-neutral rich foam car wash shampoo.'
  }),
  makeProduct({
    id: 'car-002', title: 'Portronics Clamp M2 Car Phone Holder', brand: 'Portronics',
    category: 'Car & Motorbike', subcategory: 'vehicle accessories', price: 499, originalPrice: 799,
    description: 'Dashboard & windshield suction mount for smartphones.'
  }),
  makeProduct({
    id: 'car-003', title: 'Motul 7100 10W40 Synthetic Engine Oil (1L)', brand: 'Motul',
    category: 'Car & Motorbike', subcategory: 'maintenance', price: 850, originalPrice: 999,
    description: '100% synthetic 4-stroke motorcycle engine oil.'
  }),
  makeProduct({
    id: 'car-004', title: 'AutoFurnish Leatherette Car Seat Cover', brand: 'AutoFurnish',
    category: 'Car & Motorbike', subcategory: 'seat covers', price: 2999, originalPrice: 4499,
    description: 'Universal fit black leatherette car seat cover set.', colors: ['Black']
  }),

  // Pet Supplies (4)
  makeProduct({
    id: 'pet-001', title: 'Pedigree Adult Dry Dog Food (3kg)', brand: 'Pedigree',
    category: 'Pet Supplies', subcategory: 'pet food', price: 699, originalPrice: 820,
    description: 'Complete and balanced chicken & vegetables nutrition for adult dogs.', warranty: null
  }),
  makeProduct({
    id: 'pet-002', title: 'Heads Up For Tails Plush Squeaky Dog Toy', brand: 'HUFT',
    category: 'Pet Supplies', subcategory: 'toys', price: 349, originalPrice: 499,
    description: 'Soft durable chew toy for dogs.', colors: ['Yellow']
  }),
  makeProduct({
    id: 'pet-003', title: 'AmazonBasics Stainless Steel Pet Bowl', brand: 'AmazonBasics',
    category: 'Pet Supplies', subcategory: 'bowls', price: 399, originalPrice: 599,
    description: 'Anti-skid stainless steel feeding bowl for dogs and cats.'
  }),
  makeProduct({
    id: 'pet-004', title: 'Pets Empire Soft Fleece Pet Bed', brand: 'Pets Empire',
    category: 'Pet Supplies', subcategory: 'beds', price: 999, originalPrice: 1499,
    description: 'Cozy washable fleece bed for small and medium pets.', colors: ['Grey', 'Blue']
  }),

  // Office Products (4)
  makeProduct({
    id: 'off-001', title: 'Classmate Pulse Spiral Notebook (Pack of 3)', brand: 'Classmate',
    category: 'Office Products', subcategory: 'notebooks', price: 299, originalPrice: 360,
    description: '300-page single-line spiral notebooks.', warranty: null
  }),
  makeProduct({
    id: 'off-002', title: 'Parker Vector Stainless Steel Ball Pen', brand: 'Parker',
    category: 'Office Products', subcategory: 'pens', price: 450, originalPrice: 550,
    description: 'Classic stainless steel body ballpoint pen.', colors: ['Silver']
  }),
  makeProduct({
    id: 'off-003', title: 'Green Soul Zodiac Ergonomic Office Chair', brand: 'Green Soul',
    category: 'Office Products', subcategory: 'office furniture', price: 8999, originalPrice: 14999,
    description: 'High-back mesh ergonomic office chair with lumbar support.', colors: ['Black']
  }),
  makeProduct({
    id: 'off-004', title: 'HP DeskJet 2331 All-in-One Printer', brand: 'HP',
    category: 'Office Products', subcategory: 'printers', price: 3999, originalPrice: 4999,
    description: 'Compact color inkjet printer, scanner, and copier.', colors: ['White']
  }),

  // Watches & Jewellery (4)
  makeProduct({
    id: 'watch-001', title: 'Titan Neo Analog Men’s Watch', brand: 'Titan',
    category: 'Watches & Jewellery', subcategory: 'wristwatches', price: 3495, originalPrice: 4495,
    description: 'Classic leather strap analog wristwatch with water resistance.',
    colors: ['Brown', 'Black'], material: 'Leather & Stainless Steel', dimensions: '42mm Case'
  }),
  makeProduct({
    id: 'watch-002', title: 'Giva 925 Sterling Silver Pendant Necklace', brand: 'Giva',
    category: 'Watches & Jewellery', subcategory: 'necklaces', price: 1799, originalPrice: 2499,
    description: '925 sterling silver minimal solitaire pendant with chain.',
    colors: ['Silver'], material: '925 Sterling Silver', dimensions: '18 inch chain'
  }),
  makeProduct({
    id: 'watch-003', title: 'Casio Vintage Digital Watch', brand: 'Casio',
    category: 'Watches & Jewellery', subcategory: 'wristwatches', price: 1695, originalPrice: 1995,
    description: 'Iconic retro stainless steel digital wristwatch.',
    colors: ['Silver', 'Gold'], material: 'Stainless Steel', dimensions: '36mm Case'
  }),
  makeProduct({
    id: 'watch-004', title: 'Voylla Oxidised Silver Jhumka Earrings', brand: 'Voylla',
    category: 'Watches & Jewellery', subcategory: 'earrings', price: 499, originalPrice: 799,
    description: 'Traditional oxidised silver-plated jhumka earrings.',
    colors: ['Silver'], material: 'Brass Alloy', dimensions: '4cm length'
  }),

  // Garden & Outdoors (4)
  makeProduct({
    id: 'gard-001', title: 'Ugaoo Money Plant in Ceramic Pot', brand: 'Ugaoo',
    category: 'Garden & Outdoors', subcategory: 'plants', price: 399, originalPrice: 599,
    description: 'Live air-purifying indoor money plant in a white ceramic pot.', warranty: null
  }),
  makeProduct({
    id: 'gard-002', title: 'TrustBasket 10-Inch Planter Pots (Set of 4)', brand: 'TrustBasket',
    category: 'Garden & Outdoors', subcategory: 'pots', price: 499, originalPrice: 799,
    description: 'UV-stabilized heavy-duty plastic garden pots.', colors: ['Brown', 'White']
  }),
  makeProduct({
    id: 'gard-003', title: 'Kraft Seeds 5-Piece Gardening Tool Kit', brand: 'Kraft Seeds',
    category: 'Garden & Outdoors', subcategory: 'gardening tools', price: 599, originalPrice: 899,
    description: 'Trowel, cultivator, weeder, fork, and pruner set.'
  }),
  makeProduct({
    id: 'gard-004', title: 'Solar Garden Pathway LED Lights (Pack of 4)', brand: 'Syska',
    category: 'Garden & Outdoors', subcategory: 'outdoor decorations', price: 799, originalPrice: 1299,
    description: 'Waterproof solar-powered outdoor pathway lights.'
  }),

  // Musical Instruments (4)
  makeProduct({
    id: 'mus-001', title: 'Yamaha F280 Acoustic Guitar', brand: 'Yamaha',
    category: 'Musical Instruments', subcategory: 'guitars', price: 7490, originalPrice: 8990,
    description: 'Full-size 40-inch spruce top acoustic guitar.', colors: ['Brown']
  }),
  makeProduct({
    id: 'mus-002', title: 'Casio CT-S200 61-Key Portable Keyboard', brand: 'Casio',
    category: 'Musical Instruments', subcategory: 'keyboards', price: 8995, originalPrice: 10995,
    description: '61-key portable digital keyboard with 400 tones.', colors: ['Black']
  }),
  makeProduct({
    id: 'mus-003', title: 'Boya BY-M1 Lavalier Condenser Microphone', brand: 'Boya',
    category: 'Musical Instruments', subcategory: 'microphones', price: 799, originalPrice: 1299,
    description: 'Omnidirectional clip-on microphone for cameras and smartphones.', colors: ['Black']
  }),
  makeProduct({
    id: 'mus-004', title: 'Kadence Guitar Capo & Picks Set', brand: 'Kadence',
    category: 'Musical Instruments', subcategory: 'accessories', price: 349, originalPrice: 599,
    description: 'Aluminium trigger capo with 5 celluloid guitar picks.'
  }),

  // Video Games (4)
  makeProduct({
    id: 'game-001', title: 'Sony PlayStation 5 DualSense Wireless Controller', brand: 'Sony',
    category: 'Video Games', subcategory: 'controllers', price: 5990, originalPrice: 6490,
    description: 'Haptic feedback and adaptive triggers wireless PS5 controller.', colors: ['White', 'Black']
  }),
  makeProduct({
    id: 'game-002', title: 'Nintendo Switch OLED Console (64GB)', brand: 'Nintendo',
    category: 'Video Games', subcategory: 'consoles', price: 31999, originalPrice: 36999,
    description: '7-inch OLED screen handheld and TV gaming console.', colors: ['White'],
    stockStatus: 'out_of_stock', inStock: false
  }),
  makeProduct({
    id: 'game-003', title: 'HyperX Cloud Stinger 2 Gaming Headset', brand: 'HyperX',
    category: 'Video Games', subcategory: 'gaming accessories', price: 3490, originalPrice: 4990,
    description: 'Lightweight wired gaming headset with swivel-to-mute mic.', colors: ['Black']
  }),
  makeProduct({
    id: 'game-004', title: 'EA Sports FC 25 (PS5)', brand: 'EA Sports',
    category: 'Video Games', subcategory: 'video games', price: 4499, originalPrice: 4999,
    description: 'Latest football simulation video game for PlayStation 5.', warranty: null
  }),

  // Tools & Home Improvement (3 more -> 4 total)
  makeProduct({
    id: 'tool-002', title: 'Bosch GSB 500W Impact Drill Kit', brand: 'Bosch',
    category: 'Tools & Home Improvement', subcategory: 'hardware', price: 2999, originalPrice: 4499,
    description: '500W corded impact drill with 100-piece accessory kit.', colors: ['Blue']
  }),
  makeProduct({
    id: 'tool-003', title: 'Taparia 12-Piece Screwdriver Set', brand: 'Taparia',
    category: 'Tools & Home Improvement', subcategory: 'repair supplies', price: 499, originalPrice: 699,
    description: 'Magnetic tip insulated screwdriver set for home repairs.'
  }),
  makeProduct({
    id: 'tool-004', title: 'GM 4-Socket Surge Protector Extension Board', brand: 'GM',
    category: 'Tools & Home Improvement', subcategory: 'electrical accessories', price: 449, originalPrice: 650,
    description: '2-meter heavy-duty extension cord with master switch.', colors: ['White']
  })
];

const newIds = new Set(newProducts.map((p) => p.id));
const finalCatalog = [...baseProducts.filter((p) => !newIds.has(p.id)), ...newProducts];
fs.writeFileSync(productsPath, JSON.stringify(finalCatalog, null, 2));
console.log(`Seeded ${finalCatalog.length} products across 20 categories.`);
