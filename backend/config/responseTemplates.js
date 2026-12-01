export const RESPONSE_TEMPLATES = {
  greeting: [
    "Hello! Welcome to the Amazon Shopping Assistant. How can I help you find products today?",
    "Hi there! Looking for something specific? Ask me to search products, check sizes, colors, or prices.",
    "Hey! I'm your shopping assistant. Try asking for 'cotton kurtis', 'phones under 15000', or 'show my cart'."
  ],
  goodbye: [
    "Thanks for shopping with us! Have a great day!",
    "Goodbye! Come back anytime if you need help finding products.",
    "See you soon! Happy shopping!"
  ],
  unknown: [
    "I didn't quite catch that. You can ask me to search for products (e.g., 'show black shirts'), check sizes, colors, or manage your cart.",
    "Sorry, I'm not sure what you mean. Try asking about a product's price, colors, size chart, or search by category!",
    "Hmm, I couldn't understand that request. Would you like to search for clothing, shoes, electronics, books, or home items?"
  ],
  no_product_context: [
    "Which product are you asking about?",
    "Could you please specify which product you're referring to?"
  ]
};

export function pickTemplate(intent, deterministic = false) {
  const list = RESPONSE_TEMPLATES[intent] || RESPONSE_TEMPLATES.unknown;
  if (deterministic || process.env.NODE_ENV === 'test' || process.env.VITEST) {
    return list[0];
  }
  return list[Math.floor(Math.random() * list.length)];
}
