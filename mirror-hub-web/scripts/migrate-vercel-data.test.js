'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { migrateVercelData } = require('./migrate-vercel-data');

function createFakePool(initialState = null) {
  const calls = [];
  let state = initialState;

  class FakePool {
    async query(sql) {
      calls.push(sql);
      return { rows: [] };
    }

    async connect() {
      return {
        async query(sql, params = []) {
          calls.push(sql);
          if (sql.includes('SELECT state FROM mirror_hub_state')) {
            return { rows: state ? [{ state }] : [] };
          }
          if (sql.includes('INSERT INTO mirror_hub_state')) {
            state = JSON.parse(params[1]);
          }
          return { rows: [] };
        },
        release() {},
      };
    }

    async end() {}
  }

  return { PoolClass: FakePool, calls, getState: () => state };
}

test('migrates local state and rewrites referenced uploaded media URLs', async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'mirror-hub-migration-'));
  const dataFile = path.join(directory, 'bookings.json');
  const mediaDir = path.join(directory, 'uploads');
  const fileName = 'a'.repeat(32) + '.png';
  const localUrl = '/media/' + fileName;
  const blobUrl = 'https://test.public.blob.vercel-storage.com/mirror-hub/imported/photo.png';
  const fake = createFakePool();
  const uploaded = [];

  fs.mkdirSync(mediaDir);
  fs.writeFileSync(
    dataFile,
    JSON.stringify({
      bookings: [],
      blocked: [],
      contacts: [{ id: 'keep-this-record' }],
      site: { media: [{ url: localUrl, title: 'Local upload' }] },
    })
  );
  fs.writeFileSync(
    path.join(mediaDir, fileName),
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  );

  try {
    const result = await migrateVercelData({
      dataFile,
      databaseUrl: 'postgresql://test.invalid/test',
      PoolClass: fake.PoolClass,
      putBlob: async (pathname, data, options) => {
        uploaded.push({ pathname, data, options });
        return { url: blobUrl };
      },
    });

    assert.deepEqual(result, { mediaCount: 1 });
    assert.equal(fake.getState().contacts[0].id, 'keep-this-record');
    assert.equal(fake.getState().site.media[0].url, blobUrl);
    assert.equal(uploaded.length, 1);
    assert.equal(uploaded[0].options.access, 'public');
    assert.ok(
      fake.calls.indexOf('BEGIN') <
        fake.calls.indexOf('SELECT pg_advisory_xact_lock($1, $2)')
    );
    assert.ok(
      fake.calls.indexOf('SELECT pg_advisory_xact_lock($1, $2)') <
        fake.calls.indexOf('INSERT INTO mirror_hub_state (id, state) VALUES ($1, $2::jsonb)')
    );
    assert.ok(fake.calls.includes('COMMIT'));
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test('refuses to overwrite a database that already contains Mirror Hub state', async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'mirror-hub-migration-'));
  const dataFile = path.join(directory, 'bookings.json');
  const fake = createFakePool({ site: { media: [] } });
  let uploadAttempted = false;
  fs.writeFileSync(dataFile, JSON.stringify({ bookings: [], blocked: [], site: {} }));

  try {
    await assert.rejects(
      migrateVercelData({
        dataFile,
        databaseUrl: 'postgresql://test.invalid/test',
        PoolClass: fake.PoolClass,
        putBlob: async () => {
          uploadAttempted = true;
          throw new Error('Should not upload media.');
        },
      }),
      /already contains Mirror Hub state/
    );

    assert.equal(uploadAttempted, false);
    assert.ok(fake.calls.includes('ROLLBACK'));
    assert.ok(!fake.calls.some((sql) => sql.includes('INSERT INTO mirror_hub_state')));
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
