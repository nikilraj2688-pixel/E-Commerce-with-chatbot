import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createChatPipeline } from '../engine/chatPipeline.js';
import { clearSession } from '../engine/contextManager.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const products = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/products.json'), 'utf-8'));
const pipeline = createChatPipeline(products);

const TEST_CASES = [
  // greeting (4)
  { msg: 'hello', expected: 'greeting' },
  { msg: 'hi there', expected: 'greeting' },
  { msg: 'hey', expected: 'greeting' },
  { msg: 'good morning', expected: 'greeting' },

  // goodbye (4)
  { msg: 'bye', expected: 'goodbye' },
  { msg: 'goodbye', expected: 'goodbye' },
  { msg: 'see you', expected: 'goodbye' },
  { msg: 'thanks bye', expected: 'goodbye' },

  // product_search (12)
  { msg: 'show me cotton kurtis', expected: 'product_search' },
  { msg: 'show black shirts', expected: 'product_search' },
  { msg: 'find a phone under 15000', expected: 'product_search' },
  { msg: 'show me red kurtis', expected: 'product_search' },
  { msg: 'phones with 8GB RAM', expected: 'product_search' },
  { msg: 'shoes in size 9', expected: 'product_search' },
  { msg: 'Prime electronics', expected: 'product_search' },
  { msg: 'products from Samsung', expected: 'product_search' },
  { msg: 'below ₹1000', expected: 'product_search' },
  { msg: 'under 1.5k', expected: 'product_search' },
  { msg: 'between 500 and 1500', expected: 'product_search' },
  { msg: 'shw me blak shirts', expected: 'product_search' },

  // product_question (4)
  { msg: 'tell me about Aurelia Pure Cotton Straight Kurti', expected: 'product_question' },
  { msg: 'details of Samsung Galaxy M35', expected: 'product_question' },
  { msg: 'specs of HP Pavilion 15 Laptop', expected: 'product_question' },
  { msg: 'features of Sony WH-CH720N', expected: 'product_question' },

  // size_chart (4)
  { msg: 'size chart', expected: 'size_chart' },
  { msg: 'show size guide', expected: 'size_chart' },
  { msg: 'what sizes are available', expected: 'size_chart' },
  { msg: 'available sizes', expected: 'size_chart' },

  // size_recommendation (4)
  { msg: "I'm 38 inch chest, which size should I buy?", expected: 'size_recommendation' },
  { msg: 'chest is 40 inch', expected: 'size_recommendation' },
  { msg: 'which size will fit me?', expected: 'size_recommendation' },
  { msg: 'recommend size for 32 waist', expected: 'size_recommendation' },

  // color_options (5)
  { msg: 'what colors are available?', expected: 'color_options' },
  { msg: 'which colors does it come in?', expected: 'color_options' },
  { msg: 'wat colurs avilable', expected: 'color_options' },
  { msg: 'color options', expected: 'color_options' },
  { msg: 'available colors', expected: 'color_options' },

  // availability (5)
  { msg: 'is red available in medium?', expected: 'availability' },
  { msg: 'is blue available in M?', expected: 'availability' },
  { msg: 'is it in stock?', expected: 'availability' },
  { msg: 'check availability', expected: 'availability' },
  { msg: 'is it out of stock?', expected: 'availability' },

  // material (5)
  { msg: 'what is the material?', expected: 'material' },
  { msg: 'is it machine washable?', expected: 'material' },
  { msg: 'what is it made of?', expected: 'material' },
  { msg: 'care instructions', expected: 'material' },
  { msg: 'fabric details', expected: 'material' },

  // price (4)
  { msg: 'what is the price?', expected: 'price' },
  { msg: 'how much does it cost?', expected: 'price' },
  { msg: 'price of this', expected: 'price' },
  { msg: 'any discount on it?', expected: 'price' },

  // delivery (4)
  { msg: 'when will it arrive?', expected: 'delivery' },
  { msg: 'delivery estimate', expected: 'delivery' },
  { msg: 'shipping time', expected: 'delivery' },
  { msg: 'delivery time', expected: 'delivery' },

  // warranty (3)
  { msg: 'what is the warranty?', expected: 'warranty' },
  { msg: 'does it have warranty?', expected: 'warranty' },
  { msg: 'guarantee details', expected: 'warranty' },

  // return_policy (4)
  { msg: 'what is the return policy?', expected: 'return_policy' },
  { msg: 'can i return it?', expected: 'return_policy' },
  { msg: 'return policy', expected: 'return_policy' },
  { msg: 'refund policy', expected: 'return_policy' },

  // comparison (4)
  { msg: 'compare these', expected: 'comparison' },
  { msg: 'compare the first two', expected: 'comparison' },
  { msg: 'difference between them', expected: 'comparison' },
  { msg: 'comparison', expected: 'comparison' },

  // cart_add (4)
  { msg: 'add it to cart', expected: 'cart_add' },
  { msg: 'add this to cart', expected: 'cart_add' },
  { msg: 'put in cart', expected: 'cart_add' },
  { msg: 'add to cart', expected: 'cart_add' },

  // cart_remove (4)
  { msg: 'remove from cart', expected: 'cart_remove' },
  { msg: 'delete from cart', expected: 'cart_remove' },
  { msg: 'remove it', expected: 'cart_remove' },
  { msg: 'drop from cart', expected: 'cart_remove' },

  // cart_view (4)
  { msg: 'show my cart', expected: 'cart_view' },
  { msg: 'view cart', expected: 'cart_view' },
  { msg: 'whats in my cart', expected: 'cart_view' },
  { msg: 'open cart', expected: 'cart_view' },

  // unknown / edge cases (4)
  { msg: 'asdfghjkl qwertyuiop', expected: 'unknown' },
  { msg: '', expected: 'unknown' },
  { msg: 'zxcvbnm 123456', expected: 'unknown' },
  { msg: 'lorem ipsum dolor sit amet '.repeat(20), expected: 'unknown' }
];

const sid = 'accuracy-eval';
clearSession(sid);
// Seed a product in context for product-question intents
pipeline.processMessage(sid, 'show me cotton kurtis');

let passed = 0;
const failures = [];

for (const tc of TEST_CASES) {
  const res = pipeline.processMessage(sid, tc.msg);
  if (res.intent === tc.expected) {
    passed++;
  } else {
    failures.push({ msg: tc.msg.slice(0, 60), expected: tc.expected, got: res.intent });
  }
}

const accuracy = ((passed / TEST_CASES.length) * 100).toFixed(1);
console.log(`\n=== Intent Accuracy Report ===`);
console.log(`Total cases: ${TEST_CASES.length}`);
console.log(`Passed:      ${passed}`);
console.log(`Failed:      ${failures.length}`);
console.log(`Accuracy:    ${accuracy}%`);

if (failures.length > 0) {
  console.log('\nFailures:');
  for (const f of failures) {
    console.log(`  - "${f.msg}" | expected: ${f.expected}, got: ${f.got}`);
  }
}

if (parseFloat(accuracy) < 90) {
  process.exit(1);
}
