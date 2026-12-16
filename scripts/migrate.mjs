import { readFile } from 'node:fs/promises';
import { database } from '../lib/db.mjs';

const pool = database();
try {
  await pool.query(await readFile(new URL('../db/001-initial.sql', import.meta.url), 'utf8'));
  console.log('Enquiry schema is ready.');
} finally { await pool.end(); }
