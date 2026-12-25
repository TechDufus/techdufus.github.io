/**
 * Draws land. Every picture on a page shares one WebGL context: a Painter holds one place and copies
 * each frame to a canvas of its own. Where its sky is empty the picture is clear, and the night behind
 * the page (night.ts) shows through.
 */
import { clamp, ORBS, unit, type LandData, type Orb, type Scene, type View } from './shape';
import { THEMES, type Theme } from './themes';

export type Stop = { scene: Scene; theme: Theme; view?: View; /** A planet in the sky. */ orb?: Orb; /** First light behind the land, 0 to 1. */ dawn?: number };

/** In CSS px, from the top left of whatever it is in. */
export type Box = { left: number; top: number; right: number; bottom: number };

/** A box of text, and how far the light gives way to it. */
export type Quiet = Box & { hush: number };

const MAX_QUIET = 8, MAX_WORDS = 64;
export const rgb = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** What every shader here starts with: chance, wandering noise, and the one dither they all share. */
export const BASE = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform vec2 size; uniform float time;
const int B[64] = int[64](0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21);
uint mx(uint h) { h ^= h >> 16; h *= 0x7feb352dU; h ^= h >> 15; h *= 0x846ca68bU; return h ^ (h >> 16); }
float rnd(ivec2 p, int s) { return float(mx(uint(p.x + 4096) + uint(p.y + 4096) * 16384U + uint(s) * 0x9e3779b9U) >> 8) / 16777216.; }
float noise(vec2 p, int s) {
  ivec2 i = ivec2(floor(p)); vec2 f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(rnd(i, s), rnd(i + ivec2(1, 0), s), f.x), mix(rnd(i + ivec2(0, 1), s), rnd(i + 1, s), f.x), f.y);
}
float dither(ivec2 c) { return (float(B[(c.y & 7) * 8 + (c.x & 7)]) + .5) / 64. * .62 + rnd(c, 2) * .38; }
// How a star burns now, 0 to 1. Each keeps its own time.
float burn(ivec2 c) { return noise(vec2(time * (.4 + rnd(c, 6)), 0), c.x * 67 + c.y); }`;

export const COMMON = `${BASE}
uniform sampler2D land; uniform float m; uniform vec4 calm[${MAX_QUIET}]; uniform float hush[${MAX_QUIET}];
float keep(vec2 p) {
  float k = 1.;
  for (int i = 0; i < ${MAX_QUIET}; i++) k = min(k, 1. - hush[i] * (1. - smoothstep(0., 1., length(max(max(calm[i].xy - p, p - calm[i].zw), 0.)) / (30. * m))));
  return k;
}`;

export const TRIANGLE = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0, 1); }`;

/** What a land and a small planet share. */
const GROUND = `${COMMON}
const float STAR = 6.125;
uniform vec3 ink[14]; uniform vec4 word[${MAX_WORDS}], orb; uniform float dawn, wake, u, peak; uniform bool tall; uniform int units, unitCount;
out vec4 o;
bool beside(vec2 p) {
  for (int i = 0; i < ${MAX_WORDS}; i++) if (length(max(max(word[i].xy - p, p - word[i].zw), 0.)) < 9. * m) return true;
  return false;
}
// The land comes up as it wakes.
float rise() { return 1. - .45 * pow(1. - wake, 3.); }
// A planet, \`e\` cells inside its edge. The edge is one bright line. Under it the ground is sand: grains are
// bright or dark, nothing between, and the bright ones thin out with depth. \`deep\` is how far in the light
// reaches, \`side\` how far this part is turned to it, \`face\` what falls on it straight on.
float globe(ivec2 c, vec2 p, float e, float deep, float side, float face) {
  if (e < 1.5 * m) return mix(3.2, 5.2, side);
  float in_ = e / deep, air = noise(p / (deep * vec2(1.6, .5)) + vec2(time * .02, 0), 33);
  float bright = max(exp(-in_) * mix(.3, 1., side), face) * (.78 + .44 * air) + .05, grain = rnd(c, 31);
  if (rnd(c, 30) < bright) return grain < 1.15 * exp(-in_ * 7.) * side ? 5.01 : grain < .22 ? 3.5 : 4.5;
  return grain < .25 + .5 * bright ? 2.5 : 1.5;
}
// How many sparks there are \`e\` cells outside an edge, and the one that is in this cell now.
float dust(float e, float deep) { return .5 * exp(-e / (2. * m)) + .12 * exp(-e / (.25 * deep)) + .012 * exp(-e / deep); }
float spark(ivec2 c) { return rnd(ivec2(c.x, c.y - int(floor(time * (.7 + 2.6 * rnd(ivec2(c.x, 0), 6)) * m))), 5); }
float turnedTo(vec2 q) { return smoothstep(-.8, .75, dot(q, vec2(.45, .89)) / max(length(q), 1.)); }`;

