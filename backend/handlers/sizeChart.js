export function handleSizeChart({ entities, session }) {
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

  if (!product.sizeChart) {
    return {
      reply: "I don't have that information for this product.",
      payload: { type: 'none', data: null },
      quickReplies: ['What is the price?', 'Add it to cart']
    };
  }

  return {
    reply: `Here is the size chart for ${product.title}:`,
    payload: {
      type: 'sizeChart',
      data: {
        productId: product.id,
        title: product.title,
        category: product.category,
        sizeChart: product.sizeChart
      }
    },
    quickReplies: ['I am 38 inch chest, which size?', 'Add it to cart']
  };
}
