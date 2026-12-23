/**
 * The home page's journey: one picture that stays on screen while the land changes shape under the
 * words. Each stop is a tall section whose words stick. For the length of that extra height nothing
 * moves; then the words clear, the land travels to the next stop, and the next words come.
 */
import { context, Painter, program, textBoxes, type Program, type Quiet, type Stop } from './engine';
import { along, arrived, follow, type Pace, type Route } from './pace';
import { POINTS, POUR, pourUniforms, type Stream } from './pour';
import { aurora } from './scenes/aurora';
import { clouds } from './scenes/clouds';
import { dunes } from './scenes/dunes';
import { racks } from './scenes/racks';
import { range } from './scenes/range';
import { spires } from './scenes/spires';
import { clamp, smooth, type LandData, type View } from './shape';

const SCENES = { range, clouds, aurora, spires, dunes, racks };

const root = document.querySelector<HTMLElement>('.horizon');
if (root && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  if (context()) {
    try { travel(root); } catch (error) { root.classList.add('horizon--still'); console.error(error); }
  } else root.classList.add('horizon--still');
}

function travel(root: HTMLElement): void {
  const box = root.querySelector<HTMLElement>('.horizon__land')!;
  const sections = [...root.querySelectorAll<HTMLElement>('.stop')];
  const views = sections.map((section) => section.querySelector<HTMLElement>('.stop__view')!);
  const foot = document.querySelector<HTMLElement>('.foot');
  const words = views.map((view) => [...view.querySelectorAll('[data-calm]')]);
  const names = [...root.querySelectorAll<HTMLElement>('[data-stream]')];
  const data: LandData = JSON.parse(box.dataset.land!);
  const stops: Stop[] = sections.map((section) => ({
    scene: SCENES[section.dataset.scene as keyof typeof SCENES],
    view: section.dataset.view ? (JSON.parse(section.dataset.view) as View) : undefined
  }));
  const painter = new Painter(stops, data, () => root.classList.add('horizon--still'));
  const pour: Program = program(POUR, POINTS);

  // The footer is one more stop on the last land: its words come and go like the others.
  const finale = stops.length - 1;
  if (foot) {
    const view = foot.querySelector<HTMLElement>('.wrap')!;
    sections.push(foot); views.push(view); words.push([...view.children]);
  }
  const hot = names.map(() => 0);
  const route: Route = { starts: [], holds: [] }, pace: Pace = { now: 0, speed: 0 };
  let boxes: Omit<Quiet, 'hush'>[][] = [], ends: Stream[] = [];
  let want = 0, shown: number[] = [], light = 0;

  function measure(): void {
    painter.fit(box.clientWidth, box.clientHeight);
    const y = scrollY;
    route.starts = sections.map((section) => section.getBoundingClientRect().top + y);
    route.holds = sections.map((section, i) => (section === foot ? 0 : section.offsetHeight - views[i].offsetHeight));
    boxes = words.map((list, i) => textBoxes(list, views[i]));
    const { cell, H, tall } = painter;
    ends = textBoxes(names, views[0]).map((r, i) => ({
      x: (r.left + r.right) / 2 / cell,
      y: H - (tall ? r.bottom + 6 : r.top - 8) / cell,
      inks: names[i].dataset.stream!.split(' ')
    }));
    scrolled();
  }

  function scrolled(): void {
    ({ want, shown } = along(route, scrollY));
    const from = route.starts[finale], to = foot ? route.starts[finale + 1] : from + route.holds[finale];
    light = smooth((scrollY - from) / Math.max(1, to - from));
  }

  let last = 0, painted = 0, seen = true;
  function frame(ms: number): void {
    if (!seen) return;
    requestAnimationFrame(frame);
    const dt = last ? Math.min(0.25, (ms - last) / 1000) : 0.016;
    last = ms;
    follow(pace, want, dt);
    const { now } = pace, visible = shown.map((o, i) => o * arrived(now, i));
    views.forEach((view, i) => {
      const o = visible[i].toFixed(3);
      if (view.style.opacity !== o) { view.style.opacity = o; view.style.pointerEvents = visible[i] < 0.5 ? 'none' : ''; }
    });
    let warm = false;
    names.forEach((name, i) => {
      const goal = name.matches(':hover, :focus-visible') ? 1 : 0;
      hot[i] += (goal - hot[i]) * (1 - Math.exp(-dt / 0.12));
      warm ||= Math.abs(goal - hot[i]) > 0.01;
    });
    // At rest the light only drifts, and thirty frames a second is plenty.
    if (now === want && !warm && ms - painted < 30) return;
    const since = (ms - painted) / 1000;
    painted = ms;

    const stop = Math.min(finale - 1, Math.max(0, Math.floor(now))), quiet: Quiet[] = [];
    const sky = box.getBoundingClientRect().top;
    boxes.forEach((list, i) => {
      if (visible[i] < 0.01) return;
      const down = views[i].getBoundingClientRect().top - sky;
      for (const r of list) quiet.push({ ...r, top: r.top + down, bottom: r.bottom + down, hush: visible[i] });
    });
    painter.paint({
      stop, mixed: clamp(now - stop), time: ms / 1000, dt: since, quiet,
      dawn: stop === finale - 1 ? 0.35 + 0.65 * light : 0,
      extra: visible[0] > 0.01
        ? { program: pour, count: Math.round(painter.W * 14 + painter.H * 6), set: pourUniforms(painter, ends, hot, visible[0]) }
        : undefined
    });
  }

  measure();
  box.append(painter.canvas);
  document.fonts.ready.then(measure);
  new ResizeObserver(measure).observe(root);
  addEventListener('resize', measure);
  addEventListener('scroll', scrolled, { passive: true });
  // Tabbing to a control brings its whole stop into place, not just the control.
  sections.forEach((section, i) => section.addEventListener('focusin', (event) => {
    const from = route.starts[i], held = scrollY >= from - 1 && scrollY <= from + route.holds[i];
    if (!held && (event.target as Element).matches(':focus-visible')) section.scrollIntoView();
  }));
  new IntersectionObserver(([entry]) => {
    const was = seen;
    seen = entry.isIntersecting;
    if (seen && !was) { last = 0; requestAnimationFrame(frame); }
  }).observe(box);
  pace.now = want;
  requestAnimationFrame(frame);
}