const ballShader = (scene: Scene): string => `${GROUND}
void main() {
  ivec2 c = ivec2(gl_FragCoord.xy); vec2 p = vec2(c), q = p - vec2(orb.x, orb.y * rise());
  float R = orb.z, far = length(q), e = R - far, side = turnedTo(q), v = 0.; int r = 0;
  vec3 at = vec3(q / R, sqrt(max(0., 1. - far * far / (R * R))));
  float face = .85 * pow(max(0., dot(at, vec3(.45, .62, .64))), 2.);
  bool body = e > 0.;
  if (body) v = globe(c, p, e, orb.w, side, face);
  else if (spark(c) < dust(-e, orb.w) * mix(.15, 1., side) && !beside(p)) v = rnd(c, 7) < .75 ? 6. : 5.;
  ${scene.ball}
  int tone = clamp(int(floor(v + dither(c) - .5 * step(v, 5.))), 0, 6);
  o = rnd(c, 9) > wake * 1.6 || (tone == 0 && !body) ? vec4(0) : vec4(ink[r * 7 + tone], 1);
}`;

const landShader = (scene: Scene): string => `${GROUND}
vec4 row(int x, int r) { return texelFetch(land, ivec2(clamp(x, 0, int(size.x) - 1), r), 0); }
vec4 tops(int x) {
  ${scene.drift
    ? `vec4 o = ${scene.drift}; return rise() * vec4(row(x + int(o.x), 0).x, row(x + int(o.y), 0).y, row(x + int(o.z), 0).z, row(x + int(o.w), 0).w);`
    : 'return rise() * row(x, 0);'}
}
${scene.glsl ?? ''}
void main() {
  ivec2 c = ivec2(gl_FragCoord.xy); vec2 p = vec2(c); float x = p.x, y = p.y, H = size.y;
  float th = dither(c), k = keep(p);
  int r = 0;
  vec4 T = tops(c.x), more = row(c.x, 1);
  float hor = max(T.x, max(T.y, T.z)), v = 0.;
  int l = -1;
  for (int i = 3; i >= 0; i--) if (y < T[i]) { l = i; break; }
  // a planet: how far inside its edge this is, and how far turned to the light
  vec2 q = p - vec2(orb.x, orb.y * rise());
  float e = orb.z - length(q), side = turnedTo(q);

  if (l < 0) {
    v = .85 * exp(-(y - hor) / (.1 * H));
    float quiet = k; bool solid = false, body = false;
    ${scene.sky ? `{ ${scene.sky} }` : ''}
    v *= quiet;
    if (orb.z > 0. && !solid) {
      if (e > 0.) { v = globe(c, p, e, orb.w, side, 0.) * mix(.3, 1., k); body = true; }
      else if (spark(c) < dust(-e, orb.w) * mix(.15, 1., side) * smoothstep(.2, 1., k) && !beside(p)) { v = rnd(c, 7) < .75 ? 6. : 5.; solid = true; }
    }
    float first = dawn * 4.4 * exp(-(y - T.x) / (H * .3)) * mix(.7, 1., k);
    if (!solid && !body && first + th - .5 > 1.) { v = first; r = 1; }
    // sparks: thick at a summit, thinner the higher they climb
    float lift = clamp((T.z - .075 * H) / (peak * H), 0., 1.), over = y - T.z, shine = more.z, str = ${scene.sparks};
    if (over > 0. && !solid) {
      float q = str * exp(-over / (m * 1.5 + max(lift, .16) * H * .07)) * smoothstep(.2, 1., k);
      float e = rnd(ivec2(c.x, c.y - int(floor(time * (3. + 9. * rnd(ivec2(c.x, 0), 6)) * m))), 5);
      if (e < q) { v = e < q * .34 ? 6. : lift > .3 || shine > 1.1 ? 5. : 4.; r = 0; }
    }
    if (!solid && !body && k > .95 && rnd(c, 4) > .9993 && !beside(p)) { v = STAR; r = 0; }
    if (body) l = 0;
  } else {
    float t = T[l], d = t - y, lift = clamp((t - .075 * H) / (peak * H), 0., 1.), deep = d / m;
    float slope = (tops(c.x + 2)[l] - tops(c.x - 2)[l]) * .25, rim = d / sqrt(1. + slope * slope);
    float depth = l == 0 ? .42 : l == 1 ? .62 : l == 2 ? 1. : .6, extra = more[l];
    ${scene.ground.replaceAll('DRIFT', `(${scene.drift})`)}
    v *= mix(1., k, .8) * smoothstep(-.02, .1, y / H);
  }
  ${scene.front ?? ''}
  int tone = clamp(int(floor(v + th - .5 * step(v, 5.))), 0, 6);
  // Empty sky is clear. Dark ground is solid, and thins out at its foot, where the page goes on.
  bool clear = rnd(c, 9) > wake * 1.6 || (tone == 0 && (l < 0 || y < H * .16 * rnd(c, 11)));
  o = clear ? vec4(0) : vec4(ink[r * 7 + tone] * (v == STAR ? floor(2. + 3.99 * burn(c)) / 5. : 1.), 1);
}`;

