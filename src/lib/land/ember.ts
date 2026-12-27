/** Home and its share picture look at the same hemisphere. Draw the terrain once, off the page:
 * the links need to stay on their patches of ground, even when there's no script. */
import { clamp, smooth } from './shape';
import { THEMES, type Theme } from './themes';

// In two-pixel cells on the share picture. The map reaches further down, to the equator.
const X = 289, Y = 404, R = 268;
const map = { left: 0, top: 96, width: 2 * X, height: 300 };
const moon = { left: 462, top: 124, width: 64, height: 64 };
const card = { left: 0, top: 0, width: 600, height: 315 };

/** Orthographic projection, looking straight at the prime meridian. */
export function position(north: number, east: number) {
  const rad = Math.PI / 180;
  const x = X + R * Math.cos(north * rad) * Math.sin(east * rad);
  const y = Y - R * Math.sin(north * rad);
  return `left:${(100 * x / map.width).toFixed(2)}%;top:${(100 * (y - map.top) / map.height).toFixed(2)}%`;
}

const colors: Theme[] = ['ember', 'tide', 'sand', 'violet', 'dusk', 'bloom'];
const [ember, tide, sand, violet, dusk, bloom] = colors.map((theme) => THEMES[theme].ink.split(' '));
const warm = [...ember];
warm[5] = sand[5];
const sea = [ember[0], violet[1], dusk[2], dusk[3], ember[3], ember[4], sand[5]];
const pink = [ember[0], violet[1], violet[2], dusk[3], dusk[4], ember[5], ember[6]];

function grain(x: number, y: number, z: number): number {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 457421797)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const step = (a: number, b: number, v: number) => smooth((v - a) / (b - a));

// Sample in three dimensions so the coastlines and cloud bands turn away at the limb.
function rock(x: number, y: number, z: number, layers = 5): number {
  let value = 0, weight = 0.56;
  for (let l = 0; l < layers; l++) {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), a = smooth(x - i), b = smooth(y - j);
    const plane = (q: number) => mix(mix(grain(i, j, q), grain(i + 1, j, q), a), mix(grain(i, j + 1, q), grain(i + 1, j + 1, q), a), b);
    value += weight * (mix(plane(k), plane(k + 1), smooth(z - k)) - 0.5);
    weight *= 0.52;
    const u = x * 0.8 - y * 0.6;
    y = (x * 0.6 + y * 0.8) * 2.08 - 7;
    x = u * 2.08 + 31;
    z = z * 2.08 + 9;
  }
  return value;
}

function tone(inks: string[], light: number, x: number, y: number) {
  const f = clamp(light) * 6, i = Math.floor(f);
  return inks[grain(x, y, 80) < f - i ? i + 1 : i];
}

function surface(x: number, y: number, u: number, v: number, z: number, depth: number) {
  const facing = 0.46 * u - 0.88 * v, r = grain(x, y, 2), j = grain(x, y, 4);
  if (depth < 1.75) return r < 0.33 + 0.56 * facing ? ember[6] : ember[5];
  if (r < 0.9 * Math.exp(-(depth - 2) / 5.4) * (0.7 + 0.3 * facing)) return j < 0.15 ? bloom[5] : ember[5];

  const a = u * 4.2, b = v * 4.2, c = z * 4.2;
  const wx = rock(a, b, c + 21, 4), wy = rock(a + 31, b, c, 4);
  const land = rock(a * 1.15 + 2.6 * wx, b * 1.15 + 2.6 * wy, c * 1.15 + 12, 6) + 0.24 * wx;
  const coast = step(-0.037, -0.01, land), sun = clamp((facing - 0.57 * z) * 1.48);
  // A few lights on the night shore.
  if (sun < 0.38 && coast > 0 && coast < 1 && grain(x, y, 99) < 0.36 * (0.45 - sun) && wy > -0.01) return sand[j < 0.36 ? 5 : 4];
  const relief = rock(9 * a + wx * 18, 9 * b + wy * 18, 9 * c + 3, 3);
  const clouds = step(0.115, 0.235, rock(a * 1.62 + 4 * wy, (b + 0.29 * a + 1.2 * wx) * 4.9, c * 1.3 + 31)) * (0.52 + 0.48 * coast);
  const dry = 0.56 + coast * 0.46 + land * 0.52 + relief * 0.22;
  const lit = (0.26 * Math.exp(-depth / 46) + 0.92 * sun ** 0.88) * dry, air = Math.exp(-depth / 9);
  const light = clamp(0.035 + 0.135 * coast + 0.62 * lit + 0.17 * clouds * (0.3 + sun) + 0.19 * air);
  const t = light + (j - 0.5) * (0.18 + 0.42 * clamp(lit + 0.12)) + (grain(x, y, 9) - 0.5) * 0.13;
  if (r < 0.13 + 0.18 * air && t > 0.5) return tone(pink, t, x, y);
  if (coast < 0.25 && clouds < 0.1 && r < 0.5) return tone(sea, t * (0.45 + sun * 0.4), x, y);
  return tone(warm, t, x, y);
}

