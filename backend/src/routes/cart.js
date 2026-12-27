import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  const [rows] = await db.query(
    `SELECT p.id, p.name, p.price, p.image_url, p.stock, c.quantity
     FROM cart_items c JOIN products p ON p.id=c.product_id
     WHERE c.user_id=? AND p.is_active=TRUE ORDER BY p.name`,
    [req.user.id]
  );
  res.json(rows);
});

// sets the quantity of one product (adds it if not in the cart)
router.put('/:productId', async (req, res) => {
  const quantity = Number(req.body.quantity);
  if (!Number.isInteger(quantity) || quantity < 1) return res.status(400).json({ message: 'Invalid quantity' });
  const [[product]] = await db.query('SELECT stock FROM products WHERE id=? AND is_active=TRUE', [req.params.productId]);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  if (quantity > product.stock) return res.status(400).json({ message: `Only ${product.stock} in stock` });
  await db.query(
    'INSERT INTO cart_items (user_id,product_id,quantity) VALUES (?,?,?) ON DUPLICATE KEY UPDATE quantity=?',
    [req.user.id, req.params.productId, quantity, quantity]
  );
  res.status(204).end();
});

router.delete('/:productId', async (req, res) => {
  await db.query('DELETE FROM cart_items WHERE user_id=? AND product_id=?', [req.user.id, req.params.productId]);
  res.status(204).end();
});

export default router;
