import { categoryLabel } from '../data/categories.js';
import { prefersReducedMotion, syncHeart } from '../lib/dom.js';
import { largeImage, smallImage } from '../lib/images.js';
import { onSwipe } from '../lib/swipe.js';

const EASE = 'cubic-bezier(0.2, 0.7, 0.2, 1)';
const pad = (number) => String(number).padStart(2, '0');

/**
 * Full-screen viewer built on <dialog>, which gives us a focus trap, an inert
 * background and top-layer stacking without extra code.
 *
 * @param findOrigin (id) => the gallery image the photo expands from and returns to
 * @param restoreFocus (id, opener) => put keyboard focus back after closing
 */
export function createLightbox(dialog, { favorites, findOrigin, restoreFocus }) {
  const part = (name) => dialog.querySelector(`[data-lb-${name}]`);
  const stage = part('stage');
  const image = part('image');
  const errorText = part('error');
  const heart = part('favorite');

  let photos = []; // Snapshot of the filtered list at the moment of opening.
  let index = 0;
  let opener = null; // The button that opened the viewer...
  let openedPhoto = null; // ...and the photo it showed.
  let isClosing = false;

  const current = () => photos[index];
  const animate = (element, frames, duration) =>
    element.animate(frames, { duration: prefersReducedMotion() ? 0 : duration, easing: EASE, fill: 'both' });

  function preload(photo) {
    new Image().src = largeImage(photo);
  }

  /** Show the small version at once, then swap in the large one when ready. */
  function loadImage(photo) {
    errorText.hidden = true;
    image.hidden = false;
    image.alt = photo.alt;
    image.width = photo.width;
    image.height = photo.height;
    image.style.setProperty('--ratio', photo.width / photo.height);
    image.style.backgroundColor = photo.color;
    image.src = smallImage(photo);
    image.classList.add('is-loading');

    const large = new Image();
    // Ignore the result if the visitor has already moved on.
    const isCurrent = () => dialog.open && current() === photo;
    large.onload = () => {
      if (!isCurrent()) return;
      image.src = large.src;
      image.classList.remove('is-loading');
    };
    large.onerror = () => {
      if (!isCurrent()) return;
      image.classList.remove('is-loading');
      // The small version may still be fine. Only report an error if it is not.
      image.decode().catch(() => {
        if (!isCurrent()) return;
        image.hidden = true;
        errorText.hidden = false;
      });
    };
    large.src = largeImage(photo);
  }

  function render() {
    const photo = current();
    loadImage(photo);
    part('count').textContent = `${pad(index + 1)} / ${pad(photos.length)}`;
    part('title').textContent = photo.title;
    part('credit').textContent = `Photograph by ${photo.photographer}`;
    part('category').textContent = categoryLabel(photo.category);
    part('source').href = photo.sourceUrl;
    part('live').textContent = `Photo ${index + 1} of ${photos.length}: ${photo.title}, by ${photo.photographer}. ${photo.alt}`;
    syncHeart(heart, photo, favorites.has(photo.id));

    const hasSeveral = photos.length > 1;
    part('prev').hidden = !hasSeveral;
    part('next').hidden = !hasSeveral;
    if (hasSeveral) {
      preload(photos[(index + 1) % photos.length]);
      preload(photos[(index - 1 + photos.length) % photos.length]);
    }
  }

  /** step is 1 or -1. The list loops, so the last photo leads to the first. */
  function navigate(step) {
    if (photos.length < 2 || isClosing) {
      resetDrag();
      return;
    }
    index = (index + step + photos.length) % photos.length;
    image.getAnimations().forEach((animation) => animation.cancel());
    image.style.transform = '';
    render();
    animate(image, [{ opacity: 0, transform: `translateX(${step * 36}px)` }, { opacity: 1, transform: 'none' }], 280);
  }

  function resetDrag() {
    const from = image.style.transform;
    image.style.transform = '';
    if (from) animate(image, [{ transform: from }, { transform: 'none' }], 200);
  }

  /** Transform that places the viewer image exactly over its gallery image. */
  function transformTo(origin) {
    if (!origin?.isConnected) return null;
    const from = origin.getBoundingClientRect();
    const to = image.getBoundingClientRect();
    const isOnScreen = from.width > 0 && from.bottom > 0 && from.top < window.innerHeight;
    if (!isOnScreen || !to.width) return null;
    return `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`;
  }

  function lockScroll() {
    // Replace the vanished scrollbar with padding so the page does not jump.
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.classList.add('is-locked');
    document.body.style.paddingRight = `${scrollbar}px`;
  }

  function unlockScroll() {
    document.documentElement.classList.remove('is-locked');
    document.body.style.paddingRight = '';
  }

  function open(photoList, photo, openedFrom) {
    if (dialog.open) return;
    photos = photoList;
    index = Math.max(0, photos.indexOf(photo));
    opener = openedFrom;
    openedPhoto = photo;
    lockScroll();
    dialog.showModal();
    render();

    const start = transformTo(opener.querySelector('img')) ?? 'scale(0.96)';
    animate(dialog, [{ opacity: 0 }, { opacity: 1 }], 260);
    animate(image, [{ transform: start }, { transform: 'none' }], 420);
  }

  async function close() {
    if (!dialog.open || isClosing) return;
    isClosing = true;
    const photo = current();
    const origin = photo === openedPhoto ? opener.querySelector('img') : findOrigin(photo.id);
    image.getAnimations().forEach((animation) => animation.cancel());
    const end = transformTo(origin) ?? 'scale(0.96)';
    animate(image, [{ transform: 'none' }, { transform: end }], 300);
    try {
      await animate(dialog, [{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }], 300).finished;
    } catch {
      // A cancelled animation must never leave the viewer stuck open.
    }
    dialog.close();
    [dialog, image].forEach((element) => element.getAnimations().forEach((animation) => animation.cancel()));
    unlockScroll();
    isClosing = false;
    restoreFocus(photo.id, opener);
  }

  part('prev').addEventListener('click', () => navigate(-1));
  part('next').addEventListener('click', () => navigate(1));
  part('close').addEventListener('click', close);
  heart.addEventListener('click', () => favorites.toggle(current().id));
  favorites.subscribe(() => {
    if (dialog.open) syncHeart(heart, current(), favorites.has(current().id));
  });

  dialog.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return; // Alt+Left is "back".
    if (event.key === 'ArrowLeft') navigate(-1);
    else if (event.key === 'ArrowRight') navigate(1);
    else if (event.key === 'Escape') close();
    else return;
    event.preventDefault();
  });
  // Other ways to dismiss a dialog, such as the Android back gesture.
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });

  const swipe = onSwipe(stage, {
    onMove: (distance) => { image.style.transform = `translateX(${distance}px)`; },
    onSwipeLeft: () => navigate(1),
    onSwipeRight: () => navigate(-1),
    onCancel: resetDrag,
  });
  stage.addEventListener('click', (event) => {
    if (event.target === stage && !swipe.isDragClick(event)) close();
  });

  return { open };
}
