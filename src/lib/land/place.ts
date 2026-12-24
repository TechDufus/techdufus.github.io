/** Brings every <Land> on the page to life: each wakes once, when it comes into view, and is drawn only while it is on screen. */
import { context, Painter, program, textBoxes, type Quiet } from './engine';
import { POINTS, POUR, pourUniforms, type Stream } from './pour';
import { spotlight } from './scenes/range';
import { clamp, day, smooth, type LandData, type Scene, type View } from './shape';

const SCENES: Record<string, () => Promise<Scene>> = {
  range: () => import('./scenes/range').then((m) => m.range),
  clouds: () => import('./scenes/clouds').then((m) => m.clouds),
  aurora: () => import('./scenes/aurora').then((m) => m.aurora),
  spires: () => import('./scenes/spires').then((m) => m.spires),
  dunes: () => import('./scenes/dunes').then((m) => m.dunes),
  racks: () => import('./scenes/racks').then((m) => m.racks)
};
type Place = { scene: string; view?: View; dawn?: number; data: LandData };

/** Seconds a place takes to come up, and how much of it must be in view first. */
const WAKE = 1.8, ENOUGH = 0.4;

const still = matchMedia('(prefers-reduced-motion: reduce)');
// Where a page already ends on its own land the footer's is not displayed.
const boxes = [...document.querySelectorAll<HTMLElement>('.land[data-place]')].filter((box) => box.clientWidth > 0);
const drawn = new Set<(seconds: number, dt: number) => void>();
let last = 0;

// Nothing here moves fast, so thirty frames a second is plenty.
function tick(ms: number): void {
  if (!drawn.size) { last = 0; return; }
  requestAnimationFrame(tick);
  if (ms - last < 30) return;
  const dt = last ? Math.min(0.1, (ms - last) / 1000) : 0.03;
  last = ms;
  drawn.forEach((draw) => draw(ms / 1000, dt));
}

async function settle(box: HTMLElement): Promise<void> {
  const place: Place = JSON.parse(box.dataset.place!);
  const scene = await SCENES[place.scene]();
  const painter = new Painter({ scene, view: place.view, dawn: place.dawn }, place.data, () => box.classList.add('land--still'));
  const words = [...(box.parentElement?.querySelectorAll('h1, h2, p, [data-calm]') ?? [])];
  const names = [...(box.parentElement?.querySelectorAll<HTMLElement>('[data-stream]') ?? [])];
  const pour = names.length ? program(POUR, POINTS) : undefined, hot = names.map(() => 0);
  let quiet: Quiet[] = [], ends: Stream[] = [], seen = false, awake = false, wake = 0;

  const draw = (time: number, dt: number) => {
    if (!awake) return;
    if (wake < 1) {
      wake = still.matches ? 1 : Math.min(1, wake + dt / WAKE);
      if (wake === 1) measure();
    }
    names.forEach((name, i) => { hot[i] += (+name.matches(':hover, :focus-visible') - hot[i]) * (1 - Math.exp(-dt / 0.12)); });
    if (!painter.canvas.isConnected) box.append(painter.canvas);
    painter.paint({
      time, dt, quiet, wake,
      extra: pour && { program: pour, count: Math.round(painter.W * 14 + painter.H * 6), set: pourUniforms(painter, ends, hot, smooth(clamp(wake * 1.7 - 0.7))) }
    });
  };
  const once = () => { if (still.matches && seen) { awake = true; draw(20, 9); } };
  function measure(): void {
    painter.fit(box.clientWidth, box.clientHeight);
    quiet = textBoxes(words, box).map((r) => ({ ...r, hush: 1 }));
    ends = textBoxes(names, box).map((r, i) => ({
      x: (r.left + r.right) / 2 / painter.cell,
      y: painter.H - (painter.tall ? r.bottom + 6 : r.top - 8) / painter.cell,
      inks: names[i].dataset.stream!.split(' ')
    }));
  }
  const refit = () => { measure(); once(); };
  refit();
  new ResizeObserver(refit).observe(box);
  document.fonts.ready.then(refit);
  new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    awake ||= entry.intersectionRatio >= ENOUGH;
    if (still.matches) { once(); } else if (seen) {
      if (!drawn.size) requestAnimationFrame(tick);
      drawn.add(draw);
    } else drawn.delete(draw);
  }, { threshold: [0, ENOUGH] }).observe(box);
  if (place.scene === 'range' && place.view === undefined) {
    document.addEventListener('land:light', (event) => {
      const dates = (event as CustomEvent<string[] | null>).detail;
      painter.light(dates && spotlight(painter.W, painter.tall, place.data, dates.map(day)));
      once();
    });
  }
}

/** Made ready one at a time, what is on screen first, so none is still being built when it is scrolled to. */
async function settleAll(): Promise<void> {
  const away = (box: HTMLElement) => Math.max(0, box.getBoundingClientRect().top - innerHeight, -box.getBoundingClientRect().bottom);
  for (const box of boxes.sort((a, b) => away(a) - away(b))) {
    await settle(box).catch((error) => { box.classList.add('land--still'); console.error(error); });
    await new Promise<void>((done) => ('requestIdleCallback' in window ? requestIdleCallback(() => done(), { timeout: 300 }) : setTimeout(done, 30)));
  }
}

if (boxes.length) {
  if (context()) settleAll();
  else boxes.forEach((box) => box.classList.add('land--still'));
}
