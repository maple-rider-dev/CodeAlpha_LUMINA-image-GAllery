/**
 * Saved photos, kept in localStorage.
 * Storage can be blocked, full or hold damaged data. In every case the feature
 * keeps working for the current visit instead of breaking the page.
 */
export const STORAGE_KEY = 'lumina:favorites';

function parseIds(raw, validIds) {
  try {
    const ids = JSON.parse(raw ?? '[]');
    return new Set(Array.isArray(ids) ? ids.filter((id) => validIds.has(id)) : []);
  } catch {
    return new Set();
  }
}

export function createFavorites(photoIds, getStorage = () => window.localStorage) {
  const validIds = new Set(photoIds);
  const listeners = new Set();

  const read = () => {
    try {
      return getStorage().getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  };
  let ids = parseIds(read(), validIds);
  const notify = () => listeners.forEach((listener) => listener(ids));

  return {
    ids: () => ids,
    has: (id) => ids.has(id),
    toggle(id) {
      ids = new Set(ids);
      if (!ids.delete(id)) ids.add(id);
      try {
        getStorage().setItem(STORAGE_KEY, JSON.stringify([...ids]));
      } catch {
        // Not persisted, but still saved until the page is closed.
      }
      notify();
    },
    /** Called when another tab changes the saved list. */
    reload() {
      ids = parseIds(read(), validIds);
      notify();
    },
    subscribe: (listener) => listeners.add(listener),
  };
}
