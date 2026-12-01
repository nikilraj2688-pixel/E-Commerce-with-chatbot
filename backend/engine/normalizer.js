/**
 * Normalizes user input: lowercase, trim, standardize currency (₹1,500, rs 1500, 1.5k -> 1500)
 * and units (38 inch, 38in, 38" -> 38 inch), strip punctuation.
 */
export function normalizeText(input) {
  if (!input || typeof input !== 'string') return '';

  let text = input.toLowerCase().trim();

  // Standardize currency: "₹1,500" / "rs. 1,500" / "inr 1500" -> "1500"
  text = text.replace(/(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d+)?)/gi, (_, num) => {
    return num.replace(/,/g, '');
  });

  // Remove commas inside numbers: "15,000" -> "15000"
  text = text.replace(/(\d),(\d)/g, '$1$2');

  // Expand k-suffix numbers: "1.5k" -> "1500", "15k" -> "15000"
  text = text.replace(/\b(\d+(?:\.\d+)?)k\b/gi, (_, num) => {
    return String(Math.round(parseFloat(num) * 1000));
  });

  // Standardize units: 38", 38in, 38 inches -> 38 inch
  text = text.replace(/(\d+(?:\.\d+)?)\s*(?:"|''|inches|inch|in\b)/gi, '$1 inch');
  text = text.replace(/(\d+(?:\.\d+)?)\s*(?:cms|cm\b)/gi, '$1 cm');

  // Strip punctuation except hyphens inside words (e.g. t-shirt) and dots inside decimals
  text = text.replace(/[^\w\s.-]/g, ' ');
  text = text.replace(/(?<!\d)\.(?!\d)/g, ' ');

  // Collapse multiple spaces
  text = text.replace(/\s+/g, ' ').trim();

  return text;
}
