/**
 * Pure filtering logic. No DOM access, so it can be unit tested in Node.
 *
 * A "view" is what the visitor is browsing:
 *   { type: 'all' } | { type: 'category', id } | { type: 'collection', id } | { type: 'saved' }
 * The search query then narrows whichever view is active.
 */
import { categoryLabel } from '../data/categories.js';

/** Lower-case and strip accents, so "maria" finds "María". */
export const normalize = (text) =>
  text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

const searchText = (photo) =>
  normalize([photo.title, photo.photographer, categoryLabel(photo.category), ...photo.tags].join(' '));

/** Every word in the query must appear somewhere in the photo's text. */
export function matchesQuery(photo, query) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const text = searchText(photo);
  return words.every((word) => text.includes(word));
}

export function matchesView(photo, view, { savedIds, collections }) {
  switch (view.type) {
    case 'category':
      return photo.category === view.id;
    case 'saved':
      return savedIds.has(photo.id);
    case 'collection':
      return collections.find(({ id }) => id === view.id)?.photoIds.includes(photo.id) ?? false;
    default:
      return true;
  }
}

export const filterPhotos = (photos, { view, query }, context) =>
  photos.filter((photo) => matchesView(photo, view, context) && matchesQuery(photo, query));
