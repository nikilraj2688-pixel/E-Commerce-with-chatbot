import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../server.js';

const app = createApp();

describe('Phase 4: Express API (Supertest)', () => {
  it('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.products).toBeGreaterThanOrEqual(30);
  });

  it('GET /api/products returns product list and supports filters', async () => {
    const res = await request(app).get('/api/products?category=clothing');
    expect(res.status).toBe(200);
    expect(res.body.products.length).toBeGreaterThanOrEqual(8);
  });

  it('GET /api/products/:id returns 200 for valid id and 404 for unknown', async () => {
    const res = await request(app).get('/api/products/cloth-001');
    expect(res.status).toBe(200);
    expect(res.body.id).toBe('cloth-001');

    const res404 = await request(app).get('/api/products/does-not-exist');
    expect(res404.status).toBe(404);
  });

  it('POST /api/chat handles structured response and bad input gracefully', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ sessionId: 'api-test-1', message: 'show me black shirts' });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('reply');
    expect(res.body).toHaveProperty('intent', 'product_search');
    expect(res.body).toHaveProperty('payload');
    expect(res.body.payload.type).toBe('products');

    const bad = await request(app)
      .post('/api/chat')
      .send({ sessionId: 'api-test-1', message: 12345 });
    expect(bad.status).toBe(400);
  });

  it('GET /api/cart/:sessionId returns cart state', async () => {
    const res = await request(app).get('/api/cart/api-test-1');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('items');
    expect(res.body).toHaveProperty('total');
  });

  it('GET /api/xyz returns JSON 404, not index.html', async () => {
    const res = await request(app).get('/api/xyz');
    expect(res.status).toBe(404);
    expect(res.headers['content-type']).toMatch(/json/);
    expect(res.body.error).toBe('API route not found');
  });

  it('GET / and SPA fallback return React index.html', async () => {
    const resHome = await request(app).get('/');
    expect(resHome.status).toBe(200);
    expect(resHome.text).toContain('<div id="root"></div>');

    const resSpa = await request(app).get('/some/unknown/path');
    expect(resSpa.status).toBe(200);
    expect(resSpa.text).toContain('<div id="root"></div>');
  });

  it('GET /images/products/cloth-005.jpg serves the product image', async () => {
    const res = await request(app).get('/images/products/cloth-005.jpg');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/image\//);
  });
});
