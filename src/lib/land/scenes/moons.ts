import { type Scene } from '../shape';

/** omp-mesh: a planet and its two moons, and the light they pass each other through one small relay. */
export const moons: Scene = {
  // The planet is so large that only its shoulder shows, off to the left. `inside` below has the same circle.
  shape({ W, H, tall, put }) {
    const R = W * (tall ? 1.05 : 0.66), middle = W * (tall ? 0.4 : 0.36), high = H * (tall ? 0.17 : 0.27);
    for (let x = 0; x < W; x++) {
      const dx = x + 0.5 - middle;
      put(x, 0, -1); put(x, 1, -1); put(x, 3, -1);
      put(x, 2, Math.abs(dx) < R ? high - (R - Math.sqrt(R * R - dx * dx)) : -1);
    }
  },

  sparks: '0.',

  glsl: `
const float MAST = 9.;
// The way from the planet's middle, and how far inside its edge this is.
vec3 inside(vec2 p) {
  float R = size.x * (tall ? 1.05 : .66); vec2 z = p - vec2(size.x * (tall ? .4 : .36), size.y * (tall ? .17 : .27) * rise() - R);
  return vec3(z, R - length(z));
}
// Where everything hangs, and its radius: the relay, the blue moon, the violet one, and the tip of a mast on the planet.
vec3 spot(int i) {
  vec2 s = size; float up = mix(.9, 1., wake);
  if (i == 0) return tall ? vec3(s.x * .5, s.y * .262 * up, s.y * .012) : vec3(s.x * .66, s.y * .26 * up, min(s.y * .021, s.x * .015));
  if (i == 1) return tall ? vec3(s.x * .84, s.y * .235 * up, s.y * .058) : vec3(s.x * .908, s.y * .47 * up, min(s.y * .142, s.x * .1));
  if (i == 2) return tall ? vec3(s.x * .1, s.y * .285 * up, s.y * .024) : vec3(s.x * .115, s.y * .56 * up, min(s.y * .062, s.x * .045));
  int x = int(s.x * (tall ? .33 : .3)); return vec3(float(x), floor(tops(x).z + MAST * m), 0.);
}
// How far along the dotted way from the relay to a world this is, or -1. It bows up, or down to pass under the words.
float way(vec2 p, int i) {
  vec3 a = spot(0), b = spot(i); float t = (p.x - a.x) / (b.x - a.x);
  if (t <= 0. || t >= 1. || distance(p, a.xy) < a.z * 2.2 || distance(p, b.xy) < b.z + 3. * m) return -1.;
  float bow = size.y * (tall ? .23 : i == 1 ? -.2 : i == 2 ? -.46 : .14);
  float y = mix(a.y, b.y, t) + bow * t * (1. - t), slope = (b.y - a.y + bow * (1. - 2. * t)) / (b.x - a.x);
  return abs(p.y - y) < .5 * m * sqrt(1. + slope * slope) + .01 ? t : -1.;
}`,

  sky: `
    vec3 from = inside(p);
    if (spark(c) < dust(-from.z, .1 * H) * turnedTo(from.xy) * smoothstep(.2, 1., k) && !beside(p)) { v = rnd(c, 7) < .7 ? 6. : 5.; solid = true; }
    // the moons
    for (int i = 1; i < 3; i++) {
      vec3 w = spot(i); vec2 z = p - w.xy; float far = length(z), in_ = w.z - far, s = turnedTo(z);
      if (in_ > 0.) {
        v = globe(c, p, in_, .4 * w.z, s, .9 * pow(max(0., dot(vec3(z / w.z, sqrt(max(0., 1. - far * far / (w.z * w.z)))), vec3(.4, .5, .77))), 2.));
        if (i == 1) r = 1; else v = v > 3.4 ? 5.01 : min(v, 1.5);
        // Near words it thins out. Its colours stay what they are.
        if (rnd(c, 65) > k) v = .5;
        quiet = 1.; body = true; solid = false;
      } else if (!body && spark(c) < dust(-in_, .4 * w.z) * mix(.12, 1., s) * smoothstep(.2, 1., k) && !beside(p)) { v = rnd(c, 7) < .7 ? 6. : 5.; r = i == 1 ? 1 : 0; solid = true; }
    }
    // the light on its way: out from one world, through the relay, on to the next
    if (!body) for (int i = 1; i < 4; i++) {
      float t = way(p, i);
      if (t < 0. || beside(p)) continue;
      float go = fract(time * .045 + float(i) * .31), run = i == 2 ? 1. - go : go, trail = (i == 2 ? t - run : run - t) * abs(spot(i).x - spot(0).x) / m;
      bool packet = trail > 0. && trail < 7.;
      if (packet || mod(floor(p.x / m), 4.) < 1.) { v = packet ? (trail < 3. ? 6. : 5.01) : 3.5 + step(.5, rnd(c, 62)); r = i == 1 ? 1 : 0; solid = true; }
    }
    // the relay: dark, with a bright ring, and the colours of both sides around it
    vec3 hub = spot(0); vec2 z0 = p - hub.xy; float out_ = length(z0) - hub.z;
    if (out_ < 1.5 * m) { v = out_ < 0. ? 0. : 6.; quiet = 1.; body = out_ < 0.; solid = !body; r = 0; }
    else if (rnd(ivec2(c.x, c.y - int(time * 1.5)), 63) < .75 * exp(-out_ / (hub.z * .55)) && !beside(p)) { r = z0.x > 0. ? 1 : 0; v = 4.5 + .51 * step(.6, rnd(c, 64)); solid = true; }`,

  ground: 'vec3 from = inside(p); v = globe(c, p, from.z, .16 * H, turnedTo(from.xy), .5);',

  // The mast one light leaves from.
  front: `
  vec2 tip = p - spot(3).xy;
  if (max(abs(tip.x), abs(tip.y)) < 1.5 * m) { v = 6.; r = 0; }
  else if (abs(tip.x) < .5 * m + .01 && tip.y < 0. && tip.y > -MAST * m) { v = 5.01; r = 0; }`,

  // From far away: the planet, its moons, and the light that passes between them, across its face.
  ball: `
    for (int i = 0; i < 2; i++) {
      vec2 z = q - R * (i == 0 ? vec2(1.08, .84) : vec2(-1.2, .5)); float s = R * (i == 0 ? .25 : .13), in2 = s - length(z), t = turnedTo(z);
      if (in2 > 0.) {
        v = globe(c, p, in2, .4 * s, t, .8 * pow(max(0., dot(vec3(z / s, sqrt(max(0., 1. - dot(z, z) / (s * s)))), vec3(.4, .5, .77))), 2.));
        if (i == 0) r = 1; else v = v > 3.4 ? 5.01 : min(v, 1.5);
        body = true;
      } else if (!body && spark(c) < dust(-in2, .5 * s) * t && !beside(p)) { v = 6.; r = 1 - i; }
    }
    float t = (q.x / R + 1.02) / 1.88, slope = .18 - 1.5 * (1. - 2. * t);
    float off = abs(q.y / R - (mix(.42, .76, t) - 1.5 * t * (1. - t))) * R / (m * sqrt(1. + slope * slope));
    if (t > 0. && t < 1. && off < 1.6) {
      float trail = (fract(time * .06) * 1.2 - t) * 1.88 * R / m;
      bool on = off < .55 && ((trail > 0. && trail < 6.) || mod(floor(p.x / m), 4.) < 2.);
      if (on || body) { v = on ? 6. : 1.; r = 0; body = true; }
    }`
};
