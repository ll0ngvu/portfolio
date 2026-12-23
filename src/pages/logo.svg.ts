// Static pixel-grid logo served as one cacheable SVG file (placeholder for a future p5.js version).
import type { APIRoute } from 'astro';

const hh = (c: number, r: number) => { const x = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453; return x - Math.floor(x); };
const wy = (w: number, c: number) => 3 + w * 5 + Math.round(2 * Math.sin(c * (0.3 + 0.07 * (w % 3)) + w * 1.7));
const blocks: [number, number][] = [];
for (let w = 0; w < 8; w++) for (let k = 0; k < 2; k++) {
  const c = Math.floor(hh(w, k + 3) * 37);
  blocks.push([c, wy(w, c) - 3 + Math.floor(hh(k, w) * 3) * 2]);
}
const shift: Record<number, number> = {};
for (let r = 0; r < 40; r++) if (hh(r, 99) > 0.8) {
  const o = (hh(r, 7) > 0.5 ? 1 : -1) * (2 + Math.floor(hh(r, 5) * 5));
  shift[r] = o; if (r < 39) shift[r + 1] = o;
}
const bg = ['#1b2a5a', '#3a1d4f', '#0f3d3a', '#4a1626', '#1f3d1f', '#4a3216'];
const wv = ['#b02a54', '#c0601f', '#3450c0', '#148c8c', '#7a3aa0', '#b8902a', '#2a8a3e', '#a82a68'];
const pxAt = (c: number, r: number) => {
  for (const [bx, by] of blocks) if (c >= bx && c < bx + 2 && r >= by && r < by + 2) return '#f2ead8';
  for (let w = 0; w < 8; w++) { const y = wy(w, c); if ((r === y || r === y + 1) && hh(c, r) > 0.3) return wv[w]; }
  let i = Math.floor((Math.sin(c * 0.21 + r * 0.13) + Math.sin(r * 0.27 - c * 0.09) + 2) / 4 * 6);
  i = Math.max(0, Math.min(5, i));
  return bg[(i + (hh(c, r + 50) > 0.82 ? 1 : 0)) % 6];
};
const cells: { x: number; y: number; fill: string }[] = [];
for (let r = 0; r < 40; r++) for (let c = 0; c < 40; c++) {
  const o = shift[r] || 0;
  cells.push({ x: c * 4, y: r * 4, fill: pxAt(((c + o) % 40 + 40) % 40, r) });
}

export const GET: APIRoute = () => {
  const rects = cells.map((c) => `<rect x="${c.x}" y="${c.y}" width="3.2" height="3.2" fill="${c.fill}"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 159.2 159.2"><rect width="159.2" height="159.2" fill="#000"/>${rects}</svg>`;
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
};
