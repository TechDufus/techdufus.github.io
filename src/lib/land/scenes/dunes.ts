import { rough, type Scene } from '../shape';

/** YahwAI: long dunes, and a low sun behind them. */
export const dunes: Scene = {
  shape({ W, H, put }) {
    // a long rounded climb up to the crest, then a hollow slip face
    const crest = (n: number, c: number, l: number, r: number) =>
      n < c ? 0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, (c - n) / l / 1.7)) : Math.exp(-((((n - c) / r) * 1.5) ** 0.95));
    for (let x = 0; x < W; x++) {
      const n = x / W;
      put(x, 0, H * (0.17 + 0.13 * Math.max(crest(n, 0.2, 0.3, 0.2), 0.85 * crest(n, 0.88, 0.36, 0.3)) + 0.01 * rough(n * 5, 80)));
      put(x, 1, H * (0.13 + 0.15 * Math.max(crest(n, 0.04, 0.3, 0.28), 0.95 * crest(n, 0.72, 0.34, 0.4)) + 0.01 * rough(n * 4, 84)));
      put(x, 2, H * (0.07 + 0.165 * Math.max(crest(n, 0.36, 0.42, 0.3), 1.15 * crest(n, 1.02, 0.34, 0.3)) + 0.008 * rough(n * 4, 88)));
      put(x, 3, H * (0.02 + 0.13 * Math.max(crest(n, 0.1, 0.4, 0.36), 0.5 * crest(n, 0.8, 0.4, 0.3))));
    }
  },

  sparks: '.09',

  // The sun comes up from behind the dunes.
  sky: `
    float disc = H * .115, up = H * (.295 - .5 * (1. - smoothstep(0., 1., wake))), far = length(p - vec2(size.x * .5, up)) / disc;
    if (far < 1.) { v = 6.4 - 1.9 * smoothstep(.35, -.8, (y - up) / disc); solid = true; }
    else v = max(v, 3.5 * exp(-(far - 1.) * 1.05));
    quiet = mix(.45, 1., k);`,
  ground: `
    int xs = c.x - int(d * .9 + (noise(p / (vec2(30, 12) * m), 51) - .5) * min(d, 20. * m));
    float lean = (tops(xs + 2)[l] - tops(xs - 2)[l]) * .25, off = x - size.x * .5;
    float lit = smoothstep(-.02, .3, lean * clamp(off / (size.x * .16), -1., 1.)), close = exp(-pow(off / (size.x * .42), 2.));
    float ripple = .5 + .5 * sin((d * 1.1 + 9. * noise(p / (vec2(40, 14) * m), 50) + x * .06) / (1.5 * m));
    v = (1.3 + 1.7 * lit + 1.5 * close) * exp(-d / (H * .06)) + (.6 + .7 * lit + .5 * close) * ripple * exp(-d / (H * .13)) + .6;
    v *= mix(depth, 1., .5);
    if (rim < m * (.8 + close)) v = (3.4 + 2.2 * close + .8 * lit) * (l == 0 ? .85 : 1.);`,

  // Long dunes round it, and the sun coming up over its shoulder.
  ball: `
    float disc = R * .3, far2 = length(q - R * vec2(.6, .74) * (.7 + .3 * wake)) / disc;
    if (body) {
      float line = at.y * 7. + 1.6 * noise(vec2(at.x * 2.4, at.y * 1.6), 52) + .5 * sin(at.x * 3.), crest = fract(line);
      if (crest < .13 && e > 3. * m) v = max(v, face > rnd(c, 53) * .7 ? 5.01 : 3.5);
      else if (crest > .55 && rnd(c, 54) < .55) v = min(v, 2.5);
      if (e < 9. * m && far2 < 3.4 && rnd(c, 55) < exp(-e / (3. * m)) * (3.4 - far2)) v = 6.;
    } else if (far2 < 1.) { v = 6.; body = true; }
    else { float glow = 1.5 * exp(-(far2 - 1.) * 1.5); if (rnd(c, 56) < glow && !beside(p)) v = max(v, far2 < 1.5 ? 5.01 : 3.5); }`
};
