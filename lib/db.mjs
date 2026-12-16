import pg from 'pg';
const { Pool } = pg;
let pool;

export function database() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL missing');
  return pool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 3,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 4000,
    query_timeout: 5000,
    allowExitOnIdle: true,
  });
}

export async function saveLead(lead, buckets, db = database()) {
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const inserted = await client.query(
      `INSERT INTO enquiries (request_id, name, email, business, market, interest, website, challenge)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (request_id) DO NOTHING RETURNING request_id`,
      [lead.requestId, lead.name, lead.email, lead.business, lead.market, lead.interest, lead.website, lead.challenge],
    );
    if (!inserted.rowCount) { await client.query('ROLLBACK'); return 'duplicate'; }
    // Consistent lock order for simultaneous requests sharing a rate-limit bucket.
    for (const bucket of [...buckets].sort((a,b) => a.key.localeCompare(b.key))) {
      const limited = await client.query(
        `INSERT INTO enquiry_limits (key, expires_at, hits) VALUES ($1,$2,1)
         ON CONFLICT (key) DO UPDATE SET hits = enquiry_limits.hits + 1
         WHERE enquiry_limits.hits < $3 RETURNING hits`,
        [bucket.key, bucket.expiresAt, bucket.limit],
      );
      if (!limited.rowCount) { await client.query('ROLLBACK'); return 'limited'; }
    }
    await client.query('DELETE FROM enquiry_limits WHERE expires_at < now()');
    await client.query('COMMIT');
    return 'saved';
  } catch (error) {
    try { await client.query('ROLLBACK'); } catch { /* keep the original error */ }
    throw error;
  } finally { client.release(); }
}

export async function latestLeads(db = database()) {
  const { rows } = await db.query(
    'SELECT name,email,business,market,interest,website,challenge,created_at FROM enquiries ORDER BY created_at DESC LIMIT 50'
  );
  return rows;
}
