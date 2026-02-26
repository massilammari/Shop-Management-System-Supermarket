require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

async function smoke() {
  try {
    const c = await pool.query('SELECT COUNT(*) AS cnt FROM clients');
    const p = await pool.query('SELECT COUNT(*) AS cnt FROM products');
    const s = await pool.query('SELECT COUNT(*) AS cnt FROM sales');
    console.log('clients:', c.rows[0].cnt);
    console.log('products:', p.rows[0].cnt);
    console.log('sales:', s.rows[0].cnt);
    console.log('Smoke test OK');
  } catch (err) {
    console.error('Smoke test failed:', err.message || err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

smoke();
