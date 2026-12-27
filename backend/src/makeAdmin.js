import { db } from './db.js';

const email = process.argv[2];
const [result] = await db.query("UPDATE users SET role='admin' WHERE email=?", [email || '']);
console.log(result.affectedRows ? `${email} is now admin. Log out and log in again.` : 'User not found. Register first, then run: npm run make-admin -- you@example.com');
await db.end();
