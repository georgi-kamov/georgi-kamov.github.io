import { contrastColor } from './colors';

/** Placeholder art: workshop shapes in the project's colour, shown until there are photos. */
export function art(i: number, own = '#ffc62e', k = 0): string {
  const a = contrastColor(own, i + k), b = contrastColor(a, i + k + 1);
  const bg = ['#eceefb', '#fff4d3', '#ffe9e4', '#e6f6f0'][(i + k) % 4];
  // light tints, so the places where the circles overlap stay clean
  const [t1, t2, t3] = [['#ffd35c', '#ff9d96', '#ffb3cd'], ['#a9affa', '#9fdcf7', '#ffb3cd'], ['#ffd35c', '#8fdcc0', '#9fdcf7']][(i + k) % 3];
  const mix = 'style="mix-blend-mode:multiply"';
  const shapes = [
    `<g style="isolation:isolate"><circle cx="155" cy="160" r="92" fill="${t1}"/><circle cx="245" cy="160" r="92" fill="${t2}" ${mix}/><circle cx="200" cy="238" r="92" fill="${t3}" ${mix}/></g>`,
    `<rect x="70" y="80" width="112" height="112" fill="${own}" transform="rotate(-6 126 136)"/><rect x="214" y="66" width="112" height="112" fill="${a}" transform="rotate(5 270 122)"/><rect x="92" y="216" width="112" height="112" fill="${b}" transform="rotate(4 148 272)"/><rect x="226" y="208" width="112" height="112" fill="#ffc62e" transform="rotate(-4 282 264)"/>`,
    `<path d="M40 330a160 160 0 0 1 320 0z" fill="${own}"/><path d="M95 330a105 105 0 0 1 210 0z" fill="${a}"/><path d="M148 330a52 52 0 0 1 104 0z" fill="${b}"/><circle cx="310" cy="92" r="36" fill="#ffc62e"/>`,
    `<path d="M50 320C150 330 130 190 210 210s40 110 120-90" fill="none" stroke="${own}" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 19"/><path d="m272 128 92-62-28 112-32-34z" fill="${a}"/><circle cx="92" cy="110" r="44" fill="${b}"/>`,
    `<path d="M60 84h196v132H142l-42 42v-42H60z" fill="${own}"/><path d="M158 190h186v124h-36v42l-42-42H158z" fill="${a}"/><circle cx="210" cy="252" r="11" fill="#fff"/><circle cx="251" cy="252" r="11" fill="#fff"/><circle cx="292" cy="252" r="11" fill="#fff"/>`,
    `<path d="M50 276h75v64H50z" fill="${own}"/><path d="M125 216h75v124h-75z" fill="${a}"/><path d="M200 156h75v184h-75z" fill="${b}"/><path d="M275 176h75v164h-75z" fill="#3c42b9"/><path d="M309 176V62" stroke="#1d2160" stroke-width="6" stroke-linecap="round"/><path d="m312 64 58 24-58 24z" fill="#e84125"/>`,
    `<circle cx="200" cy="200" r="132" fill="${own}"/><circle cx="200" cy="200" r="92" fill="#fff"/><circle cx="200" cy="200" r="54" fill="${a}"/><path d="M200 200 318 82" stroke="#1d2160" stroke-width="7" stroke-linecap="round"/><path d="m308 92 2-38 36-28 2 26 26 2-28 36z" fill="#ffc62e"/>`,
  ];
  return `<svg class="art" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="400" fill="${bg}"/>${shapes[(i + k) % shapes.length]}</svg>`;
}
