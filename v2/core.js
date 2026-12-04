/* 共用：進度存檔、算人格、人格動畫、手機桌布、中繼站 */
import { TARGETS, TYPES, TYPE_ORDER, QUESTIONS, UNLOCK, RELAY } from './config.js?v=1204j';

const KEY = 'lightcube_v2';
export const need = () => Math.min(UNLOCK, TARGETS.length);
export function load() {
  let s; try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { s = {}; }
  s.got = s.got || {};            // id → { a: 選項編號, t: 時間 }
  for (const id of Object.keys(s.got)) if (!TARGETS.find((t) => t.id === id)) delete s.got[id];   // 已刪除的板子不算
  return s;
}
export const save = (s) => localStorage.setItem(KEY, JSON.stringify(s));
export const count = (s) => Object.keys(s.got).length;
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
    const sz = s * 0.55, w = sz * 0.866, h = sz * 0.5, base = cy + sz * 1.3 + bob;
    // 中間一柱 4 顆（最上面橘色），左右各一柱 2 顆在前面
    const pulse = (i) => 0.78 + 0.22 * Math.sin(t * 2.6 - i * 0.7);
    for (let r = 0; r < 4; r++) cubeOf(X, cx, base - h - r * sz - h, sz, r === 3 ? OR : r % 2 ? CR : BL, pulse(r));
    for (const sgn of [-1, 1]) for (let r = 0; r < 2; r++) cubeOf(X, cx + sgn * w, base - r * sz, sz, r ? CR : BL, pulse(r + 4));
    glow(X, cx, base - h - 4 * sz - h, R * 0.35, OR, 0.5 + 0.3 * Math.sin(t * 3));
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

