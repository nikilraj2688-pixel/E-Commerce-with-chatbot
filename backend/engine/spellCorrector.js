import Fuse from 'fuse.js';
import { TYPO_MAP } from '../config/typoMap.js';
import { SYNONYMS } from '../config/synonyms.js';

export function buildVocabulary(products) {
  const vocab = new Set([
    'red', 'blue', 'black', 'white', 'grey', 'green', 'yellow', 'pink', 'mustard',
    'navy', 'olive', 'maroon', 'gold', 'brown', 'silver', 'beige',
    's', 'm', 'l', 'xl', 'small', 'medium', 'large',
    'clothing', 'shoes', 'electronics', 'books', 'home', 'grocery',
    'kurti', 'kurtis', 'shirt', 'shirts', 't-shirt', 'jeans', 'hoodie', 'dress',
    'sneakers', 'phone', 'laptop', 'headphones', 'smartwatch', 'powerbank',
    'available', 'colors', 'color', 'size', 'chart', 'price', 'warranty',
    'return', 'delivery', 'material', 'washable', 'compare', 'cart', 'prime',
    'show', 'find', 'search', 'tell', 'me', 'about', 'what', 'which', 'where',
    'when', 'how', 'is', 'are', 'the', 'for', 'with', 'from', 'under', 'below',
    'between', 'and', 'add', 'remove', 'view', 'my', 'to', 'in', 'on', 'of',
    'it', 'this', 'that', 'one', 'second', 'first', 'third', 'cheaper',
    'inch', 'cm', 'chest', 'waist', 'cotton', 'pure', 'straight', 'machine',
    'hello', 'morning', 'evening', 'afternoon', 'arrive', 'instructions', 'care',
    'does', 'much', 'lorem', 'ipsum', 'dolor', 'amet'
  ]);

  for (const p of products) {
    if (p.brand) vocab.add(p.brand.toLowerCase());
    if (p.category) vocab.add(p.category.toLowerCase());
    if (p.subcategory) vocab.add(p.subcategory.toLowerCase());
    for (const word of (p.title || '').toLowerCase().split(/\s+/)) {
      if (word.length > 1) vocab.add(word);
    }
    for (const c of p.colors || []) vocab.add(c.toLowerCase());
    for (const k of p.keywords || []) {
      for (const word of k.toLowerCase().split(/\s+/)) {
        if (word.length > 2) vocab.add(word);
      }
    }
  }

  return Array.from(vocab);
}

export function createSpellCorrector(products) {
  const vocabulary = buildVocabulary(products);
  const vocabSet = new Set(vocabulary);
  const fuse = new Fuse(vocabulary, {
    threshold: 0.3,
    distance: 10,
    includeScore: true
  });

  function correctWord(word) {
    if (!word || /^\d+(\.\d+)?$/.test(word)) return word;
    if (TYPO_MAP[word]) return TYPO_MAP[word];
    if (vocabSet.has(word) || word.length <= 3) return word;

    const results = fuse.search(word);
    if (results.length > 0 && results[0].score <= 0.25) {
      return results[0].item;
    }
    return word;
  }

  function correctAndExpand(normalizedText) {
    if (!normalizedText) return '';
    const tokens = normalizedText.split(' ');
    const corrected = tokens.map(correctWord);
    const expanded = corrected.map((tok) => SYNONYMS[tok] || tok);
    return expanded.join(' ');
  }

  return { correctWord, correctAndExpand, vocabulary };
}
