// Renders the land's still pictures, for no script and no WebGL, into public/img/land/.
// Start a fresh `npm run dev`, then: node scripts/land-stills.mjs [http://127.0.0.1:4321]   (CHROME=path to pick a browser)
//
// It reads every page and draws one picture for each land they ask for by name, so there is no list to keep,
// and it clears out the ones nobody asks for any more. Run it again when a scene, a theme or a page's land
// changes, or now and then so the stills catch up with new posts. A post needs no picture of its own: the
// close-ups share theirs.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from './browser.mjs';

const site = (process.argv[2] ?? 'http://127.0.0.1:4321').replace(/\/$/, '');
const out = fileURLToPath(new URL('../public/img/land/', import.meta.url));
/* The top of an inner page is lower than the window, and its still is stretched to it: draw that one about as high. */
const SIZES = [['', 1440, 900, 760], ['-tall', 390, 844, 640]];

const read = async (path) => (await fetch(site + path)).text();
const pages = [...(await read('/sitemap.xml')).matchAll(/<loc>[^<]*?:\/\/[^/<]+([^<]*)<\/loc>/g)].map(([, path]) => path || '/');
const places = new Map();
for (const path of [...pages, '/404']) {
  for (const [, opening, place, name] of (await read(path)).matchAll(/(<header class="opening[^>]*>\s*)?<div class="land"[^>]*?data-place="([^"]+)" style="--still:url\(\/img\/land\/([^)]+)\.webp\)/g)) {
    if (!places.has(name)) places.set(name, { low: !!opening, place: JSON.parse(place.replaceAll('&quot;', '"').replaceAll('&#34;', '"')) });
  }
}
if (!places.delete('home')) throw new Error('The home page has no land. Is this the dev server?');

const browser = await launch();
const drawn = new Set();
let total = 0;
const save = (file, data) => {
  const picture = Buffer.from(data.split(',')[1], 'base64');
  writeFileSync(join(out, file), picture);
  drawn.add(file);
  total += picture.length;
  console.log(`${file} ${(picture.length / 1024).toFixed(1)} KB`);
};
try {
  mkdirSync(out, { recursive: true });
  for (const [suffix, width, height, opening] of SIZES) {
    await browser.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    await browser.open(`${site}/`);
    // The first screen of the home page has its streams, so it is copied from the page itself.
    save(`home${suffix}.webp`, await browser.run(homeStill));
    for (const [name, { low, place }] of places) save(`${name}${suffix}.webp`, await browser.run(placeStill, place, width, low ? opening : height));
    if (!suffix) save('rim-sand.webp', await browser.run(rimStill, 'sand'));
  }
  for (const file of readdirSync(out)) if (!drawn.has(file)) { rmSync(join(out, file)); console.log(`${file} gone`); }
  console.log(`${drawn.size} pictures, ${(total / 1024).toFixed(0)} KB in all`);
} finally {
  browser.close();
}

/* ---------- in the page ---------- */

async function homeStill() {
  for (let i = 0; i < 100; i++) {
    const canvas = document.querySelector('#top .land canvas');
    if (canvas) {
      await new Promise((done) => setTimeout(done, 6000));
      return canvas.toDataURL('image/webp', 1); // quality 1 is lossless
    }
    await new Promise((done) => setTimeout(done, 100));
  }
  throw new Error('The home page drew nothing. Is this the dev server?');
}

async function placeStill(place, width, height) {
  const load = (file) => import(/* @vite-ignore */ `/src/lib/land/${file}.ts`);
  const { context, Painter } = await load('engine');
  if (!context()) throw new Error('This browser has no WebGL2.');
  const painter = new Painter({ ...place, scene: (await load(`scenes/${place.scene}`))[place.scene] }, place.data, () => {});
  // A small planet stands in a tile under its words, on a phone and on a wide screen.
  const tile = place.orb === 'ball';
  if (tile) painter.fit(360, 560); else painter.fit(width, height);
  // Words stand in the upper middle of every page, so the light gives way to them there.
  const quiet = tile ? [] : [{ left: width * 0.18, right: width * 0.82, top: height * 0.12, bottom: height * 0.46, hush: 1 }];
  painter.paint({ time: 20, dt: 0, quiet });
  return painter.canvas.toDataURL('image/webp', 1);
}

async function rimStill(theme) {
  const { context } = await import(/* @vite-ignore */ '/src/lib/land/engine.ts');
  const { OUT, Rim } = await import(/* @vite-ignore */ '/src/lib/land/rim.ts');
  if (!context()) throw new Error('This browser has no WebGL2.');
  const rim = new Rim(theme), radius = 70;
  rim.fit(radius, radius * OUT);
  rim.paint(20);
  return rim.canvas.toDataURL('image/webp', 1);
}
