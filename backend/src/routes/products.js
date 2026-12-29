
import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

// GET /api/products
// Supports search, category, price filters, sorting and pagination
router.get('/', async (req, res) => {
  try {
    const {
      search,
      category,
      sort,
      minPrice,
      maxPrice,
      page,
      limit
    } = req.query;

    let sql = 'SELECT * FROM products WHERE is_active = TRUE';
    let countSql = 'SELECT COUNT(*) AS total FROM products WHERE is_active = TRUE';

    const params = [];

    // Search products by name
    if (search) {
      const searchValue = String(search).trim();

      if (searchValue) {
        sql += ' AND name LIKE ?';
        countSql += ' AND name LIKE ?';
        params.push(`%${searchValue}%`);
      }
    }

    // Filter by category
    if (category) {
      sql += ' AND category = ?';
      countSql += ' AND category = ?';
      params.push(String(category));
    }

    // Minimum price filter
    if (minPrice !== undefined && minPrice !== '') {
      const min = Number(minPrice);

      if (!Number.isFinite(min) || min < 0) {
        return res.status(400).json({
          message: 'Invalid minimum price'
        });
      }

      sql += ' AND price >= ?';
      countSql += ' AND price >= ?';
      params.push(min);
    }

    // Maximum price filter
    if (maxPrice !== undefined && maxPrice !== '') {
      const max = Number(maxPrice);

      if (!Number.isFinite(max) || max < 0) {
        return res.status(400).json({
          message: 'Invalid maximum price'
        });
      }

      sql += ' AND price <= ?';
      countSql += ' AND price <= ?';
      params.push(max);
    }

    // Validate price range
    if (
      minPrice !== undefined &&
      maxPrice !== undefined &&
      minPrice !== '' &&
      maxPrice !== '' &&
      Number(minPrice) > Number(maxPrice)
    ) {
      return res.status(400).json({
        message: 'Minimum price cannot exceed maximum price'
      });
    }

    // Allowed sorting options
    const sortOptions = {
      price_asc: 'price ASC',
      price_desc: 'price DESC',
      newest: 'id DESC',
      oldest: 'id ASC',
      name_asc: 'name ASC',
      name_desc: 'name DESC'
    };

    sql += ` ORDER BY ${sortOptions[sort] || 'id DESC'}`;

    // Optional pagination for backward compatibility
    if (page !== undefined || limit !== undefined) {
      const currentPage = Number(page ?? 1);
      const pageSize = Number(limit ?? 12);

      if (
        !Number.isInteger(currentPage) ||
        currentPage < 1 ||
        !Number.isInteger(pageSize) ||
        pageSize < 1 ||
        pageSize > 100
      ) {
        return res.status(400).json({
          message: 'Invalid pagination values'
        });
      }

      const offset = (currentPage - 1) * pageSize;

      // Get total matching products
      const [countRows] = await db.query(countSql, params);
      const total = Number(countRows[0].total);

      // Fetch current page
      const [rows] = await db.query(
        `${sql} LIMIT ? OFFSET ?`,
        [...params, pageSize, offset]
      );

      return res.json({
        products: rows,
        pagination: {
          currentPage,
          pageSize,
          totalProducts: total,
          totalPages: Math.ceil(total / pageSize)
        }
      });
    }

    // Existing response format when pagination is not requested
    const [rows] = await db.query(sql, params);
    res.json(rows);

  } catch (error) {
    console.error('Product fetch error:', error);

    res.status(500).json({
      message: 'Unable to fetch products'
    });
  }
});


// GET /api/products/categories
router.get('/categories', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT DISTINCT category FROM products WHERE is_active = TRUE ORDER BY category'
    );

    res.json(rows.map((r) => r.category));

  } catch (error) {
    console.error('Category fetch error:', error);

    res.status(500).json({
      message: 'Unable to fetch categories'
    });
  }
});


// GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const [[product]] = await db.query(
      'SELECT * FROM products WHERE id = ? AND is_active = TRUE',
      [req.params.id]
    );

    if (!product) {
      return res.status(404).json({
        message: 'Product not found'
      });
    }

    res.json(product);

  } catch (error) {
    console.error('Single product fetch error:', error);

    res.status(500).json({
      message: 'Unable to fetch product'
    });
  }
});


// Validate and read product details
function readProduct(body) {
  const p = {
    name: String(body.name || '').trim(),
    description: String(body.description || ''),
    category: String(body.category || '').trim(),
    price: Number(body.price),
    stock: Number(body.stock),
    image_url: String(body.image_url || ''),
  };

  return (
    p.name &&
    p.category &&
    Number.isFinite(p.price) &&
    p.price > 0 &&
    Number.isInteger(p.stock) &&
    p.stock >= 0
  ) ? p : null;
}


// POST /api/products - Admin only
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const p = readProduct(req.body);

    if (!p) {
      return res.status(400).json({
        message: 'Invalid product details'
      });
    }

    const [r] = await db.query(
      'INSERT INTO products SET ?',
      [p]
    );

    res.status(201).json({
      id: r.insertId,
      ...p
    });

  } catch (error) {
    console.error('Product creation error:', error);

    res.status(500).json({
      message: 'Unable to create product'
    });
  }
});


// PUT /api/products/:id - Admin only
router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const p = readProduct(req.body);

    if (!p) {
      return res.status(400).json({
        message: 'Invalid product details'
      });
    }

    const [r] = await db.query(
      'UPDATE products SET ? WHERE id = ? AND is_active = TRUE',
      [p, req.params.id]
    );

    if (!r.affectedRows) {
      return res.status(404).json({
        message: 'Product not found'
      });
    }

    res.json({
      id: Number(req.params.id),
      ...p
    });

  } catch (error) {
    console.error('Product update error:', error);

    res.status(500).json({
      message: 'Unable to update product'
    });
  }
});


// DELETE /api/products/:id - Admin only
// Soft delete to preserve historical order information
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const [r] = await db.query(
      'UPDATE products SET is_active = FALSE WHERE id = ? AND is_active = TRUE',
      [req.params.id]
    );

    if (!r.affectedRows) {
      return res.status(404).json({
        message: 'Product not found'
      });
    }

    res.status(204).end();

  } catch (error) {
    console.error('Product deletion error:', error);

    res.status(500).json({
      message: 'Unable to delete product'
    });
  }
});

export default router;
