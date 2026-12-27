/** Small DOM helpers shared by the components. */
const ICONS = 'src/assets/icons/sprite.svg';
const SVG = 'http://www.w3.org/2000/svg';

/**
 * Create an element. Children may be nodes or strings; strings become text
 * nodes, so data is never parsed as HTML.
 */
export function el(tag, attributes = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (value !== null && value !== undefined && value !== false) {
      element.setAttribute(name, value === true ? '' : value);
    }
  }
  element.append(...children);
  return element;
}

export function icon(name) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(SVG, 'use');
  use.setAttribute('href', `${ICONS}#${name}`);
  svg.append(use);
  return svg;
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
export const prefersReducedMotion = () => reducedMotion.matches;

/** Update a heart button to match a photo's saved state. */
export function syncHeart(button, photo, isSaved) {
  button.setAttribute('aria-pressed', String(isSaved));
  button.setAttribute('aria-label', `Save ${photo.title}`);
}
