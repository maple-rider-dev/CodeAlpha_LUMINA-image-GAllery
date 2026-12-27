/** Entry point: creates the state, builds the components and connects them. */
import { categoryLabel } from './data/categories.js';
import { collections } from './data/collections.js';
import { photos } from './data/photos.js';
import { createFilters } from './components/filters.js';
import { createGallery } from './components/gallery.js';
import { createLightbox } from './components/lightbox.js';
import { createNavigation } from './components/navigation.js';
import { createSearch } from './components/search.js';
import { renderCollections, renderCredits, renderHero } from './components/sections.js';
import { filterPhotos } from './lib/filter.js';
import { createFavorites } from './state/favorites.js';
import { createStore } from './state/store.js';

const $ = (selector) => document.querySelector(selector);
const ALL = { type: 'all' };

const photoById = new Map(photos.map((photo) => [photo.id, photo]));
const store = createStore({ view: ALL, query: '' });
const favorites = createFavorites(photos.map(({ id }) => id));

const gallerySection = $('#gallery');
const statusText = $('[data-status]');
const resetButton = $('[data-reset]');
const emptyState = {
  root: $('[data-empty]'),
  title: $('[data-empty-title]'),
  text: $('[data-empty-text]'),
  action: $('[data-empty-action]'),
};

const context = () => ({ savedIds: favorites.ids(), collections });
const matching = (view, query) => filterPhotos(photos, { view, query }, context());
const visiblePhotos = () => matching(store.get().view, store.get().query);

const lightbox = createLightbox($('[data-lightbox]'), {
  favorites,
  findOrigin: (id) => gallery.card(id).image,
  restoreFocus(id, opener) {
    const { element, openButton } = gallery.card(id);
    const wasHeroPhoto = opener && !opener.closest('.card');
    if (wasHeroPhoto) opener.focus({ preventScroll: true });
    // The card is gone if the photo was unsaved while browsing "Saved".
    else if (element.hidden) gallerySection.focus({ preventScroll: true });
    else openButton.focus();
  },
});

const gallery = createGallery($('[data-grid]'), photos, {
  onOpen: (photo) => lightbox.open(visiblePhotos(), photo, gallery.card(photo.id).openButton),
  onToggleFavorite: (id) => {
    favorites.toggle(id);
    // In "Saved" the card has just disappeared; do not lose keyboard focus.
    if (gallery.card(id).element.hidden) gallerySection.focus({ preventScroll: true });
  },
});

const filters = createFilters($('[data-filters]'), {
  onSelect(view) {
    store.set({ view });
    keepGalleryInView();
  },
});

const navigation = createNavigation({ header: $('[data-header]'), toTop: $('[data-to-top]') });

const search = createSearch($('[data-search]'), {
  onSearch: (query) => store.set({ query }),
  onStart: keepGalleryInView,
  onReveal: navigation.openSearch,
});

/** Bring the start of the results into view if they are off screen. */
function keepGalleryInView() {
  const { top } = gallerySection.getBoundingClientRect();
  if (top < 0 || top > window.innerHeight * 0.6) gallerySection.scrollIntoView();
}

function viewName(view) {
  if (view.type === 'category') return categoryLabel(view.id);
  if (view.type === 'collection') return collections.find(({ id }) => id === view.id).title;
  return view.type === 'saved' ? 'Saved' : '';
}

function describeResults({ view, query }, count) {
  const noun = count === 1 ? 'photograph' : 'photographs';
  const place = viewName(view) && ` in ${viewName(view)}`;
  return `${count} ${noun}${place}${query && ` matching “${query}”`}`;
}

function reset() {
  search.clear();
  store.set({ view: ALL, query: '' });
}

function renderEmptyState({ view, query }) {
  const showAll = { label: 'Show all photographs', run: reset };
  let content;
  if (!query) {
    content = { title: 'Nothing saved yet', text: 'Select the heart on any photograph to keep it here.', action: showAll };
  } else if (view.type !== 'all' && matching(ALL, query).length) {
    content = {
      title: `No match in ${viewName(view)}`,
      text: `“${query}” does appear elsewhere in the gallery.`,
      action: { label: 'Search everything', run: () => store.set({ view: ALL }) },
    };
  } else {
    content = {
      title: `Nothing matches “${query}”`,
      text: 'Try a subject such as “forest”, a colour such as “blue”, or a photographer’s name.',
      action: showAll,
    };
  }
  emptyState.title.textContent = content.title;
  emptyState.text.textContent = content.text;
  emptyState.action.textContent = content.action.label;
  emptyState.action.onclick = () => {
    content.action.run();
    gallerySection.focus({ preventScroll: true });
  };
}

function render() {
  const state = store.get();
  const results = visiblePhotos();
  gallery.show(results);
  filters.update(state.view, (view) => matching(view, state.query).length);
  statusText.textContent = describeResults(state, results.length);
  resetButton.hidden = state.view.type === 'all' && !state.query;
  emptyState.root.hidden = results.length > 0;
  if (!results.length) renderEmptyState(state);
}

renderHero($('[data-hero-photos]'), photoById, {
  onOpen: (photo, button) => lightbox.open(photos, photo, button),
});
renderCollections($('[data-collections]'), collections, photoById, {
  onSelect(collection) {
    store.set({ view: { type: 'collection', id: collection.id } });
    gallerySection.scrollIntoView();
    gallerySection.focus({ preventScroll: true });
  },
});
renderCredits($('[data-credits]'), photos);

$('[data-fact="photos"]').textContent = photos.length;
$('[data-fact="photographers"]').textContent = new Set(photos.map(({ photographer }) => photographer)).size;
$('[data-fact="collections"]').textContent = collections.length;

resetButton.addEventListener('click', () => {
  reset();
  gallerySection.focus({ preventScroll: true });
});
store.subscribe(render);
favorites.subscribe((savedIds) => {
  gallery.syncFavorites(savedIds);
  render();
});
window.addEventListener('storage', favorites.reload);

gallery.syncFavorites(favorites.ids());
render();
