import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

// Place an order from the cart. A transaction means all steps succeed or none do.
router.post('/', async (req, res) => {
  const address = String(req.body.address || '').trim();
  if (address.length < 10 || address.length > 500) return res.status(400).json({ message: 'Enter your full address' });

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    // FOR UPDATE locks the rows so two buyers cannot take the last item
    const [items] = await conn.query(
      `SELECT c.product_id, c.quantity, p.name, p.price, p.stock
       FROM cart_items c JOIN products p ON p.id=c.product_id
       WHERE c.user_id=? AND p.is_active=TRUE FOR UPDATE`,
      [req.user.id]
    );
    const short = items.find((i) => i.quantity > i.stock);
    if (!items.length || short) {
      await conn.rollback();
      return res.status(400).json({ message: short ? `Not enough stock for ${short.name}` : 'Cart is empty' });
    }
    // the total is calculated here; never trust a price sent by the browser
    const total = items.reduce((sum, i) => sum + Math.round(i.price * 100) * i.quantity, 0) / 100;
    const [order] = await conn.query('INSERT INTO orders (user_id,total,address) VALUES (?,?,?)', [req.user.id, total, address]);
    for (const i of items) {
      await conn.query('INSERT INTO order_items (order_id,product_id,quantity,price) VALUES (?,?,?,?)', [order.insertId, i.product_id, i.quantity, i.price]);
      await conn.query('UPDATE products SET stock=stock-? WHERE id=?', [i.quantity, i.product_id]);
    }
    await conn.query('DELETE FROM cart_items WHERE user_id=?', [req.user.id]);
    await conn.commit();
    res.status(201).json({ id: order.insertId, total });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

async function withItems(orders) {
  if (!orders.length) return orders;
  const [items] = await db.query(
    `SELECT i.order_id, i.quantity, i.price, p.name FROM order_items i
     JOIN products p ON p.id=i.product_id WHERE i.order_id IN (?)`,
    [orders.map((o) => o.id)]
  );
  return orders.map((o) => ({ ...o, items: items.filter((i) => i.order_id === o.id) }));
}

router.get('/', async (req, res) => {
  const [orders] = await db.query('SELECT * FROM orders WHERE user_id=? ORDER BY id DESC', [req.user.id]);
  res.json(await withItems(orders));
});

router.get('/all', requireAdmin, async (req, res) => {
  const [orders] = await db.query('SELECT o.*, u.name AS customer FROM orders o JOIN users u ON u.id=o.user_id ORDER BY o.id DESC');
  res.json(await withItems(orders));
});

router.patch('/:id', requireAdmin, async (req, res) => {
  const { status } = req.body;
  if (!['placed', 'shipped', 'delivered'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
  await db.query('UPDATE orders SET status=? WHERE id=?', [status, req.params.id]);
  res.status(204).end();
});

export default router;
