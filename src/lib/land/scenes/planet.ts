import { rough, type Scene } from '../shape';
import { summits } from './range';

/**
 * Ground that is plainly a planet: one long curve, bright at its edge and sandy below it. Seen `whole`, his
 * work stands on it as peaks, the highest in the middle; `flat`, the edge is bare.
 */
export const planet: Scene = {
  shape({ W, H, tall, put }, { days }, view) {
    const whole = view === 'whole', R = Math.max(W * (tall ? 1.25 : 1.1), H * 0.95);
    const high = H * (whole ? (tall ? 0.27 : 0.3) : 0.31);
    // The whole of his work covers the top of the planet, not all of it.
    const work = whole ? summits(Math.round(W * (tall ? 0.95 : 0.62)), tall, days) : [], up = H * (tall ? 0.13 : 0.16);
    const from = Math.round(W / 2) - work.indexOf(Math.max(...work));
    for (let x = 0; x < W; x++) {
      const dx = x + 0.5 - W / 2, h = work[x - from] ?? 0;
      put(x, 0, -1); put(x, 1, -1); put(x, 3, -1);
      // extra: how much of a peak stands here
      put(x, 2, high - (R - Math.sqrt(R * R - dx * dx)) + up * h * (1 + 0.2 * rough((x / W) * 90, 21) * (1 - h * h)), h);
    }
  },

  sparks: '0.',

  glsl: `
// How far the nearest point of the ground's edge is.
float inside(int x, float y) {
  float near = 1e4;
  for (int i = 0; i < 17; i++) {
    int off = (i - 8) * (abs(i - 8) + 3) / 4, at = int(float(off) * m * 2.4);
    near = min(near, length(vec2(at, max(0., tops(x + at).z - y))));
  }
  return near;
}
float turned(float x) { float off = abs(x / size.x * 2. - 1.); return 1. - .6 * off * off; }`,

  sky: `
    float over = y - T.z, some = dust(over, .1 * H) * turned(x) + .5 * smoothstep(.25, 1., more.z) * exp(-over / (H * .03));
    if (spark(c) < some * smoothstep(.2, 1., k) && !beside(p)) { v = rnd(c, 7) < .7 ? 6. : 5.; solid = true; }`,

  ground: 'v = globe(c, p, inside(c.x, y), .15 * H, turned(x), 0.);'
};
