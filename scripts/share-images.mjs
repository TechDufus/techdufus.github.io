// Draws what the site looks like from outside: the share cards, and every icon from public/favicon.svg.
// Run `npm run dev`, then: node scripts/share-images.mjs [http://127.0.0.1:4321]   (CHROME=path to pick a browser)
// Start the dev server fresh: after an edit to src/lib/land it can serve two copies of the engine, and the streams go missing.
//
// The post cards read their words from the same data as the posts' own drawings. A picture's alt text
// lives with its page: src/data/site.ts for the first two, the post's frontmatter for the rest.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { launch } from './browser.mjs';

const site = (process.argv[2] ?? 'http://127.0.0.1:4321').replace(/\/$/, '');
const pub = (path) => fileURLToPath(new URL(`../public/${path}`, import.meta.url));
const save = (path, data) => {
  writeFileSync(pub(path), data);
  console.log(`${path} ${(data.length / 1024).toFixed(1)} KB`);
};

const CARDS = {
  'img/social-default.png': 'home',
  'img/social-lab.png': 'lab',
  'img/posts/from-hardware-raid-to-zfs.png': 'storage',
  'img/posts/i-rebuilt-my-homelab-for-an-ai-operator.png': 'operator',
  'img/posts/i-rebuilt-my-dotfiles-for-the-agent-that-writes-them.png': 'dotfiles'
};

const browser = await launch();
try {
  await browser.send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
  for (const [path, card] of Object.entries(CARDS)) {
    await browser.open(`${site}/`);
    await browser.run(draw, card);
    const { data } = await browser.send('Page.captureScreenshot', { format: 'png' });
    save(path, await sharp(Buffer.from(data, 'base64')).png({ palette: true, dither: 0, effort: 10 }).toBuffer());
  }
} finally {
  browser.close();
}

/* ---------- icons ---------- */

const svg = readFileSync(pub('favicon.svg'), 'utf8');
// Phones cut their own corners, so their icon is a full square with more room around the mark.
const square = svg.replace(/ rx="[^"]*"/, '').replace('viewBox="0 0 16 16"', 'viewBox="-2 -2 20 20"').replace('<rect ', '<rect x="-2" y="-2" ').replace('width="16" height="16"', 'width="20" height="20"');
const icon = (source, size) => sharp(Buffer.from(source), { density: (72 * size) / 16 }).resize(size, size).png({ effort: 10 }).toBuffer();

for (const size of [16, 32]) save(`favicon-${size}x${size}.png`, await icon(svg, size));
save('apple-touch-icon.png', await icon(square, 180));
for (const size of [192, 512]) save(`android-chrome-${size}x${size}.png`, await icon(square, size));
save('favicon.ico', ico(await Promise.all([16, 32, 48].map(async (size) => [size, await icon(svg, size)]))));

