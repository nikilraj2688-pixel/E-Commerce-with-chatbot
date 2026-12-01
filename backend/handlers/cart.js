export function handleCart({ intent, entities, session }) {
  if (intent === 'cart_view') {
    if (session.cart.length === 0) {
      return {
        reply: 'Your cart is currently empty.',
        payload: { type: 'cart', data: { items: [], total: 0 } },
        quickReplies: ['Show cotton kurtis', 'Phones under 15000']
      };
    }

    const total = session.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const summary = session.cart
      .map((item) => `${item.title}${item.color ? ` (${item.color}` : ''}${item.size ? `, Size ${item.size})` : item.color ? ')' : ''} x${item.quantity} — ₹${item.price * item.quantity}`)
      .join('; ');

    return {
      reply: `Your cart (${session.cart.length} item${session.cart.length > 1 ? 's' : ''}): ${summary}. Total: ₹${total}.`,
      payload: { type: 'cart', data: { items: session.cart, total } },
      quickReplies: ['Show cotton kurtis', 'Goodbye']
    };
  }

  if (intent === 'cart_remove') {
    const product = entities.product || session.currentProduct;
    if (!product) {
      if (session.cart.length === 0) {
        return {
          reply: 'Your cart is already empty.',
          payload: { type: 'cart', data: { items: [], total: 0 } },
          quickReplies: ['Show cotton kurtis']
        };
      }
      const removed = session.cart.pop();
      const total = session.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      return {
        reply: `Removed ${removed.title} from your cart.`,
        payload: { type: 'cart', data: { items: session.cart, total } },
        quickReplies: ['Show my cart']
      };
    }

    const idx = session.cart.findIndex((item) => item.productId === product.id);
    if (idx === -1) {
      return {
        reply: `${product.title} is not in your cart.`,
        payload: { type: 'cart', data: { items: session.cart, total: session.cart.reduce((s, i) => s + i.price * i.quantity, 0) } },
        quickReplies: ['Show my cart']
      };
    }

    session.cart.splice(idx, 1);
    const total = session.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return {
      reply: `Removed ${product.title} from your cart.`,
      payload: { type: 'cart', data: { items: session.cart, total } },
      quickReplies: ['Show my cart']
    };
  }

  // cart_add
  const product = entities.product || session.currentProduct;
  if (!product) {
    const chips = session.lastSearchResults.slice(0, 3).map((p) => p.title);
    return {
      reply: 'Which product are you asking about?',
      payload: { type: 'none', data: null },
      quickReplies: chips.length > 0 ? chips : ['Show cotton kurtis']
    };
  }

  if (!product.inStock || product.stockStatus === 'out_of_stock') {
    return {
      reply: `Sorry, ${product.title} is currently out of stock and cannot be added to your cart.`,
      payload: { type: 'none', data: null },
      quickReplies: ['Show cotton kurtis']
    };
  }

  const needsSize = Array.isArray(product.sizes) && product.sizes.length > 0;
  const size = entities.size || session.lastSize;
  if (needsSize && !size) {
    session.pendingAction = {
      type: 'awaiting_size',
      product,
      color: entities.color || session.lastColor || null,
      quantity: entities.quantity || 1
    };
    return {
      reply: `Please choose a size for ${product.title} before adding it to your cart. Available sizes: ${product.sizes.join(', ')}.`,
      payload: { type: 'none', data: null },
      quickReplies: product.sizes.map((s) => `Size ${s}`)
    };
  }
  session.pendingAction = null;

  const color = entities.color || session.lastColor || (product.colors?.[0] || null);

  if (product.variants && color && size) {
    const colorKey = Object.keys(product.variants).find((c) => c.toLowerCase() === color.toLowerCase());
    const sizeKey = colorKey ? Object.keys(product.variants[colorKey]).find((s) => s.toLowerCase() === size.toLowerCase()) : null;
    const variant = sizeKey ? product.variants[colorKey][sizeKey] : null;
    if (variant && (!variant.inStock || variant.quantity <= 0)) {
      return {
        reply: `Sorry, ${product.title} in ${colorKey} (Size ${sizeKey}) is out of stock.`,
        payload: { type: 'none', data: null },
        quickReplies: ['What colors are available?']
      };
    }
  }

  const existing = session.cart.find(
    (item) => item.productId === product.id && item.color === color && item.size === size
  );
  if (existing) {
    existing.quantity += entities.quantity || 1;
  } else {
    session.cart.push({
      productId: product.id,
      title: product.title,
      price: product.price,
      imageUrl: product.imageUrl,
      color,
      size,
      quantity: entities.quantity || 1
    });
  }

  const total = session.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const variantText = [color, size ? `Size ${size}` : null].filter(Boolean).join(', ');

  return {
    reply: `Added ${product.title}${variantText ? ` (${variantText})` : ''} to your cart!`,
    payload: { type: 'cart', data: { items: session.cart, total } },
    quickReplies: ['Show my cart', 'Continue shopping']
  };
}
