/**
 * Brings every <Land> on the page to life, and the night behind them. A land wakes once, when it comes into
 * view, and is drawn only while it is on screen. The night is always there.
 */
import { context, lost, Painter, program, textBoxes, type Box, type Quiet } from './engine';
import { nightfall, reading, type NightFrame } from './night';
import { POINTS, POUR, pourUniforms, type Stream } from './pour';
import { range, spotlight } from './scenes/range';
import { clamp, day, smooth, type LandData, type Orb, type Scene, type View } from './shape';
import { THEMES, type Theme } from './themes';

const SCENES: Record<string, () => Scene | Promise<Scene>> = {
  range: () => range,
  planet: () => import('./scenes/planet').then((m) => m.planet),
  clouds: () => import('./scenes/clouds').then((m) => m.clouds),
  aurora: () => import('./scenes/aurora').then((m) => m.aurora),
  spires: () => import('./scenes/spires').then((m) => m.spires),
  dunes: () => import('./scenes/dunes').then((m) => m.dunes),
  moons: () => import('./scenes/moons').then((m) => m.moons),
  racks: () => import('./scenes/racks').then((m) => m.racks)
};
type Place = { scene: string; theme: Theme; view?: View; orb?: Orb; dawn?: number; data: LandData };

/** Seconds a place takes to come up, and how much of it must be in view first. */
const WAKE = 1.8, ENOUGH = 0.4;
/** Milliseconds between frames. Nothing here moves fast, the night least of all. */
const LAND = 30, NIGHT = 80;

const still = matchMedia('(prefers-reduced-motion: reduce)');
// Where a page already ends on its own land the footer's is not displayed.
const boxes = [...document.querySelectorAll<HTMLElement>('.land[data-place]')].filter((box) => box.clientWidth > 0);
const drawn = new Set<(seconds: number, dt: number) => void>();
let night: NightFrame | undefined;
let last = 0, lastNight = 0;

function tick(ms: number): void {
  // With no land on screen there is no reason to wake for every frame: the wait alone sets the night's pace.
  if (drawn.size) requestAnimationFrame(tick);
  else setTimeout(requestAnimationFrame, NIGHT - 8, tick);
  if (drawn.size && ms - last >= LAND) {
    const dt = Math.min(0.1, (ms - last) / 1000);
    last = ms;
    drawn.forEach((draw) => draw(ms / 1000, dt));
  }
  if (night && (!drawn.size || ms - lastNight >= NIGHT)) {
    night(ms / 1000, Math.min(0.25, (ms - lastNight) / 1000), still.matches);
    lastNight = ms;
  }
}

/** The night takes the page's colours, and its sparks those of whatever pours there. */
function fall(): void {
  const box = document.querySelector<HTMLElement>('.night');
  if (!box) return;
  const { ink } = THEMES[document.documentElement.dataset.theme as Theme], [, , , low, mid, high] = ink.split(' ');
  const poured = [...document.querySelectorAll<HTMLElement>('[data-stream]')].map((name) => name.dataset.stream!.split(' ')[0]);
  night = nightfall(box, ink, poured.length === 4 ? poured : [mid, high, mid, low]);
  lost.add(() => { night = undefined; box.remove(); });
}

