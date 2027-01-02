/* Everything in the line design is drawn in one stroke. Each drawing starts and ends at the same height, so they join up. */
const YE = '#ffc62e', CO = '#ff4d4d', OR = '#e84125', PE = '#8f97f5', SK = '#a8dcf5', PI = '#ffb3cd', PEACH = '#ffb9a8';

/** 2026 in handwriting, on a board 962 wide. */
const YEAR = 'C60 430 70 300 84 232C98 158 150 132 196 132C256 132 276 180 266 232C250 312 160 380 122 420C96 446 70 420 96 404C134 384 190 444 250 430C310 416 344 370 344 282C344 182 380 132 430 132C488 132 518 192 518 282C518 382 480 432 430 432C376 432 344 372 344 282C344 192 392 124 460 130C520 136 536 204 574 204C606 204 620 132 690 132C750 132 770 180 760 232C744 312 654 380 616 420C590 446 564 420 590 404C628 384 690 446 744 420C800 394 880 280 900 158C906 124 880 120 864 148C824 212 800 270 800 332C800 392 836 432 882 432C932 432 962 394 962 346C962 300 928 268 884 268C836 268 806 300 800 340';
function moved(d: string, k: number, x: number, y: number): string {
  let i = 0;
  return d.replace(/-?\d+(\.\d+)?/g, (v) => (i++ % 2 ? +v * k + y : +v * k + x).toFixed(1));
}
/** The opening: in from the left edge, the year, once around his portrait, and off to the left again. `left` is how far away the edge is. */
export function heroLine(wide: boolean, handwritten: boolean, left: number): string {
  if (wide) return `M${-left} 424.5H-17` + (handwritten ? moved(YEAR, .83, 0, 67.6) : 'C160 424 420 470 560 420C620 398 650 380 664 350')
    + 'C664 410 720 470 800 500C900 540 1010 548 1100 522C1230 484 1276 380 1252 260C1226 140 1120 76 1004 92C880 108 806 210 812 330C820 470 700 566 540 580C360 590 230 568 140 638C90 677 60 706 0 706H' + -left;
  return `M${-left} 170H-4` + (handwritten ? moved(YEAR, .372, 6, 10) : 'C120 168 220 190 303 136')
    + 'C300 176 352 190 368 232C392 300 372 388 300 424C230 458 140 436 106 370C74 306 100 226 168 202C236 178 318 206 338 276C364 372 300 470 200 478C130 484 60 462 0 486H' + -left;
}

/** Drawings for the projects, 320 wide: the line, and the patch of colour behind it. */
export const CELLS: [string, (c: string) => string][] = [
  ['M0 250H112C134 250 142 242 142 222C142 190 96 178 96 126A64 64 0 1 1 224 126C224 178 178 190 178 222C178 242 186 250 208 250H320', (c) => `<circle cx="176" cy="118" r="60" fill="${c || YE}"/>`],
  ['M0 250H36C36 204 56 186 92 182C58 168 56 104 98 104S138 168 104 182C138 186 158 204 158 250H168C168 196 190 172 226 168C188 152 186 80 232 80S276 152 238 168C274 172 294 196 294 250H320', (c) => `<circle cx="226" cy="126" r="46" fill="${PI}"/><path d="M40 250C40 214 60 194 98 194S158 214 158 250z" fill="${c || PE}"/>`],
  ['M0 250H46V204H104V158H162V112H220V36L284 60L220 84V250H320', (c) => `<path d="M58 262V216H116V170H174V124H232V262z" fill="${c || SK}"/><path d="M224 40L284 62L224 84z" fill="${OR}"/>`],
  ['M0 250H92L110 204H82C56 204 44 190 44 164V104C44 78 58 64 84 64H236C262 64 276 78 276 104V164C276 190 262 204 236 204H152L92 250H320', (c) => `<rect x="58" y="76" width="226" height="134" rx="34" fill="${c || CO}"/>`],
  ['M0 250C60 250 96 224 138 158L286 44L64 124L138 158L150 218L180 180L226 204L286 44C316 140 250 250 320 250', (c) => `<path d="M150 166L286 50L232 210z" fill="${c || YE}"/>`],
  ['M0 250L72 158L112 200L180 68L226 148L248 120L320 250', (c) => `<circle cx="250" cy="76" r="36" fill="${OR}"/><path d="M60 250L190 84L292 250z" fill="${c || PE}"/>`],
  ['M0 250C80 250 120 250 160 234C62 160 46 124 58 92C74 50 136 48 160 98C184 48 246 50 262 92C274 124 258 160 160 234C200 250 240 250 320 250', (c) => `<path d="M172 236C80 166 66 130 76 102C92 62 148 62 172 108C196 62 250 62 268 102C278 130 264 166 172 236z" fill="${c || CO}"/>`],
];
/** Around a photo, when a project has one. */
export const AROUND = 'M0 250H160A112 112 0 1 0 159.9 250H320';
/** What fills the rest of a row: one loop, then the line simply runs on. */
export const LOOP = 'M0 250C130 250 236 206 214 122S112 66 132 150S236 250 320 250', RUN = 'M0 250H320';

/** The four numbers, 300 wide. `dy` moves the text to where the shape has room. */
export const SHAPES: { line: string; fill: string; dy: number }[] = [
  { line: 'M0 206H150A94 94 0 1 0 149 206H300', fill: `<circle cx="156" cy="118" r="90" fill="${YE}"/>`, dy: 0 },
  { line: 'M0 206H256L236 12L44 34L62 206H300', fill: `<rect x="66" y="30" width="176" height="172" fill="${PI}" transform="rotate(-6 150 110)"/>`, dy: 0 },
  { line: 'M0 206H274L148 4L30 206H300', fill: `<path d="M156 20L268 206H48z" fill="${SK}"/>`, dy: 15 },
  { line: 'M0 206H274C274 30 26 30 26 206H300', fill: `<path d="M36 204a116 112 0 0 1 232 0z" fill="${PEACH}"/>`, dy: 21 },
];

/** An envelope for the letter, or a frame around the foreword photo. 480 by 400; the line runs off both edges of the page. */
export const ENVELOPE = 'M-3000 350H10C56 350 84 320 84 290V60H390V290H84L214 176C230 162 246 162 262 176L390 290V60L256 196C244 208 230 208 218 196L84 60C70 20 20 30 30 70C50 130 150 110 236 250C280 330 360 350 470 350H4000';
export const FRAME = 'M-3000 350H10C56 350 84 320 84 290V24H396V296H84C84 330 120 350 180 350H4000';
