/* 共用：進度存檔、算人格、人格動畫、手機桌布、中繼站 */
import { TARGETS, TYPES, TYPE_ORDER, QUESTIONS, UNLOCK, RELAY } from './config.js?v=1210a';
import { LANG, t as tr } from './i18n.js?v=1210a';

const KEY = 'lightcube_v2';
export const need = () => Math.min(UNLOCK, TARGETS.length);
export function load() {
  let s; try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { s = {}; }
  // 開幕前（測試期間）留下的進度，12/5 00:00（台灣時間）以後第一次打開會自動清空，只清一次
  const OPEN = Date.parse('2026-12-05T00:00:00+08:00');
  if (s.since == null) s.since = s.got && Object.keys(s.got).length ? 0 : Date.now();
  if (Date.now() >= OPEN && s.since < OPEN) s = { since: Date.now() };
  s.got = s.got || {};            // id → { a: 選項編號, t: 時間 }
  for (const id of Object.keys(s.got)) if (!TARGETS.find((t) => t.id === id)) delete s.got[id];   // 已刪除的板子不算
  return s;
}
export const save = (s) => localStorage.setItem(KEY, JSON.stringify(s));
export const count = (s) => TARGETS.filter((t) => s.got[t.id]).length;   // 只算目前圖鑑裡還有的
export function scores(s) {
  const sc = Object.fromEntries(TYPE_ORDER.map((k) => [k, 0]));
  for (const [id, g] of Object.entries(s.got)) {
    const T = TARGETS.find((t) => t.id === id); if (!T || g.a == null) continue;
    const opt = QUESTIONS[T.q] && QUESTIONS[T.q].a[g.a]; if (opt) sc[opt[1]] += 1;
  }
  return sc;
}
export function resultType(s) {
  if (count(s) < need()) return null;
  const sc = scores(s); let best = null, bv = -1, last = {};
  // 同分時，最近一次選到的人格優先
  Object.entries(s.got).sort((a, b) => a[1].t - b[1].t).forEach(([id, g]) => { const T = TARGETS.find((t) => t.id === id); const o = QUESTIONS[T.q].a[g.a]; if (o) last[o[1]] = g.t; });
  for (const k of TYPE_ORDER) { const v = sc[k] + (last[k] || 0) * 1e-15; if (v > bv) { bv = v; best = k; } }
  return best;
}

