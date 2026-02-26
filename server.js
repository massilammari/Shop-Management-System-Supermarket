const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// sales with product and client info, with pagination
app.get('/api/sales', async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 100;
  const offset = (page - 1) * limit;

  try {
    const data = await pool.query(`
      SELECT s.order_id, s.order_date, s.sales_amount, 
             c.customer_name, p.product_name
      FROM sales s
      LEFT JOIN clients c ON s.customer_id = c.id
      LEFT JOIN products p ON s.product_id = p.id
      ORDER BY s.order_date DESC
      LIMIT $1 OFFSET $2`, [limit, offset]);

    const total = await pool.query('SELECT COUNT(*) FROM sales');
    res.json({ data: data.rows, pagination: { total: parseInt(total.rows[0].count), pages: Math.ceil(total.rows[0].count / limit) } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// products
app.get('/api/products', async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 100;
  const offset = (page - 1) * limit;
  try {
    const data = await pool.query('SELECT * FROM products ORDER BY id LIMIT $1 OFFSET $2', [limit, offset]);
    const total = await pool.query('SELECT COUNT(*) FROM products');
    res.json({ data: data.rows, pagination: { pages: Math.ceil(total.rows[0].count / limit) } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// clients
app.get('/api/clients', async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 100;
  const offset = (page - 1) * limit;
  try {
    const data = await pool.query('SELECT * FROM clients ORDER BY id LIMIT $1 OFFSET $2', [limit, offset]);
    const total = await pool.query('SELECT COUNT(*) FROM clients');
    res.json({ data: data.rows, pagination: { page, limit, total: parseInt(total.rows[0].count,10), pages: Math.ceil(total.rows[0].count / limit) } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Dashboard stats for a given month
app.get('/api/dashboard-stats', async (req, res) => {
  try {
    let startIso, endIso;

    if (req.query.fromDate && req.query.toDate) {
     
      startIso = new Date(req.query.fromDate + 'T00:00:00Z').toISOString();
      endIso = new Date(req.query.toDate + 'T23:59:59Z').toISOString();
    } else {
     
      const now = new Date();
      const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const start = new Date(prev.getFullYear(), prev.getMonth(), 1);
      const end = new Date(prev.getFullYear(), prev.getMonth() + 1, 1);
      startIso = start.toISOString();
      endIso = end.toISOString();
    }

    // total profit for the month
    const profitRes = await pool.query(
      'SELECT COALESCE(SUM(sales_amount),0) AS total_profit FROM sales WHERE order_date >= $1 AND order_date < $2',
      [startIso, endIso]
    );

    // best client in the month
    const bestClientRes = await pool.query(
      `SELECT c.customer_name, SUM(s.sales_amount) AS total
       FROM sales s
       JOIN clients c ON s.customer_id = c.id
       WHERE s.order_date >= $1 AND s.order_date < $2
       GROUP BY c.customer_name
       ORDER BY total DESC
       LIMIT 1`,
      [startIso, endIso]
    );

    // top product in the month
    const topProductRes = await pool.query(
      `SELECT p.product_name, SUM(s.sales_amount) AS total
       FROM sales s
       JOIN products p ON s.product_id = p.id
       WHERE s.order_date >= $1 AND s.order_date < $2
       GROUP BY p.product_name
       ORDER BY total DESC
       LIMIT 1`,
      [startIso, endIso]
    );

    // recent sales overall 
    const recentRes = await pool.query(
      `SELECT s.order_id, s.order_date, s.sales_amount, c.customer_name, p.product_name
       FROM sales s
       LEFT JOIN clients c ON s.customer_id = c.id
       LEFT JOIN products p ON s.product_id = p.id
       ORDER BY s.order_date DESC
       LIMIT 1000`
    );
    res.json({
      totalProfit: parseFloat(profitRes.rows[0].total_profit) || 0,
      bestClient: bestClientRes.rows[0] ? bestClientRes.rows[0].customer_name : null,
      topProduct: topProductRes.rows[0] ? topProductRes.rows[0].product_name : null,
      recentSales: recentRes.rows
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//add product
app.post('/api/products', async (req, res) => {
  const { product_name, category, sub_category, unit_price, stock_quantity } = req.body;

  if (!product_name || !category || unit_price == null) {
    return res.status(400).json({ error: 'product_name, category, and unit_price are required.' });
  }

  try {
    
    const id = 'PRD-' + Date.now();

    const result = await pool.query(
      `INSERT INTO products (id, product_name, category, sub_category, unit_price, stock_quantity)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [id, product_name, category, sub_category || null, unit_price, stock_quantity || 0]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

//search products by name
app.get('/api/products/search', async (req, res) => {
  const { name } = req.query;
  try {
    const data = await pool.query(
      "SELECT * FROM products WHERE product_name ILIKE $1 LIMIT 20",
      [`%${name}%`]
    );
    res.json(data.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

//edit product
app.put('/api/products/:id', async (req, res) => {
  const { product_name, category, sub_category, unit_price, stock_quantity } = req.body;

  if (!product_name || !category || unit_price == null) {
    return res.status(400).json({ error: 'product_name, category, and unit_price are required.' });
  }

  try {
    const result = await pool.query(
      `UPDATE products
       SET product_name = $1, category = $2, sub_category = $3, unit_price = $4, stock_quantity = $5
       WHERE id = $6
       RETURNING *`,
      [product_name, category, sub_category || null, unit_price, stock_quantity || 0, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// delete product
app.delete('/api/products/:id', async (req, res) => {
  try {
    await pool.query("DELETE FROM products WHERE id = $1", [req.params.id]);
    res.json({ message: "Deleted" });
  } catch (err) { res.status(500).json({ error: err.message }); }
});
// buy product (decrease stock by 1)
app.post('/api/products/:id/buy', async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE products
       SET stock_quantity = stock_quantity - 1
       WHERE id = $1 AND stock_quantity > 0
       RETURNING *`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ error: "Out of stock" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.listen(5000, () => console.log(' Server running on http://localhost:5000'));