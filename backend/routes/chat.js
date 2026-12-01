import { Router } from 'express';

export function createChatRouter(pipeline) {
  const router = Router();

  router.post('/', (req, res, next) => {
    try {
      const { sessionId, message } = req.body || {};
      if (message !== undefined && typeof message !== 'string') {
        return res.status(400).json({ error: 'message must be a string' });
      }
      const sid = sessionId && typeof sessionId === 'string' ? sessionId : 'default';
      const result = pipeline.processMessage(sid, message || '');
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
