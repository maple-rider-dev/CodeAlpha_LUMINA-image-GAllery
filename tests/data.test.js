import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { categories } from '../src/js/data/categories.js';
import { collections } from '../src/js/data/collections.js';
import { photos } from '../src/js/data/photos.js';
import { imagePath, imageWidths } from '../src/js/lib/images.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const isFile = (path) => existsSync(path) && statSync(path).isFile();

test('there are at least 24 photos with unique ids and complete metadata', () => {
  assert.ok(photos.length >= 24);
  assert.equal(new Set(photos.map(({ id }) => id)).size, photos.length);
  const categoryIds = categories.map(({ id }) => id);
  for (const photo of photos) {
    for (const key of ['title', 'photographer', 'alt', 'sourceUrl']) assert.ok(photo[key], `${photo.id}: ${key}`);
    assert.ok(categoryIds.includes(photo.category), photo.id);
    assert.ok(photo.tags.length >= 3, photo.id);
    assert.match(photo.color, /^#[0-9a-f]{6}$/);
  }
});

test('every category has photos and every collection id exists', () => {
  const ids = new Set(photos.map(({ id }) => id));
  for (const { id } of categories) assert.ok(photos.some(({ category }) => category === id), id);
  for (const { photoIds } of collections) photoIds.forEach((id) => assert.ok(ids.has(id), id));
});

test('every image size exists, and no image is unused', () => {
  const expected = photos.flatMap((photo) => imageWidths(photo).map((width) => imagePath(photo, width)));
  for (const path of expected) assert.ok(isFile(resolve(root, path)), path);
  assert.equal(readdirSync(resolve(root, 'src/assets/images')).length, expected.length);
});

test('every local file, icon and anchor referenced by the page exists', () => {
  const html = readFileSync(resolve(root, 'index.html'), 'utf8');
  const sprite = readFileSync(resolve(root, 'src/assets/icons/sprite.svg'), 'utf8');
  for (const [, reference] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (reference.startsWith('https:')) continue;
    const [path, hash] = reference.split('#');
    if (path) assert.ok(isFile(resolve(root, path)), reference);
    if (hash) assert.ok((path ? sprite : html).includes(`id="${hash}"`), reference);
  }
});
