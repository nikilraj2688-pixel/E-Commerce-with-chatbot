export function handleAvailability({ entities, session }) {
  const product = entities.product || session.currentProduct;

  if (!product) {
    const chips = session.lastSearchResults.slice(0, 3).map((p) => p.title);
    return {
      reply: 'Which product are you asking about?',
      payload: { type: 'none', data: null },
      quickReplies: chips.length > 0 ? chips : ['Show cotton kurtis']
    };
  }

  session.currentProduct = product;

  if (!product.inStock || product.stockStatus === 'out_of_stock') {
    return {
      reply: `Sorry, ${product.title} is currently out of stock.`,
      payload: { type: 'none', data: null },
      quickReplies: ['Show cotton kurtis', 'Phones under 15000']
    };
  }

  const color = entities.color;
  const size = entities.size;

  if (product.variants && color && size) {
    const colorKey = Object.keys(product.variants).find((c) => c.toLowerCase() === color.toLowerCase());
    if (!colorKey) {
      return {
        reply: `${product.title} is not available in ${color}. Available colors: ${product.colors.join(', ')}.`,
        payload: { type: 'colors', data: { productId: product.id, title: product.title, colors: product.colors } },
        quickReplies: product.colors.slice(0, 3).map((c) => `Is ${c.toLowerCase()} available in ${size}?`)
      };
    }

    const sizeKey = Object.keys(product.variants[colorKey]).find((s) => s.toLowerCase() === size.toLowerCase());
    const variant = sizeKey ? product.variants[colorKey][sizeKey] : null;

    if (!variant || !variant.inStock || variant.quantity <= 0) {
      return {
        reply: `Sorry, ${product.title} in ${colorKey} (Size ${size}) is currently out of stock.`,
        payload: { type: 'none', data: null },
        quickReplies: ['What colors are available?', 'Show size chart']
      };
    }

    session.lastColor = colorKey;
    session.lastSize = sizeKey;

    return {
      reply: `Yes! ${product.title} in ${colorKey} (Size ${sizeKey}) is in stock (${variant.quantity} left).`,
      payload: { type: 'none', data: null },
      quickReplies: ['Add it to cart', 'What is the price?']
    };
  }

  return {
    reply: `Yes, ${product.title} is in stock!${product.deliveryEstimate ? ` Delivery: ${product.deliveryEstimate}.` : ''}`,
    payload: { type: 'none', data: null },
    quickReplies: ['Add it to cart', 'What colors are available?']
  };
}
