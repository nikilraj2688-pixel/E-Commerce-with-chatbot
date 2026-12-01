export function handleProductQuestion({ intent, entities, session, rawText }) {
  const product = entities.product || session.currentProduct;

  if (!product) {
    const chips = session.lastSearchResults.slice(0, 3).map((p) => p.title);
    return {
      reply: 'Which product are you asking about?',
      payload: { type: 'none', data: null },
      quickReplies: chips.length > 0 ? chips : ['Show cotton kurtis', 'Phones under 15000']
    };
  }

  session.currentProduct = product;

  switch (intent) {
    case 'price': {
      const discountText = product.discount ? ` (${product.discount}% off MRP ₹${product.originalPrice})` : '';
      return {
        reply: `${product.title} is priced at ₹${product.price}${discountText}.`,
        payload: { type: 'none', data: null },
        quickReplies: ['Add it to cart', 'What colors are available?', 'Delivery estimate']
      };
    }
    case 'delivery': {
      const primeText = product.prime ? ' (Prime eligible)' : '';
      return {
        reply: `Estimated delivery for ${product.title}: ${product.deliveryEstimate}${primeText}.`,
        payload: { type: 'none', data: null },
        quickReplies: ['Return policy', 'Add it to cart']
      };
    }
    case 'warranty': {
      if (!product.warranty) {
        return {
          reply: "I don't have that information for this product.",
          payload: { type: 'none', data: null },
          quickReplies: ['Return policy', 'What is the price?']
        };
      }
      return {
        reply: `Warranty for ${product.title}: ${product.warranty}.`,
        payload: { type: 'none', data: null },
        quickReplies: ['Return policy', 'Add it to cart']
      };
    }
    case 'return_policy': {
      if (!product.returnPolicy) {
        return {
          reply: "I don't have that information for this product.",
          payload: { type: 'none', data: null },
          quickReplies: ['Warranty', 'Add it to cart']
        };
      }
      return {
        reply: `Return policy for ${product.title}: ${product.returnPolicy}.`,
        payload: { type: 'none', data: null },
        quickReplies: ['Delivery estimate', 'Add it to cart']
      };
    }
    case 'material': {
      if (/\bwash(able)?\b/i.test(rawText)) {
        if (product.machineWashable === undefined || product.machineWashable === null) {
          return {
            reply: "I don't have that information for this product.",
            payload: { type: 'none', data: null },
            quickReplies: ['What is the material?', 'Show size chart']
          };
        }
        const washMsg = product.machineWashable
          ? `Yes, ${product.title} is machine washable. ${product.careInstructions || ''}`
          : `No, ${product.title} is not machine washable. ${product.careInstructions || ''}`;
        return {
          reply: washMsg.trim(),
          payload: { type: 'none', data: null },
          quickReplies: ['What is the material?', 'Add it to cart']
        };
      }
      if (!product.material) {
        return {
          reply: "I don't have that information for this product.",
          payload: { type: 'none', data: null },
          quickReplies: ['What colors are available?', 'What is the price?']
        };
      }
      return {
        reply: `${product.title} is made of ${product.material}.${product.fitType ? ` Fit: ${product.fitType}.` : ''}`,
        payload: { type: 'none', data: null },
        quickReplies: ['Is it machine washable?', 'Show size chart', 'Add it to cart']
      };
    }
    case 'product_question':
    default: {
      const specsList = product.specs
        ? Object.entries(product.specs).map(([k, v]) => `${k}: ${v}`).join(', ')
        : '';
      const featuresText = (product.features || []).join(', ');
      return {
        reply: `${product.title} by ${product.brand} — ₹${product.price} (Rating: ${product.rating}★, ${product.reviewCount} reviews). ${product.description}${specsList ? ` Specs: ${specsList}.` : ''}${featuresText ? ` Features: ${featuresText}.` : ''}`,
        payload: { type: 'products', data: [product] },
        quickReplies: ['What colors are available?', 'Show size chart', 'Add it to cart']
      };
    }
  }
}
