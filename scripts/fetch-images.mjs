/**
 * Downloads every photo in src/js/data/photos.js, in each responsive size,
 * into src/assets/images. Existing files are skipped; pass --force to refetch.
 *
 * Run with: npm run images
 */
import { access, mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { photos } from '../src/js/data/photos.js';
import { imagePath, imageWidths } from '../src/js/lib/images.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const force = process.argv.includes('--force');
const PARALLEL_DOWNLOADS = 6;

const jobs = photos.flatMap((photo) =>
  imageWidths(photo).map((width) => ({
    file: resolve(root, imagePath(photo, width)),
    url: `https://picsum.photos/id/${photo.sourceId}/${width}/${Math.round((width * photo.height) / photo.width)}.webp`,
  })),
);

const exists = (file) => access(file).then(() => true, () => false);
let saved = 0;
let skipped = 0;
let failed = 0;

async function worker() {
  while (jobs.length) {
    const { file, url } = jobs.shift();
    if (!force && (await exists(file))) {
      skipped += 1;
      continue;
    }
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, Buffer.from(await response.arrayBuffer()));
      saved += 1;
    } catch (error) {
      failed += 1;
      console.error(`Failed: ${url} (${error.message})`);
    }
  }
}

await Promise.all(Array.from({ length: PARALLEL_DOWNLOADS }, worker));
console.log(`Images: ${saved} saved, ${skipped} already present, ${failed} failed.`);
process.exitCode = failed ? 1 : 0;
