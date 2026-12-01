import { normalizeText } from './normalizer.js';
import { createSpellCorrector } from './spellCorrector.js';
import { classifyIntent } from './intentClassifier.js';
import { createEntityExtractor } from './entityExtractor.js';
import { getSession, resolveContext, recordTurn } from './contextManager.js';
import { buildResponse } from './responseBuilder.js';

import { handleSearch } from '../handlers/search.js';
import { handleProductQuestion } from '../handlers/productQuestion.js';
import { handleSizeChart } from '../handlers/sizeChart.js';
import { handleSizeRecommendation } from '../handlers/sizeRecommendation.js';
import { handleColorOptions } from '../handlers/colorOptions.js';
import { handleAvailability } from '../handlers/availability.js';
import { handleComparison } from '../handlers/comparison.js';
import { handleCart } from '../handlers/cart.js';
import { handleSmallTalk } from '../handlers/smallTalk.js';

export function createChatPipeline(products) {
  const spellCorrector = createSpellCorrector(products);
  const entityExtractor = createEntityExtractor(products);

  function processMessage(sessionId, rawMessage) {
    const session = getSession(sessionId);

    if (!rawMessage || typeof rawMessage !== 'string' || rawMessage.trim().length === 0) {
      return buildResponse({
        reply: 'Please type a message so I can help you shop!',
        intent: 'unknown',
        confidence: 0,
        quickReplies: ['Show cotton kurtis', 'Phones under 15000']
      });
    }

    // 1. Normalize
    const normalized = normalizeText(rawMessage);
    // 2 & 3. Spell-correct & expand synonyms
    const processedText = spellCorrector.correctAndExpand(normalized);
    // 4. Classify intent
    let { intent, confidence } = classifyIntent(processedText, session);
    // 5. Extract entities
    const rawEntities = entityExtractor.extractEntities(processedText);

    // Check pendingAction (e.g. awaiting_size after user clicked "Size M" or typed "M")
    if (session.pendingAction?.type === 'awaiting_size' && rawEntities.size) {
      intent = 'cart_add';
      confidence = 5.0;
      rawEntities.product = session.pendingAction.product;
      rawEntities.color = rawEntities.color || session.pendingAction.color;
      rawEntities.quantity = session.pendingAction.quantity || 1;
    } else if (
      intent === 'unknown' &&
      (rawEntities.category || rawEntities.subcategory || rawEntities.brand || rawEntities.product || rawEntities.priceLimit || rawEntities.priceRange || rawEntities.ram)
    ) {
      intent = 'product_search';
      confidence = 2.0;
    }
    // 6. Resolve context
    const entities = resolveContext(session, rawEntities, intent);

    // 7. Run handler
    let result;
    switch (intent) {
      case 'product_search':
        result = handleSearch({ products, entities, session, rawText: processedText });
        break;
      case 'size_chart':
        result = handleSizeChart({ entities, session });
        break;
      case 'size_recommendation':
        result = handleSizeRecommendation({ entities, session });
        break;
      case 'color_options':
        result = handleColorOptions({ entities, session });
        break;
      case 'availability':
        result = handleAvailability({ entities, session });
        break;
      case 'comparison':
        result = handleComparison({ session });
        break;
      case 'cart_add':
      case 'cart_remove':
      case 'cart_view':
        result = handleCart({ intent, entities, session });
        break;
      case 'product_question':
      case 'price':
      case 'delivery':
      case 'warranty':
      case 'return_policy':
      case 'material':
        result = handleProductQuestion({ intent, entities, session, rawText: processedText });
        break;
      case 'greeting':
      case 'goodbye':
      case 'unknown':
        result = handleSmallTalk({ intent });
        break;
      case 'list_categories': {
        const cats = Array.from(new Set(products.map((p) => p.category)));
        result = {
          reply: `We have ${cats.length} categories: ${cats.join(', ')}.`,
          payload: { type: 'none', data: null },
          quickReplies: cats.slice(0, 8).map((c) => `Show me ${c}`)
        };
        break;
      }
      default:
        result = handleSmallTalk({ intent });
        break;
    }

    recordTurn(session, rawMessage, intent, result.reply);

    // 8 & 9. Build structured JSON response
    return buildResponse({
      reply: result.reply,
      intent,
      confidence,
      entities,
      payload: result.payload,
      quickReplies: result.quickReplies
    });
  }

  return { processMessage };
}
