const fs = require('fs');
const path = require('path');
require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

async function runFile(filePath) {
  const sql = fs.readFileSync(filePath, 'utf8');
  const client = await pool.connect();
  try {
    await client.query(sql);
    console.log(`Executed: ${filePath}`);
  } finally {
    client.release();
  }
}

async function migrate() {
  try {
    const schemaPath = path.join(__dirname, 'migrations', 'schema.sql');
    const seedPath = path.join(__dirname, 'migrations', 'seed.sql');

    console.log('Running schema...');
    await runFile(schemaPath);

    console.log('Running seed...');
    await runFile(seedPath);

    console.log('Migration completed successfully.');
  } catch (err) {
    console.error('Migration failed:', err.message || err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

migrate();
