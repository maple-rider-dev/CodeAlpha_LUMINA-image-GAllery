import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createFavorites, STORAGE_KEY } from '../src/js/state/favorites.js';

const fakeStorage = (initial = {}) => {
  const data = { ...initial };
  return { data, getItem: (key) => data[key] ?? null, setItem: (key, value) => { data[key] = value; } };
};

test('toggling saves, persists and removes', () => {
  const storage = fakeStorage();
  const favorites = createFavorites(['a', 'b'], () => storage);
  favorites.toggle('a');
  assert.equal(storage.data[STORAGE_KEY], '["a"]');
  assert.ok(createFavorites(['a', 'b'], () => storage).has('a'), 'survives a reload');
  favorites.toggle('a');
  assert.equal(storage.data[STORAGE_KEY], '[]');
});

test('damaged data and unknown ids are ignored', () => {
  for (const raw of ['{not json', '{"a":1}', 'null']) {
    assert.equal(createFavorites(['a'], () => fakeStorage({ [STORAGE_KEY]: raw })).ids().size, 0);
  }
  const favorites = createFavorites(['a'], () => fakeStorage({ [STORAGE_KEY]: '["a","deleted"]' }));
  assert.deepEqual([...favorites.ids()], ['a']);
});

test('still works when storage is blocked', () => {
  const favorites = createFavorites(['a'], () => { throw new Error('blocked'); });
  favorites.toggle('a');
  assert.ok(favorites.has('a'));
});
