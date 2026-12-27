import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import { db } from '../db.js';

const router = Router();
router.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 50 })); // slows password guessing

function session(user) {
  const payload = { id: user.id, name: user.name, role: user.role };
  return { token: jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' }), user: payload };
}

router.post('/register', async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8) {
    return res.status(400).json({ message: 'Enter a name, a valid email and a password of 8+ characters' });
  }
  try {
    const hash = await bcrypt.hash(password, 10);
    const [r] = await db.query('INSERT INTO users (name,email,password_hash) VALUES (?,?,?)', [name, email, hash]);
    res.status(201).json(session({ id: r.insertId, name, role: 'customer' }));
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Email already registered' });
    throw err;
  }
});

router.post('/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const [[user]] = await db.query('SELECT * FROM users WHERE email=?', [email]);
  const ok = user && (await bcrypt.compare(String(req.body.password || ''), user.password_hash));
  if (!ok) return res.status(401).json({ message: 'Wrong email or password' });
  res.json(session(user));
});

export default router;
