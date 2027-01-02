/*
  The "mix" design: everything that is drawn from simple shapes.
  The year's digits, a tile per month, project posters, the foreword picture and the closing strip.
*/
const I = '#3c42b9', K = '#14163f', CO = '#ff4d4d', OR = '#e84125', YE = '#ffc62e', PE = '#8f97f5', SK = '#a8dcf5', PI = '#ffb3cd', WH = '#ffffff';
type Corner = 'tl' | 'tr' | 'br' | 'bl';

const rect = (x: number, y: number, w: number, h: number, col: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}"/>`;
const sq = (x: number, y: number, col: string, s = 160) => rect(x, y, s, s, col);
const ci = (x: number, y: number, r: number, col: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`;
const pa = (d: string, col: string) => `<path d="${d}z" fill="${col}"/>`;
/** A quarter disc filling the square at x, y; its right angle sits in the named corner. */
function quarter(x: number, y: number, c: Corner, col: string, s = 160): string {
  const d = {
    br: `M${x + s} ${y + s}H${x}A${s} ${s} 0 0 1 ${x + s} ${y}`, bl: `M${x} ${y + s}V${y}A${s} ${s} 0 0 1 ${x + s} ${y + s}`,
    tl: `M${x} ${y}H${x + s}A${s} ${s} 0 0 1 ${x} ${y + s}`, tr: `M${x + s} ${y}V${y + s}A${s} ${s} 0 0 1 ${x} ${y}`,
  }[c];
  return pa(d, col);
}
/** A quarter of a ring around cx, cy. */
function ring(cx: number, cy: number, c: Corner, col: string, R = 160): string {
  const r = R - 106;
  const [[x1, y1], [x2, y2]] = { tl: [[-1, 0], [0, -1]], tr: [[0, -1], [1, 0]], br: [[1, 0], [0, 1]], bl: [[0, 1], [-1, 0]] }[c];
  return pa(`M${cx + R * x1} ${cy + R * y1}A${R} ${R} 0 0 1 ${cx + R * x2} ${cy + R * y2}L${cx + r * x2} ${cy + r * y2}A${r} ${r} 0 0 0 ${cx + r * x1} ${cy + r * y1}`, col);
}

/* ---------- digits, each on a 320 × 480 board with strokes 106 wide ---------- */
type Pal = string[];
const S = 146.5, TOP = 146.5, LOW = 333.5; // two bowls stacked so that they share one stroke in the middle
const DIGITS: Record<string, (c: Pal) => string[]> = {
  0: (c) => [ring(160, 160, 'tl', c[0]), ring(160, 160, 'tr', c[1]), rect(0, 160, 106, 160, c[2]), rect(214, 160, 106, 160, c[3]), ring(160, 320, 'bl', c[4]), ring(160, 320, 'br', c[0])],
  1: (c) => [quarter(0, 0, 'br', c[1], 107), rect(107, 0, 106, 374, c[0]), rect(20, 374, 280, 106, c[3])],
  2: (c) => [ring(160, 160, 'tl', c[0]), ring(160, 160, 'tr', c[1]), ring(160, 160, 'br', c[2]), ring(160, 374, 'tl', c[3]), rect(0, 374, 320, 106, c[4])],
  3: (c) => [rect(0, 0, 173.5, 106, c[0]), ring(173.5, TOP, 'tr', c[1], S), ring(173.5, TOP, 'br', c[2], S), ring(173.5, LOW, 'tr', c[2], S), rect(70, 187, 103.5, 106, c[3]), ring(173.5, LOW, 'br', c[4], S), rect(0, 374, 173.5, 106, c[0])],
  4: (c) => [rect(0, 0, 106, 160, c[1]), ring(160, 160, 'bl', c[0]), rect(160, 214, 54, 106, c[3]), rect(214, 0, 106, 320, c[2]), rect(214, 320, 106, 160, c[4])],
  5: (c) => [rect(0, 0, 320, 106, c[1]), rect(0, 106, 106, 81, c[3]), rect(0, 187, 173.5, 106, c[0]), ring(173.5, LOW, 'tr', c[2], S), ring(173.5, LOW, 'br', c[4], S), rect(0, 374, 173.5, 106, c[3])],
  6: (c) => [ring(160, 160, 'tl', c[0]), ring(160, 160, 'tr', c[1]), pa('M106 160H160A160 160 0 0 1 320 320H214A54 54 0 0 0 106 320', c[3]), rect(0, 159, 106, 162, c[2]), ring(160, 320, 'br', c[4]), ring(160, 320, 'bl', c[5])],
  7: (c) => [rect(0, 0, 214, 106, c[1]), quarter(214, 0, 'bl', c[3], 106), pa('M214 106H320L176 480H62', c[0])],
  8: (c) => [ring(160, TOP, 'tl', c[0], S), ring(160, TOP, 'tr', c[1], S), ring(160, TOP, 'br', c[2], S), ring(160, TOP, 'bl', c[3], S), ring(160, LOW, 'tr', c[2], S), ring(160, LOW, 'tl', c[3], S), ring(160, LOW, 'br', c[4], S), ring(160, LOW, 'bl', c[1], S)],
  9: (c) => [`<g transform="rotate(180 160 240)">${DIGITS[6](c).join('')}</g>`],
};
const PALS: Pal[] = [[I, OR, I, YE, OR, OR], [OR, YE, I, PE, OR, I], [PE, I, OR, I, YE, OR], [OR, YE, OR, I, PE, OR]];

const svg = (vb: string, inner: string, cls = 'art', fit = 'xMidYMid slice') => `<svg class="${cls}" viewBox="${vb}" preserveAspectRatio="${fit}" aria-hidden="true">${inner}</svg>`;
/** The year built from shapes, with the photo in its first zero. Empty when the year has anything but digits in it. */
export function yearArt(year: string, photo = ''): string {
  if (!/^\d{1,6}$/.test(year)) return '';
  const zero = photo ? year.indexOf('0') : -1;
  return [...year].map((d, i) => (i === zero
    ? `<div class="yd">${svg('0 0 320 480', `<g class="pc"><rect width="320" height="480" rx="160" fill="${YE}"/></g>`)}<div class="ypic pc">${photo}</div></div>`
    : `<div class="yd">${svg('0 0 320 480', DIGITS[d](PALS[i % PALS.length]).map((s) => `<g class="pc">${s}</g>`).join(''))}</div>`)).join('');
}

/* ---------- a tile for every month: its background and what is drawn on it ---------- */
const TILES: [string, string][] = [
  [I, ci(80, 80, 80, PE) + ci(80, 80, 34, WH)],
  [OR, quarter(0, 0, 'br', CO) + quarter(80, 80, 'br', YE, 80)],
  [SK, quarter(0, 0, 'bl', WH) + quarter(0, 80, 'bl', OR, 80)],
  [YE, pa('M0 0H160V160', OR)],
  [PI, [0, 1, 2].map((a) => [0, 1, 2].map((b) => ci(27 + 53 * a, 27 + 53 * b, 14, OR)).join('')).join('')],
  [CO, pa('M0 0A80 80 0 0 0 160 0', YE) + pa('M0 160A80 80 0 0 1 160 160', I)],
  [YE, pa('M80 0L160 80L80 160L0 80', WH) + ci(80, 80, 30, OR)],
  [I, quarter(0, 0, 'tl', YE) + quarter(0, 0, 'tl', OR, 80)],
  [PE, pa('M18 84L142 22L104 138L78 102', WH) + pa('M142 22L78 102V130L92 116', YE)],
  [OR, quarter(0, 0, 'tr', PI) + quarter(80, 0, 'tr', I, 80)],
  [SK, rect(0, 0, 160, 27, I) + rect(0, 53, 160, 27, I) + rect(0, 107, 160, 27, I)],
  [K, ci(80, 80, 80, CO) + pa('M0 80A80 80 0 0 1 160 80', YE)],
];
const tile = (k: number, label = '') => `<div class="tile" style="background:${TILES[k][0]}"><div class="turn">${svg('0 0 160 160', TILES[k][1])}</div>${label ? `<b>${label}</b>` : ''}</div>`;
export const monthTiles = (months: string[]) => months.map((m, i) => tile(i, m)).join('');
export const closingStrip = () => [7, 3, 0, 2, 8, 6, 5].map((k) => tile(k)).join('');

/* ---------- pictures shown until there are photos ---------- */
const POSTERS = [
  rect(0, 0, 300, 400, I) + pa('M0 300a150 150 0 0 1 300 0', PE) + pa('M50 300a100 100 0 0 1 200 0', WH) + pa('M100 300a50 50 0 0 1 100 0', OR) + ci(240, 70, 40, YE) + rect(0, 300, 300, 100, YE),
  rect(0, 0, 300, 400, SK) + pa('M20 230L280 60L200 330L140 250', WH) + pa('M280 60L140 250V340L172 292', OR) + ci(66, 80, 46, YE),
  rect(0, 0, 300, 400, OR) + pa('M30 50h190v150H110l-50 50v-50H30', WH) + pa('M100 190h170v130h-30v46l-46-46h-94', K) + [145, 185, 225].map((x) => ci(x, 255, 11, YE)).join(''),
  rect(0, 0, 300, 400, WH) + rect(0, 310, 75, 90, YE) + rect(75, 230, 75, 170, PE) + rect(150, 150, 75, 250, OR) + rect(225, 70, 75, 330, I) + ci(262, 35, 28, K),
  rect(0, 0, 300, 400, K) + ci(150, 200, 140, PE) + ci(150, 200, 95, WH) + ci(150, 200, 50, OR) + pa('M150 200L290 40V90', YE),
  rect(0, 0, 300, 400, YE) + ci(110, 150, 110, OR) + `<circle cx="190" cy="150" r="110" fill="${I}" style="mix-blend-mode:multiply"/>` + rect(0, 300, 300, 100, K),
  rect(0, 0, 300, 400, PI) + [OR, WH, I, YE].map((c, i) => sq(30 + 125 * (i % 2), 40 + 125 * (i >> 1), c, 115)).join('') + rect(30, 300, 240, 60, OR),
];
export const poster = (i: number) => svg('0 0 300 400', `<g style="isolation:isolate">${POSTERS[i % POSTERS.length]}</g>`);
export const forewordArt = () => svg('0 0 320 320', sq(0, 0, SK, 320) + quarter(0, 0, 'br', I) + quarter(160, 0, 'bl', OR) + sq(0, 160, PE) + quarter(0, 160, 'tr', WH) + sq(160, 160, CO) + ci(240, 240, 80, PI) + ci(240, 240, 34, I));
