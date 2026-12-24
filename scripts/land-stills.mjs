// Renders the land's still pictures, for no script, no WebGL and reduced motion, into public/img/land/.
// Run `npm run dev`, then: node scripts/land-stills.mjs [http://127.0.0.1:4321]   (CHROME=path to pick a browser)
//
// Run it again when a scene changes, or now and then so the stills catch up with new posts. A new
// post needs no picture of its own: every close-up shares one still.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from './browser.mjs';

const site = (process.argv[2] ?? 'http://127.0.0.1:4321').replace(/\/$/, '');
const out = fileURLToPath(new URL('../public/img/land/', import.meta.url));
const SIZES = [['', 1440, 900], ['-tall', 390, 844]];

const browser = await launch();
try {
  mkdirSync(out, { recursive: true });
  let total = 0;
  for (const [suffix, width, height] of SIZES) {
    await browser.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    await browser.open(`${site}/`);
    // The first screen of the home page has its streams, so it is copied from the page itself.
    const pictures = { home: await browser.run(homeStill), ...(await browser.run(sceneStills, width, height)) };
    for (const [name, data] of Object.entries(pictures)) {
      const file = Buffer.from(data.split(',')[1], 'base64');
      writeFileSync(join(out, `${name}${suffix}.webp`), file);
      total += file.length;
      console.log(`${name}${suffix}.webp ${(file.length / 1024).toFixed(1)} KB`);
    }
  }
  console.log(`${(total / 1024).toFixed(0)} KB in all`);
} finally {
  browser.close();
}

/* ---------- in the page ---------- */

async function homeStill() {
  for (let i = 0; i < 100; i++) {
    const canvas = document.querySelector('#top .land canvas');
    if (canvas) {
      await new Promise((done) => setTimeout(done, 5000));
      return canvas.toDataURL('image/webp', 1); // quality 1 is lossless
    }
    await new Promise((done) => setTimeout(done, 100));
  }
  throw new Error('The home page drew nothing. Is this the dev server?');
}

async function sceneStills(width, height) {
  const load = (file) => import(/* @vite-ignore */ `/src/lib/land/${file}.ts`);
  const { context, Painter } = await load('engine');
  if (!context()) throw new Error('This browser has no WebGL2.');
  const data = { days: JSON.parse(document.querySelector('#top .land').dataset.place).data.days, units: (({ uMap, uHeight }) => uMap.map((span) => (span.device ? '1' : '0').repeat(uHeight(span.u))).join(''))(await import(/* @vite-ignore */ '/src/data/lab/rack.ts')) };
  const { day } = await load('shape');
  const near = [day('2026-09-30'), day('2026-10-11')];
  const stills = {
    range: ['range'], 'range-dawn': ['range', 'whole', 0.8], focus: ['range', near.slice(1)], pair: ['range', near],
    dawn: ['range', 'low', 0.75], flat: ['range', 'flat'],
    clouds: ['clouds'], aurora: ['aurora'], spires: ['spires'], dunes: ['dunes'], racks: ['racks']
  };
  // Words stand in the upper middle of every page, so the light gives way to them there.
  const quiet = [{ left: width * 0.18, right: width * 0.82, top: height * 0.12, bottom: height * 0.46, hush: 1 }];
  const pictures = {};
  for (const [name, [scene, view, dawn]] of Object.entries(stills)) {
    const painter = new Painter({ scene: (await load(`scenes/${scene}`))[scene], view, dawn }, data, () => {});
    painter.fit(width, height);
    painter.paint({ time: 20, dt: 0, quiet });
    pictures[name] = painter.canvas.toDataURL('image/webp', 1);
  }
  return pictures;
}
