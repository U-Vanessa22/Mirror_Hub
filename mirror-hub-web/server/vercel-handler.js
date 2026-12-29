'use strict';

const { Pool } = require('@neondatabase/serverless');
const { del, put } = require('@vercel/blob');
const { handleUpload } = require('@vercel/blob/client');
const { createServer } = require('./server');
const { restoreSite } = require('./site-migration');

const stateKey = 'mirror-hub';
const lockClass = 29481;
const lockId = 1;
const mimeTypes = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

function validAdminToken(token) {
  const expected = process.env.ADMIN_TOKEN || '';
  if (!expected || typeof token !== 'string') return false;
  const actualBytes = Buffer.from(token);
  const expectedBytes = Buffer.from(expected);
  return (
    actualBytes.length === expectedBytes.length &&
    require('node:crypto').timingSafeEqual(actualBytes, expectedBytes)
  );
}

async function handleBlobUpload(req, res, blobUpload) {
  if (!process.env.ADMIN_TOKEN || !process.env.BLOB_READ_WRITE_TOKEN) {
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.end(JSON.stringify({ error: 'Image upload is not configured.' }));
  }
  try {
    const body =
      typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const host = process.env.VERCEL_URL || req.headers.host || 'localhost';
    const request = new Request('https://' + host + req.url, {
      method: req.method,
      headers: req.headers,
      body: JSON.stringify(body),
    });
    const response = await blobUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        let payload;
        try {
          payload = JSON.parse(clientPayload || '{}');
        } catch {
          throw new Error('Invalid upload authorization.');
        }
        if (!validAdminToken(payload.adminToken)) {
          throw new Error('Valid administrator token required.');
        }
        if (!/^mirror-hub\/[^/]+\.(jpe?g|png|webp)$/i.test(pathname)) {
          throw new Error('Invalid image path.');
        }
        return {
          allowedContentTypes: ['image/jpeg', 'image/png', 'image/webp'],
          maximumSizeInBytes: 5 * 1024 * 1024,
          addRandomSuffix: true,
          validUntil: Date.now() + 10 * 60 * 1000,
        };
      },
    });
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(response));
  } catch (error) {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: error.message }));
  }
}

function requestedApiUrl(req) {
  const original = new URL(req.url || '/', 'http://localhost');
  const route = req.query?.path || original.searchParams.get('path');
  const routePath = Array.isArray(route) ? route.join('/') : route;
  if (typeof routePath !== 'string' || !routePath || routePath.includes('..')) {
    throw Object.assign(new Error('Invalid API path.'), { statusCode: 400 });
  }

  original.searchParams.delete('path');
  const query = original.searchParams.toString();
  return '/api/' + routePath.replace(/^\/+/, '') + (query ? '?' + query : '');
}

function requestWithBody(req, url) {
  if (req.body === undefined || ['GET', 'HEAD'].includes(req.method)) {
    req.url = url;
    return req;
  }

  const { Readable } = require('node:stream');
  const body = Buffer.isBuffer(req.body)
    ? req.body
    : Buffer.from(typeof req.body === 'string' ? req.body : JSON.stringify(req.body));
  const request = Readable.from([body]);
  request.method = req.method;
  request.url = url;
  request.headers = req.headers;
  return request;
}

function createVercelHandler({
  PoolClass = Pool,
  putBlob = put,
  deleteBlob = del,
  blobUpload = handleUpload,
} = {}) {
  let pool;

  return async function handler(req, res) {
    let url;
    try {
      url = requestedApiUrl(req);
    } catch (error) {
      res.statusCode = error.statusCode || 400;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      return res.end(JSON.stringify({ error: error.message }));
    }

    if (url.startsWith('/api/admin/blob-upload') && req.method === 'POST') {
      return handleBlobUpload(req, res, blobUpload);
    }

    if (!process.env.DATABASE_URL) {
      res.statusCode = 503;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      return res.end(JSON.stringify({ error: 'Admin API database is not configured.' }));
    }

    try {
      if (!pool) pool = new PoolClass({ connectionString: process.env.DATABASE_URL });
      await pool.query(
        'CREATE TABLE IF NOT EXISTS mirror_hub_state (id text PRIMARY KEY, state jsonb NOT NULL)'
      );

      const client = await pool.connect();
      let transactionOpen = false;
      try {
        await client.query('BEGIN');
        transactionOpen = true;
        await client.query('SELECT pg_advisory_xact_lock($1, $2)', [
          lockClass,
          lockId,
        ]);
        const result = await client.query(
          'SELECT state FROM mirror_hub_state WHERE id = $1',
          [stateKey]
        );
        const initialState = result.rows[0]?.state || {
          bookings: [],
          blocked: [],
          contacts: [],
          orders: [],
          chats: {},
          views: {},
          seen: [],
          site: restoreSite(null),
        };
        if (!result.rows.length) {
          await client.query(
            'INSERT INTO mirror_hub_state (id, state) VALUES ($1, $2::jsonb)',
            [stateKey, JSON.stringify(initialState)]
          );
        }

        const server = createServer({
          initialState,
          adminToken: process.env.ADMIN_TOKEN || '',
          persistState: async (state) => {
            await client.query(
              'UPDATE mirror_hub_state SET state = $1::jsonb WHERE id = $2',
              [JSON.stringify(state), stateKey]
            );
          },
          beforeResponse: async () => {
            if (transactionOpen) {
              await client.query('COMMIT');
              transactionOpen = false;
            }
          },
          saveMedia: async (name, data, extension) => {
            const blob = await putBlob('mirror-hub/' + name, data, {
              access: 'public',
              addRandomSuffix: false,
              contentType: mimeTypes[extension],
            });
            return blob.url;
          },
          deleteMedia: deleteBlob,
        });

        await new Promise((resolve) => {
          res.once('finish', resolve);
          res.once('close', resolve);
          server.emit('request', requestWithBody(req, url), res);
        });
      } finally {
        if (transactionOpen) {
          try {
            await client.query('ROLLBACK');
          } catch (error) {
            client.release(true);
            throw error;
          }
        }
        client.release();
      }
    } catch (error) {
      console.error('Vercel API request failed:', error.message);
      if (!res.headersSent) {
        res.statusCode = 503;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ error: 'Mirror Hub service is unavailable. Please try again.' }));
      }
    }
  };
}

module.exports = {
  createVercelHandler,
  requestedApiUrl,
  stateKey,
  lockClass,
  lockId,
};
