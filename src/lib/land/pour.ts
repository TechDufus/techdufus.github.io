/** Four streams of light that pour from the summit, one to each side of him. */
import { COMMON, context, rgb, type Painter } from './engine';

/** Where a stream ends, its colours, and the words it must not cover: left, bottom, right, top, in cells. */
export type Stream = { x: number; y: number; inks: string[]; words: number[] };

export const POUR = `${COMMON}
uniform vec2 from, mid[4], to[4]; uniform vec3 one[4], two[4]; uniform vec4 hot, words[4]; uniform float flow, thin;
flat out vec3 col;
void main() {
  int id = gl_VertexID, j = id & 3; ivec2 k = ivec2(id & 4095, id >> 12);
  float a = rnd(k, 80), b = rnd(k, 81), c = rnd(k, 82), d = rnd(k, 83);
  float f = fract(a + time * mix(.05, .13, b));
  vec2 p = mix(mix(from, mid[j], f), mix(mid[j], to[j], f), f);
  vec2 dir = normalize(mix(mid[j] - from, to[j] - mid[j], f) + 1e-3);
  float g = sqrt(-2. * log(c + 1e-4)) * cos(6.2832 * d), wide = m * thin * (.7 + 3.4 * f) * (1. + .5 * hot[j]);
  p = floor(p + vec2(-dir.y, dir.x) * g * wide) + .5;
  bool gone = rnd(k, 84) > flow * (.8 + .5 * hot[j]) || (f > .9 && rnd(k, 85) < (f - .9) * 10.) || keep(p) < .35;
  for (int i = 0; i < 4; i++) if (all(greaterThan(p, words[i].xy - 2.)) && all(lessThan(p, words[i].zw + 2.))) gone = true;
  col = rnd(k, 86) < .06 ? vec3(1) : abs(g) < .8 ? one[j] : two[j];
  gl_PointSize = 1.;
  gl_Position = gone ? vec4(2, 2, 2, 1) : vec4(p / size * 2. - 1., 0, 1);
}`;
export const POINTS = `#version 300 es
precision highp float; flat in vec3 col; out vec4 o; void main() { o = vec4(col, 1); }`;

export const pourUniforms = ({ summit: [sx, sy], H, tall }: Painter, ends: Stream[], hot: number[], flow: number) =>
  (at: (name: string) => WebGLUniformLocation | null): void => {
    const gl = context()!;
    // On a wide screen they arch, the outer ones higher, so they never cross. On a phone the names stand above
    // the summit two by two: the light for the upper pair goes up between the lower.
    const mids = ends.flatMap(({ x, y }) => {
      const beside = ends.filter((o) => Math.sign(o.x - sx) === Math.sign(x - sx));
      if (tall) return [sx + (x - sx) * (beside.some((o) => o.y < y) ? -0.25 : 0.5), y];
      return [sx + (x - sx) * 0.78, sy + H * (beside.some((o) => Math.abs(o.x - sx) < Math.abs(x - sx)) ? 0.25 : 0.12)];
    });
    gl.uniform2f(at('from'), sx, sy - 2);
    gl.uniform2fv(at('to'), ends.flatMap(({ x, y }) => [x, y]));
    gl.uniform2fv(at('mid'), mids);
    gl.uniform3fv(at('one'), ends.flatMap(({ inks }) => rgb(inks[0])));
    gl.uniform3fv(at('two'), ends.flatMap(({ inks }) => rgb(inks[1])));
    gl.uniform4fv(at('words'), ends.flatMap(({ words }) => words));
    gl.uniform1f(at('thin'), tall ? 0.6 : 1);
    gl.uniform4fv(at('hot'), hot);
    gl.uniform1f(at('flow'), flow);
  };
