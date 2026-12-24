/**
 * Draws land. Every picture on a page shares one WebGL context: a Painter holds one place and copies
 * each frame to a canvas of its own.
 */
import { clamp, unit, type LandData, type Scene, type View } from './shape';

export type Stop = { scene: Scene; view?: View; /** First light behind the land, 0 to 1. */ dawn?: number };

/** A box of text, in CSS px from the top left of the picture, and how far the light gives way to it. */
export type Quiet = { left: number; top: number; right: number; bottom: number; hush: number };

const MAX_QUIET = 8;
const DAWN = '#050705 #0b1718 #173130 #36574a #7d9868 #b9c98a #f1f8dc';
export const rgb = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D land; uniform vec2 size; uniform float time, m; uniform vec4 calm[${MAX_QUIET}]; uniform float hush[${MAX_QUIET}];
uint mx(uint h) { h ^= h >> 16; h *= 0x7feb352dU; h ^= h >> 15; h *= 0x846ca68bU; return h ^ (h >> 16); }
float rnd(ivec2 p, int s) { return float(mx(uint(p.x + 4096) + uint(p.y + 4096) * 16384U + uint(s) * 0x9e3779b9U) >> 8) / 16777216.; }
float keep(vec2 p) {
  float k = 1.;
  for (int i = 0; i < ${MAX_QUIET}; i++) k = min(k, 1. - hush[i] * (1. - smoothstep(0., 1., length(max(max(calm[i].xy - p, p - calm[i].zw), 0.)) / (30. * m))));
  return k;
}`;

const TRIANGLE = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0, 1); }`;

const landShader = (scene: Scene): string => `${COMMON}
uniform vec3 ink[14]; uniform float dawn, wake, u, peak; uniform bool tall; uniform int units, unitCount;
out vec4 o;
const int B[64] = int[64](0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21);
float noise(vec2 p, int s) {
  ivec2 i = ivec2(floor(p)); vec2 f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(rnd(i, s), rnd(i + ivec2(1, 0), s), f.x), mix(rnd(i + ivec2(0, 1), s), rnd(i + 1, s), f.x), f.y);
}
vec4 row(int x, int r) { return texelFetch(land, ivec2(clamp(x, 0, int(size.x) - 1), r), 0); }
// The land comes up as it wakes.
vec4 tops(int x) {
  float up = 1. - .45 * pow(1. - wake, 3.);
  ${scene.drift
    ? `vec4 o = ${scene.drift}; return up * vec4(row(x + int(o.x), 0).x, row(x + int(o.y), 0).y, row(x + int(o.z), 0).z, row(x + int(o.w), 0).w);`
    : 'return up * row(x, 0);'}
}
${scene.glsl ?? ''}
void main() {
  ivec2 c = ivec2(gl_FragCoord.xy); vec2 p = vec2(c); float x = p.x, y = p.y, H = size.y;
  float th = (float(B[(c.y & 7) * 8 + (c.x & 7)]) + .5) / 64. * .62 + rnd(c, 2) * .38, k = keep(p);
  int r = 0;
  vec4 T = tops(c.x), more = row(c.x, 1);
  float hor = max(T.x, max(T.y, T.z)), v = 0.;
  int l = -1;
  for (int i = 3; i >= 0; i--) if (y < T[i]) { l = i; break; }

  if (l < 0) {
    v = .85 * exp(-(y - hor) / (.1 * H));
    float quiet = k; bool solid = false;
    ${scene.sky ? `{ ${scene.sky} }` : ''}
    v *= quiet;
    float first = dawn * 4.4 * exp(-(y - T.x) / (H * .3)) * mix(.7, 1., k);
    if (!solid && first + th - .5 > 1.) { v = first; r = 1; }
    if (!solid && k > .95 && rnd(c, 4) > .9993) v = 6.;
    // sparks: thick at a summit, thinner the higher they climb
    float lift = clamp((T.z - .075 * H) / (peak * H), 0., 1.), over = y - T.z, shine = more.z, str = ${scene.sparks};
    if (over > 0. && !solid) {
      float q = str * exp(-over / (m * 1.5 + max(lift, .16) * H * .07)) * k;
      float e = rnd(ivec2(c.x, c.y - int(floor(time * (3. + 9. * rnd(ivec2(c.x, 0), 6)) * m))), 5);
      if (e < q) { v = e < q * .34 ? 6. : lift > .3 || shine > 1.1 ? 5. : 4.; r = 0; }
    }
  } else {
    float t = T[l], d = t - y, lift = clamp((t - .075 * H) / (peak * H), 0., 1.), deep = d / m;
    float slope = (tops(c.x + 2)[l] - tops(c.x - 2)[l]) * .25, rim = d / sqrt(1. + slope * slope);
    float depth = l == 0 ? .42 : l == 1 ? .62 : l == 2 ? 1. : .6, extra = more[l];
    ${scene.ground.replaceAll('DRIFT', `(${scene.drift})`)}
    v *= mix(1., k, .8) * smoothstep(-.02, .1, y / H);
  }
  ${scene.front ?? ''}
  if (rnd(c, 9) > wake * 1.6) { v = 0.; r = 0; }
  o = vec4(ink[r * 7 + clamp(int(floor(v + th - .5 * step(v, 5.))), 0, 6)], 1);
}`;

