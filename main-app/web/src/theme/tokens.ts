/** Typed mirror of tokens.css, for values needed in TypeScript (inline styles, canvas, tests). */
export const colors = {
  walnut900: '#2a140b',
  walnut800: '#3a1e12',
  leather500: '#8a3a22',
  parchment50: '#fbf5e8',
  parchment100: '#f4e9d3',
  ink900: '#2b1d16',
  brass500: '#c08a3e',
  sunset500: '#e8894a',
  redCalendar: '#c8372d',
} as const;

export type ColorToken = keyof typeof colors;

/** Reference to a CSS custom property declared in tokens.css. */
export const cssVar = (name: `--${string}`): string => `var(${name})`;
