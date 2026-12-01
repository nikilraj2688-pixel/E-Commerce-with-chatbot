export function handleColorOptions({ entities, session }) {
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

  if (!product.colors || product.colors.length === 0) {
    return {
      reply: "I don't have that information for this product.",
      payload: { type: 'none', data: null },
      quickReplies: ['What is the price?', 'Add it to cart']
    };
  }

  return {
    reply: `${product.title} is available in: ${product.colors.join(', ')}.`,
    payload: {
      type: 'colors',
      data: {
        productId: product.id,
        title: product.title,
        colors: product.colors
      }
    },
    quickReplies: product.colors.slice(0, 3).map((c) => `Is ${c.toLowerCase()} available in M?`)
  };
}
