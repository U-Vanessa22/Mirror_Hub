'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { Pool } = require('@neondatabase/serverless');
const { put } = require('@vercel/blob');
const { restoreSite } = require('../server/site-migration');
const { stateKey, lockClass, lockId } = require('../server/vercel-handler');

const mediaTypes = {
  '.jpg': { contentType: 'image/jpeg', signature: (data) => data[0] === 0xff && data[1] === 0xd8 },
  '.png': {
    contentType: 'image/png',
    signature: (data) => data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
  },
  '.webp': {
    contentType: 'image/webp',
    signature: (data) => data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP',
  },
};

function findLocalMedia(value, names = new Set()) {
  if (typeof value === 'string') {
    if (value.startsWith('/media/')) {
      const match = /^\/media\/([a-f0-9]{32}\.(?:jpg|png|webp))$/.exec(value);
      if (!match) throw new Error('The local data contains an invalid uploaded media URL.');
      names.add(match[1]);
    }
  } else if (Array.isArray(value)) {
    value.forEach((item) => findLocalMedia(item, names));
  } else if (value && typeof value === 'object') {
    Object.values(value).forEach((item) => findLocalMedia(item, names));
  }
  return names;
}

function rewriteMediaUrls(value, urls) {
  if (typeof value === 'string') return urls.get(value) || value;
  if (Array.isArray(value)) return value.map((item) => rewriteMediaUrls(item, urls));
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, rewriteMediaUrls(item, urls)])
    );
  }
  return value;
}

async function migrateVercelData({
  dataFile = process.env.BOOKING_DATA || path.join(__dirname, '..', 'data', 'bookings.json'),
  databaseUrl = process.env.DATABASE_URL,
  PoolClass = Pool,
  putBlob = put,
} = {}) {
  if (!databaseUrl) throw new Error('DATABASE_URL is required.');

  const resolvedDataFile = path.resolve(dataFile);
  const localState = JSON.parse(fs.readFileSync(resolvedDataFile, 'utf8'));
  if (!localState || typeof localState !== 'object' || Array.isArray(localState)) {
    throw new Error('The local data file does not contain a valid state object.');
  }

  const state = {
    contacts: [],
    orders: [],
    chats: {},
    views: {},
    seen: [],
    ...localState,
    site: restoreSite(localState.site),
  };
  const mediaDir = path.join(path.dirname(resolvedDataFile), 'uploads');
  const mediaUrls = new Map();
  const pool = new PoolClass({ connectionString: databaseUrl });
  let client;
  let transactionOpen = false;

  try {
    await pool.query(
      'CREATE TABLE IF NOT EXISTS mirror_hub_state (id text PRIMARY KEY, state jsonb NOT NULL)'
    );
    client = await pool.connect();
    await client.query('BEGIN');
    transactionOpen = true;
    await client.query('SELECT pg_advisory_xact_lock($1, $2)', [lockClass, lockId]);

    const existing = await client.query(
      'SELECT state FROM mirror_hub_state WHERE id = $1',
      [stateKey]
    );
    if (existing.rows.length) {
      throw new Error('The Neon database already contains Mirror Hub state; refusing to overwrite it.');
    }

    for (const name of findLocalMedia(state)) {
      const extension = path.extname(name).toLowerCase();
      const mediaType = mediaTypes[extension];
      const filePath = path.join(mediaDir, name);
      if (!mediaType || !fs.existsSync(filePath)) {
        throw new Error('A referenced local media file is missing or unsupported.');
      }

      const data = fs.readFileSync(filePath);
      if (data.length > 5 * 1024 * 1024 || !mediaType.signature(data)) {
        throw new Error('A referenced local media file is invalid or exceeds 5 MB.');
      }

      const digest = crypto.createHash('sha256').update(data).digest('hex');
      const blob = await putBlob('mirror-hub/imported/' + digest + extension, data, {
        access: 'public',
        addRandomSuffix: false,
        contentType: mediaType.contentType,
      });
      mediaUrls.set('/media/' + name, blob.url);
    }

    const migratedState = rewriteMediaUrls(state, mediaUrls);
    await client.query(
      'INSERT INTO mirror_hub_state (id, state) VALUES ($1, $2::jsonb)',
      [stateKey, JSON.stringify(migratedState)]
    );
    await client.query('COMMIT');
    transactionOpen = false;
    return { mediaCount: mediaUrls.size };
  } catch (error) {
    if (transactionOpen && client) {
      try {
        await client.query('ROLLBACK');
        transactionOpen = false;
      } catch (rollbackError) {
        client.release(true);
        client = null;
        throw new AggregateError([error, rollbackError], 'Migration failed and its transaction could not be rolled back.');
      }
    }
    throw error;
  } finally {
    if (client) client.release();
    if (typeof pool.end === 'function') await pool.end();
  }
}

if (require.main === module) {
  migrateVercelData()
    .then(({ mediaCount }) => {
      console.log('Mirror Hub data migration completed. Uploaded media files: ' + mediaCount + '.');
    })
    .catch((error) => {
      console.error('Mirror Hub data migration failed:', error.message);
      process.exitCode = 1;
    });
}

module.exports = { findLocalMedia, migrateVercelData, rewriteMediaUrls };
