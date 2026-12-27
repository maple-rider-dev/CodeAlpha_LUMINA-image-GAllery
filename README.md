# LUMINA: Visual Gallery Experience

A responsive photography gallery with filtering, search, saved photos and a full-screen viewer. Built with HTML, CSS and vanilla JavaScript, with no frameworks and no dependencies.

![LUMINA home page](docs/screenshots/home.webp)

## Overview

LUMINA is Task 1 of my CodeAlpha Frontend Development internship. It presents 30 photographs by 30 photographers in six categories. The interface is deliberately quiet, so the photographs carry the page.

## Features

- **Masonry gallery** that keeps every photo's original proportions
- **Category filters** with live counts and an animated transition
- **Search** by title, photographer, category or tag, combined with the active filter
- **Full-screen viewer** with buttons, keyboard, swipe and looping navigation
- **Saved photos**, kept in `localStorage` and synced between open tabs
- **Collections** that group photos across categories
- **Loading, empty and error states** for images and results
- **Responsive layout** from phones to large desktops
- **Accessibility**: semantic HTML, keyboard support, visible focus, screen reader announcements and reduced-motion support

## Screenshots

| Gallery | Viewer |
| --- | --- |
| ![Gallery grid](docs/screenshots/gallery.webp) | ![Full-screen viewer](docs/screenshots/viewer.webp) |

| Mobile gallery | Mobile viewer |
| --- | --- |
| <img src="docs/screenshots/mobile-gallery.webp" alt="Gallery on a phone" width="280"> | <img src="docs/screenshots/mobile-viewer.webp" alt="Viewer on a phone" width="280"> |

## Technology

| Area | Used |
| --- | --- |
| Structure | HTML5, including the native `<dialog>` element |
| Styling | CSS Grid, Flexbox, custom properties, media queries |
| Behaviour | JavaScript ES modules, Web Animations API, Pointer Events, `IntersectionObserver`, `ResizeObserver` |
| Tooling | Node.js, only for the local server, tests and image download |

## Run it locally

```bash
git clone <your-repository-url>
cd <repository-folder>
npm start
```

Open <http://localhost:5173>. There is nothing to install; `npm start` runs a small server included in the project and needs Node.js 20 or newer.

Without Node.js, use any static server, such as `python -m http.server 5173` or the Live Server extension in VS Code.

> Opening `index.html` by double-clicking does not work, because browsers block JavaScript modules on `file://` pages. The page shows a reminder if you try.

### Other commands

| Command | Purpose |
| --- | --- |
| `npm test` | Checks the filter logic, saved photos, gallery data and file references |
| `npm run images` | Downloads any missing gallery images |

## Project structure

```text
├── index.html
├── src/
│   ├── js/
│   │   ├── main.js            Entry point: connects everything
│   │   ├── components/        Gallery, masonry, filters, search, viewer, navigation, sections
│   │   ├── data/              Photos, categories and collections
│   │   ├── lib/               Filtering, image paths, swipe and DOM helpers
│   │   └── state/             Store and saved photos
│   ├── styles/                Design tokens, base styles and one file per area
│   └── assets/                Images, icons and fonts
├── scripts/                   Local server and image download
├── tests/                     Unit tests (Node's built-in test runner)
└── docs/screenshots/
```

## How it works

**One state, one render.** The current view and search text live in a small store. Any change runs the same `render()` function, so the grid, counts, status text and empty state cannot disagree.

**Filtering without rebuilding.** Cards are created once, then shown, hidden or moved. Movement uses the FLIP technique: record the old positions, apply the new layout, then animate the difference.

**Masonry on CSS Grid.** CSS defines the columns. JavaScript puts each card in the shortest column and works out how many grid rows it spans. HTML order never changes, so keyboard order stays predictable.

**Viewer.** `<dialog>` provides the focus trap and inactive background. The viewer moves through the filtered list, loops at both ends, and expands from the selected photo.

**Images.** Each photo is stored in three WebP sizes. `srcset` lets the browser choose one, `loading="lazy"` delays those off screen, and known dimensions prevent layout shifts.

### Keyboard shortcuts

| Key | Action |
| --- | --- |
| `←` `→` | Previous or next photo in the viewer |
| `Esc` | Close the viewer, or clear the search |
| `/` | Jump to search |

### Add a photo

1. Add an entry to `src/js/data/photos.js`. `sourceId` is the photo's id on [Lorem Picsum](https://picsum.photos/images).
2. Run `npm run images`.
3. Run `npm test` to check the entry.

## Future improvements

- Keep the active filter and photo in the URL, so a view can be shared
- Dark theme
- Let visitors create their own collections
- Offline support with a service worker

## What I learned

- Structuring a JavaScript application without a framework
- Managing shared state and updating the DOM efficiently
- Building an accessible dialog with correct focus handling
- Animating layout changes with the FLIP technique
- Delivering responsive images

## Credits and licences

- **Photographs** come from [Unsplash](https://unsplash.com) through [Lorem Picsum](https://picsum.photos) and are covered by the [Unsplash License](https://unsplash.com/license). Each photographer is credited and linked on the page. Photo titles are mine, not the photographers'.
- **Fonts**: Bodoni Moda and Hanken Grotesk, under the SIL Open Font License. Licence texts are in `src/assets/fonts/`.
