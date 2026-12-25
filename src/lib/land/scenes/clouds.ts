import { hash, type Scene } from '../shape';

/** omp-cloud: a sea of cloud, thunderheads either side of the words. */
export const clouds: Scene = {
  shape({ W, H, tall, put }) {
    const R = Math.min(H, W * 1.3);
    for (let l = 0; l < 4; l++) {
      const sea = H * [0.17, 0.1, 0.03, -0.05][l], top = new Float32Array(W).fill(sea);
      const puff = (cx: number, cy: number, r: number) => {
        for (let x = Math.ceil(cx - r); x < cx + r; x++) {
          const i = ((x % W) + W) % W;
          top[i] = Math.max(top[i], cy + Math.sqrt(r * r - (x - cx) ** 2));
        }
      };
      // A bank is a heap: big in the middle, small at its ends.
      const bank = (cx: number, half: number, tallness: number, seed: number) => {
        for (let i = 0; i < 26; i++) {
          const u = i < 9 ? (i - 4) / 4.4 : hash(i, seed) * 2 - 1, body = 1 - u * u;
          const r = half * (i < 9 ? 0.16 + 0.2 * body : 0.1 + 0.12 * hash(i, seed + 1));
          puff(cx + u * half, sea + tallness * body * (i < 9 ? 0.45 : 0.62 + 0.38 * hash(i, seed + 2)), r);
        }
      };
      const half = R * [0.12, 0.16, 0.2, 0.25][l];
      for (let x = -half * 0.4 * l, i = 0; x < W + half * 0.4; i++) {
        const size = 0.7 + 0.6 * hash(i, l + 40);
        bank(x, half * size, R * [0.1, 0.12, 0.14, 0.15][l] * size, l * 50 + i * 3);
        x += half * size * (1.5 + 0.5 * hash(i, l + 60));
      }
      const heads = [[[0.05, 0.36, 0.2], [0.95, 0.44, 0.22]], [[0.17, 0.19, 0.17], [0.85, 0.26, 0.19]], [[0.01, 0.15, 0.2]], []][l];
      heads.forEach(([x, h, w], j) => {
        for (let i = 0; i < 40; i++) {
          const up = hash(i, l * 7 + j) ** 0.8, lean = hash(i, l + j * 3 + 20) * 2 - 1, half = w * R;
          puff(x * W + lean * half * (1 - 0.68 * up), sea * 0.7 + up * H * h * (tall ? 0.7 : 1), half * (0.36 - 0.16 * up) * (0.75 + 0.5 * hash(i, 33 + j)));
        }
      });
      top.forEach((v, x) => put(x, l, v));
    }
  },

  drift: 'floor(size.y * vec4(.03, .04, .05, .07) * sin(time * vec4(.05, .06, .07, .08) + vec4(0, 2, 4, 1)))',
  sparks: '.06 * lift',

  glsl: `
// Billows: round tops lit from the upper right that melt into each other. x is light, y is how deep the crease.
vec2 billow(vec2 p, float g, int s) {
  vec2 q = p / g; ivec2 c = ivec2(floor(q)); float sum = .02, light = .006, top = 0.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    ivec2 k = c + ivec2(i, j);
    vec2 n = (q - vec2(k) - vec2(rnd(k, s), rnd(k, s + 1))) / (.6 + .4 * rnd(k, s + 2));
    float d = dot(n, n);
    if (d < 1.) { float z = sqrt(1. - d), w = exp(5. * z) - 1.; sum += w; light += w * dot(vec3(n, z), vec3(.42, .72, .3)); top = max(top, z); }
  }
  return vec2(light / sum, top);
}`,
  // Lit from above: bright tops, a soft body, and a base that melts into the next bank.
  ground: `
    vec2 cp = p + vec2(DRIFT[l], 0);
    float g = H * (l == 0 ? .042 : l == 1 ? .052 : l == 2 ? .064 : .078);
    vec2 big = billow(cp, g, 30 + l * 4), small = billow(cp, g * .45, 50 + l * 4);
    float sink = smoothstep(0., 1., d / (H * .24)), crown = exp(-d / (g * 1.1));
    v = 2.5 - 1.5 * sink + 2. * smoothstep(.1, .95, big.x) * (1. - .4 * sink) + .9 * small.x + 2.8 * crown * (.45 + .55 * big.y) - 1.1 * (1. - big.y) * (1. - big.y);
    v -= 1.5 * smoothstep(.2, 1.6, slope) * crown;
    v = clamp(v * (l == 0 ? .84 : l == 1 ? .95 : 1.), .7, 5.7);`,

  // Banks of cloud that stand clear of its edge, and drift round it.
  ball: `
    float turn = atan(q.y, q.x), swell = 0.;
    for (int i = 0; i < 19; i++) {
      float off = turn + time * .004 - float(i) * .3307 - .2 * rnd(ivec2(i, 0), 61), wide = .13 + .15 * rnd(ivec2(i, 1), 61);
      off = (off - 6.28318 * floor(off / 6.28318 + .5)) / wide;
      swell = max(swell, R * wide * .62 * sqrt(max(0., 1. - off * off)));
    }
    vec2 sky = vec2(atan(at.x, at.z) * 1.7 + time * .015, asin(clamp(at.y, -1., 1.)) * 3.6);
    float bank = .62 * noise(sky + 1.3 * noise(sky * .7, 63), 64) + .38 * noise(sky * 2.7, 65);
    if (e > -swell && e <= 2. * m) { body = true; v = globe(c, p, e + swell, orb.w, side, face + .3); }
    if (e > 2. * m) {
      float lit = smoothstep(.47, .6, bank) * (.35 + face * 1.3);
      if (rnd(c, 66) < lit) v = rnd(c, 67) < .25 * face * 2. ? 6. : 5.01;
      else if (bank > .42 && bank < .5 && rnd(c, 68) < .6) v = 1.5;
    }`
};
