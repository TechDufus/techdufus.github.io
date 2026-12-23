import { hash, rough, smooth, type LandData, type Scene, type View } from '../shape';

/** One day's work: a sharp summit on a broad base. */
const bump = (d: number, a: number, b: number) => 0.4 * Math.exp(-Math.abs(d) / a) + 0.6 * Math.exp(-((d / b) ** 2));

/**
 * The whole range runs from the first post to a little after the last thing he did. Its final
 * year is drawn wider, or the present would be a sliver.
 */
function axis(days: number[], tall: boolean) {
  const from = days[0] - 25, to = days[days.length - 1] + 41, year = to - 356;
  const wide = tall ? 6 : 4.4, end = tall ? 0.84 : 0.74, old = (year - from) / 365.25;
  const per = (old + (356 / 365.25) * wide + 0.42) / end;
  return {
    end,
    day: (n: number) => {
      const v = n * per - 0.42;
      return v < old ? from + v * 365.25 : year + ((v - old) / wide) * 365.25;
    },
    at: (d: number) => ((d < year ? (d - from) / 365.25 : old + ((d - year) / 365.25) * wide) + 0.42) / per
  };
}

/** Where each day's work stands on screen, 0 to 1, and which places are lit. */
function stand(days: number[], lit: number[]) {
  if (lit.length === 1) {
    // Near days are pulled apart and far ones pressed together, so every post has neighbours.
    const at = (d: number) => 0.5 + Math.sign(d - lit[0]) * 0.25 * (Math.abs(d - lit[0]) / 30) ** 0.55;
    return { marks: days.map(at), places: [0.5] };
  }
  // Time is stretched between the lit days until they stand evenly apart.
  const places = lit.length === 2 ? [0.25, 0.75] : [0.17, 0.5, 0.83];
  const knots = [[lit[0] - 48, 0], ...lit.map((d, i) => [d + i * 0.1, places[i]]), [Math.max(days[days.length - 1], lit[lit.length - 1]) + 41, 1]];
  const at = (d: number) => {
    const k = Math.max(1, knots.findIndex((v, i) => i > 0 && d <= v[0])), [p, x] = knots[k - 1], [q, y] = knots[k];
    return x + ((d - p) / (q - p)) * (y - x);
  };
  return { marks: days.filter((d) => d > knots[0][0]).map(at), places };
}

/** How brightly each column is lit when only these days are. */
export function spotlight(W: number, tall: boolean, data: LandData, lit: number[]): Float32Array {
  const { at } = axis(data.days, tall), wide = tall ? 0.028 : 0.013;
  const out = new Float32Array(W).fill(0.5);
  for (const d of lit) for (let x = 0, n = at(d); x < W; x++) out[x] = Math.max(out[x], 0.5 + 1.1 * Math.exp(-(((x / W - n) / wide) ** 2)));
  return out;
}

