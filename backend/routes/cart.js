import { Router } from 'express';
import { getSession } from '../engine/contextManager.js';

export function createCartRouter() {
  const router = Router();

  router.get('/:sessionId', (req, res) => {
    const session = getSession(req.params.sessionId);
    const total = session.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    res.json({ sessionId: session.id, items: session.cart, total });
  });

  return router;
}
