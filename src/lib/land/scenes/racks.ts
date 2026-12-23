import { hash, unit, type Scene } from '../shape';
import { range } from './range';

/** Rack units are smaller the further away a row stands. The shader does the same sum. */
const FAR = [0.38, 0.5, 0.66, 0.8];

/** The lab: rows of racks, and his own cabinet the tallest, with its real units lit. */
export const racks: Scene = {
  ink: range.ink,

  shape({ W, H, tall, put }, { units }) {
    // extra = rack * 10000 + cells from its left side * 100 + cells from its right side
    const rack = (l: number, id: number, x0: number, w: number, top: number) => {
      for (let x = Math.max(0, x0); x < Math.min(W, x0 + w); x++) put(x, l, top, id * 1e4 + Math.min(99, x - x0) * 100 + Math.min(99, x0 + w - 1 - x));
    };
    const u = unit(H, tall), cab = u * 9 + 2, at = Math.round(W * (tall ? 0.74 : 0.885) - cab / 2);
    for (let l = 0; l < 4; l++) {
      const floor = Math.round(H * [0.11, 0.08, 0.05, 0.02][l]), uu = Math.max(3, Math.floor(u * FAR[l])), w = uu * 8 + 2;
      for (let x = 0; x < W; x++) put(x, l, floor);
      // Racks stand shoulder to shoulder in rows, with an aisle between rows.
      for (let x = -Math.round(w * hash(l, 90)), row = 0; x < W; row++) {
        const count = 2 + Math.floor(hash(row, l + 100) * 3), side = Math.abs((x + (count * w) / 2) / W - 0.5) * 2;
        const high = Math.round([18, 17, 14, 7][l] + [7, 9, 9, 5][l] * (0.6 * side + 0.5 * hash(row, l + 110)));
        for (let i = 0; i < count; i++, x += w + 1) rack(l, 1 + (row * 5 + i) + l * 60, x, w, floor + high * uu + 1);
        x += Math.round(w * (0.35 + 0.9 * hash(row, l + 130)));
      }
    }
    for (let x = Math.max(0, at - u); x < Math.min(W, at + cab + u); x++) { put(x, 2, H * 0.05); put(x, 3, H * 0.02); }
    rack(2, 900, at, cab, Math.round(H * 0.05) + u * units.length);
  },

  sparks: '0.',

  ground: `
    int id = int(extra) / 10000, a = (int(extra) / 100) % 100, b = int(extra) % 100, edge = int(m + .5);
    if (id == 0) v = 1.1 * exp(-d / (.03 * H));
    else {
      bool own = id == 900;
      float uu = own ? u : max(3., floor(u * (l == 0 ? .38 : l == 1 ? .5 : l == 2 ? .66 : .8))), air = own ? 1. : exp(-d / (H * .34)) * (l == 0 ? .62 : l == 1 ? .8 : l == 2 ? 1. : .6);
      int n = int(d / uu), f = int(mod(d, uu)), gap = edge + 1;
      bool used = own ? n < unitCount && (units >> n & 1) == 1 : rnd(ivec2(id, n), 60) < .52;
      if (d < m || b < edge) v = own ? 5. : 3.3 * air;
      else if (a < edge) v = own ? 3. : 2.2 * air;
      else if (a <= gap || b <= gap) v = 0.;
      else if (f == 0) v = used ? 0. : own ? 1.6 : 1.2 * air;
      else if (!used) v = .5;
      else if (own) v = a < int(uu * 1.4) ? (f > 1 && f < int(uu) - 2 && (a / 2) % 2 == 0 ? 6. : 3.) : f == 1 || a % int(uu * .8) == 0 ? 2.6 : 4.1;
      else v = a < gap + 3 ? (a == gap + 1 ? 5. : 1.) * sqrt(air) : a % max(3, int(uu)) == 0 ? 1.4 * air : 3.3 * air;
    }`
};