export type Program = { use: () => (name: string) => WebGLUniformLocation | null };

let gl: WebGL2RenderingContext | null | undefined;
let surface: HTMLCanvasElement;
const programs = new Map<string, Program>();
/** Who to tell when the context goes away for good. */
export const lost = new Set<() => void>();

/** The page's one context, or null where there is no WebGL. */
export function context(): WebGL2RenderingContext | null {
  if (gl !== undefined) return gl;
  surface = document.createElement('canvas');
  surface.addEventListener('webglcontextlost', () => { gl = null; lost.forEach((tell) => tell()); });
  return (gl = surface.getContext('webgl2', { antialias: false }));
}

/** One cell in CSS px: two, or three in a very tall picture, and always whole pixels of the screen. */
export function cellSize(h: number): number {
  const dpr = devicePixelRatio || 1;
  return Math.max(1, Math.round((h > 1300 ? 3 : 2) * dpr)) / dpr;
}

/** Draws one frame the size of `out`, and copies it there. */
export function print(out: CanvasRenderingContext2D, draw: (g: WebGL2RenderingContext) => void): void {
  const { width: W, height: H } = out.canvas;
  if (!gl) return;
  if (surface.width < W || surface.height < H) {
    surface.width = Math.max(surface.width, W); surface.height = Math.max(surface.height, H);
  }
  gl.viewport(0, 0, W, H);
  draw(gl);
  out.globalCompositeOperation = 'copy';
  out.drawImage(surface, 0, surface.height - H, W, H, 0, 0, W, H);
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
  private out = this.canvas.getContext('2d')!;
  private texture: WebGLTexture;
  private land: Program;
  private inks: number[];
  private orb = [0, 0, 0, 1];
  private cells = new Float32Array(0);
  private glow: Float32Array | null = null;
  private goal: Float32Array | null = null;

  constructor(private stop: Stop, private data: LandData, onLost: () => void) {
    const g = gl!;
    this.texture = g.createTexture()!;
    this.land = program(TRIANGLE, stop.orb === 'ball' ? ballShader(stop.scene) : landShader(stop.scene));
    const { ink, glow } = THEMES[stop.theme];
    this.inks = [ink, glow].flatMap((inks) => inks.split(' ')).flatMap(rgb);
    lost.add(onLost);
  }

  /** Fit a picture of w by h CSS px. Raises the land again only if the size changed. */
  fit(w: number, h: number): boolean {
    const cell = cellSize(h), W = Math.ceil(w / cell), H = Math.ceil(h / cell);
    if (!W || !H || (W === this.W && H === this.H && cell === this.cell)) return false;
    const g = gl!, tall = w < 700;
    Object.assign(this, { W, H, cell, tall });
    this.canvas.width = W; this.canvas.height = H;
    this.canvas.style.width = `${W * cell}px`; this.canvas.style.height = `${H * cell}px`;
    this.cells = new Float32Array(W * 8);
    const { scene, view = 'whole', orb } = this.stop;
    scene.shape({
      W, H, tall,
      put: (x, ridge, top, extra = 1) => {
        this.cells[x * 4 + ridge] = top;
        this.cells[(W + x) * 4 + ridge] = extra;
      }
    }, this.data, view);
    if (orb) {
      const [x, y, r, light, most = 1] = ORBS[orb][+(tall || W < H * 1.2)], R = Math.min(r * H, most * W);
      this.orb = [x * W, y * H, R, light * R];
    }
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
    const g = gl!, { W, H } = this, hush = new Float32Array(MAX_QUIET);
    quiet.slice(0, MAX_QUIET).forEach((q, i) => { hush[i] = q.hush * 0.92; });
    g.uniform2f(at('size'), W, H);
    g.uniform1f(at('time'), time % 3600);
    g.uniform1f(at('m'), clamp(H / 300, 1, 1.5));
    g.uniform4fv(at('calm'), this.corners(quiet, MAX_QUIET)); g.uniform1fv(at('hush'), hush);
  }

  /** Boxes as the shader wants them: in cells, up from the bottom, and the empty ones far away. */
  private corners(boxes: Box[], max: number): Float32Array {
    const { H, cell } = this, out = new Float32Array(max * 4).fill(-1e4);
    boxes.slice(0, max).forEach((b, i) => out.set([b.left / cell, H - b.bottom / cell, b.right / cell, H - b.top / cell], i * 4));
    return out;
  }

  /** `words` are the small ones, which only stars keep clear of. `wake` is how far the place has come up, 0 to 1. `extra` draws points over the land before the frame is copied out. */
  paint(frame: { time: number; quiet: Quiet[]; words?: Box[]; dt: number; wake?: number; extra?: { program: Program; count: number; set: (at: (name: string) => WebGLUniformLocation | null) => void } }): void {
    if (!this.W) return;
    print(this.out, (g) => {
      g.bindTexture(g.TEXTURE_2D, this.texture);
      this.ease(frame.dt);
      const at = this.land.use();
      this.common(at, frame);
      g.uniform4fv(at('word'), this.corners(frame.words ?? [], MAX_WORDS));
      g.uniform3fv(at('ink'), this.inks);
      g.uniform4fv(at('orb'), this.orb);
      g.uniform1f(at('dawn'), this.stop.dawn ?? 0); g.uniform1f(at('wake'), frame.wake ?? 1);
      g.uniform1f(at('u'), unit(this.H, this.tall)); g.uniform1f(at('peak'), this.tall ? 0.33 : 0.475); g.uniform1i(at('tall'), +this.tall);
      g.uniform1i(at('unitCount'), this.data.units.length);
      g.uniform1i(at('units'), [...this.data.units].reduce((bits, on, i) => bits | (+on << i), 0));
      g.drawArrays(g.TRIANGLES, 0, 3);
      if (frame.extra) {
        const on = frame.extra.program.use();
        this.common(on, frame);
        frame.extra.set(on);
        g.drawArrays(g.POINTS, 0, frame.extra.count);
      }
    });
  }
}

/** Where the words are inside `box`, so the light can give way to them. */
export function textBoxes(elements: Element[], box: Element): Box[] {
  const from = box.getBoundingClientRect(), range = document.createRange();
  return elements.map((el) => {
    range.selectNodeContents(el);
    const r = range.getBoundingClientRect();
    return { left: r.left - from.left, top: r.top - from.top, right: r.right - from.left, bottom: r.bottom - from.top };
  });
}
