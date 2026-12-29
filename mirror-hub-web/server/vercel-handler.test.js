'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { createVercelHandler, requestedApiUrl } = require('./vercel-handler');

test('Vercel API rewrite restores route path and retains query parameters', () => {
  const req = {
    url: '/api?path=availability&date=2026-12-30',
    query: { path: 'availability', date: '2026-12-30' },
  };
  assert.equal(
    requestedApiUrl(req),
    '/api/availability?date=2026-12-30'
  );
});

test('Vercel function persists API changes in shared state', async () => {
  const previousDatabaseUrl = process.env.DATABASE_URL;
  const previousAdminToken = process.env.ADMIN_TOKEN;
  process.env.DATABASE_URL = 'postgresql://test.invalid/test';
  process.env.ADMIN_TOKEN = 'test-token';

  let state = null;
  const deletedBlobs = [];
  const clientQueries = [];
  class FakePool {
    async query() {
      return { rows: [] };
    }

    async connect() {
      return {
        async query(sql, params = []) {
          clientQueries.push(sql);
          if (sql.includes('SELECT state FROM mirror_hub_state')) {
            return { rows: state ? [{ state }] : [] };
          }
          if (sql.includes('INSERT INTO mirror_hub_state')) {
            state = JSON.parse(params[1]);
          }
          if (sql.includes('UPDATE mirror_hub_state')) {
            state = JSON.parse(params[0]);
          }
          return { rows: [] };
        },
        release() {},
      };
    }
  }

  const handler = createVercelHandler({
    PoolClass: FakePool,
    putBlob: async () => ({ url: 'https://test.public.blob.vercel-storage.com/test' }),
    deleteBlob: async (url) => deletedBlobs.push(url),
  });
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    req.query = Object.fromEntries(url.searchParams);
    handler(req, res);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;

  try {
    const saved = await fetch(base + '/api?path=admin/site', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer test-token',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ aboutTitle: 'Saved from Vercel function' }),
    });
    assert.equal(saved.status, 200);

    const site = await fetch(base + '/api?path=site');
    assert.equal(site.status, 200);
    assert.equal((await site.json()).aboutTitle, 'Saved from Vercel function');
    assert.equal(state.site.aboutTitle, 'Saved from Vercel function');
    const transactionStart = clientQueries.indexOf('BEGIN');
    const lock = clientQueries.indexOf('SELECT pg_advisory_xact_lock($1, $2)');
    const stateUpdate = clientQueries.findIndex((sql) =>
      sql.includes('UPDATE mirror_hub_state')
    );
    const transactionCommit = clientQueries.indexOf('COMMIT');
    assert.ok(transactionStart >= 0 && transactionStart < lock);
    assert.ok(lock < stateUpdate && stateUpdate < transactionCommit);

    const uploaded = await fetch(base + '/api?path=admin/media', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer test-token',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        section: 'gallery',
        title: 'Test photo',
        category: 'Nature',
        description: 'Stored in Blob',
        data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aQwAAAABJRU5ErkJggg==',
      }),
    });
    assert.equal(uploaded.status, 201);
    const media = await uploaded.json();
    assert.equal(media.url, 'https://test.public.blob.vercel-storage.com/test');
    assert.equal(state.site.media.length, 1);

    const removed = await fetch(base + '/api?path=admin/media/remove', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer test-token',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ url: media.url }),
    });
    assert.equal(removed.status, 200);
    assert.deepEqual(deletedBlobs, [media.url]);
    assert.equal(state.site.media.length, 0);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    if (previousDatabaseUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = previousDatabaseUrl;
    if (previousAdminToken === undefined) delete process.env.ADMIN_TOKEN;
    else process.env.ADMIN_TOKEN = previousAdminToken;
  }
});

test('Blob upload tokens are issued only for a valid administrator token', async () => {
  const saved = {
    database: process.env.DATABASE_URL,
    admin: process.env.ADMIN_TOKEN,
    blob: process.env.BLOB_READ_WRITE_TOKEN,
  };
  process.env.DATABASE_URL = 'postgresql://test.invalid/test';
  process.env.ADMIN_TOKEN = 'test-token';
  process.env.BLOB_READ_WRITE_TOKEN = 'test-blob-token';
  let tokenOptions;
  let submittedToken = 'test-token';
  const handler = createVercelHandler({
    blobUpload: async ({ onBeforeGenerateToken }) => {
      tokenOptions = await onBeforeGenerateToken(
        'mirror-hub/photo.png',
        JSON.stringify({ adminToken: submittedToken })
      );
      return { authorized: true };
    },
  });
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    req.query = Object.fromEntries(url.searchParams);
    handler(req, res);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

  try {
    const response = await fetch(
      'http://127.0.0.1:' + server.address().port + '/api?path=admin/blob-upload',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      }
    );
    assert.equal(response.status, 200);
    assert.deepEqual(tokenOptions.allowedContentTypes, [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]);
    assert.equal(tokenOptions.maximumSizeInBytes, 5 * 1024 * 1024);
    submittedToken = 'incorrect-token';
    const rejected = await fetch(
      'http://127.0.0.1:' + server.address().port + '/api?path=admin/blob-upload',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      }
    );
    assert.equal(rejected.status, 400);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    if (saved.database === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = saved.database;
    if (saved.admin === undefined) delete process.env.ADMIN_TOKEN;
    else process.env.ADMIN_TOKEN = saved.admin;
    if (saved.blob === undefined) delete process.env.BLOB_READ_WRITE_TOKEN;
    else process.env.BLOB_READ_WRITE_TOKEN = saved.blob;
  }
});
