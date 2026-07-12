import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runSeeds() {
  const client = await pool.connect();
  try {
    const sql = fs.readFileSync(path.join(__dirname, 'seeds', '01_demo_data.sql')).toString();
    console.log('Running seeds...');
    await client.query(sql);
    console.log('Seeds completed successfully.');
  } catch (err) {
    console.error('Error running seeds', err);
  } finally {
    client.release();
    pool.end();
  }
}

runSeeds();
