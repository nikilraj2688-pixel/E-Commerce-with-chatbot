const sessions = new Map();
const SESSION_TTL_MS = 60 * 60 * 1000; // 1 hour

// Periodic cleanup of expired in-memory sessions (single-instance deployment)
const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [id, sess] of sessions.entries()) {
    if (now - (sess.lastAccessed || 0) > SESSION_TTL_MS) {
      sessions.delete(id);
    }
  }
}, 15 * 60 * 1000);
cleanupTimer.unref();

export function getSession(sessionId = 'default') {
  const id = String(sessionId || 'default');
  if (!sessions.has(id)) {
    sessions.set(id, {
      id,
      currentProduct: null,
      lastSearchResults: [],
      lastColor: null,
      lastSize: null,
      lastIntent: null,
      pendingAction: null,
      turns: [],
      cart: [],
      lastAccessed: Date.now()
    });
  }
  const session = sessions.get(id);
  session.lastAccessed = Date.now();
  return session;
}

export function clearSession(sessionId = 'default') {
  sessions.delete(String(sessionId || 'default'));
}

export function resolveContext(session, entities, intent) {
  const resolved = { ...entities };

  // Update color/size memory if explicitly mentioned
  if (resolved.color) {
    session.lastColor = resolved.color;
  } else if (session.lastColor) {
    resolved.color = session.lastColor;
  }

  if (resolved.size) {
    session.lastSize = resolved.size;
  } else if (session.lastSize) {
    resolved.size = session.lastSize;
  }

  // Resolve product references
  if (resolved.reference === 'first' && session.lastSearchResults.length >= 1) {
    resolved.product = session.lastSearchResults[0];
    session.currentProduct = resolved.product;
  } else if (resolved.reference === 'second' && session.lastSearchResults.length >= 2) {
    resolved.product = session.lastSearchResults[1];
    session.currentProduct = resolved.product;
  } else if (resolved.reference === 'third' && session.lastSearchResults.length >= 3) {
    resolved.product = session.lastSearchResults[2];
    session.currentProduct = resolved.product;
  } else if (resolved.reference === 'cheaper' && session.lastSearchResults.length >= 1) {
    const sorted = [...session.lastSearchResults].sort((a, b) => a.price - b.price);
    resolved.product = sorted[0];
    session.currentProduct = resolved.product;
  } else if (resolved.product && intent !== 'product_search') {
    // Explicit new product mentioned
    session.currentProduct = resolved.product;
  } else if (!resolved.product && session.currentProduct) {
    // Fallback to currentProduct for pronouns or follow-up questions
    resolved.product = session.currentProduct;
  }

  return resolved;
}

export function recordTurn(session, userMessage, intent, reply) {
  session.lastIntent = intent;
  session.turns.push({ userMessage, intent, reply, timestamp: Date.now() });
  if (session.turns.length > 10) {
    session.turns.shift();
  }
}
