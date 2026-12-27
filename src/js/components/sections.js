/** Page sections built from data: hero photos, collections and credits. */
import { el } from '../lib/dom.js';
import { imageSrcset, smallImage } from '../lib/images.js';

const HERO_IDS = ['vaulted-light', 'turquoise-crossing'];

function picture(photo, attributes) {
  const image = el('img', {
    width: photo.width, height: photo.height, decoding: 'async', ...attributes,
    srcset: imageSrcset(photo), src: smallImage(photo),
  });
  image.style.backgroundColor = photo.color;
  return image;
}

export function renderHero(container, photoById, { onOpen }) {
  for (const id of HERO_IDS) {
    const photo = photoById.get(id);
    const isPortrait = photo.height > photo.width;
    const button = el('button', { class: 'hero__photo', type: 'button', 'aria-label': `Open ${photo.title}. ${photo.alt}` },
      picture(photo, {
        alt: '',
        fetchpriority: isPortrait ? null : 'high',
        sizes: isPortrait ? '(min-width: 900px) 22vw, 32vw' : '(min-width: 900px) 46vw, 64vw',
      }));
    button.addEventListener('click', () => onOpen(photo, button));

    const figure = el('figure', { class: 'hero__figure' }, button,
      el('figcaption', {}, el('span', {}, photo.title), ` ${photo.photographer}`));
    // Growing in proportion to the aspect ratio gives both photos equal height.
    figure.style.setProperty('--ratio', photo.width / photo.height);
    container.append(figure);
  }
}

export function renderCollections(list, collections, photoById, { onSelect }) {
  for (const collection of collections) {
    const covers = collection.photoIds.slice(0, 3).map((id) =>
      picture(photoById.get(id), { alt: '', loading: 'lazy', sizes: '(min-width: 760px) 33vw, 66vw' }));
    const button = el('button', { class: 'collection', type: 'button' },
      el('span', { class: 'collection__covers' }, ...covers),
      el('span', { class: 'collection__text' },
        el('span', { class: 'collection__title' }, collection.title),
        el('span', { class: 'collection__count' }, `${collection.photoIds.length} photos`),
        el('span', { class: 'collection__description' }, collection.description)));
    button.addEventListener('click', () => onSelect(collection));
    list.append(el('li', {}, button));
  }
}

export function renderCredits(list, photos) {
  const sorted = [...photos].sort((a, b) => a.photographer.localeCompare(b.photographer));
  for (const { photographer, sourceUrl, title } of sorted) {
    list.append(el('li', {},
      el('a', { href: sourceUrl, target: '_blank', rel: 'noopener' }, photographer),
      el('span', {}, title)));
  }
}
