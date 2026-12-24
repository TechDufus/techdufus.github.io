/**
 * The night behind every page. It keeps still while the page slides over it, and is never quite at rest:
 * the grain in the dark thickens and thins as air moves through, faint stars each keep their own time, and
 * a few sparks from the land go on rising. Words always stand in clear air. The bright stars over a land
 * are the land's own.
 */
import { BASE, cellSize, context, print, program, rgb, TRIANGLE, type Box } from './engine';

/** In CSS px: how coarsely the words are mapped, and how far from them the sky is full again, less in a narrow window. A third of that is empty. */
const TILE = 16, CLEAR = 90;

const NIGHT = `${BASE}
uniform sampler2D words; uniform vec2 map; uniform float wake, grain; uniform vec3 ink[7], light[4];
out vec4 o;

// How bright the star in this cell is, and how far into a glint. Near words there are fewer.
vec2 star(ivec2 c, float open) {
  if (rnd(c, 4) >= .0005 * open) return vec2(0);
  float big = rnd(c, 5), own = rnd(c, 6), wait = 16. + 30. * own, at = fract(time / wait + own * 9.) * wait;
  return vec2((.16 + .7 * big * big) * mix(.4, 1., burn(c)), big > .72 ? max(0., 1. - abs(at - .8) / .8) : 0.);
}

void main() {
  // Counted from the top left, so nothing shifts when the window changes size.
  ivec2 c = ivec2(gl_FragCoord.x, size.y - gl_FragCoord.y); vec2 p = vec2(c);
  float open = smoothstep(.33, 1., 1. - texture(words, (p + .5) / map).r);
  vec3 col = ink[0];

  // grain, and the air that moves through it
  vec2 q = p / vec2(150, 70) + time * vec2(.011, .004);
  float turn = time / 15., half1 = smoothstep(0., 1., fract(turn)), half2 = smoothstep(0., 1., fract(turn + .5));
  int a = 100 + int(floor(turn)), b = 900 + int(floor(turn + .5));
  float air = .64 * mix(noise(q, a), noise(q, a + 1), half1) + .36 * mix(noise(q * 2.7, b), noise(q * 2.7, b + 1), half2);
  float thick = mix(.1, .4, smoothstep(.3, .75, air)) * mix(.6, 1., open) * grain;
  if (rnd(c, 2) < thick) col = mix(ink[0], ink[1], .3 + .6 * rnd(c, 3));

  // sparks: each rises at its own pace, and they lean together
  int lane = c.x + int(round(10. * noise(vec2(p.y / 80., time * .05), 21)));
  ivec2 id = ivec2(lane, c.y + int(time * (1.5 + 4.5 * rnd(ivec2(lane, 0), 22))));
  if (rnd(id, 23) < .00014 * open) col = mix(ink[0], light[int(rnd(id, 24) * 4.)], .2 + .5 * noise(vec2(time * .6, 0), id.x * 67 + id.y));

  // stars; a bright one glints now and then, and its light spreads one cell each way
  vec2 s = star(c, open);
  float shine = max(s.x, s.y), arm = 0.;
  for (int i = 0; i < 4; i++) arm = max(arm, star(c + ivec2[4](ivec2(1, 0), ivec2(-1, 0), ivec2(0, 1), ivec2(0, -1))[i], open).y);
  shine = floor(max(shine, arm * .5) * 6. + .5) / 6.;
  if (shine > 0.) col = mix(ink[0], ink[6], shine);

  o = vec4(rnd(c, 9) > wake * 1.6 ? ink[0] : col, 1);
}`;

export class Night {
  readonly canvas = document.createElement('canvas');
  private out = this.canvas.getContext('2d', { alpha: false })!;
  private sky = program(TRIANGLE, NIGHT);
  private texture = context()!.createTexture();
  private inks: number[];
  private lights: number[];
  private cell = 2;
  private cols = 0;
  private rows = 0;
  private goal = new Float32Array(0);
  private now = new Float32Array(0);
  private bytes = new Uint8Array(0);

  /** `ink` is a scene's seven inks, `lights` the four colours its sparks can be. */
  constructor(ink: string, lights: string[]) {
    this.inks = ink.split(' ').flatMap(rgb);
    this.lights = lights.flatMap(rgb);
  }

  /** Fit a window of w by h CSS px. The words have to be told again after it. */
  fit(w: number, h: number): void {
    const cell = (this.cell = cellSize(h)), { canvas } = this;
    canvas.width = Math.ceil(w / cell); canvas.height = Math.ceil(h / cell);
    canvas.style.width = `${canvas.width * cell}px`; canvas.style.height = `${canvas.height * cell}px`;
    this.cols = Math.ceil(w / TILE) + 1; this.rows = Math.ceil(h / TILE) + 1;
    const tiles = this.cols * this.rows;
    this.goal = new Float32Array(tiles); this.now = new Float32Array(tiles); this.bytes = new Uint8Array(tiles);
  }

