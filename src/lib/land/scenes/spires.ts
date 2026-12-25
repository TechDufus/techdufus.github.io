import { hash, type Scene } from '../shape';

/** Each crystal: where it stands, how tall, how wide. */
const SETS = [
  [[0.03, 0.5, 0.03], [0.11, 0.42, 0.025], [0.2, 0.36, 0.03], [0.29, 0.29, 0.025], [0.37, 0.25, 0.03], [0.46, 0.3, 0.025], [0.55, 0.23, 0.03], [0.64, 0.28, 0.025], [0.72, 0.36, 0.03], [0.8, 0.45, 0.025], [0.89, 0.4, 0.03], [0.97, 0.52, 0.03]],
  [[0, 0.44, 0.04], [0.16, 0.47, 0.03], [0.25, 0.26, 0.035], [0.42, 0.2, 0.03], [0.6, 0.22, 0.035], [0.76, 0.3, 0.03], [0.84, 0.55, 0.034], [0.99, 0.4, 0.04]],
  [[0.075, 0.74, 0.045], [0.125, 0.38, 0.035], [0.215, 0.22, 0.035], [0.34, 0.15, 0.04], [0.53, 0.17, 0.035], [0.69, 0.21, 0.04], [0.785, 0.27, 0.03], [0.915, 0.84, 0.05], [0.965, 0.46, 0.04]],
  [[0.02, 0.2, 0.05], [0.17, 0.12, 0.05], [0.44, 0.08, 0.06], [0.61, 0.1, 0.05], [0.86, 0.17, 0.055], [1, 0.22, 0.05]]
];

/** ompcraft: crystal spires, and three pieces that broke free. */
export const spires: Scene = {
  shape({ W, H, tall, put }) {
    SETS.forEach((set, l) => {
      for (let x = 0; x < W; x++) {
        let best = H * (0.11 - 0.025 * l), side = 9;
        set.forEach(([c, h, w], i) => {
          const dx = (x - (c + (hash(i, l) - 0.5) * 0.01) * W) / (w * W * (tall ? 1.9 : 1));
          const lean = dx / (dx < 0 ? 1.15 : 0.85), a = Math.abs(lean);
          // a steep cap on nearly upright sides
          const y = H * h * (tall ? 0.74 : 1) * (a < 0.55 ? 1 - a * 0.5 : 0.725 - (a - 0.55) * 1.55);
          if (y > best) { best = y; side = lean; }
        });
        put(x, l, best, side);
      }
    });
  },

  sparks: '.55 * pow(lift, .75)',

  // extra is how far across its crystal a column stands, from -1 to 1
  ground: `
    float face = abs(extra) > 5. ? 1.1 : extra < -.5 ? 1.2 : extra < .02 ? 2.2 : extra < .5 ? 4.4 : 3.2;
    face += .9 * (noise(vec2((x + d * .3) / (5. * m), (y - x * .6) / (22. * m)), 40) - .5);
    v = min(face, 4.6) * exp(-d / (H * (.16 + .5 * lift))) * mix(depth, 1., .25);
    if (rim < 1.1 * m && abs(extra) < 5.) v = extra > -.12 ? 5.4 * (l == 0 ? .5 : l == 1 ? .8 : 1.) : 3.2 * depth;`,
  front: `
    for (int i = 0; i < 3; i++) {
      vec4 q = tall ? (i == 0 ? vec4(.35, .4, .04, .06) : i == 1 ? vec4(.68, .455, .03, .048) : vec4(.52, .34, .018, .03))
        : i == 0 ? vec4(.175, .67, .062, .1) : i == 1 ? vec4(.825, .78, .05, .085) : vec4(.15, .87, .03, .05);
      float fi = float(i), up = smoothstep(.1 + fi * .08, .9, wake), wide = q.z * H;
      vec2 z = floor(p - vec2(q.x * size.x, q.y * H * mix(.45, 1., up) + sin(time * .5 + fi * 1.7) * H * .006));
      float t = -z.y / (q.w * H);
      if (t < 0. || t > 1.) continue;
      float reach = wide * pow(1. - t, .8) * (1. + .3 * (noise(vec2(z.x / (4. * m), fi), 70) - .5));
      if (abs(z.x) > reach || rnd(c, 71) > up * 3.) continue;
      r = 0; v = -z.y < 1.6 * m ? 5.6 : z.x > reach - 1.5 * m ? (t < .4 ? 5. : 3.) : z.x > wide * .1 ? 4. - t * 1.4 : 2.5 - t;
      v *= mix(k, 1., .85);
    }`,

  // Crystals all round it, each with a lit side and a dark one.
  ball: `
    float turn = atan(q.y, q.x);
    for (int i = 0; i < 17; i++) {
      float fi = float(i), a = fi * .3696 + .16 * (rnd(ivec2(i, 0), 73) - .5), off = turn - a;
      off -= 6.28318 * floor(off / 6.28318 + .5);
      float wide = R * (.075 + .05 * rnd(ivec2(i, 1), 74)), high = R * (.14 + .34 * pow(rnd(ivec2(i, 2), 75), 1.5)) * smoothstep(.1, 1., wake);
      float lean = off * far / wide, t = -e / high;
      if (abs(lean) > 1. || t < -.6 || abs(lean) > 1.15 * (1. - max(0., t))) continue;
      float bright = lean < -.1 ? 4.5 : 2.5;
      v = abs(abs(lean) - (1. - max(0., t))) < .22 && t > 0. ? 5.01 : abs(lean + .1) < .14 ? 5.01 : bright;
      if (dot(q, vec2(.45, .89)) < -.2 * R) v = min(v, 3.5);
      body = true;
    }`
};
