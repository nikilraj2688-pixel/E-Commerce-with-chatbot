import express from 'express';
import cors from 'cors';
import compression from 'compression';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createChatPipeline } from './engine/chatPipeline.js';
import { createChatRouter } from './routes/chat.js';
import { createProductsRouter } from './routes/products.js';
import { createCartRouter } from './routes/cart.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const products = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/products.json'), 'utf-8'));
const distDir = path.resolve(__dirname, '../frontend/dist');

export function createApp() {
  const app = express();

  app.use(compression());
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' }
    })
  );

  // CORS only needed in development (same-origin in production)
  if (process.env.NODE_ENV !== 'production') {
    app.use(cors());
  }

  app.use(express.json({ limit: '100kb' }));

  const chatLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false
  });

  const pipeline = createChatPipeline(products);

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', products: products.length });
  });

  app.use('/api/chat', chatLimiter, createChatRouter(pipeline));
  app.use('/api/products', createProductsRouter(products));
  app.use('/api/cart', createCartRouter());

  // Unknown /api/* routes return JSON 404, not index.html
  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API route not found' });
  });

  // Serve built React frontend + long cache for product images
  if (fs.existsSync(distDir)) {
    app.use(
      '/images',
      express.static(path.join(distDir, 'images'), { maxAge: '30d', immutable: true })
    );
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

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
  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`ShopMate Assistant running on http://0.0.0.0:${PORT}`);
  });

  const shutdown = () => {
    console.log('Shutting down gracefully...');
    server.close(() => process.exit(0));
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}
