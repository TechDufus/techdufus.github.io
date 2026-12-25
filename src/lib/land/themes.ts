/**
 * The site's colours. On Home, light pours to the four sides of Matthew; each page wears the colour of the
 * side it belongs to, and each project has one of its own.
 *
 * `ink` is what a land and its night are drawn in: the night, three steps of ground, its bright side, the
 * edge, and the hottest light. `glow` is the first light behind it. Words and links take the same theme
 * from src/styles/tokens.css.
 */
export const THEMES = {
  /** Orange with a hot pink edge. */
  ember: { ink: '#060506 #240c06 #471a08 #a9502a #e98852 #fd7cec #fffafc', glow: '#060506 #170a12 #331327 #6a2747 #b14f6c #f09a92 #ffeee4' },
  /** Teal with a pink edge. */
  bloom: { ink: '#060506 #0a181c #0d3239 #13757d #22b4bc #ff6ec4 #ffe0f1', glow: '#060506 #130a18 #2a1236 #522458 #93478a #dd8fc2 #ffe6f5' },
  /** Blue with a cyan edge. */
  tide: { ink: '#060506 #080d1c #111f52 #2645c4 #3a7cff #48dcff #dcf8ff', glow: '#060506 #08111d #0f2440 #1d4568 #3c7a9e #8ac6da #ecfbff' },
  /** Violet with a gold edge. */
  violet: { ink: '#060506 #130b1d #2a1045 #6a2cae #a24cf0 #ffd23f #fff0b8', glow: '#060506 #100a1d #24133f #482768 #84508f #cf95a4 #ffeada' },
  /** Amber with a cream edge. */
  sand: { ink: '#060506 #1a0f07 #3a1a0a #8f4217 #f08a35 #ffd58c #fff3da', glow: '#060506 #150c12 #301722 #603033 #a9654d #e6ae7e #fff1dc' },
  /** Hot pink with a blue edge. Its second light is cyan: a moon. */
  dusk: { ink: '#060506 #190817 #3d1036 #a02480 #f450b8 #a9a6ff #f5f2ff', glow: '#060506 #05171c #0a3640 #0d7f90 #22c8de #9df1ff #f3feff' },
  /** Green with a lime edge: a terminal. */
  grove: { ink: '#060506 #0d150c #10291b #1d6140 #5cb548 #d2fa5a #f1f8dc', glow: '#060506 #0b1718 #173130 #36574a #7d9868 #b9c98a #f1f8dc' }
} as const;

export type Theme = keyof typeof THEMES;

const PAGES: [path: string, theme: Theme][] = [
  ['/projects/', 'bloom'],
  ['/lab/', 'tide'],
  ['/blog/', 'violet'],
  ['/about/', 'sand'],
  ['/support/', 'sand'],
  ['/docs/', 'grove']
];

/** A project's own land has the same colours wherever it stands. */
export const LAND_THEMES: Partial<Record<string, Theme>> = { clouds: 'bloom', aurora: 'tide', spires: 'violet', dunes: 'sand', moons: 'dusk' };

/** What a page wears, unless it says otherwise. */
export const themeOf = (path: string): Theme => PAGES.find(([start]) => path.startsWith(start))?.[1] ?? 'ember';