/* ---------- 手機桌布 1080×2340 ---------- */
export async function wallpaper(s, type) {
  // 跟官網同一套：墨黑底、細格線、同心細環、錯位大字、等寬英文小標
  const W = 1080, H = 2340, c = document.createElement('canvas'); c.width = W; c.height = H; const X = c.getContext('2d');
  const F = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif', G = '"Space Grotesk",' + F, M = '"Space Mono",Consolas,monospace';
  try { await Promise.all(['900 170px "Noto Sans TC"', '700 40px "Space Grotesk"', '400 28px "Space Mono"'].map((f) => document.fonts.load(f))); } catch (e) {}
  await document.fonts.ready;
  const T = TYPES[type], n = count(s), N = TARGETS.length, all = n >= N, L = 90, pad2 = (v) => String(v).padStart(2, '0');
  X.fillStyle = '#0b0c10'; X.fillRect(0, 0, W, H);
  let g = X.createRadialGradient(W * 0.8, H * 0.12, 0, W * 0.8, H * 0.12, H * 0.7); g.addColorStop(0, '#1a1f2b'); g.addColorStop(1, 'rgba(11,12,16,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  for (let y = 0; y < H * 0.62; y += 60) { X.fillStyle = `rgba(79,143,220,${0.08 * (1 - y / (H * 0.62))})`; X.fillRect(0, y, W, 2); }
  for (let x = 0; x < W; x += 60) { g = X.createLinearGradient(0, 0, 0, H * 0.62); g.addColorStop(0, 'rgba(79,143,220,.08)'); g.addColorStop(1, 'rgba(79,143,220,0)'); X.fillStyle = g; X.fillRect(x, 0, 2, H * 0.62); }
  X.lineWidth = 2; for (let k = 1; k < 40; k++) { X.strokeStyle = `rgba(244,242,236,${0.08 * (1 - k / 40)})`; X.beginPath(); X.arc(W * 0.86, H * 0.1, k * 26, 0, 7); X.stroke(); }
  // 小標
  X.textAlign = 'left'; X.font = `400 26px ${M}`; X.fillStyle = OR; X.fillText('LIGHT CUBE', L, 830); X.fillStyle = '#8c919c'; X.fillText(' / MY CUBE TYPE', L + X.measureText('LIGHT CUBE').width, 830);
  X.textAlign = 'right'; X.fillStyle = '#4f8fdc'; X.fillText('NO.' + pad2(TYPE_ORDER.indexOf(type) + 1) + ' / 06', W - L, 830);
  X.fillStyle = 'rgba(244,242,236,.9)'; X.fillRect(L, 860, W - 2 * L, 3);
  // 人格圖
  const was = FLAT; FLAT = true; drawType(X, type, 1.7, W / 2, 1180, 330); FLAT = was;
  // 角色標籤＋大字
  X.textAlign = 'left'; X.font = `900 40px ${F}`; const rw = X.measureText(T.role).width + 44;
  X.fillStyle = BL; X.fillRect(L, 1480, rw, 62); X.fillStyle = '#F4F2EC'; X.fillText(T.role, L + 22, 1525);
  X.font = `900 170px ${F}`; const ny = 1720;
  X.fillStyle = BL; X.fillText(T.name, L + 7, ny + 5); X.fillStyle = OR; X.fillText(T.name, L - 8, ny - 5); X.fillStyle = '#F4F2EC'; X.fillText(T.name, L, ny);
  X.font = `700 44px ${F}`; X.fillStyle = 'rgba(244,242,236,.88)'; X.fillText('「' + T.line + '」', L - 20, 1830);
  // 收集格
  X.fillStyle = 'rgba(244,242,236,.14)'; X.fillRect(L, 1920, W - 2 * L, 2);
  const gw = (W - 2 * L - (N - 1) * 10) / N; TARGETS.forEach((tg, i) => { X.fillStyle = s.got[tg.id] ? (all ? '#FFD27A' : OR) : 'rgba(244,242,236,.12)'; X.fillRect(L + i * (gw + 10), 1965, gw, gw); });
  X.font = `400 26px ${M}`; X.fillStyle = '#8c919c'; X.fillText('COLLECTED', L, 2070); X.textAlign = 'right'; X.font = `700 40px ${G}`; X.fillStyle = all ? '#FFD27A' : '#F4F2EC'; X.fillText(pad2(n) + ' / ' + pad2(N), W - L, 2074);
  // 底部
  X.fillStyle = 'rgba(244,242,236,.14)'; X.fillRect(L, 2130, W - 2 * L, 2);
  X.textAlign = 'left'; X.font = `900 34px ${F}`; X.fillStyle = '#F4F2EC'; X.fillText('光影立方', L, 2195);
  X.font = `400 22px ${M}`; X.fillStyle = '#8c919c'; X.fillText('2026.12.05 – 12.19', L, 2240);
  X.textAlign = 'right'; X.font = `700 26px ${F}`; X.fillStyle = '#c9ccd3'; X.fillText('治平高中 · 跆拳道館', W - L, 2195);
  X.font = `400 22px ${M}`; X.fillStyle = all ? '#FFD27A' : '#8c919c'; X.fillText(all ? 'COMPLETE · GOLD EDITION' : 'EVERY CUBE IS A PIXEL OF LIGHT.', W - L, 2240);
  if (all) { X.strokeStyle = '#FFD27A'; X.lineWidth = 6; X.strokeRect(36, 36, W - 72, H - 72); }
  return c.toDataURL('image/png');
}

/* ---------- 中繼站 ---------- */
const API = (p) => (RELAY || '') + '/api/' + p;
export async function sendToScreen(code, s) {
  const type = resultType(s); if (!type) throw new Error('locked');
  const body = { type, n: count(s), total: TARGETS.length, sc: scores(s) };
  const r = await fetch(API('send?c=' + encodeURIComponent(code)), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error('send ' + r.status); return body;
}
export async function waitForPhone(code, signal) {
  const r = await fetch(API('wait?c=' + encodeURIComponent(code)), { signal, cache: 'no-store' });
  if (r.status === 200) return r.json(); return null;
}
export async function getStats() { try { const r = await fetch(API('stats'), { cache: 'no-store' }); return r.ok ? r.json() : null; } catch (e) { return null; } }
