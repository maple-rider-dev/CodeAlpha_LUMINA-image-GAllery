/**
 * Image file naming and responsive sizes.
 * Shared by the app, the download script and the tests, so paths cannot drift.
 */
const IMAGE_ROOT = 'src/assets/images';

/** Portrait photos need fewer pixels across to look equally sharp. */
export function imageWidths({ width, height }) {
  return width >= height ? [480, 960, 1600] : [480, 800, 1180];
}

export const imagePath = (photo, width) => `${IMAGE_ROOT}/${photo.id}-${width}.webp`;

export const smallImage = (photo) => imagePath(photo, imageWidths(photo)[0]);

export const largeImage = (photo) => imagePath(photo, imageWidths(photo).at(-1));

export const imageSrcset = (photo) =>
  imageWidths(photo).map((width) => `${imagePath(photo, width)} ${width}w`).join(', ');