export type Program = { use: () => (name: string) => WebGLUniformLocation | null };

let gl: WebGL2RenderingContext | null | undefined;
let surface: HTMLCanvasElement;
const programs = new Map<string, Program>();
const lost = new Set<() => void>();

/** The page's one context, or null where there is no WebGL. */
export function context(): WebGL2RenderingContext | null {
  if (gl !== undefined) return gl;
  surface = document.createElement('canvas');
  surface.addEventListener('webglcontextlost', () => { gl = null; lost.forEach((tell) => tell()); });
  return (gl = surface.getContext('webgl2', { antialias: false, alpha: false }));
}

export function program(vertex: string, fragment: string): Program {
  const g = gl!, key = vertex + fragment, known = programs.get(key);
  if (known) return known;
  const p = g.createProgram()!;
  const shaders = ([[g.VERTEX_SHADER, vertex], [g.FRAGMENT_SHADER, fragment]] as const).map(([type, source]) => {
    const shader = g.createShader(type)!;
    g.shaderSource(shader, source); g.compileShader(shader); g.attachShader(p, shader);
    return shader;
  });
  g.linkProgram(p);
  if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(`land: ${g.getProgramInfoLog(p)} ${shaders.map((s) => g.getShaderInfoLog(s)).join(' ')}`);
  const found = new Map<string, WebGLUniformLocation | null>();
  const made: Program = {
    use: () => {
      g.useProgram(p);
      return (name) => {
        if (!found.has(name)) found.set(name, g.getUniformLocation(p, name));
        return found.get(name)!;
      };
    }
  };
  programs.set(key, made);
  return made;
}

export class Painter {
  readonly canvas = document.createElement('canvas');
  W = 0; H = 0; cell = 2; tall = false;
  /** Highest point of the main ridge, in cells. */
  summit: [number, number] = [0, 0];
  private out = this.canvas.getContext('2d', { alpha: false })!;
  private texture: WebGLTexture;
  private land: Program;
  private inks: number[];
  private cells = new Float32Array(0);
  private glow: Float32Array | null = null;
  private goal: Float32Array | null = null;

  constructor(private stop: Stop, private data: LandData, onLost: () => void) {
    const g = gl!;
    this.texture = g.createTexture()!;
    this.land = program(TRIANGLE, landShader(stop.scene));
    this.inks = [stop.scene.ink, DAWN].flatMap((inks) => inks.split(' ')).flatMap(rgb);
    lost.add(onLost);
  }

