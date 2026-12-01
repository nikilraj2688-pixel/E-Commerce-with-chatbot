import { Router } from 'express';

export function createProductsRouter(products) {
  const router = Router();

  router.get('/', (req, res) => {
    const { category, brand, prime } = req.query;
    let filtered = products;
    if (category) {
      filtered = filtered.filter((p) => p.category.toLowerCase().includes(String(category).toLowerCase()));
    }
    if (brand) {
      filtered = filtered.filter((p) => p.brand.toLowerCase() === String(brand).toLowerCase());
    }
    if (prime === 'true') {
      filtered = filtered.filter((p) => p.prime);
    }
    res.json({ products: filtered, total: filtered.length });
  });

  router.get('/:id', (req, res) => {
    const product = products.find((p) => p.id === req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  });

  return router;
}
