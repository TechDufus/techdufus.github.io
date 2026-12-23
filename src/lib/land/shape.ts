/**
 * The ground. A land is four ridges deep, and a ridge is one height per column, so any land can
 * bend into any other. Heights are in cells, up from the bottom of the picture.
 */
export type LandData = {
  /** Every dated post and lab entry, as day numbers, oldest first. They are the range. */
  days: number[];
  /** The cabinet from the top: 1 where a unit holds something, 0 where it is free. */
  units: string;
};

/** Where to stand on the range: all of it, two quiet stretches, or close up on one to three lit days, oldest first. */
export type View = 'whole' | 'low' | 'flat' | number[];

export type Frame = {
  W: number;
  H: number;
  /** A phone held upright. */
  tall: boolean;
  /** One column of one ridge (0 is the furthest). `extra` is whatever the scene's light needs. */
  put: (x: number, ridge: number, top: number, extra?: number) => void;
};

export type Scene = {
  /** Seven inks, from the night to the hottest light. */
  ink: string;
  shape: (frame: Frame, data: LandData, view: View) => void;
  /** GLSL: light on the ground, into `v`. */
  ground: string;
  /** GLSL: how thickly sparks lift off, from `lift`, the height under them. */
  sparks: string;
  /** GLSL: light in the sky, into `v`. */
  sky?: string;
  /** The sky holds one solid thing (a sun): it is drawn whole while the land around it changes. */
  whole?: boolean;
  /** GLSL: things in front of the land. `here` is how much of this scene there is. */
  front?: string;
  /** GLSL functions the parts above use. */
  glsl?: string;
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