  /** Where the words are now. */
  words(boxes: Box[]): void {
    const { cols, rows, goal } = this, reach = Math.min(CLEAR / TILE, cols * 0.12);
    goal.fill(0);
    for (const box of boxes) {
      const l = box.left / TILE, t = box.top / TILE, r = box.right / TILE, b = box.bottom / TILE;
      for (let y = Math.max(0, Math.floor(t - reach)); y < Math.min(rows, b + reach); y++) {
        for (let x = Math.max(0, Math.floor(l - reach)); x < Math.min(cols, r + reach); x++) {
          const near = 1 - Math.hypot(Math.max(l - x - 0.5, x + 0.5 - r, 0), Math.max(t - y - 0.5, y + 0.5 - b, 0)) / reach;
          if (near > goal[y * cols + x]) goal[y * cols + x] = near;
        }
      }
    }
  }

  /** `dt` is how long the sky has had to clear since the last frame, in seconds; Infinity is at once. */
  paint({ time, dt = Infinity, wake = 1, grain = 1 }: { time: number; dt?: number; wake?: number; grain?: number }): void {
    const { cols, rows, goal, now, bytes, cell } = this, step = 1 - Math.exp(-dt / 0.2);
    for (let i = 0; i < goal.length; i++) {
      now[i] += (goal[i] - now[i]) * step;
      bytes[i] = now[i] * 255;
    }
    print(this.out, (g) => {
      g.bindTexture(g.TEXTURE_2D, this.texture);
      g.pixelStorei(g.UNPACK_ALIGNMENT, 1);
      g.texImage2D(g.TEXTURE_2D, 0, g.R8, cols, rows, 0, g.RED, g.UNSIGNED_BYTE, bytes);
      for (const name of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, name, g.LINEAR);
      for (const name of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, name, g.CLAMP_TO_EDGE);
      const at = this.sky.use();
      g.uniform2f(at('size'), this.canvas.width, this.canvas.height);
      g.uniform2f(at('map'), (cols * TILE) / cell, (rows * TILE) / cell);
      g.uniform1f(at('time'), time % 3600);
      g.uniform1f(at('wake'), wake); g.uniform1f(at('grain'), grain);
      g.uniform3fv(at('ink'), this.inks); g.uniform3fv(at('light'), this.lights);
      g.drawArrays(g.TRIANGLES, 0, 3);
    });
  }
}

/** Everything there is to read or look at on the page, measured from the top left of the document. */
export function reading(): Box[] {
  const boxes: Box[] = [], range = document.createRange();
  const add = ({ left, top, right, bottom }: DOMRect) => {
    if (right > left) boxes.push({ left: left + scrollX, top: top + scrollY, right: right + scrollX, bottom: bottom + scrollY });
  };
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, (node) => {
    if (node instanceof Text) return node.data.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    if ((node as Element).matches('script, style, noscript')) return NodeFilter.FILTER_REJECT;
    if (!(node as Element).matches('svg, pre, img, input')) return NodeFilter.FILTER_SKIP;
    add((node as Element).getBoundingClientRect());
    return NodeFilter.FILTER_REJECT;
  });
  while (walk.nextNode()) {
    range.selectNodeContents(walk.currentNode);
    add(range.getBoundingClientRect());
  }
  return boxes;
}

/** Draws the next frame. Held `still` there is one, and another when the words have moved over it. */
export type NightFrame = (time: number, dt: number, still: boolean) => void;

/** Puts the night in `box`, which fills the window. */
export function nightfall(box: HTMLElement, ink: string, lights: string[]): NightFrame {
  const night = new Night(ink, lights);
  let boxes: Box[] = [], resized = true, reflowed = true, seen = -1, wake = 0;
  new ResizeObserver(() => { resized = true; }).observe(box);
  new ResizeObserver(() => { reflowed = true; }).observe(document.body);
  document.fonts.ready.then(() => { reflowed = true; });

  return (time, dt, still) => {
    const moved = resized || reflowed || scrollY !== seen;
    if (still && !moved) return;
    if (resized) night.fit(box.clientWidth, box.clientHeight);
    if (resized || reflowed) boxes = reading();
    if (moved) {
      seen = scrollY;
      const end = seen + box.clientHeight + CLEAR;
      night.words(boxes.filter(({ top, bottom }) => bottom > seen - CLEAR && top < end).map((b) => ({ ...b, top: b.top - seen, bottom: b.bottom - seen })));
    }
    // The words were here first: the sky only has to make way for them when they move.
    const settled = still || resized;
    resized = reflowed = false;
    wake = still ? 1 : Math.min(1, wake + dt / 2.4);
    night.paint({ time: still ? 20 : time, dt: settled ? undefined : dt, wake });
    if (!night.canvas.isConnected) box.append(night.canvas);
  };
}
