export function handleSizeRecommendation({ entities, session }) {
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

  const { chest, waist } = entities.measurements || {};
  if (!chest && !waist) {
    return {
      reply: `Please share your chest or waist measurement (e.g., "I'm 38 inch chest") so I can recommend the best size for ${product.title}.`,
      payload: { type: 'sizeChart', data: { productId: product.id, title: product.title, category: product.category, sizeChart: product.sizeChart } },
      quickReplies: ['I am 38 inch chest', 'I am 39 inch chest']
    };
  }

  const entries = Object.entries(product.sizeChart);
  const metric = chest ? 'chest' : 'waist';
  const value = chest || waist;

  // Check exact match
  for (const [size, dims] of entries) {
    if (dims[metric] && dims[metric].in === value) {
      session.lastSize = size;
      return {
        reply: `For a ${value} inch ${metric}, I recommend size ${size} for ${product.title} (${metric}: ${dims[metric].in}" / ${dims[metric].cm} cm).`,
        payload: { type: 'none', data: null },
        quickReplies: [`Is it available in ${size}?`, 'Add it to cart']
      };
    }
  }

  // Check between two sizes
  for (let i = 0; i < entries.length - 1; i++) {
    const [s1, d1] = entries[i];
    const [s2, d2] = entries[i + 1];
    if (d1[metric] && d2[metric] && value > d1[metric].in && value < d2[metric].in) {
      session.lastSize = s2;
      return {
        reply: `Your ${value} inch ${metric} falls between size ${s1} (${d1[metric].in}") and size ${s2} (${d2[metric].in}"). I recommend size ${s2} for a more relaxed fit.`,
        payload: { type: 'none', data: null },
        quickReplies: [`Add size ${s2} to cart`, 'Show size chart']
      };
    }
  }

  const smallest = entries[0];
  const largest = entries[entries.length - 1];
  const rec = value < smallest[1][metric].in ? smallest[0] : largest[0];
  session.lastSize = rec;

  return {
    reply: `Based on your ${value} inch ${metric}, the closest available size for ${product.title} is ${rec}.`,
    payload: { type: 'none', data: null },
    quickReplies: ['Show size chart', 'Add it to cart']
  };
}
