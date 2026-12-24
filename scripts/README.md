# Scripts Directory

This repository uses Astro content collections with source material in `src/content/`.

## Available scripts

### `newpost`
Creates a new source blog post in `src/content/blog/`.

```bash
./scripts/newpost "Your Post Title"
```

### `check-image-privacy.mjs`
Fails if a tracked image carries location data. Part of `npm run check`.

```bash
npm run check:images
```

### `check-lab-privacy.mjs`
Fails on anything private about the homelab: addresses, IDs and port numbers in the lab's files, and private names in whatever GitHub doesn't have yet, commit messages included. Reads the names from `../homelab`, or `HOMELAB=<path>`. Part of `npm run check`.

```bash
npm run check:lab
```

### `check-performance.mjs`
Checks HTML, CSS, JS and inline JS budgets for each page in its `PAGES` list. Run after `npm run build`.

```bash
npm run check:perf
```

### `check-pages.mjs`
Opens every built page in Chromium, desktop and phone, and fails on script errors, missing files, links to nowhere and sideways scrolling. Run after `npm run build`.

```bash
npm run check:pages
npm run check:pages -- /lab/ /lab/rack/ --shots /tmp/shots   # only these, with pictures
```

### `land-stills.mjs`
Draws the land's still pictures (`public/img/land/`), shown without JavaScript or WebGL. Run it when a scene changes. Needs a freshly started dev server and Chromium.

```bash
node scripts/land-stills.mjs http://127.0.0.1:4321
```

### `share-images.mjs`
Draws the share cards and every icon size. Needs a freshly started dev server and Chromium.

```bash
node scripts/share-images.mjs http://127.0.0.1:4321
```
