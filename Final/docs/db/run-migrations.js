import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runMigrations() {
  const client = await pool.connect();
  try {
    const sql = fs.readFileSync(path.join(__dirname, 'migrations', '01_init.sql')).toString();
    console.log('Running migrations...');
    await client.query(sql);
    console.log('Migrations completed successfully.');
  } catch (err) {
    console.error('Error running migrations', err);
  } finally {
    client.release();
    pool.end();
  }
}

runMigrations();
