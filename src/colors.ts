/** Card colours used when a project has none of its own. Indigo is left out: it belongs to the side panel. */
export const AUTO = ['#ffc62e', '#e84125', '#8f97f5', '#3dbd93', '#ff8fb4', '#8f3f97', '#58bdea', '#ff8a3c'];

/** Dark text colour for light backgrounds. */
const INK = '#1d2160';

const luminance = (hex: string): number => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
  });
  return .2126 * r + .7152 * g + .0722 * b;
};

/** A project's own colour if it is a valid hex, otherwise one from the palette. */
export const projectColor = (color: string | undefined, i: number): string =>
  /^#[0-9a-f]{6}$/i.test(color || '') ? (color as string) : AUTO[i % AUTO.length];

/** White or dark ink, whichever reads well on the colour. White is preferred when both do. */
export const textOn = (hex: string): string => (1.05 / (luminance(hex) + .05) >= 3.9 ? '#ffffff' : INK);

/** A palette colour that stands apart from the given one, used for the folder. */
export const contrastColor = (hex: string, i: number): string => {
  const at = AUTO.findIndex((c) => c === hex.toLowerCase());
  return AUTO[((at < 0 ? i : at) + 3) % AUTO.length];
};

/** The first design gives every project the same warm red, as it had when it was live. Its covers are blends around that hue. */
export const FIRST_AUTO = ['#ff0000'];