  /** Fit a picture of w by h CSS px. Raises the land again only if the size changed. */
  fit(w: number, h: number): boolean {
    const dpr = devicePixelRatio || 1, px = Math.max(1, Math.round((h > 1300 ? 3 : 2) * dpr));
    const cell = px / dpr, W = Math.ceil(w / cell), H = Math.ceil(h / cell);
    if (!W || !H || (W === this.W && H === this.H && cell === this.cell)) return false;
    const g = gl!, tall = w < 700;
    Object.assign(this, { W, H, cell, tall });
    this.canvas.width = W; this.canvas.height = H;
    this.canvas.style.width = `${W * cell}px`; this.canvas.style.height = `${H * cell}px`;
    this.cells = new Float32Array(W * 8);
    const { scene, view = 'whole' } = this.stop;
    scene.shape({
      W, H, tall,
      put: (x, ridge, top, extra = 1) => {
        this.cells[x * 4 + ridge] = top;
        this.cells[(W + x) * 4 + ridge] = extra;
      }
    }, this.data, view);
    this.summit = [0, 0];
    for (let x = 0; x < W; x++) if (this.cells[x * 4 + 2] > this.summit[1]) this.summit = [x, this.cells[x * 4 + 2]];
    g.bindTexture(g.TEXTURE_2D, this.texture);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, W, 2, 0, g.RGBA, g.FLOAT, this.cells);
    this.glow = this.goal = null;
    return true;
  }

  /** Light the main ridge column by column; null puts it back as it was. */
  light(columns: Float32Array | null): void {
    const { W } = this, base = () => Float32Array.from({ length: W }, (_, x) => this.cells[(W + x) * 4 + 2]);
    this.glow ??= base();
    this.goal = columns ?? base();
  }

  private ease(dt: number): void {
    if (!this.glow || !this.goal) return;
    const g = gl!, { W, glow, goal } = this, step = 1 - Math.exp(-dt / 0.12), rows = this.cells.slice(W * 4, W * 8);
    let left = 0;
    for (let x = 0; x < W; x++) {
      glow[x] += (goal[x] - glow[x]) * step;
      left = Math.max(left, Math.abs(goal[x] - glow[x]));
      rows[x * 4 + 2] = glow[x];
    }
    g.texSubImage2D(g.TEXTURE_2D, 0, 0, 1, W, 1, g.RGBA, g.FLOAT, rows);
    if (left < 0.01) this.goal = null;
  }

  /** Set what both programs share. */
  private common(at: (name: string) => WebGLUniformLocation | null, { time, quiet }: { time: number; quiet: Quiet[] }): void {
    const g = gl!, { W, H, cell } = this, box = new Float32Array(MAX_QUIET * 4).fill(-1e4), hush = new Float32Array(MAX_QUIET);
    quiet.slice(0, MAX_QUIET).forEach((q, i) => {
      box.set([q.left / cell, H - q.bottom / cell, q.right / cell, H - q.top / cell], i * 4);
      hush[i] = q.hush * 0.92;
    });
    g.uniform2f(at('size'), W, H);
    g.uniform1f(at('time'), time % 3600);
    g.uniform1f(at('m'), clamp(H / 300, 1, 1.5));
    g.uniform4fv(at('calm'), box); g.uniform1fv(at('hush'), hush);
  }

  /** `wake` is how far the place has come up, 0 to 1. `extra` draws points over the land before the frame is copied out. */
  paint(frame: { time: number; quiet: Quiet[]; dt: number; wake?: number; extra?: { program: Program; count: number; set: (at: (name: string) => WebGLUniformLocation | null) => void } }): void {
    const g = gl;
    if (!g || !this.W) return;
    const { W, H } = this;
    if (surface.width < W || surface.height < H) {
      surface.width = Math.max(surface.width, W); surface.height = Math.max(surface.height, H);
    }
    g.viewport(0, 0, W, H);
    g.bindTexture(g.TEXTURE_2D, this.texture);
    this.ease(frame.dt);
    const at = this.land.use();
    this.common(at, frame);
    g.uniform3fv(at('ink'), this.inks);
    g.uniform1f(at('dawn'), this.stop.dawn ?? 0); g.uniform1f(at('wake'), frame.wake ?? 1);
    g.uniform1f(at('u'), unit(H, this.tall)); g.uniform1f(at('peak'), this.tall ? 0.33 : 0.475); g.uniform1i(at('tall'), +this.tall);
    g.uniform1i(at('unitCount'), this.data.units.length);
    g.uniform1i(at('units'), [...this.data.units].reduce((bits, on, i) => bits | (+on << i), 0));
    g.drawArrays(g.TRIANGLES, 0, 3);
    if (frame.extra) {
      const on = frame.extra.program.use();
      this.common(on, frame);
      frame.extra.set(on);
      g.drawArrays(g.POINTS, 0, frame.extra.count);
    }
    this.out.drawImage(surface, 0, surface.height - H, W, H, 0, 0, W, H);
  }
}

/** Where the words are inside `box`, so the light can give way to them. */
export function textBoxes(elements: Element[], box: Element): Omit<Quiet, 'hush'>[] {
  const from = box.getBoundingClientRect(), range = document.createRange();
  return elements.map((el) => {
    range.selectNodeContents(el);
    const r = range.getBoundingClientRect();
    return { left: r.left - from.left, top: r.top - from.top, right: r.right - from.left, bottom: r.bottom - from.top };
  });
}
