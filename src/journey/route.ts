/* Metro lines: straight runs joined by round bends, cut into short pieces so that drawing on scroll only repaints one of them. */
export type Point = [number, number];
interface Piece { el: SVGPathElement; len: number; at: number; flat: boolean; a: Point; b: Point; bend: boolean }

const NS = 'http://www.w3.org/2000/svg';
const n = (v: number) => v.toFixed(1);

/** Cuts the corners of a polyline into arcs of radius r, or less where the runs are short. */
function parts(pts: Point[], r: number | ((i: number) => number)): { d: string; a: Point; b: Point; bend: boolean; v?: Point }[] {
  const out: { d: string; a: Point; b: Point; bend: boolean; v?: Point }[] = [];
  let from = pts[0];
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i], q = pts[i + 1];
    if (!q) { out.push({ d: '', a: from, b: p, bend: false }); break; }
    const o = pts[i - 1], l1 = Math.hypot(p[0] - o[0], p[1] - o[1]), l2 = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const u: Point = [(p[0] - o[0]) / l1, (p[1] - o[1]) / l1], v: Point = [(q[0] - p[0]) / l2, (q[1] - p[1]) / l2];
    const turn = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1])));
    if (turn < .01) { out.push({ d: '', a: from, b: p, bend: false }); from = p; continue; }
    const want = typeof r === 'number' ? r : r(i), cut = Math.min(want * Math.tan(turn / 2), l1 / 2, l2 / 2), R = cut / Math.tan(turn / 2);
    const s: Point = [p[0] - u[0] * cut, p[1] - u[1] * cut], e: Point = [p[0] + v[0] * cut, p[1] + v[1] * cut];
    out.push({ d: '', a: from, b: s, bend: false });
    out.push({ d: `M${n(s[0])} ${n(s[1])}A${n(R)} ${n(R)} 0 0 ${u[0] * v[1] - u[1] * v[0] > 0 ? 1 : 0} ${n(e[0])} ${n(e[1])}`, a: s, b: e, bend: true, v });
    from = e;
  }
  return out;
}
/** The whole line as one path. */
export const linePath = (pts: Point[], r: number) => `M${n(pts[0][0])} ${n(pts[0][1])}` + parts(pts, r).map((p) => (p.bend ? p.d.slice(p.d.indexOf('A')) : `L${n(p.b[0])} ${n(p.b[1])}`)).join('');

export class Route {
  pieces: Piece[] = [];
  length = 0;
  private drawn = -1;
  constructor(private box: SVGGElement, pts: Point[], r: (i: number) => number, color: string, width: number) {
    box.replaceChildren();
    const add = (d: string, a: Point, b: Point, bend: boolean, v: Point = [0, 0]) => {
      const el = document.createElementNS(NS, 'path');
      el.setAttribute('d', d); el.setAttribute('stroke', color); el.setAttribute('stroke-width', n(width));
      box.append(el);
      const len = bend ? el.getTotalLength() : Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (bend) el.setAttribute('d', `${d}l${(v[0] * .8).toFixed(1)} ${(v[1] * .8).toFixed(1)}`);
      this.pieces.push({ el, len, at: this.length, flat: !bend && Math.abs(a[1] - b[1]) < 1 && len > 60, a, b, bend });
      this.length += len;
    };
    for (const p of parts(pts, r)) {
      if (p.bend) { add(p.d, p.a, p.b, true, p.v); continue; }
      const len = Math.hypot(p.b[0] - p.a[0], p.b[1] - p.a[1]), k = Math.max(1, Math.round(len / 320));
      for (let i = 0; i < k; i++) {
        const at = (t: number): Point => [p.a[0] + (p.b[0] - p.a[0]) * t, p.a[1] + (p.b[1] - p.a[1]) * t];
        const a = at(i / k), b = at((i + 1) / k);
        const ux = (b[0] - a[0]) / (len / k || 1), uy = (b[1] - a[1]) / (len / k || 1); // reach a hair past the end, so no seam shows
        add(`M${n(a[0])} ${n(a[1])}L${(b[0] + ux * .8).toFixed(1)} ${(b[1] + uy * .8).toFixed(1)}`, a, b, false);
      }
    }
  }
  /** Shows the line up to this length. */
  draw(to: number) {
    if (Math.abs(to - this.drawn) < .2) return;
    const was = this.drawn; this.drawn = to;
    for (const p of this.pieces) {
      if (was >= 0 && ((p.at + p.len < Math.min(was, to) - 1) || p.at > Math.max(was, to) + 1)) continue;
      const on = Math.max(0, Math.min(p.len, to - p.at));
      p.el.style.visibility = on > 0 ? 'visible' : 'hidden';
      // a little longer than the piece, so that no hairline shows between two of them
      p.el.style.strokeDasharray = on >= p.len ? 'none' : `${on.toFixed(1)} ${(p.len + 9).toFixed(1)}`;
    }
  }
  point(l: number): { x: number; y: number; deg: number } {
    l = Math.max(0, Math.min(this.length - .01, l));
    const p = this.pieces.find((q) => l < q.at + q.len) as Piece, t = l - p.at;
    if (!p.bend) { const k = t / p.len; return { x: p.a[0] + (p.b[0] - p.a[0]) * k, y: p.a[1] + (p.b[1] - p.a[1]) * k, deg: Math.atan2(p.b[1] - p.a[1], p.b[0] - p.a[0]) * 180 / Math.PI }; }
    const c = p.el.getPointAtLength(t), a = p.el.getPointAtLength(Math.max(0, t - 1)), b = p.el.getPointAtLength(Math.min(p.len, t + 1));
    return { x: c.x, y: c.y, deg: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI };
  }
  /** How far along the line this spot is. */
  lengthAt(x: number, y: number, after = 0): number {
    let best = Infinity, l = 0;
    for (const p of this.pieces) {
      if (p.at + p.len < after) continue;
      const dx = p.b[0] - p.a[0], dy = p.b[1] - p.a[1], t = Math.max(0, Math.min(1, ((x - p.a[0]) * dx + (y - p.a[1]) * dy) / (dx * dx + dy * dy || 1)));
      const far = Math.hypot(p.a[0] + dx * t - x, p.a[1] + dy * t - y);
      if (far < best - .01) { best = far; l = p.at + p.len * t; }
    }
    return l;
  }
}