export const range: Scene = {
  ink: '#050705 #0d150c #10291b #1d6140 #5cb548 #d2fa5a #f1f8dc',

  shape({ W, H, tall, put }, { days }, view: View) {
    if (view === 'flat' || view === 'low') {
      const low = view === 'low';
      for (let x = 0; x < W; x++) {
        const n = (x / W) * (tall ? 0.6 : 1);
        put(x, 0, H * (low ? 0.2 + 0.13 * rough(n * 5, 300) + 0.05 * Math.abs(x / W - 0.5) : 0.135 + 0.012 * rough(n * 3, 320)));
        put(x, 1, H * (low ? 0.155 + 0.12 * rough(n * 6, 304) : 0.115 + 0.008 * rough(n * 4, 324)), 0.7);
        put(x, 2, H * (low ? 0.115 + 0.07 * rough(n * 4, 308) : 0.09 + 0.006 * rough(n * 5, 328)), low ? 0.8 : 1);
        put(x, 3, H * (low ? 0.05 + 0.05 * rough(n * 5, 312) : 0.03), 0.5);
      }
      return;
    }
    if (view === 'whole') {
      const { day, end } = axis(days, tall);
      const total = (d: number) => days.reduce((s, e) => s + bump(d - e, 10, 54), 0);
      const heights = Array.from({ length: W }, (_, x) => Math.max(...[0.17, 0.5, 0.83].map((s) => total(day((x + s) / W)))));
      const max = Math.max(...heights);
      for (let x = 0; x < W; x++) {
        const n = x / W, d = day(n), h = (heights[x] / max) * (1 - smooth((n - end) / 0.1)), edge = smooth((n - end - 0.02) / 0.3);
        const far = days.reduce((s, e) => s + Math.exp(-(((d - e) / 150) ** 2)), 0);
        put(x, 0, H * (0.13 + Math.min(0.24, (0.2 * far) / 12) * (1 - edge) + 0.13 * edge + 0.09 * rough(n * 7, 3)));
        put(x, 1, H * (0.1 + 0.16 * smooth((n - 0.5) / 0.25) * (1 - smooth((n - 0.8) / 0.3)) + 0.12 * rough(n * 9, 9)));
        put(x, 2, H * (0.085 + 0.03 * rough(n * 8, 27) * (1 - h) + (tall ? 0.33 : 0.475) * h * (1 + 0.16 * rough(n * 60, 21) * (1 - h * h))), 1);
        put(x, 3, H * (0.045 + 0.05 * rough(n * 6, 40)), 0.5);
      }
      return;
    }
    // Close up: the lit days stand clear, and whatever else happened around them stays lower.
    const { marks, places } = stand(days, view), a = tall ? 0.03 : 0.014, b = tall ? 0.09 : 0.055, high = tall ? 0.24 : 0.33;
    const height = (n: number) => {
      const others = 0.6 * (1 - Math.exp(-0.8 * marks.reduce((s, m) => s + bump(n - m, a, b), 0)));
      return Math.max(others, ...places.map((m, i) => (0.84 + 0.16 * hash(view[i], 7)) * Math.min(1, bump(n - m, a, b) + 0.35 * others * (1 - bump(n - m, a, b)))));
    };
    for (let x = 0; x < W; x++) {
      const n = (x + 0.5) / W, h = height(n);
      const glow = Math.max(...places.map((m) => Math.exp(-(((n - m) / (tall ? 0.1 : 0.06)) ** 2))));
      put(x, 0, H * (0.16 + 0.16 * rough(n * 6, 200)), 0.5);
      put(x, 1, H * (0.11 + 0.15 * rough(n * 8, 204)), 0.5);
      put(x, 2, H * (0.075 + 0.02 * rough(n * 7, 216) + high * h ** 0.8 * (1 + 0.16 * rough(n * 60, 210) * (1 - h))), 0.42 + 0.75 * glow);
      put(x, 3, H * (0.04 + 0.05 * rough(n * 6, 214)), 0.4);
    }
  },

  sparks: '.7 * pow(lift, .75) * smoothstep(.2, 1., shine) + .3 * max(shine - 1.1, 0.)',

  // Light falls from the right and shears down the flanks.
  ground: `
    float wob = noise(p / (vec2(17, 9) * m), 8) * 10. + noise(p / (vec2(6, 4) * m), 9) * 4. - 7.;
    int xs = c.x - int((deep * .55 + wob * min(1., deep / 22.)) * m);
    float lean = tops(xs + 2)[l] - tops(xs - 2)[l], gully = noise(vec2((x + d * .4) / (7. * m), d / (40. * m)), 10);
    v = exp(-d / (14. * m + lift * H * .46)) * (.34 + .66 * sqrt(lift)) * 4.7 * (lean < -.4 ? 1. : lean > .4 ? .44 : .7) * (.72 + .5 * gully);
    v *= l == 2 ? extra : depth;
    v += min(v, 1.) * .9;
    if (rim < m * (.8 + lift * 1.6)) v = max(v, l == 2 ? (2.6 + 3.2 * sqrt(lift)) * min(1.35, extra + .1) : 1.6);`
};
