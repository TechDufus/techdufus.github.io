/** How scrolling becomes a journey. Pure sums, so the feel can be checked without a browser. */
import { clamp, smooth } from './shape';

/** Each stop's first pixel, and for how many pixels after it nothing moves. */
export type Route = { starts: number[]; holds: number[] };

/** Where the land should be (2.5 is halfway from stop 2 to stop 3), and how visible each stop's words are. */
export function along({ starts, holds }: Route, y: number): { want: number; shown: number[] } {
  let want = 0;
  const shown = starts.map(() => 1);
  for (let i = 0; i < starts.length - 1; i++) {
    const from = starts[i] + holds[i], t = clamp((y - from) / (starts[i + 1] - from));
    // The first and last stretch of the way belong to the words, the middle to the land.
    want += clamp((t - 0.08) / 0.84);
    shown[i] *= 1 - smooth(t / 0.2);
    shown[i + 1] *= smooth((t - 0.8) / 0.2);
  }
  return { want, shown };
}

export type Pace = { now: number; speed: number };

/**
 * A soft spring towards where the scrolling is: wheel steps run together, and there is no lag to
 * feel. Its top speed makes a hard flick, or a jump over several lands, a flight and not a cut.
 */
export function follow(pace: Pace, want: number, dt: number): void {
  const stiff = 13, top = 1.6 + 1.4 * Math.max(0, Math.abs(want - pace.now) - 1);
  for (let left = dt; left > 0; left -= 0.008) {
    const step = Math.min(left, 0.008);
    pace.speed = clamp(pace.speed + (stiff * stiff * (want - pace.now) - 2 * stiff * pace.speed) * step, -top, top);
    pace.now += pace.speed * step;
  }
  if (Math.abs(want - pace.now) < 0.0005 && Math.abs(pace.speed) < 0.001) { pace.now = want; pace.speed = 0; }
}

/** Words wait for their own land: 1 when it has arrived at `stop`. */
export const arrived = (now: number, stop: number): number => smooth(1 - (Math.abs(now - stop) - 0.03) / 0.2);
