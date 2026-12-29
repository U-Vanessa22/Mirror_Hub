'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createServer } = require('./server');

test('gallery details and tagged Seasons uploads are validated and saved', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mirror-gallery-'));
  const server = createServer({
    dataFile: path.join(dir, 'db.json'),
    adminToken: 'gallery-secret',
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

  const base = 'http://127.0.0.1:' + server.address().port;
  const request = (url, body) =>
    fetch(base + url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer gallery-secret',
      },
      body: JSON.stringify(body),
    });

  try {
    const savedSite = await request('/api/admin/site', {
      galleryDetails: {
        'Sky 3.jpeg': {
          title: 'Lake at sunset',
          category: 'Nature',
          description: 'Sunset over the lake',
          price: 45000,
        },
      },
    });
    assert.equal(savedSite.status, 200);
    let site = await (await fetch(base + '/api/site')).json();
    assert.deepEqual(site.galleryDetails['Sky 3.jpeg'], {
      title: 'Lake at sunset',
      category: 'Nature',
      description: 'Sunset over the lake',
      price: 45000,
    });

    const registeredMedia = await request('/api/admin/media/register', {
      url: 'https://test.public.blob.vercel-storage.com/mirror-hub/photo.png',
      section: 'gallery',
      title: 'Vercel gallery photo',
      category: 'Nature',
      description: 'Stored in object storage',
      price: 20,
    });
    assert.equal(registeredMedia.status, 201);
    site = await (await fetch(base + '/api/site')).json();
    assert.equal(site.media[0].url, 'https://test.public.blob.vercel-storage.com/mirror-hub/photo.png');

    const rejectedRemoteMedia = await request('/api/admin/media/register', {
      url: 'https://example.com/photo.png',
      section: 'gallery',
      title: 'External image',
      category: 'Nature',
      description: 'Should not be accepted',
    });
    assert.equal(rejectedRemoteMedia.status, 400);

    const invalidDetails = await request('/api/admin/site', {
      galleryDetails: {
        'Sky 3.jpeg': { description: 'Sunset', price: -1 },
      },
    });
    assert.equal(invalidDetails.status, 400);

    const data =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aQwAAAABJRU5ErkJggg==';
    const uploaded = await request('/api/admin/media', {
      section: 'seasons',
      title: 'Wedding look',
      collection: 'wedding',
      audience: 'men',
      data,
    });
    assert.equal(uploaded.status, 201);
    const uploadedMedia = await uploaded.json();
    assert.deepEqual(
      {
        collection: uploadedMedia.collection,
        audience: uploadedMedia.audience,
      },
      { collection: 'wedding', audience: 'men' }
    );

    const invalidCategory = await request('/api/admin/media', {
      section: 'seasons',
      title: 'Uncategorized look',
      collection: 'formal',
      audience: 'men',
      data,
    });
    assert.equal(invalidCategory.status, 400);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
