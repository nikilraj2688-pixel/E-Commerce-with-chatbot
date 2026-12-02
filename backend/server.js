import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createChatPipeline } from './engine/chatPipeline.js';
import { createChatRouter } from './routes/chat.js';
import { createProductsRouter } from './routes/products.js';
import { createCartRouter } from './routes/cart.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const products = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/products.json'), 'utf-8'));

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '100kb' }));

  const pipeline = createChatPipeline(products);

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', products: products.length });
  });

  app.use('/api/chat', createChatRouter(pipeline));
  app.use('/api/products', createProductsRouter(products));
  app.use('/api/cart', createCartRouter());

  // Central error handler
  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(err.status || 500).json({
      error: err.message || 'Internal server error'
    });
  });

  return app;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const PORT = process.env.PORT || 8080;
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`Amazon Shopping Assistant API running on http://localhost:${PORT}`);
  });
}
