/* Small helpers that the designs share. */
export const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector(s) as T;
export const $$ = <T extends Element = HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];
export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
/** The value, or a soft placeholder hint when it is empty. */
export const f = (v: string | undefined, hint: string, tag = 'span', cls = '') => `<${tag} class="${cls}${v ? '' : ' ph'}">${esc(v || hint)}</${tag}>`;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
