// Creates the database, tables and sample products. Safe to run more than once.
import fs from 'node:fs/promises';
import mysql from 'mysql2/promise';
import { dbOptions } from './config.js';

const { database, ...serverOptions } = dbOptions;
const conn = await mysql.createConnection({ ...serverOptions, multipleStatements: true });
const read = (file) => fs.readFile(new URL(`../sql/${file}`, import.meta.url), 'utf8');

await conn.query(`CREATE DATABASE IF NOT EXISTS \`${database}\``);
await conn.query(`USE \`${database}\``);
await conn.query(await read('schema.sql'));
const [[{ count }]] = await conn.query('SELECT COUNT(*) AS count FROM products');
if (count === 0) await conn.query(await read('seed.sql'));
await conn.query(`UPDATE products SET image_url = CASE image_url WHEN 'https://placehold.co/400x400?text=Headphones' THEN '/images/headphones.svg' WHEN 'https://placehold.co/400x400?text=Smart+Watch' THEN '/images/watch.svg' WHEN 'https://placehold.co/400x400?text=Charger' THEN '/images/charger.svg' WHEN 'https://placehold.co/400x400?text=T-Shirt' THEN '/images/tshirt.svg' WHEN 'https://placehold.co/400x400?text=Shoes' THEN '/images/shoes.svg' WHEN 'https://placehold.co/400x400?text=Backpack' THEN '/images/backpack.svg' WHEN 'https://placehold.co/400x400?text=Bottle' THEN '/images/bottle.svg' WHEN 'https://placehold.co/400x400?text=Mixer' THEN '/images/mixer.svg' WHEN 'https://placehold.co/400x400?text=JS+Book' THEN '/images/book.svg' ELSE image_url END`);
await conn.end();
console.log('Database ready');
