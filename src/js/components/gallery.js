import { categoryLabel } from '../data/categories.js';
import { el, icon, prefersReducedMotion, syncHeart } from '../lib/dom.js';
import { imageSrcset, smallImage } from '../lib/images.js';
import { layoutMasonry } from './masonry.js';

const SIZES = '(min-width: 1200px) 25vw, (min-width: 760px) 33vw, (min-width: 420px) 50vw, 100vw';
const EASE = 'cubic-bezier(0.2, 0.7, 0.2, 1)';

function createCard(photo, { onOpen, onToggleFavorite }) {
  const image = el('img', {
    alt: photo.alt,
    width: photo.width,
    height: photo.height,
    loading: 'lazy',
    decoding: 'async',
    sizes: SIZES,
  });
  const openButton = el('button', { class: 'card__open', type: 'button', 'aria-label': `Open ${photo.title}. ${photo.alt}` },
    image,
    el('span', { class: 'card__overlay', 'aria-hidden': 'true' }, categoryLabel(photo.category)));
  const heart = el('button', { class: 'icon-button heart card__heart', type: 'button' }, icon('heart'));
  const frame = el('div', { class: 'card__frame is-loading' }, openButton, heart);
  frame.style.setProperty('--placeholder', photo.color);
  frame.style.aspectRatio = `${photo.width} / ${photo.height}`;

  const element = el('li', { class: 'card', 'data-id': photo.id },
    frame,
    el('div', { class: 'card__caption' },
      el('p', { class: 'card__title' }, photo.title),
      el('p', { class: 'card__credit' }, photo.photographer)));

  image.addEventListener('load', () => frame.classList.remove('is-loading'));
  image.addEventListener('error', () => {
    frame.classList.remove('is-loading');
    frame.classList.add('is-broken');
  });
  // Set after the listeners, so a cached image cannot load unnoticed.
  image.srcset = imageSrcset(photo);
  image.src = smallImage(photo);

  openButton.addEventListener('click', () => onOpen(photo));
  heart.addEventListener('click', () => onToggleFavorite(photo.id));
  return { photo, element, image, openButton, heart };
}

/**
 * Cards are created once. Filtering only shows, hides and moves them, so
 * images are never downloaded or decoded twice.
 */
export function createGallery(grid, photos, handlers) {
  const cards = photos.map((photo) => createCard(photo, handlers));
  const cardById = new Map(cards.map((card) => [card.photo.id, card]));
  let visible = cards;
  grid.append(...cards.map(({ element }) => element));

  const layout = () => layoutMasonry(grid, visible);

  function show(photosToShow) {
    const nextIds = new Set(photosToShow.map(({ id }) => id));
    const next = cards.filter(({ photo }) => nextIds.has(photo.id));
    if (next.length === visible.length && next.every((card, i) => card === visible[i])) return;

    // FLIP: note where cards are, apply the new layout, then animate the difference.
    const animate = !prefersReducedMotion();
    const before = new Map();
    if (animate) visible.forEach((card) => before.set(card, card.element.getBoundingClientRect()));
    const gridTop = grid.getBoundingClientRect().top;

    cards.forEach(({ photo, element }) => { element.hidden = !nextIds.has(photo.id); });
    visible = next;
    layout();
    if (!animate) return;

    const shift = grid.getBoundingClientRect().top - gridTop;
    for (const card of visible) {
      card.element.getAnimations().forEach((animation) => animation.cancel());
      const from = before.get(card);
      const to = card.element.getBoundingClientRect();
      const frames = from
        ? [{ transform: `translate(${from.left - to.left}px, ${from.top - to.top + shift}px)` }, { transform: 'none' }]
        : [{ opacity: 0, transform: 'scale(0.96)' }, { opacity: 1, transform: 'none' }];
      card.element.animate(frames, { duration: 420, easing: EASE });
    }
  }

  function syncFavorites(savedIds) {
    cards.forEach(({ photo, heart }) => syncHeart(heart, photo, savedIds.has(photo.id)));
  }

  // Only width matters: reacting to our own height changes would loop.
  let lastWidth = 0;
  new ResizeObserver(([entry]) => {
    if (entry.contentRect.width === lastWidth) return;
    lastWidth = entry.contentRect.width;
    layout();
  }).observe(grid);
  layout();
  grid.classList.add('is-ready');

  return { show, syncFavorites, card: (id) => cardById.get(id) };
}
