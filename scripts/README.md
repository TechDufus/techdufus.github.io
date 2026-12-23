# Scripts Directory

This repository uses Astro content collections with source material in `src/content/`.

## Available scripts

### `newpost`
Creates a new source blog post in `src/content/blog/`.

```bash
./scripts/newpost "Your Post Title"
```

### `check-performance.mjs`
Checks HTML, CSS, JS and inline JS budgets for each page in its `PAGES` list. Run after `npm run build`.

```bash
npm run check:perf
```

### `land-stills.mjs`
Draws the land's still pictures (`public/img/land/`), shown without JavaScript or WebGL and with reduced motion. Run it when a scene changes. Needs the dev server and Chromium.

```bash
node scripts/land-stills.mjs http://127.0.0.1:4321
```

### `share-images.mjs`
Draws the share cards and every icon size. Needs a freshly started dev server and Chromium.

```bash
node scripts/share-images.mjs http://127.0.0.1:4321
```
