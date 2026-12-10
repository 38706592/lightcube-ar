// 光影立方 大螢幕中繼站（Cloudflare Worker + Durable Object）
// API：GET /api/wait?c=CODE（大螢幕等手機，最多 25 秒）・POST /api/send?c=CODE（手機送結果）・GET /api/stats（今天各人格人數）
// 只轉傳「人格、收集數」，不存任何個人資料。
const TYPES = ['spark', 'tower', 'fire', 'paint', 'eye', 'relay'];
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET,POST,OPTIONS', 'cache-control': 'no-store' };
const json = (code, o) => new Response(o === undefined ? null : JSON.stringify(o), { status: code, headers: { ...CORS, 'content-type': 'application/json' } });

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const u = new URL(req.url);
    if (!u.pathname.startsWith('/api/')) return json(404, { err: 'not found' });
    const hub = env.HUB.get(env.HUB.idFromName('hub'));
    return hub.fetch(req);
  },
};

export class Hub {
  constructor(state) { this.state = state; this.waiters = new Map(); this.held = new Map(); this.used = new Map(); }   // used：已經有人搶先掃到的 QR（一張 QR 只給第一個人）
  async fetch(req) {
    const u = new URL(req.url), c = (u.searchParams.get('c') || '').toUpperCase().slice(0, 12);
    const day = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);   // 台灣日期
    if (u.pathname === '/api/stats') return json(200, (await this.state.storage.get('s:' + day)) || {});
    if (u.pathname === '/api/wait') {
      if (!c) return json(400, { err: 'code' });
      const h = this.held.get(c); if (h && h.exp > Date.now()) { this.held.delete(c); return json(200, h.v); }
      return new Promise((resolve) => {
        const t = setTimeout(() => { if (this.waiters.get(c) === done) this.waiters.delete(c); resolve(json(204)); }, 25000);
        const done = (v) => { clearTimeout(t); resolve(json(200, v)); };
        this.waiters.set(c, done);
      });
    }
    if (u.pathname === '/api/send' && req.method === 'POST') {
      if (!c) return json(400, { err: 'code' });
      let v; try { v = await req.json(); } catch (e) { return json(400, { err: 'bad' }); }
      if (!TYPES.includes(v.type)) return json(400, { err: 'type' });
      const o = { type: v.type, n: Math.max(0, Math.min(99, +v.n || 0)), total: Math.max(0, Math.min(99, +v.total || 0)), lang: ['zh', 'en', 'ja'].includes(v.lang) ? v.lang : 'zh' };
      const now = Date.now(); for (const [k, e] of this.used) if (e < now) this.used.delete(k);
      if (this.used.has(c)) return json(409, { taken: 1 });   // 別人先掃到這張 QR：這支手機不算，等大螢幕出現新 QR 再掃
      this.used.set(c, now + 600000);
      const key = 's:' + day, s = (await this.state.storage.get(key)) || {}; s[o.type] = (s[o.type] || 0) + 1; await this.state.storage.put(key, s);
      const w = this.waiters.get(c); if (w) { this.waiters.delete(c); w(o); } else this.held.set(c, { v: o, exp: Date.now() + 120000 });
      return json(200, { ok: 1 });
    }
    return json(404, { err: 'not found' });
  }
}
