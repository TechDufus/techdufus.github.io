/**
 * The edge of a round picture that hangs in a sky like a planet. Pixels gather towards it, it burns as one
 * thin line, brightest on the summit's side, and sparks leave it and go out in the night, all in the page's
 * colours. The picture is left alone.
 */
import { BASE, cellSize, print, program, rgb, TRIANGLE } from './engine';
import { THEMES, type Theme } from './themes';

/** Half the width of what is drawn, in radii of the picture. The still in Portrait.astro is as wide. */
export const OUT = 1.6;

const EDGE = `${BASE}
uniform float R, wake; uniform vec3 ink[7];
float lit(vec2 n) { return smoothstep(-.95, .75, dot(n, vec2(.97, .24))); }`;

const RING = `${EDGE}
out vec4 o;
void main() {
  ivec2 c = ivec2(gl_FragCoord.xy); vec2 p = vec2(c) + .5 - size * .5;
  float d = length(p) - R, sun = lit(normalize(p)), v, much;
  if (d > -1.5 && d < .6) { much = 1.; v = mix(3.1, 6.2, sun) - 1.2 * noise(vec2(c) / 6., 12); }
  else if (d < 0.) { much = d < -.17 * R ? 0. : exp(d / (R * mix(.024, .07, sun))) * (.7 + .5 * burn(c)); v = mix(2.5, 5.2, much * mix(.6, 1., sun)); }
  else { much = .62 * sun * exp(-d / (R * .035)) * (.3 + burn(c)); v = 5.6; }
  bool on = rnd(c, 13) < much && rnd(c, 9) < wake * 1.6;
  o = on ? vec4(ink[clamp(int(floor(v + dither(c) - .5)), 2, 6)], 1) : vec4(0);
}`;

const POINTS = `#version 300 es
precision highp float; flat in vec3 col; out vec4 o; void main() { o = vec4(col, 1); }`;

const SPARKS = `${EDGE}
flat out vec3 col;
void main() {
  ivec2 k = ivec2(gl_VertexID & 4095, gl_VertexID >> 12);
  float f = fract(rnd(k, 90) + time * mix(.012, .035, rnd(k, 91))), far = rnd(k, 92), turn = 6.28318 * rnd(k, 93) + (far - .5) * f;
  vec2 n = vec2(cos(turn), sin(turn));
  // out from the edge, and up a little, like every spark here
  vec2 p = floor(size * .5 + n * (R + R * f * (.1 + .5 * far * far)) + vec2(0, R * .12 * f * f)) + .5;
  bool gone = rnd(k, 94) > pow(1. - f, 1.6) * mix(.12, .9, lit(n)) * wake;
  float heat = rnd(k, 95) - f * .5;
  col = ink[heat > .3 ? 6 : heat > .05 ? 5 : 4];
  gl_PointSize = 1.;
  gl_Position = gone ? vec4(2, 2, 2, 1) : vec4(p / size * 2. - 1., 0, 1);
}`;

export class Rim {
  readonly canvas = document.createElement('canvas');
  private out = this.canvas.getContext('2d')!;
  private ring = program(TRIANGLE, RING);
  private sparks = program(SPARKS, POINTS);
  private inks: number[];
  private radius = 0;

  constructor(theme: Theme) {
    this.inks = THEMES[theme].ink.split(' ').flatMap(rgb);
  }

  /** The picture's radius, and half the width to draw, both in cells. */
  fit(radius: number, half: number): void {
    this.radius = radius;
    this.canvas.width = this.canvas.height = half * 2;
  }

  paint(time: number, wake = 1): void {
    const { canvas, radius } = this;
    print(this.out, (g) => {
      for (const layer of [this.ring, this.sparks]) {
        const at = layer.use();
        g.uniform2f(at('size'), canvas.width, canvas.height);
        g.uniform1f(at('time'), time % 3600);
        g.uniform1f(at('R'), radius); g.uniform1f(at('wake'), wake);
        g.uniform3fv(at('ink'), this.inks);
        if (layer === this.ring) g.drawArrays(g.TRIANGLES, 0, 3);
        else g.drawArrays(g.POINTS, 0, Math.round(radius * 16));
      }
    });
  }
}

/** Draws the edge of `box`, on the same cells as the land it hangs over. Held `still`, there is one frame. */
export function encircle(box: HTMLElement): (time: number, dt: number, still: boolean) => void {
  const rim = new Rim(document.documentElement.dataset.theme as Theme), { canvas } = rim, sky = box.offsetParent!;
  let resized = true, wake = 0, held = false;

  const fit = () => {
    const cell = cellSize(sky.clientHeight), from = sky.getBoundingClientRect(), at = box.getBoundingClientRect();
    const radius = at.width / 2 / cell, half = Math.ceil(radius * OUT);
    // The land counts its cells from the bottom left of the sky.
    const left = (Math.round(((at.left + at.right) / 2 - from.left) / cell) - half) * cell;
    const bottom = (Math.round((from.bottom - (at.top + at.bottom) / 2) / cell) - half) * cell;
    rim.fit(radius, half);
    canvas.style.width = canvas.style.height = `${half * 2 * cell}px`;
    canvas.style.left = `${left - (at.left - from.left)}px`;
    canvas.style.bottom = `${bottom - (from.bottom - at.bottom)}px`;
  };
  new ResizeObserver(() => {
    resized = true;
    if (held) draw(20, 0, true);
  }).observe(sky);

  function draw(time: number, dt: number, still: boolean): void {
    if (resized) fit();
    resized = false;
    held = still;
    wake = still ? 1 : Math.min(1, wake + dt / 2.4);
    rim.paint(still ? 20 : time, wake);
    if (!canvas.isConnected) box.append(canvas);
  }
  return draw;
}
