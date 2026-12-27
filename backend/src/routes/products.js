import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

// GET /api/products?search=shoe&category=Fashion&sort=price_asc
router.get('/', async (req, res) => {
  const { search, category, sort } = req.query;
  let sql = 'SELECT * FROM products WHERE is_active=TRUE';
  const params = [];
  if (search) { sql += ' AND name LIKE ?'; params.push(`%${search}%`); }
  if (category) { sql += ' AND category=?'; params.push(String(category)); }
  // only fixed text goes into ORDER BY, never user input
  sql += sort === 'price_asc' ? ' ORDER BY price' : sort === 'price_desc' ? ' ORDER BY price DESC' : ' ORDER BY id DESC';
  const [rows] = await db.query(sql, params);
  res.json(rows);
});

router.get('/categories', async (req, res) => {
  const [rows] = await db.query('SELECT DISTINCT category FROM products WHERE is_active=TRUE ORDER BY category');
  res.json(rows.map((r) => r.category));
});

router.get('/:id', async (req, res) => {
  const [[product]] = await db.query('SELECT * FROM products WHERE id=? AND is_active=TRUE', [req.params.id]);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

function readProduct(body) {
  const p = {
    name: String(body.name || '').trim(),
    description: String(body.description || ''),
    category: String(body.category || '').trim(),
    price: Number(body.price),
    stock: Number(body.stock),
    image_url: String(body.image_url || ''),
  };
  return p.name && p.category && p.price > 0 && Number.isInteger(p.stock) && p.stock >= 0 ? p : null;
}

router.post('/', requireAuth, requireAdmin, async (req, res) => {
  const p = readProduct(req.body);
  if (!p) return res.status(400).json({ message: 'Invalid product details' });
  const [r] = await db.query('INSERT INTO products SET ?', [p]);
  res.status(201).json({ id: r.insertId, ...p });
});

router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  const p = readProduct(req.body);
  if (!p) return res.status(400).json({ message: 'Invalid product details' });
  const [r] = await db.query('UPDATE products SET ? WHERE id=?', [p, req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ message: 'Product not found' });
  res.json({ id: Number(req.params.id), ...p });
});

// soft delete, so old orders still show the product
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  await db.query('UPDATE products SET is_active=FALSE WHERE id=?', [req.params.id]);
  res.status(204).end();
});

export default router;
