
import { db } from './db.js';

async function importProducts() {
  try {
    console.log('Fetching product dataset...');

    const response = await fetch(
      'https://dummyjson.com/products?limit=0'
    );

    if (!response.ok) {
      throw new Error(`Dataset request failed: ${response.status}`);
    }

    const data = await response.json();

    console.log(`Found ${data.products.length} products`);

    const [existingRows] = await db.query(
      'SELECT name FROM products'
    );

    const existingNames = new Set(
      existingRows.map(p => p.name.trim().toLowerCase())
    );

    let inserted = 0;
    let skipped = 0;

    for (const product of data.products) {
      const name = product.title.trim();

      if (existingNames.has(name.toLowerCase())) {
        skipped++;
        continue;
      }

      const image =
        product.thumbnail ||
        product.images?.[0] ||
        '';

      await db.query(
        `INSERT INTO products
        (name, description, category, price, stock, image_url)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
          name,
          product.description || '',
          product.category || 'Other',
          product.price,
          product.stock || 0,
          image
        ]
      );

      existingNames.add(name.toLowerCase());
      inserted++;

      console.log(`Imported: ${name}`);
    }

    console.log('\nImport completed!');
    console.log(`Inserted: ${inserted}`);
    console.log(`Skipped: ${skipped}`);

    const [[result]] = await db.query(
      'SELECT COUNT(*) AS total FROM products WHERE is_active = TRUE'
    );

    console.log(`Total active products: ${result.total}`);

  } catch (error) {
    console.error('Import failed:', error);
    process.exitCode = 1;

  } finally {
    await db.end();
  }
}

importProducts();
