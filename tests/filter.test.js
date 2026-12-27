import assert from 'node:assert/strict';
import { test } from 'node:test';
import { collections } from '../src/js/data/collections.js';
import { photos } from '../src/js/data/photos.js';
import { filterPhotos } from '../src/js/lib/filter.js';

const run = (view, query = '', savedIds = new Set()) =>
  filterPhotos(photos, { view, query }, { savedIds, collections }).map(({ id }) => id);
const all = { type: 'all' };

test('"all" with no search returns every photo in order', () => {
  assert.deepEqual(run(all), photos.map(({ id }) => id));
});

test('a category returns only its own photos', () => {
  const ids = run({ type: 'category', id: 'nature' });
  assert.equal(ids.length, 5);
  assert.ok(ids.includes('emerald-falls') && !ids.includes('amber-eyes'));
});

test('search matches title, photographer, category and tag', () => {
  assert.deepEqual(run(all, 'ochre'), ['ochre-alley']);
  assert.deepEqual(run(all, 'Annie Spratt'), ['succulent-study']);
  assert.equal(run(all, 'architecture').length, 5);
  assert.deepEqual(run(all, 'jellyfish'), ['adrift']);
});

test('search ignores case, accents and extra spaces, and needs every word', () => {
  assert.deepEqual(run(all, '  ÓCHRE   alley '), ['ochre-alley']);
  assert.deepEqual(run(all, 'ochre jellyfish'), []);
});

test('search narrows the active category', () => {
  assert.deepEqual(run({ type: 'category', id: 'wildlife' }, 'forest'), ['fawn-in-the-clearing']);
  assert.deepEqual(run({ type: 'category', id: 'wildlife' }, 'skyscraper'), []);
});

test('saved and collection views', () => {
  assert.deepEqual(run({ type: 'saved' }), []);
  assert.deepEqual(run({ type: 'saved' }, '', new Set(['scales'])), ['scales']);
  assert.equal(run({ type: 'collection', id: 'warm-light' }).length, 7);
  assert.deepEqual(run({ type: 'collection', id: 'unknown' }), []);
});