async function settle(box: HTMLElement): Promise<void> {
  const place: Place = JSON.parse(box.dataset.place!);
  const scene = await SCENES[place.scene]();
  const painter = new Painter({ ...place, scene }, place.data, () => box.classList.add('land--still'));
  const words = [...(box.parentElement?.querySelectorAll('h1, h2, p, [data-calm]') ?? [])];
  const names = [...(box.parentElement?.querySelectorAll<HTMLElement>('[data-stream]') ?? [])];
  const pour = names.length ? program(POUR, POINTS) : undefined, hot = names.map(() => 0);
  let quiet: Quiet[] = [], small: Box[] = [], ends: Stream[] = [], seen = false, awake = false, wake = 0;

  const draw = (time: number, dt: number) => {
    if (!awake) return;
    if (wake < 1) {
      wake = still.matches ? 1 : Math.min(1, wake + dt / WAKE);
      if (wake === 1) measure();
    }
    names.forEach((name, i) => { hot[i] += (+name.matches(':hover, :focus-visible') - hot[i]) * (1 - Math.exp(-dt / 0.12)); });
    if (!painter.canvas.isConnected) box.append(painter.canvas);
    painter.paint({
      time, dt, quiet, words: small, wake,
      extra: pour && { program: pour, count: Math.round(painter.W * 14 + painter.H * 6), set: pourUniforms(painter, ends, hot, smooth(clamp(wake * 1.7 - 0.7))) }
    });
  };
  const once = () => { if (still.matches && seen) { awake = true; draw(20, 9); } };
  function measure(): void {
    painter.fit(box.clientWidth, box.clientHeight);
    quiet = textBoxes(words, box).map((r) => ({ ...r, hush: 1 }));
    const { left, top, bottom } = box.getBoundingClientRect(), x = left + scrollX, y = top + scrollY;
    small = reading().filter((b) => b.bottom > y && b.top < bottom + scrollY).map((b) => ({ left: b.left - x, top: b.top - y, right: b.right - x, bottom: b.bottom - y }));
    ends = textBoxes(names, box).map((r, i) => ({
      x: (r.left + r.right) / 2 / painter.cell,
      y: painter.H - (painter.tall ? r.bottom + 14 : r.top - 8) / painter.cell,
      inks: names[i].dataset.stream!.split(' '),
      words: [r.left / painter.cell, painter.H - r.bottom / painter.cell, r.right / painter.cell, painter.H - r.top / painter.cell]
    }));
  }
  const refit = () => { measure(); once(); };
  refit();
  new ResizeObserver(refit).observe(box);
  document.fonts.ready.then(refit);
  new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    awake ||= entry.intersectionRatio >= ENOUGH;
    if (still.matches) once();
    else if (seen) drawn.add(draw);
    else drawn.delete(draw);
  }, { threshold: [0, ENOUGH] }).observe(box);
  if (place.scene === 'range' && place.view === undefined) {
    document.addEventListener('land:light', (event) => {
      const dates = (event as CustomEvent<string[] | null>).detail;
      painter.light(dates && spotlight(painter.W, painter.tall, place.data, dates.map(day)));
      once();
    });
  }
}

/** Draws something else on the land's clock while `box` is on screen. Where it can't, `box` is told to be still. */
export function onScreen(box: HTMLElement, begin: () => (time: number, dt: number, still: boolean) => void): void {
  const stop = () => box.classList.add('land--still');
  if (!context()) return stop();
  lost.add(stop);
  const next = begin(), draw = (time: number, dt: number) => next(time, dt, still.matches);
  new IntersectionObserver(([{ isIntersecting }]) => {
    if (isIntersecting && still.matches) draw(20, 0);
    else if (isIntersecting) drawn.add(draw);
    else drawn.delete(draw);
  }).observe(box);
}

/** Made ready one at a time, what is on screen first, so none is still being built when it is scrolled to. */
async function settleAll(): Promise<void> {
  const away = (box: HTMLElement) => Math.max(0, box.getBoundingClientRect().top - innerHeight, -box.getBoundingClientRect().bottom);
  requestAnimationFrame(tick);
  fall();
  for (const box of boxes.sort((a, b) => away(a) - away(b))) {
    await settle(box).catch((error) => { box.classList.add('land--still'); console.error(error); });
    await new Promise<void>((done) => ('requestIdleCallback' in window ? requestIdleCallback(() => done(), { timeout: 300 }) : setTimeout(done, 30)));
  }
}

if (boxes.length) {
  if (context()) settleAll();
  else boxes.forEach((box) => box.classList.add('land--still'));
}
