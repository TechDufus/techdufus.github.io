import { rough, smooth, type Scene } from '../shape';

/** dash: a dark plain, and the light that rises off it. */
export const aurora: Scene = {
  shape({ W, H, tall, put }) {
    for (let x = 0; x < W; x++) {
      const n = (x / W) * (tall ? 0.6 : 1);
      put(x, 0, H * (0.225 + 0.035 * rough(n * 5, 60) + 0.05 * smooth(Math.abs(x / W - 0.5) * 2 - 0.3)));
      put(x, 1, H * (0.195 + 0.012 * rough(n * 4, 64)));
      put(x, 2, H * (0.13 + 0.012 * rough(n * 3, 68)));
      put(x, 3, H * (0.05 + 0.015 * rough(n * 3, 72)));
    }
  },

  sparks: '.12',

  glsl: `
float rays(float x, int s) { return .25 + 1.1 * noise(vec2(x / (3. * m), time * .25), s) * noise(vec2(x / (17. * m) + time * .05, time * .11), s + 1) + .35 * noise(vec2(x / (60. * m) - time * .03, 0), s + 2); }`,
  sky: `
    for (int j = 0; j < 3; j++) {
      float fj = float(j), foot = T.x + H * (fj * .1 - .012 + fj * (.02 * sin(x / size.x * (7. + 3. * fj) + time * .12 + fj * 2.) + .05 * (noise(vec2(x / size.x * 9. + time * .03, fj), 15) - .5)));
      float up = y - foot;
      if (up > 0.) v = max(v, (6.4 - .8 * fj) * rays(x + 40. * sin(y / H * 3. + fj), 20 + j * 5) * exp(-up / (H * (.13 + .05 * fj))) * smoothstep(0., 1., (up + 3. * m) / ((4. + 8. * fj) * m)));
    }`,
  ground: `
    v = l == 0 ? .9 : 3.8 * rays(x, 20) * exp(-abs(T.x - y) / (H * .11)) * (.45 + .9 * noise(vec2(x / (26. * m), y / (1.3 * m)), 14));
    if (l > 0 && rim < m) v = max(v, 2.2 * rays(x, 20));`,

  // A ring of light round it, brighter where it comes to the front.
  ball: `
    vec2 z = mat2(.94, -.34, .34, .94) * q; float ring = length(vec2(z.x, z.y / .27)) / R, near = step(z.y, 0.);
    float band = smoothstep(1.16, 1.2, ring) * (1. - smoothstep(1.44, 1.48, ring)) * (1. - .9 * smoothstep(.0, .02, .03 - abs(ring - 1.31)));
    float grains = band * (.45 + .4 * noise(vec2(ring * 26., 1.), 41)) * (near > 0. ? 1. : .6) * (.6 + .5 * noise(vec2(atan(z.y / .27, z.x) * 5. + time * .05, 0), 42));
    if ((!body || near > 0.) && band > 0.) {
      if (rnd(c, 43) < grains) { v = rnd(c, 44) < .3 * near ? 6. : near > 0. ? 5.01 : 4.5; body = true; }
      else if (body) v = min(v, 1.5);
    }`
};
