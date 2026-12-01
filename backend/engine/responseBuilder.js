export function buildResponse({
  reply,
  intent,
  confidence = 1,
  entities = {},
  payload = { type: 'none', data: null },
  quickReplies = []
}) {
  return {
    reply,
    intent,
    confidence,
    entities: {
      productId: entities.product?.id || null,
      brand: entities.brand || null,
      category: entities.category || null,
      subcategory: entities.subcategory || null,
      color: entities.color || null,
      size: entities.size || null,
      priceLimit: entities.priceLimit || null,
      priceRange: entities.priceRange || null
    },
    payload,
    quickReplies
  };
}
