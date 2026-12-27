#!/usr/bin/env node
// Opens every built page in a headless browser, desktop and phone, and fails on what a visitor would
// trip over: script errors, files that don't load, links to nowhere, sideways scrolling, a land with no
// still picture to stand in for it.
// Run it after `npm run build`. Name some pages to check only those; --shots <dir> keeps a picture of
// each, with reduced motion so everything has settled.
//
//   npm run check:pages -- /lab/ /lab/rack/ --shots /tmp/shots

import fs from 'node:fs';
import path from 'node:path';
import { preview } from 'astro';
import { launch } from './browser.mjs';

const pages = process.argv.slice(2);
const flag = pages.indexOf('--shots');
const shots = flag < 0 ? null : pages.splice(flag, 2)[1];
if (shots) fs.mkdirSync(shots, { recursive: true });
// The desktop runs the live land; the phone asks for reduced motion and gets the still pictures.
const SCREENS = [
  { name: 'desktop', width: 1440, height: 900, motion: shots ? 'reduce' : 'no-preference' },
  { name: 'phone', width: 390, height: 844, motion: 'reduce' }
];
if (!pages.length) pages.push(...fs.globSync('dist/**/*.html').map((f) => f.slice(4).replace(/index\.html$/, '')).sort());

const server = await preview({ server: { host: '127.0.0.1' }, logLevel: 'error' });
const site = `http://127.0.0.1:${server.port}`;
const queue = SCREENS.flatMap((screen) => pages.map((page) => ({ page, screen })));
// Exercise the shared nav once at the narrowest phone width and where Contact returns.
if (pages.includes('/')) {
  for (const width of [320, 481]) {
    queue.push({ page: '/', screen: { name: `phone-${width}`, width, height: 844, motion: 'reduce' } });
  }
}
const total = queue.length;
const problems = new Set();

/** The built file a link opens, if there is one. */
const target = (pathname) => [`dist${pathname}`, `dist${pathname}/index.html`].find((f) => fs.statSync(f, { throwIfNoEntry: false })?.isFile());

async function worker() {
  const browser = await launch();
  let errors = [];
  browser.on('Log.entryAdded', ({ entry }) => entry.level === 'error' && errors.push(`${entry.text} ${entry.url ?? ''}`));
  browser.on('Runtime.exceptionThrown', ({ exceptionDetails: e }) => errors.push(e.exception?.description ?? e.text));
  browser.on('Runtime.consoleAPICalled', ({ type, args }) => type === 'error' && errors.push(args.map((a) => a.value ?? a.description).join(' ')));
  await browser.send('Log.enable');
  await browser.send('Runtime.enable');
  for (let job = queue.shift(); job; job = queue.shift()) {
    const { page, screen } = job;
    const report = (text) => problems.add(`${page} (${screen.name}): ${text}`);
    errors = [];
    await browser.send('Emulation.setDeviceMetricsOverride', { width: screen.width, height: screen.height, deviceScaleFactor: 1, mobile: false });
    await browser.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: screen.motion }] });
    await browser.open(site + page);
    const { wide, links, stills } = await browser.run(async () => {
      await new Promise((done) => setTimeout(done, 400)); // what loads after the page
      const root = document.documentElement;
      return {
        wide: root.scrollWidth - root.clientWidth,
        links: Array.from(document.links).filter((a) => a.origin === location.origin).map((a) => a.pathname + a.hash),
        stills: Array.from(document.querySelectorAll('.land[data-place]')).flatMap(({ style }) => ['--still', '--still-tall'].map((name) => style.getPropertyValue(name).replace(/^url\(["']?|["']?\)$/g, '')))
      };
    });
    errors.forEach(report);
    for (const still of new Set(stills)) if (!target(still)) report(`has no ${still}: run scripts/land-stills.mjs`);
    if (wide > 0) report(`scrolls sideways by ${wide}px`);
    for (const link of new Set(links)) {
      const [pathname, id] = link.split('#').map(decodeURIComponent);
      const file = target(pathname);
      if (!file) report(`links to ${link}, which isn't there`);
      else if (id && id !== 'top' && !fs.readFileSync(file, 'utf8').includes(`id="${id}"`)) report(`links to ${link}, but nothing there has that id`);
    }
    if (shots) {
      const { data } = await browser.send('Page.captureScreenshot', { captureBeyondViewport: true });
      fs.writeFileSync(path.join(shots, `${page.replace(/^\/|\/$|\.html$/g, '').replaceAll('/', '-') || 'home'}-${screen.name}.png`), Buffer.from(data, 'base64'));
    }
  }
  browser.close();
}

await Promise.all(Array.from({ length: Math.min(4, total) }, worker));
await server.stop();
for (const problem of [...problems].sort()) console.error(problem);
console.log(problems.size ? `${problems.size} problem(s).` : `Page check passed: ${pages.length} pages, ${total} desktop and phone views.`);
process.exit(problems.size ? 1 : 0);
