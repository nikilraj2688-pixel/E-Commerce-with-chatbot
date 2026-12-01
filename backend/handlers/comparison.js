export function handleComparison({ session }) {
  const results = session.lastSearchResults || [];

  if (results.length < 2) {
    return {
      reply: 'Please search for at least two products first so I can compare them for you.',
      payload: { type: 'none', data: null },
      quickReplies: ['Show cotton kurtis', 'Phones under 15000']
    };
  }

  const toCompare = results.slice(0, 3);
  return {
    reply: `Here is a side-by-side comparison of ${toCompare.map((p) => p.title).join(' vs ')}:`,
    payload: {
      type: 'compare',
      data: toCompare
    },
    quickReplies: ['Add the first one to cart', 'Add the second one to cart']
  };
}