/* ---------- 人格動畫（canvas，phone / screen / 桌布共用） ---------- */
const OR = '#FF9505', BL = '#2660A4', CR = '#F3F2ED';
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
function rgba(h, a) { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
function shade(h, k) { const n = parseInt(h.slice(1), 16), f = (v) => Math.round(cl(v * k, 0, 255)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }
function glow(X, x, y, r, c, a = 1) { if (a <= 0) return; const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(c, a)); g.addColorStop(0.3, rgba(c, a * 0.4)); g.addColorStop(1, rgba(c, 0)); X.fillStyle = g; X.fillRect(x - r, y - r, 2 * r, 2 * r); }
/* 等角方塊：中心 (x,y)、邊長 s */
function iso(X, x, y, s, top, left, right, line = 'rgba(0,0,0,.85)', lw) {
  const h = s * 0.5, w = s * 0.866;
  X.lineJoin = 'round'; X.lineWidth = lw || Math.max(1.5, s * 0.04); X.strokeStyle = line;
  const P = (pts, c) => { X.beginPath(); pts.forEach(([a, b], i) => (i ? X.lineTo(a, b) : X.moveTo(a, b))); X.closePath(); X.fillStyle = c; X.fill(); X.stroke(); };
  P([[x, y - s], [x + w, y - h], [x, y], [x - w, y - h]], top);
  P([[x - w, y - h], [x, y], [x, y + s], [x - w, y + h]], left);
  P([[x + w, y - h], [x, y], [x, y + s], [x + w, y + h]], right);
}
function cubeOf(X, x, y, s, col, k = 1) { iso(X, x, y, s, shade(col, 1.12 * k), shade(col, 0.78 * k), shade(col, 0.5 * k)); }
function stripes(X, x, y, s, a) { X.save(); X.beginPath(); const w = s * 0.866; X.moveTo(x - w, y - s * 0.5); X.lineTo(x, y); X.lineTo(x, y + s); X.lineTo(x - w, y + s * 0.5); X.closePath(); X.clip(); X.fillStyle = `rgba(0,0,0,${a})`; for (let k = -s; k < s * 2; k += s / 5) X.fillRect(x - w, y - s + k, w, s / 12); X.restore(); }

/* 印刷品同款的等角方塊：墨線、斜線／條紋，配色跟展板一樣 */
const INK = '#16171B', PT = [OR, INK, BL], PB = [BL, '#F4F2EC', OR], PW = ['#FFFFFF', OR, INK];
function pcube(X, x, y, s, cols, pats = [], line = INK) {   // (x,y) = 頂面前角
  const w = s * 0.866, h = s * 0.5, F = [[[x, y - s], [x + w, y - h], [x, y], [x - w, y - h]], [[x - w, y - h], [x, y], [x, y + s], [x - w, y + h]], [[x + w, y - h], [x, y], [x, y + s], [x + w, y + h]]];
  X.lineJoin = 'round';
  F.forEach((f, i) => { X.beginPath(); f.forEach(([a, b], k) => (k ? X.lineTo(a, b) : X.moveTo(a, b))); X.closePath(); X.fillStyle = cols[i]; X.fill();
    if (pats[i]) { X.save(); X.clip(); X.strokeStyle = INK; X.lineWidth = s * 0.05; for (let k = -2 * s; k < 2 * s; k += s * 0.16) { X.beginPath(); if (pats[i] === 's') { X.moveTo(x - 2 * s, y + k); X.lineTo(x + 2 * s, y + k); } else { X.moveTo(x + k, y - 2 * s); X.lineTo(x + k + 2 * s, y + 2 * s); } X.stroke(); } X.restore();
      X.beginPath(); f.forEach(([a, b], k) => (k ? X.lineTo(a, b) : X.moveTo(a, b))); X.closePath(); }
    X.strokeStyle = line; X.lineWidth = Math.max(1.2, s * 0.045); X.stroke(); });
}
// 展覽主視覺的 10 顆方塊金字塔（跟海報、閃電「空」同一組）；lift(i) = 每顆往上浮的量
const PYR = [[0, 0, 0, PT, [0, 's']], [1, 0, 0, PB, [0, 0, 'h']], [0, 1, 0, PW], [2, 0, 0, PW, [0, 0, 'h']], [0, 2, 0, PB, [0, 's']], [1, 1, 0, PT], [0, 0, 1, PW], [1, 0, 1, PT], [0, 1, 1, PB, [0, 's']], [0, 0, 2, PT]];
function pyramid(X, cx, cy, sz, lift = () => 0, line) {
  const w = sz * 0.866, h = sz * 0.5, by = cy + sz * 0.5;   // 讓整座塔的視覺中心落在 (cx,cy)
  PYR.map((c, i) => [c, i]).sort((p, q) => (p[0][0] + p[0][1] + p[0][2]) - (q[0][0] + q[0][1] + q[0][2])).forEach(([[a, b, c, cols, pats], i]) =>
    pcube(X, cx + (a - b) * w, by + (a + b + 2) * h - (c + 1) * sz + h * 0 - lift(i, c), sz, cols, pats, line));
}
export { pyramid, pcube, PT, PB, PW };

/* drawType：在 (cx,cy) 畫人格的動畫主角，R = 大小，t = 秒 */
let FLAT = false;
export function setFlat(v) { FLAT = !!v; }   // 手機圖鑑：不畫外圈光暈，跟官網一樣平面
export function drawType(X, type, t, cx, cy, R) {
  const T = TYPES[type]; const s = R * 0.42;
  X.save();
  if (!FLAT) {
    glow(X, cx, cy, R * 1.6, T.color, 0.22 + 0.06 * Math.sin(t * 2));
    // 背景同心圓
    X.strokeStyle = rgba(T.color, 0.12); X.lineWidth = Math.max(1, R * 0.006);
    for (let k = 1; k <= 7; k++) { X.beginPath(); X.arc(cx, cy, R * (0.3 + k * 0.17) + Math.sin(t * 1.2 + k) * R * 0.01, 0, 7); X.stroke(); }
  }
  const bob = Math.sin(t * 1.6) * R * 0.03;
  if (type === 'spark') {
    cubeOf(X, cx, cy + s * 0.2 + bob, s, BL, 0.9); stripes(X, cx, cy + s * 0.2 + bob, s, 0.25);
    for (let k = 14; k >= 0; k--) { const tt = t - k * 0.04, a = tt * 2.1; const x = cx + Math.cos(a) * R * 0.78, y = cy + Math.sin(a * 1.3) * R * 0.45 - R * 0.1; glow(X, x, y, R * (0.12 - k * 0.006), OR, 0.7 * (1 - k / 15)); }
    const a = t * 2.1; const px = cx + Math.cos(a) * R * 0.78, py = cy + Math.sin(a * 1.3) * R * 0.45 - R * 0.1; glow(X, px, py, R * 0.32, OR, 0.6); glow(X, px, py, R * 0.08, '#FFFFFF', 1);
  } else if (type === 'tower') {
    // 守護者：展覽主視覺的方塊金字塔，一層層呼吸；塔頂亮著，燈塔光束慢慢掃過
    const sz = s * 0.62, top = cy - sz * 2 + bob;
    const sw = Math.sin(t * 0.8), a0 = -Math.PI / 2 + sw * 0.9;
    X.save(); X.globalCompositeOperation = 'lighter';
    for (const [spread, al] of [[0.22, 0.16], [0.11, 0.22]]) { const g = X.createRadialGradient(cx, top, 0, cx, top, R * 1.5); g.addColorStop(0, rgba(OR, al)); g.addColorStop(1, rgba(OR, 0));
      X.fillStyle = g; X.beginPath(); X.moveTo(cx, top); X.arc(cx, top, R * 1.5, a0 - spread, a0 + spread); X.closePath(); X.fill(); }
    X.restore();
    for (let k = 0; k < 3; k++) { const ph = (t * 0.45 + k / 3) % 1; X.strokeStyle = rgba(OR, 0.5 * (1 - ph)); X.lineWidth = Math.max(1, R * 0.008); X.beginPath(); X.ellipse(cx, cy + sz * 2.3, R * (0.25 + ph * 0.75), R * (0.25 + ph * 0.75) * 0.5, 0, 0, 7); X.stroke(); }
    pyramid(X, cx, cy + bob, sz, (i, c) => (Math.max(0, Math.sin(t * 2.2 - c * 0.9)) ** 2) * sz * 0.12 * (c + 1));
    glow(X, cx, top, R * 0.32, OR, 0.45 + 0.25 * Math.sin(t * 3)); glow(X, cx, top, R * 0.05, '#FFFFFF', 0.9);
  } else if (type === 'fire') {
    cubeOf(X, cx, cy + s * 0.55, s * 0.8, OR, 0.95);
    for (let b = 0; b < 3; b++) { const ph = ((t * 0.55 + b / 3) % 1), bx = cx + (rnd(b + Math.floor(t * 0.55 + b / 3)) - 0.5) * R * 0.9, by = cy - R * 0.45 + (rnd(b * 7 + Math.floor(t * 0.55 + b / 3)) - 0.5) * R * 0.4;
      for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2, v = R * 0.5 * (1 - Math.pow(1 - ph, 3)); glow(X, bx + Math.cos(a) * v, by + Math.sin(a) * v + ph * ph * R * 0.15, R * 0.06, [OR, '#FFD27A', '#FF5A4A'][(i + b) % 3], (1 - ph) * 0.95); }
      glow(X, bx, by, R * 0.5, '#FFD27A', cl(0.4 - ph) * 1.2); }
  } else if (type === 'paint') {
    cubeOf(X, cx, cy + bob, s, CR, 1);
    const cols = ['#E0457B', '#4FD1E8', OR, '#7B5BD6', '#3FBF7F'];
    for (let i = 0; i < 9; i++) { const ph = (t * 0.35 + rnd(i)) % 1, x = cx + (rnd(i + 3) - 0.5) * s * 1.6, y0 = cy - s * 0.9 + bob, len = s * (0.3 + 1.4 * ph);
      X.fillStyle = rgba(cols[i % 5], 0.9 * (1 - Math.max(0, ph - 0.8) * 5)); X.beginPath(); X.roundRect(x - s * 0.05, y0, s * 0.1, len, s * 0.05); X.fill();
      X.beginPath(); X.arc(x, y0 + len, s * 0.075, 0, 7); X.fill(); }
    X.globalAlpha = 0.85; iso(X, cx, cy + bob, s, 'rgba(0,0,0,0)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.9)'); X.globalAlpha = 1;
  } else if (type === 'eye') {
    const open = 0.55 + 0.45 * Math.max(0, Math.sin(t * 0.9)) ** 0.3, W = R * 0.95, H = R * 0.48 * open;
    X.font = `700 ${Math.round(R * 0.07)}px Consolas,monospace`; X.textAlign = 'center';
    const GL = '01<>{}[]=;#ABCDEF';
    for (let i = 0; i < 26; i++) for (let j = 0; j < 14; j++) { const x = cx - W + (i + 0.5) * (2 * W / 26), y = cy - R * 0.55 + j * R * 0.08 + ((t * 30 + i * 13) % (R * 0.08));
      const dx = (x - cx) / W, hh = Math.sin(((dx + 1) / 2) * Math.PI) * H, dy = Math.abs(y - cy), d = Math.hypot(x - cx, y - cy);
      if (Math.abs(dx) >= 1 || dy > hh + R * 0.04) continue;
      X.fillStyle = d < R * 0.1 ? '#000' : d < R * 0.24 ? rgba(OR, 0.95) : Math.abs(dy - hh) < R * 0.05 ? rgba(CR, 0.95) : rgba('#4FD1E8', 0.6);
      X.fillText(GL[Math.floor(rnd(i * 31 + j + Math.floor(t * 6)) * GL.length)], x, y); }
    glow(X, cx, cy, R * 0.3, '#4FD1E8', 0.3); glow(X, cx + R * 0.05, cy - R * 0.05, R * 0.04, '#FFFFFF', 0.9 * open);
  } else if (type === 'relay') {
    const P = [[-0.75, 0.35], [-0.38, 0.1], [0, -0.15], [0.38, 0.1], [0.75, 0.35]];
    const hop = 0.65, k = t / hop, i = Math.floor(k) % 8, f = k - Math.floor(k), seq = [0, 1, 2, 3, 4, 3, 2, 1], a = P[seq[i]], b = P[seq[(i + 1) % 8]];
    P.forEach(([dx, dy], j) => { const lit = j === seq[(i + 1) % 8] ? f : j === seq[i] ? 1 - f : 0; cubeOf(X, cx + dx * R, cy + dy * R + s * 0.25, s * (j === 2 ? 0.62 : 0.45), j === 2 ? OR : lit > 0.3 ? '#8DB0E0' : BL, 0.6 + 0.6 * lit); });
    const x = cx + (a[0] + (b[0] - a[0]) * f) * R, y = cy + (a[1] + (b[1] - a[1]) * f) * R - Math.sin(f * Math.PI) * R * 0.4 - s * 0.25;
    for (let q = 10; q >= 0; q--) { const ff = Math.max(0, f - q * 0.03); glow(X, cx + (a[0] + (b[0] - a[0]) * ff) * R, cy + (a[1] + (b[1] - a[1]) * ff) * R - Math.sin(ff * Math.PI) * R * 0.4 - s * 0.25, R * 0.09, '#8DB0E0', 0.5 * (1 - q / 11)); }
    glow(X, x, y, R * 0.28, OR, 0.6); glow(X, x, y, R * 0.06, '#FFFFFF', 1);
  }
  X.restore();
}

