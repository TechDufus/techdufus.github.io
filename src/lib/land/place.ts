/** Brings every <Land> on the page to life: one scene each, drawn only while it is on screen. */
import { context, Painter, textBoxes, type Quiet } from './engine';
import { spotlight } from './scenes/range';
import { day, type LandData, type Scene, type View } from './shape';

const SCENES: Record<string, () => Promise<Scene>> = {
  range: () => import('./scenes/range').then((m) => m.range),
  clouds: () => import('./scenes/clouds').then((m) => m.clouds),
  aurora: () => import('./scenes/aurora').then((m) => m.aurora),
  spires: () => import('./scenes/spires').then((m) => m.spires),
  dunes: () => import('./scenes/dunes').then((m) => m.dunes),
  racks: () => import('./scenes/racks').then((m) => m.racks)
};
type Place = { scene: string; view?: View; dawn?: number; data: LandData };

const still = matchMedia('(prefers-reduced-motion: reduce)');
// On the home page the travelling land stands in for the footer's own, which is not displayed.
const boxes = [...document.querySelectorAll<HTMLElement>('.land[data-place]')].filter((box) => box.clientWidth > 0);
const drawn = new Set<(seconds: number, dt: number) => void>();
let last = 0;

// Nothing here moves fast, so thirty frames a second is plenty.
function tick(ms: number): void {
  if (!drawn.size) { last = 0; return; }
  requestAnimationFrame(tick);
  if (ms - last < 30) return;
  const dt = last ? Math.min(0.5, (ms - last) / 1000) : 0.03;
  last = ms;
  drawn.forEach((draw) => draw(ms / 1000, dt));
}

async function settle(box: HTMLElement): Promise<void> {
  const place: Place = JSON.parse(box.dataset.place!);
  const scene = await SCENES[place.scene]();
  const painter = new Painter([{ scene, view: place.view, dawn: place.dawn }], place.data, () => box.classList.add('land--still'));
  const words = [...(box.parentElement?.querySelectorAll('h1, h2, p, [data-calm]') ?? [])];
  let quiet: Quiet[] = [], seen = false;
  const draw = (time: number, dt: number) => {
    painter.paint({ stop: 0, mixed: 0, time, dt, quiet });
    box.classList.add('land--live');
  };
  const once = () => { if (still.matches && seen) draw(20, 9); };
  const measure = () => {
    painter.fit(box.clientWidth, box.clientHeight);
    quiet = textBoxes(words, box).map((r) => ({ ...r, hush: 1 }));
    once();
  };
  measure();
  box.append(painter.canvas);
  new ResizeObserver(measure).observe(box);
  document.fonts.ready.then(measure);
  new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    if (still.matches) { once(); } else if (seen) {
      if (!drawn.size) requestAnimationFrame(tick);
      drawn.add(draw);
    } else drawn.delete(draw);
  }).observe(box);
  if (place.scene === 'range' && place.view === undefined) {
    document.addEventListener('land:light', (event) => {
      const dates = (event as CustomEvent<string[] | null>).detail;
      painter.light(dates && spotlight(painter.W, painter.tall, place.data, dates.map(day)));
      once();
    });
  }
}

if (boxes.length) {
  if (context()) boxes.forEach((box) => settle(box).catch((error) => { box.classList.add('land--still'); console.error(error); }));
  else boxes.forEach((box) => box.classList.add('land--still'));
}