/** An .ico is a small table of contents in front of its PNGs. */
function ico(pictures) {
  const head = Buffer.alloc(6 + 16 * pictures.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(pictures.length, 4);
  let at = head.length;
  pictures.forEach(([size, png], i) => {
    const row = 6 + 16 * i;
    head.writeUInt8(size, row);
    head.writeUInt8(size, row + 1);
    head.writeUInt16LE(1, row + 4);
    head.writeUInt16LE(32, row + 6);
    head.writeUInt32LE(png.length, row + 8);
    head.writeUInt32LE(at, row + 12);
    at += png.length;
  });
  return Buffer.concat([head, ...pictures.map(([, png]) => png)]);
}

/* ---------- in the page ---------- */

async function draw(card) {
  const load = (file) => import(/* @vite-ignore */ `/src/${file}.ts`);
  const { context, Painter, program, textBoxes } = await load('lib/land/engine');
  if (!context()) throw new Error('This browser has no WebGL2.');
  const { day } = await load('lib/land/shape');
  const data = { days: JSON.parse(document.querySelector('#top .land').dataset.place).data.days, units: (({ uMap, uHeight }) => uMap.map((span) => (span.device ? '1' : '0').repeat(uHeight(span.u))).join(''))(await import(/* @vite-ignore */ '/src/data/lab/rack.ts')) };
  const inks = [...document.querySelectorAll('[data-stream]')].map((name) => name.dataset.stream.split(' '));
  // A post's card stands on the same peak as the post, in the same colours.
  const row = (cells) => `<li>${cells.map((cell) => `<span>${cell}</span>`).join('')}</li>`;

  const post = { scene: 'range', theme: 'violet', orb: 'rise' };
  const cards = {
    home: () => ({ scene: 'planet', land: 510, words: '<h1>TechDufus</h1>' }),
    lab: () => ({ scene: 'racks', theme: 'tide', orb: 'edge', land: 630, words: '<h1>The lab</h1>' }),
    storage: () => ({
      ...post, view: [day('2026-09-29')], land: 400,
      words: `<h2>The storage path,<br>before and after</h2><ul class="path">
        ${row(['Before', 'Seven disks', 'PERC H710P Mini', 'Virtual disks', 'Proxmox VE 8.4'])}
        ${row(['After', 'Six disks', 'HBA330', 'ZFS', 'Proxmox VE 9.2'])}</ul>`
    }),
    operator: async () => {
      const { lanes, stages } = (await load('components/drawing/post/operator/data')).whoDidWhat;
      return {
        ...post, view: [day('2026-09-30')], land: 360,
        words: `<h2>I Rebuilt My Homelab<br>for an AI Operator</h2><ul class="lanes">
          ${row(['', ...stages.map(({ stage }) => stage)])}
          ${lanes.map(({ id, label }) => row([label, ...stages.map((stage) => '<i></i>'.repeat(stage[id].length))])).join('')}</ul>`
      };
    },
    dotfiles: async () => {
      const { question, modes } = (await load('components/drawing/post/dotfiles/data')).whoWrites;
      return {
        ...post, view: [day('2026-10-11')], land: 240,
        words: `<h2>I Rebuilt My Dotfiles for<br>the Agent That Writes Them</h2><p>${question.label}</p><ul class="modes">
          ${modes.map(({ when, label }) => row([when, label])).join('')}</ul>`
      };
    }
  };
  const { scene, theme = 'ember', orb, view, land, words } = await cards[card]();
  document.documentElement.dataset.theme = theme;

  document.body.innerHTML = `<style>
    astro-dev-toolbar { display: none; }
    html, body { overflow: hidden; background: var(--bg); }
    .card { position: fixed; inset: 0; padding-top: 44px; text-align: center; font-family: var(--font-display); letter-spacing: -.03em; background: var(--bg); }
    .card canvas { position: absolute; left: 0; bottom: 0; image-rendering: pixelated; }
    .card > :not(canvas, style) { position: relative; z-index: 1; }
    .card h1 { font: 800 208px/.9 var(--font-display); font-variation-settings: "opsz" 96; letter-spacing: -.045em; }
    .card h2 { font: 800 88px/.94 var(--font-display); font-variation-settings: "opsz" 96; letter-spacing: -.04em; }
    .card p { margin-top: 26px; color: var(--ink-2); font-size: 40px; font-weight: 700; line-height: 1; }
    .card ul { display: grid; width: max-content; margin: 36px auto 0; text-align: left; font-size: 32px; font-weight: 650; line-height: 1.1; }
    .card li { display: grid; grid-column: 1 / -1; grid-template-columns: subgrid; align-items: center; color: var(--ink-2); }
    .card .path { font-size: 30px; }
    .path { grid-template-columns: repeat(5, auto); gap: 26px 14px; }
    .path span:first-child { margin-right: 26px; }
    .path span:nth-child(n + 3)::before { content: '→'; margin-right: 14px; color: var(--muted); }
    .path li:last-child, .lanes li:last-child span:first-child, .modes span:last-child { color: var(--accent); }
    .lanes { grid-template-columns: repeat(6, auto); gap: 22px 44px; }
    .lanes i { display: inline-block; width: 22px; height: 22px; margin-right: 8px; border: 4px solid var(--ink-2); border-radius: 50%; }
    .lanes li:last-child i { border-color: var(--accent); background: var(--accent); }
    .modes { grid-template-columns: repeat(2, auto); gap: 14px 56px; }
  </style><div class="card">${words}</div>`;
  await document.fonts.ready;
  await Promise.all(['800 88px', '700 40px', '650 32px'].map((font) => document.fonts.load(`${font} "Bricolage Grotesque Variable"`)));

  const box = document.querySelector('.card');
  const painter = new Painter({ scene: (await load(`lib/land/scenes/${scene}`))[scene], theme, orb, view }, data, () => {});
  painter.fit(1200, land);
  const top = 630 - land;
  // The light gives way to small words. The name is big enough to stand in it.
  const quiet = card === 'home' ? [] : textBoxes([...box.children], box).map((r) => ({ ...r, top: r.top - top, bottom: r.bottom - top, hush: 1 }));
  let extra;
  if (card === 'home') {
    const { POINTS, POUR, pourUniforms } = await load('lib/land/pour');
    const ends = [[0.07, 0.42], [0.27, 0.5], [0.73, 0.5], [0.93, 0.42]].map(([x, y], i) => ({ x: painter.W * x, y: painter.H * y, inks: inks[i], words: [-1, -1, -1, -1] }));
    extra = { program: program(POUR, POINTS), count: painter.W * 22, set: pourUniforms(painter, ends, [1, 1, 1, 1], 1) };
  }
  painter.paint({ time: 20, dt: 0, quiet, extra });
  box.prepend(painter.canvas);
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
}