/* 背景光點 */
export function drawBg(X, W, H, t, col = OR) {
  X.fillStyle = '#0D0E12'; X.fillRect(0, 0, W, H);
  const g = X.createRadialGradient(W / 2, H * 0.4, 10, W / 2, H * 0.4, Math.max(W, H) * 0.8); g.addColorStop(0, 'rgba(38,96,164,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  const n = Math.round((W * H) / 22000);
  for (let i = 0; i < n; i++) { const y = (((rnd(i) * H - t * (10 + rnd(i + 9) * 24)) % H) + H) % H, x = rnd(i + 50) * W + Math.sin(t * 0.4 + i) * 10; glow(X, x, y, 4 + rnd(i + 7) * 6, rnd(i + 2) < 0.6 ? '#FFAA3C' : '#8DB0E0', 0.2 + 0.12 * Math.sin(t * 1.3 + i)); }
}

/* ---------- 手機桌布 1080×2340：大家同一款展覽主視覺，下面一小條是自己的方塊 ---------- */
export async function wallpaper(s, type) {
  const W = 1080, H = 2340, c = document.createElement('canvas'); c.width = W; c.height = H; const X = c.getContext('2d');
  const F = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif', G = '"Space Grotesk",' + F, M = '"Space Mono",Consolas,monospace';
  try { await Promise.all(['900 170px "Noto Sans TC"', '700 40px "Space Grotesk"', '400 28px "Space Mono"', '700 28px "Space Mono"'].map((f) => document.fonts.load(f))); } catch (e) {}
  await document.fonts.ready;
  const T = TYPES[type], n = count(s), N = TARGETS.length, all = n >= N, pad2 = (v) => String(v).padStart(2, '0');
  const ACC = all ? '#FFD27A' : OR, LINE = all ? 'rgba(255,210,122,.75)' : 'rgba(244,242,236,.55)', CX = W / 2, CY = 1180;
  // 底：墨黑＋細格線＋中心藍光
  X.fillStyle = '#0b0c10'; X.fillRect(0, 0, W, H);
  let g = X.createRadialGradient(CX, CY, 0, CX, CY, 1100); g.addColorStop(0, 'rgba(38,96,164,.30)'); g.addColorStop(0.5, 'rgba(38,96,164,.08)'); g.addColorStop(1, 'rgba(11,12,16,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  X.fillStyle = 'rgba(141,176,224,.06)'; for (let x = 60; x < W; x += 60) X.fillRect(x, 0, 1.5, H); for (let y = 60; y < H; y += 60) X.fillRect(0, y, W, 1.5);
  // 同心細環（海報同款）
  X.lineWidth = 1.6; for (let k = 1; k < 34; k++) { X.strokeStyle = `rgba(244,242,236,${0.11 * (1 - k / 34)})`; X.beginPath(); X.arc(CX, CY - 60, 70 + k * 24, 0, 7); X.stroke(); }
  // 半色調網點（右上，X 展架同款）
  for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) { const r = 6.5 * (1 - (i + j) / 17); if (r < 1) continue; X.fillStyle = (i * 3 + j) % 7 === 2 ? OR : '#4f8fdc'; X.beginPath(); X.arc(W - 120 - i * 22, 250 + j * 22, r, 0, 7); X.fill(); }
  // 塔頂光束＋光暈
  const sz = 150, top = CY - sz * 2;
  X.save(); X.globalCompositeOperation = 'lighter';
  for (const [sp, al] of [[0.5, 0.10], [0.26, 0.16], [0.1, 0.22]]) { g = X.createRadialGradient(CX, top, 0, CX, top, 1300); g.addColorStop(0, rgba(OR, al)); g.addColorStop(1, rgba(OR, 0)); X.fillStyle = g; X.beginPath(); X.moveTo(CX, top); X.arc(CX, top, 1300, -Math.PI / 2 - sp, -Math.PI / 2 + sp); X.closePath(); X.fill(); }
  X.restore();
  // 地面等角格
  X.save(); X.beginPath(); X.rect(60, CY + 60, W - 120, 560); X.clip(); const gw = sz * 0.866, gh = sz * 0.5, oy = CY + sz * 0.5, GP = (p, q) => [CX + (p - q) * gw, oy + (p + q) * gh];
  for (let k = -3; k <= 6; k++) { X.strokeStyle = `rgba(79,143,220,${Math.max(0.05, 0.34 - Math.abs(k - 1.5) * 0.06)})`; X.lineWidth = 2;
    X.beginPath(); X.moveTo(...GP(k, -3)); X.lineTo(...GP(k, 7)); X.stroke(); X.beginPath(); X.moveTo(...GP(-3, k)); X.lineTo(...GP(7, k)); X.stroke(); }
  X.restore();
  // 主角：金字塔（印刷品配色、墨線）＋飄散的小方塊
  pyramid(X, CX, CY, sz);
  glow(X, CX, top, 130, OR, 0.55); glow(X, CX, top, 22, '#FFFFFF', 0.95);
  [[200, 640, 34, PB], [880, 860, 46, PT], [170, 1010, 26, PW], [930, 600, 22, PB], [150, 1310, 26, PB], [945, 1270, 32, PW]].forEach(([x, y, z, cols]) => pcube(X, x, y, z, cols));
  // 框（X 展架同款：細線＋八個小方框）
  X.strokeStyle = LINE; X.lineWidth = 2.4; X.strokeRect(48, 48, W - 96, H - 96);
  for (const [a, b] of [[48, 48], [W / 2, 48], [W - 48, 48], [48, H / 2], [W - 48, H / 2], [48, H - 48], [W / 2, H - 48], [W - 48, H - 48]]) { X.fillStyle = '#0b0c10'; X.fillRect(a - 11, b - 11, 22, 22); X.strokeRect(a - 11, b - 11, 22, 22); }
  // 上方小字（時鐘區留白）
  X.font = `700 26px ${M}`; X.textAlign = 'left'; X.fillStyle = '#F4F2EC'; X.fillText('LIGHT CUBE', 96, 130); X.textAlign = 'right'; X.fillStyle = '#8c919c'; X.fillText('2026.12.05 — 12.19', W - 96, 130);
  // 標題（錯位重印）
  const ty = 1790; X.textAlign = 'center'; X.font = `900 168px ${F}`; const o = 7;
  X.fillStyle = OR; X.fillText('光影立方', CX - o, ty - o); X.fillStyle = BL; X.fillText('光影立方', CX + o, ty + o); X.fillStyle = '#F4F2EC'; X.fillText('光影立方', CX, ty);
  X.font = `700 26px ${M}`; X.fillStyle = ACC; const en = 'PROJECTION MAPPING EXHIBITION'; let wsum = 0; for (const ch of en) wsum += X.measureText(ch).width + 6; let ex = CX - wsum / 2; X.textAlign = 'left'; for (const ch of en) { X.fillText(ch, ex, ty + 70); ex += X.measureText(ch).width + 6; }
  // 我的方塊條
  const py = 1950; X.fillStyle = 'rgba(244,242,236,.18)'; X.fillRect(96, py, W - 192, 2);
  X.font = `400 24px ${M}`; X.fillStyle = '#8c919c'; X.textAlign = 'left'; X.fillText('MY CUBE', 96, py + 56);
  X.font = `900 50px ${F}`; X.fillStyle = T.color === CR ? '#F4F2EC' : T.color; X.fillText(T.name, 96, py + 122);
  const nw = X.measureText(T.name).width; X.font = `700 28px ${F}`; X.fillStyle = '#8c919c'; X.fillText('・' + T.role, 96 + nw + 8, py + 120);
  X.textAlign = 'right'; X.font = `400 24px ${M}`; X.fillStyle = '#8c919c'; X.fillText(all ? 'COMPLETE' : 'COLLECTED', W - 96, py + 56);
  X.font = `700 54px ${G}`; X.fillStyle = ACC; X.fillText(pad2(n) + ' / ' + pad2(N), W - 96, py + 122);
  const cw = (W - 192 - (N - 1) * 8) / N; TARGETS.forEach((tg, i) => { X.fillStyle = s.got[tg.id] ? ACC : 'rgba(244,242,236,.12)'; X.fillRect(96 + i * (cw + 8), py + 158, cw, 12); });
  X.textAlign = 'center'; X.font = `400 22px ${M}`; X.fillStyle = '#6c717c'; X.fillText(tr('wpFoot'), CX, H - 92);
  return c.toDataURL('image/png');
}

/* ---------- 中繼站 ---------- */
const API = (p) => ((/^(localhost|127\.)/.test(location.hostname) ? '' : RELAY) || '') + '/api/' + p;   // 本機測試用 v2_server.cjs 的 /api
export async function sendToScreen(code, s) {
  const type = resultType(s); if (!type) throw new Error('locked');
  const body = { type, n: count(s), total: TARGETS.length, sc: scores(s), lang: LANG };
  const r = await fetch(API('send?c=' + encodeURIComponent(code)), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (r.status === 409) { const e = new Error('taken'); e.taken = 1; throw e; }   // 別人先掃到了
  if (!r.ok) throw new Error('send ' + r.status); return body;
}
export async function waitForPhone(code, signal) {
  const r = await fetch(API('wait?c=' + encodeURIComponent(code)), { signal, cache: 'no-store' });
  if (r.status === 200) return r.json(); return null;
}
export async function getStats() { try { const r = await fetch(API('stats'), { cache: 'no-store' }); return r.ok ? r.json() : null; } catch (e) { return null; } }

/* ---------- 網站更新時自動重新整理 ----------
   每次推版：把 version.txt 改成新的版本字（跟 ?v= 一樣）。頁面定時去讀 version.txt，
   跟自己的版本不一樣、而且 canReload() 說現在沒在忙，就換成新網址重新載入（避開快取）。
   同一個新版本最多自動重載 2 次，避免 CDN 還沒更新時一直重整。 */
export function watchVersion(build, canReload, every = 60000) {
  const vurl = new URL('./version.txt', import.meta.url).href.split('?')[0];
  let want = '';
  const go = () => {
    const k = 'lc_reload_' + location.pathname + want, n = +(sessionStorage.getItem(k) || 0);
    if (n >= 2) return; sessionStorage.setItem(k, n + 1);
    const u = new URL(location.href); u.searchParams.set('_r', want); location.replace(u.href);
  };
  const check = async () => {
    try {
      if (!want) { const r = await fetch(vurl + '?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return; const v = (await r.text()).trim(); if (/^[\w.-]{2,20}$/.test(v) && v !== build) want = v; }
      if (want && canReload()) go();
    } catch (e) {}
  };
  setTimeout(check, 3000); setInterval(check, every);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
  return check;
}
