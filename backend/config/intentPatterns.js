export const INTENT_PATTERNS = {
  greeting: {
    keywords: [
      { term: 'hello', weight: 3 },
      { term: 'hi', weight: 3 },
      { term: 'hey', weight: 3 },
      { term: 'good morning', weight: 3 },
      { term: 'good afternoon', weight: 3 },
      { term: 'good evening', weight: 3 },
      { term: 'namaste', weight: 3 }
    ],
    regex: [/^(hi|hello|hey|yo|hii+)(\s|!|\.)*$/i]
  },
  goodbye: {
    keywords: [
      { term: 'bye', weight: 3 },
      { term: 'goodbye', weight: 3 },
      { term: 'see you', weight: 3 },
      { term: 'thanks bye', weight: 3 },
      { term: 'thank you', weight: 2 },
      { term: 'thanks', weight: 1.8 }
    ],
    regex: [/^(bye|goodbye|see ya|cya)(\s|!|\.)*$/i]
  },
  cart_add: {
    keywords: [
      { term: 'add to cart', weight: 5 },
      { term: 'add it to cart', weight: 5 },
      { term: 'add this to cart', weight: 5 },
      { term: 'put in cart', weight: 4.5 },
      { term: 'buy this', weight: 3.5 },
      { term: 'add', weight: 1.5 },
      { term: 'cart', weight: 1.5 }
    ],
    regex: [/\badd\b.*\b(to\s+)?cart\b/i, /\bput\b.*\bcart\b/i]
  },
  cart_remove: {
    keywords: [
      { term: 'remove from cart', weight: 5 },
      { term: 'delete from cart', weight: 5 },
      { term: 'remove', weight: 3 },
      { term: 'drop from cart', weight: 4.5 }
    ],
    regex: [/\b(remove|delete|drop)\b.*\bcart\b/i, /\bremove\s+(it|this|that)\b/i]
  },
  cart_view: {
    keywords: [
      { term: 'show my cart', weight: 5 },
      { term: 'view cart', weight: 5 },
      { term: 'open cart', weight: 5 },
      { term: 'my cart', weight: 4 },
      { term: 'whats in my cart', weight: 5 },
      { term: 'cart items', weight: 4.5 },
      { term: 'checkout', weight: 3.5 }
    ],
    regex: [/\b(show|view|open|check|see)\b.*\bcart\b/i, /\bwhat('?s| is)\s+in\s+(my\s+)?cart\b/i]
  },
  size_chart: {
    keywords: [
      { term: 'size chart', weight: 5 },
      { term: 'size guide', weight: 5 },
      { term: 'measurements', weight: 3.5 },
      { term: 'dimensions', weight: 3 },
      { term: 'chest size', weight: 3 }
    ],
    regex: [/\bsize\s+(chart|guide|table)\b/i, /\bwhat\s+sizes\b/i, /\bavailable\s+sizes\b/i]
  },
  size_recommendation: {
    keywords: [
      { term: 'which size', weight: 4 },
      { term: 'what size should', weight: 4.5 },
      { term: 'recommend size', weight: 4.5 },
      { term: 'size recommendation', weight: 5 },
      { term: 'fit me', weight: 4 },
      { term: 'chest is', weight: 4 },
      { term: 'waist is', weight: 4 }
    ],
    regex: [/\b(which|what)\s+size\b.*\b(should|will|would|fit)\b/i, /\bi('?m| am)\s+\d+\s*(in|inch|cm)?\s*(chest|waist)\b/i, /\bchest\s*(is|of)?\s*\d+/i]
  },
  color_options: {
    keywords: [
      { term: 'what colors', weight: 5 },
      { term: 'which colors', weight: 5 },
      { term: 'color options', weight: 5 },
      { term: 'colors available', weight: 5 },
      { term: 'available colors', weight: 5 },
      { term: 'colors', weight: 2.5 },
      { term: 'color', weight: 2 }
    ],
    regex: [/\b(what|which)\s+colors?\b/i, /\bcolors?\s+(are\s+)?available\b/i]
  },
  availability: {
    keywords: [
      { term: 'in stock', weight: 4.5 },
      { term: 'out of stock', weight: 4.5 },
      { term: 'available in', weight: 4.5 },
      { term: 'is it available', weight: 4.5 },
      { term: 'availability', weight: 4 },
      { term: 'stock', weight: 3 }
    ],
    regex: [/\bis\s+\w+\s+available\s+in\b/i, /\bin\s+stock\b/i, /\bavailable\s+in\s+(s|m|l|xl|7|8|9|10)\b/i]
  },
  material: {
    keywords: [
      { term: 'material', weight: 4.5 },
      { term: 'fabric', weight: 4.5 },
      { term: 'made of', weight: 4.5 },
      { term: 'machine washable', weight: 5 },
      { term: 'washable', weight: 4.5 },
      { term: 'care instructions', weight: 4.5 },
      { term: 'wash', weight: 3 }
    ],
    regex: [/\bwhat\s+is\s+(it|this)\s+made\s+of\b/i, /\bmachine\s+wash(able)?\b/i]
  },
  price: {
    keywords: [
      { term: 'price', weight: 4 },
      { term: 'how much', weight: 4.5 },
      { term: 'cost', weight: 3.5 },
      { term: 'discount', weight: 3.5 }
    ],
    regex: [/\bhow\s+much\s+(does|is)\b/i, /\bwhat('?s| is)\s+the\s+price\b/i]
  },
  delivery: {
    keywords: [
      { term: 'delivery', weight: 4.5 },
      { term: 'shipping', weight: 4.5 },
      { term: 'when will it arrive', weight: 5 },
      { term: 'delivery time', weight: 5 },
      { term: 'prime', weight: 2 }
    ],
    regex: [/\bwhen\s+will\b.*\b(arrive|deliver)\b/i, /\bdelivery\s+(time|estimate|date)\b/i]
  },
  warranty: {
    keywords: [
      { term: 'warranty', weight: 5 },
      { term: 'guarantee', weight: 4.5 }
    ],
    regex: [/\b(does\s+it\s+have|what\s+is\s+the)\s+warranty\b/i]
  },
  return_policy: {
    keywords: [
      { term: 'return policy', weight: 5 },
      { term: 'return', weight: 3.5 },
      { term: 'refund', weight: 3.5 },
      { term: 'exchange', weight: 3 }
    ],
    regex: [/\bcan\s+i\s+return\b/i, /\breturn\s+policy\b/i]
  },
  comparison: {
    keywords: [
      { term: 'compare', weight: 5 },
      { term: 'comparison', weight: 5 },
      { term: 'difference between', weight: 5 },
      { term: 'vs', weight: 4.5 },
      { term: 'versus', weight: 4.5 }
    ],
    regex: [/\bcompare\b/i, /\bvs\.?\b/i]
  },
  product_search: {
    keywords: [
      { term: 'show me', weight: 4 },
      { term: 'show', weight: 3 },
      { term: 'find', weight: 3.5 },
      { term: 'search', weight: 3.5 },
      { term: 'looking for', weight: 4 },
      { term: 'under', weight: 2.5 },
      { term: 'below', weight: 2.5 },
      { term: 'between', weight: 2.5 },
      { term: 'products from', weight: 4 },
      { term: 'with', weight: 1 },
      { term: 'prime electronics', weight: 4.5 },
      { term: '8gb ram', weight: 4 },
      { term: 'in size', weight: 3.5 }
    ],
    regex: [
      /\b(show|find|search|get|give)\s+(me\s+)?/i,
      /\b(under|below|less\s+than)\s+\d+/i,
      /\bbetween\s+\d+\s+and\s+\d+/i
    ]
  },
  product_question: {
    keywords: [
      { term: 'tell me about', weight: 4.5 },
      { term: 'details', weight: 3.5 },
      { term: 'specs', weight: 4 },
      { term: 'specifications', weight: 4 },
      { term: 'features', weight: 3.5 },
      { term: 'rating', weight: 3.5 },
      { term: 'reviews', weight: 3.5 },
      { term: 'describe', weight: 3.5 }
    ],
    regex: [/\b(tell\s+me\s+about|details\s+(of|for)|specs\s+(of|for))\b/i]
  },
  list_categories: {
    keywords: [
      { term: 'what categories', weight: 5 },
      { term: 'which categories', weight: 5 },
      { term: 'all categories', weight: 5 },
      { term: 'list categories', weight: 5 },
      { term: 'show categories', weight: 5 }
    ],
    regex: [/\b(what|which|show|list)\s+categories\b/i]
  }
};

export const CONFIDENCE_THRESHOLD = 1.5;