function lunar(x: number, y: number, u: number, v: number, z: number, depth: number) {
  const facing = Math.cos(-2.45) * u + Math.sin(-2.45) * v;
  if (depth < 0.92) return tone(tide, 0.34 + clamp(facing + 0.12) * 0.62, x, y);
  const day = Math.max(0, facing - z * 0.48), shade = rock(4 * u, 4 * v, 4 * z + 2, 4);
  return tone(tide, 0.1 + 0.1 * shade + 0.86 * Math.sqrt(day) * (0.89 + shade) + (grain(x, y, 3) - 0.5) * (0.18 + 0.4 * day), x, y);
}

/** Home gets two transparent layers over the moving night. The card gets its own stars. */
export function emberRise(part: 'map' | 'moon' | 'card'): HTMLCanvasElement {
  const { left, top, width, height } = { map, moon, card }[part];
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.translate(-left, -top);
  const dot = (x: number, y: number, ink: string) => { ctx.fillStyle = ink; ctx.fillRect(x, y, 1, 1); };
  if (part === 'card') {
    const stars = [tide, dusk, sand, violet];
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const name = x > 65 && x < 535 && y < 112;
      if (grain(x, y, 111) > (name ? 0.00055 : 0.0047)) continue;
      const t = grain(x, y, 113), r = grain(x, y, 74);
      dot(x, y, stars[r < 0.23 ? 0 : r < 0.42 ? 1 : r < 0.63 ? 2 : 3][name || t < 0.45 ? 2 : t < 0.7 ? 3 : t < 0.82 ? 4 : t < 0.91 ? 5 : 6]);
    }
    const glints: [number, number, number, string[]][] = [
      [46, 95, 2, sand], [105, 187, 3, ember], [180, 135, 2, sand], [449, 127, 2, dusk], [561, 208, 3, tide],
      [492, 239, 2, sand], [572, 46, 2, dusk], [30, 268, 2, ember], [395, 21, 1, sand]
    ];
    for (const [x, y, size, ink] of glints) for (let i = -size; i <= size; i++) {
      const color = i === 0 ? ember[6] : ink[Math.abs(i) === 1 ? 6 : 4];
      dot(x + i, y, color); dot(x, y + i, color);
    }
  }
  function globe(cx: number, cy: number, radius: number, margin: number, shade: typeof surface) {
    const small = shade === lunar;
    for (let y = Math.max(top, cy - radius - margin); y <= Math.min(top + height - 1, cy + radius + margin); y++) {
      for (let x = Math.max(left, cx - radius - margin); x <= Math.min(left + width - 1, cx + radius + margin); x++) {
        const u = (x + 0.5 - cx) / radius, v = (y + 0.5 - cy) / radius, r = Math.hypot(u, v);
        const d = radius * (r - 1);
        if (d > margin || (part === 'map' && grain(x, y, 72) < step(284, top + height, y))) continue;
        if (d <= 0) {
          dot(x, y, shade(x, y, u, v, Math.sqrt(1 - r * r), -d));
          continue;
        }
        const reach = small ? 0.45 : 1.22;
        const amount = small ? 0.56 * clamp(Math.cos(-2.45) * u + Math.sin(-2.45) * v + 0.4) : 0.56 + 0.66 * (0.46 * u - 0.88 * v);
        const dust = 0.58 * Math.exp(-d / 1.6) + 0.122 * Math.exp(-d / (7 * reach)) + 0.014 * Math.exp(-d / (18 * reach));
        if (grain(x, y, 31) < dust * amount) {
          const inks = small ? tide : grain(x, y, 2) < 0.46 ? pink : warm;
          dot(x, y, tone(inks, 0.48 + 0.47 * grain(x, y, 10) - 0.2 * clamp(d / 18), x, y));
        }
      }
    }
  }
  if (part !== 'map') globe(494, 156, 22, 10, lunar);
  if (part !== 'moon') globe(X, Y, R, 49, surface);
  return canvas;
}
