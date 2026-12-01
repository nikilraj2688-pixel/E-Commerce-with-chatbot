import { INTENT_PATTERNS, CONFIDENCE_THRESHOLD } from '../config/intentPatterns.js';

const PRODUCT_QUESTION_INTENTS = new Set([
  'product_question',
  'size_chart',
  'size_recommendation',
  'color_options',
  'availability',
  'material',
  'price',
  'delivery',
  'warranty',
  'return_policy'
]);

export function classifyIntent(text, sessionContext = {}) {
  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    return { intent: 'unknown', confidence: 0, scores: {} };
  }

  const scores = {};

  for (const [intent, config] of Object.entries(INTENT_PATTERNS)) {
    let score = 0;

    if (config.keywords) {
      for (const { term, weight } of config.keywords) {
        const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp(`\\b${escaped}\\b`, 'i');
        if (re.test(text)) {
          score += weight;
        }
      }
    }

    if (config.regex) {
      for (const rx of config.regex) {
        if (rx.test(text)) {
          score += 3.5;
        }
      }
    }

    if (score > 0) {
      scores[intent] = Number(score.toFixed(2));
    }
  }

  const entries = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  if (entries.length === 0 || entries[0][1] < CONFIDENCE_THRESHOLD) {
    return { intent: 'unknown', confidence: entries[0]?.[1] || 0, scores };
  }

  const topScore = entries[0][1];
  const tied = entries.filter(([, s]) => s === topScore).map(([name]) => name);

  let chosen = tied[0];
  if (tied.length > 1 && sessionContext.currentProduct) {
    const preferred = tied.find((name) => PRODUCT_QUESTION_INTENTS.has(name));
    if (preferred) chosen = preferred;
  }

  return {
    intent: chosen,
    confidence: topScore,
    scores
  };
}
