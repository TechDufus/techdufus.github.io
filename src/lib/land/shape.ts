/**
 * The ground. A land is four ridges deep, and a ridge is one height per column. Heights are in cells, up from the bottom of the picture.
 */
export type LandData = {
  /** Every dated post and lab entry, as day numbers, oldest first. They are the range. */
  days: number[];
  /** The cabinet from the top: 1 where a unit holds something, 0 where it is free. */
  units: string;
};

/** Where to stand: all of it, the bare ground, or on the range close up on one to three lit days, oldest first. */
export type View = 'whole' | 'flat' | number[];

/**
 * Planets in the sky: the middle, as shares of the width and height; the radius, of the height; how deep its
 * light goes, of the radius; and the most the radius may be of the width. The second is for a picture that is
 * not much wider than it is high.
 */
export const ORBS: Record<Orb, [wide: Place, tall: Place]> = {
  /** Rising behind the land, its top half up. */
  rise: [[0.5, 0.03, 0.44, 0.26], [0.5, 0.08, 0.33, 0.28]],
  /** Clear of the ground, off to one side of the summit. */
  aside: [[0.25, 0.32, 0.27, 0.3], [0.24, 0.31, 0.16, 0.32]],
  /** Large, half out of the picture on the left, and behind what stands there. */
  edge: [[0.02, 0.54, 0.34, 0.3, 0.152], [0.2, 0.34, 0.2, 0.32]],
  /** Small and whole, instead of the land: what the scene is seen from far away. */
  ball: [[0.5, 0.36, 0.26, 0.34, 0.33], [0.5, 0.36, 0.24, 0.34, 0.33]]
};
type Place = [x: number, y: number, radius: number, light: number, most?: number];
export type Orb = 'rise' | 'aside' | 'edge' | 'ball';

export type Frame = {
  W: number;
  H: number;
  /** A phone held upright. */
  tall: boolean;
  /** One column of one ridge (0 is the furthest). `extra` is whatever the scene's light needs. */
  put: (x: number, ridge: number, top: number, extra?: number) => void;
};

export type Scene = {
  shape: (frame: Frame, data: LandData, view: View) => void;
  /** GLSL: light on the ground, into `v`. */
  ground: string;
  /** GLSL: how thickly sparks lift off, from `lift`, the height under them. */
  sparks: string;
  /** GLSL: light in the sky, into `v`. */
  sky?: string;
  /** GLSL: things in front of the land. Like every part, it can use `wake`, 0 to 1 as the place comes up. */
  front?: string;
  /** GLSL functions the parts above use. */
  glsl?: string;
  /**
   * GLSL: the whole place as a small planet, on top of its plain globe. `q` is the way from its middle, `R` its
   * radius, `e` how far inside its edge, `face` the light on it; sets `v`, and `body` where there is something.
   * `r = 1` draws in the theme's second colours, here and in the sky.
   */
  ball?: string;
  /** GLSL: sideways drift of the four ridges, a vec4 in cells. */
  drift?: string;
};

export const day = (iso: string): number => Math.floor(Date.parse(iso) / 864e5);

export const clamp = (v: number, a = 0, b = 1): number => Math.min(b, Math.max(a, v));
export const smooth = (v: number): number => {
  v = clamp(v);
  return v * v * (3 - 2 * v);
};
export const hash = (x: number, y = 0): number => {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const wave = (x: number, seed: number): number => {
  const i = Math.floor(x);
  return hash(i, seed) + (hash(i + 1, seed) - hash(i, seed)) * smooth(x - i);
};
/** Rough ground, about -0.5 to 0.5. */
export const rough = (x: number, seed: number): number =>
  wave(x, seed) * 0.5 + wave(x * 2.1, seed + 1) * 0.28 + wave(x * 4.7, seed + 2) * 0.22 - 0.5;

/** One rack unit of his cabinet, in cells. */
export const unit = (H: number, tall: boolean): number => Math.max(4, Math.round(H * (tall ? 0.0165 : 0.0245)));
