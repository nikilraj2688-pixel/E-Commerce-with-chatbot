export function handleSearch({ products, entities, session, rawText }) {
  let results = [...products];

  const applyFilters = (items, { ignoreColor = false, ignoreSize = false, ignorePrice = false, ignorePrime = false, ignoreRam = false } = {}) => {
    return items.filter((p) => {
      if (entities.category && p.category.toLowerCase() !== entities.category.toLowerCase()) {
        return false;
      }
      if (entities.subcategory) {
        const sub = entities.subcategory.toLowerCase();
        const subRegex = new RegExp(`\\b${sub.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}s?\\b`, 'i');
        const matchSub = p.subcategory.toLowerCase() === sub ||
          (p.keywords || []).some((k) => subRegex.test(k)) ||
          (p.synonyms || []).some((s) => subRegex.test(s));
        if (!matchSub) return false;
      }
      if (entities.brand && p.brand.toLowerCase() !== entities.brand.toLowerCase()) {
        return false;
      }
      if (!ignoreColor && entities.color) {
        const hasColor = (p.colors || []).some((c) => c.toLowerCase() === entities.color.toLowerCase());
        if (!hasColor) return false;
      }
      if (!ignoreSize && entities.size) {
        const hasSize = (p.sizes || []).some((s) => s.toLowerCase() === entities.size.toLowerCase());
        if (!hasSize) return false;
      }
      if (!ignorePrice) {
        if (entities.priceLimit !== null && p.price > entities.priceLimit) return false;
        if (entities.priceRange) {
          if (p.price < entities.priceRange.min || p.price > entities.priceRange.max) return false;
        }
      }
      if (!ignorePrime && entities.primeOnly && !p.prime) {
        return false;
      }
      if (!ignoreRam && entities.ram) {
        const ramVal = p.specs?.ram?.toLowerCase();
        if (ramVal !== entities.ram.toLowerCase()) return false;
      }
      // Capacity filter (e.g. "1.5 ton")
      const tonMatch = rawText.match(/\b(\d+(?:\.\d+)?)\s*ton\b/i);
      if (tonMatch) {
        const cap = (p.capacity || '').toLowerCase();
        if (!cap.includes(`${tonMatch[1]} ton`)) return false;
      }
      // Keyword match for extra words like "cotton"
      if (/\bcotton\b/i.test(rawText)) {
        const hasCotton = (p.material && /cotton/i.test(p.material)) ||
          (p.title && /cotton/i.test(p.title)) ||
          (p.keywords || []).some((k) => /cotton/i.test(k));
        if (!hasCotton) return false;
      }
      return true;
    });
  };

  results = applyFilters(results);

  let relaxedNote = '';
  if (results.length === 0) {
    // Relax one filter at a time
    const relaxations = [
      { flag: { ignorePrime: true }, label: 'Prime-only' },
      { flag: { ignoreColor: true }, label: `color (${entities.color})` },
      { flag: { ignoreSize: true }, label: `size (${entities.size})` },
      { flag: { ignorePrice: true }, label: 'price limit' },
      { flag: { ignoreRam: true }, label: `RAM (${entities.ram})` }
    ];
    for (const rel of relaxations) {
      const alt = applyFilters(products, rel.flag);
      if (alt.length > 0) {
        results = alt;
        relaxedNote = `No exact matches found, so I relaxed the ${rel.label} filter. Here are the closest alternatives:`;
        break;
      }
    }
  }

  if (results.length === 0) {
    return {
      reply: "I couldn't find any products matching your criteria. Try searching by category like 'clothing', 'shoes', 'electronics', or 'books'.",
      payload: { type: 'products', data: [] },
      quickReplies: ['Show cotton kurtis', 'Phones under 15000', 'Show black shirts']
    };
  }

  session.lastSearchResults = results;
  if (results.length === 1) {
    session.currentProduct = results[0];
  } else if (!session.currentProduct) {
    session.currentProduct = results[0];
  }

  const reply = relaxedNote || `I found ${results.length} product${results.length > 1 ? 's' : ''} matching your search:`;

  return {
    reply,
    payload: { type: 'products', data: results },
    quickReplies: ['What colors are available?', 'Show size chart', 'Add it to cart']
  };
}
