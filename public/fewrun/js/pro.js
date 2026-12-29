// The two V1 board games and the pros' network, in plain JavaScript. Same rules and inputs as v1rl/envs.py and v1rl/net.py.
export class Upkeep {
  constructor(u, komi = 6.5) { this.N = 9; this.P = 81; this.cap = 150; this.u = u; this.komi = komi; this.b = new Int8Array(81); this.turn = 1; this.passes = 0; this.t = 0; this.hist = []; this.last = -1; this.nb = nbrs(9); this.analyse(); }
  clone() { const c = Object.create(Upkeep.prototype); Object.assign(c, this); c.b = this.b.slice(); c.hist = this.hist.slice(); return c; }
  chain(b, p) { const c = b[p], st = [p], seen = new Set(st), lib = new Set(); for (let i = 0; i < st.length; i++) for (const q of this.nb[st[i]]) { if (!b[q]) lib.add(q); else if (b[q] === c && !seen.has(q)) { seen.add(q); st.push(q); } } return { st, lib: lib.size }; }
  need(s) { return this.u[Math.min(s, this.u.length - 1)]; }
  place(p) { // result of a placement: null if illegal
    if (this.b[p]) return null;
    const b = this.b.slice(), c = this.turn; b[p] = c; const dead = new Set();
    for (const q of this.nb[p]) if (b[q] === -c && !dead.has(q)) { const g = this.chain(b, q); if (g.lib < this.need(g.st.length)) g.st.forEach((x) => dead.add(x)); }
    dead.forEach((x) => { b[x] = 0; });
    const g = this.chain(b, p); if (g.lib < this.need(g.st.length)) return null;
    const key = b.join(''); return this.hist.includes(key) ? null : { b, key, cap: dead.size };
  }
  analyse() { this.moves = []; for (let p = 0; p < 81; p++) this.moves.push(this.place(p)); this.legal = [...this.moves.map((m) => !!m), true]; this.over = this.passes >= 2 || this.t >= this.cap; }
  play(a) { if (a === 81) this.passes++; else { const m = this.moves[a]; this.b = m.b; this.hist.push(m.key); this.passes = 0; } this.last = a; this.turn = -this.turn; this.t++; this.analyse(); }
  score() { const b = this.b, seen = new Uint8Array(81); let s = 0; for (let p = 0; p < 81; p++) { if (b[p]) { s += b[p]; continue; } if (seen[p]) continue; const st = [p]; seen[p] = 1; let w = 0, k = 0; for (let i = 0; i < st.length; i++) for (const q of this.nb[st[i]]) { if (b[q] > 0) k = 1; else if (b[q] < 0) w = 1; else if (!seen[q]) { seen[q] = 1; st.push(q); } } if (k && !w) s += st.length; if (w && !k) s -= st.length; } return s - this.komi; }
  winner() { return Math.sign(this.score()); }
  inputs() {
    const x = new Float32Array(9 * 81), c = this.turn;
    for (let p = 0; p < 81; p++) {
      if (this.b[p]) { const g = this.chain(this.b, p), m = g.lib - this.need(g.st.length), mine = this.b[p] === c ? 0 : 1; x[mine * 81 + p] = 1; x[(2 + mine) * 81 + p] = (Math.max(0, Math.min(4, m)) + 1) / 5; x[(4 + mine) * 81 + p] = m === 0 ? 1 : 0; }
      if (this.moves[p]) { x[6 * 81 + p] = 1; x[7 * 81 + p] = Math.min(6, this.moves[p].cap) / 6; }
    }
    if (this.last >= 0 && this.last < 81) x[8 * 81 + this.last] = 1;
    const g = []; for (let s = 1; s <= 16; s++) g.push(this.u[s] / 4); g.push((this.komi * -c) / 10, this.passes, this.t / this.cap, c);
    return { x, g: Float32Array.from(g) };
  }
}

export class Switch {
  constructor(sten) { this.N = 11; this.P = 121; this.sten = sten; this.b = new Int8Array(121); this.turn = 1; this.t = 0; this.last = -1; this.over = false;
    const R = (v) => { v = v < 0 ? -v - 1 : v; return v >= 11 ? 21 - v : v; }; this.V = []; for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) this.V.push(sten.map(([a, b]) => R(i + a) * 11 + R(j + b))); this.analyse(); }
  clone() { const c = Object.create(Switch.prototype); Object.assign(c, this); c.b = this.b.slice(); return c; }
  link(i, j) { const [x, y] = [i / 11 | 0, i % 11], [a, e] = [j / 11 | 0, j % 11], c = this.b[i]; if (!c || this.b[j] !== c) return false; return x === a || y === e || this.z[Math.min(x, a) * 10 + Math.min(y, e)] * c > 0; }
  flood(c, start) { const seen = new Uint8Array(121), st = []; for (let p = 0; p < 121; p++) if (this.b[p] === c && start(p)) { seen[p] = 1; st.push(p); } while (st.length) { const p = st.pop(), x = p / 11 | 0, y = p % 11; for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) { const a = x + dx, e = y + dy, q = a * 11 + e; if ((dx || dy) && a >= 0 && e >= 0 && a < 11 && e < 11 && !seen[q] && this.link(p, q)) { seen[q] = 1; st.push(q); } } } return seen; }
  analyse() { this.z = this.V.map((v) => v.reduce((s, p, k) => s + this.b[p] * this.sten[k][2], 0)); this.f = [this.flood(1, (p) => p < 11), this.flood(1, (p) => p >= 110), this.flood(-1, (p) => p % 11 === 0), this.flood(-1, (p) => p % 11 === 10)];
    const both = (a, b) => a.some((v, i) => v && b[i]); this.won = both(this.f[0], this.f[1]) ? 1 : both(this.f[2], this.f[3]) ? -1 : 0; this.legal = [...Array.from(this.b, (v) => !v), this.t === 1]; this.over = !!this.won || this.b.every((v) => v); }
  play(a) { if (a < 121) { this.b = this.b.slice(); this.b[a] = this.turn; this.turn = -this.turn; } this.last = a; this.t++; this.analyse(); }
  winner() { return this.won; }
  inputs() {
    const x = new Float32Array(10 * 121), c = this.turn, f = c > 0 ? this.f : [this.f[2], this.f[3], this.f[0], this.f[1]];
    for (let p = 0; p < 121; p++) { const r = p / 11 | 0, k = p % 11, ns = r === 0 || r === 10, we = k === 0 || k === 10; if (this.b[p]) x[(this.b[p] === c ? 0 : 1) * 121 + p] = 1; for (let i = 0; i < 4; i++) x[(2 + i) * 121 + p] = f[i][p];
      x[7 * 121 + p] = (c > 0 ? ns : we) ? 1 : 0; x[8 * 121 + p] = (c > 0 ? we : ns) ? 1 : 0; if (r < 10 && k < 10) x[9 * 121 + p] = (this.z[r * 10 + k] * c) / 3; }
    if (this.last >= 0 && this.last < 121) x[6 * 121 + this.last] = 1;
    const g = new Float32Array(39); this.sten.forEach(([a, b, s]) => { g[(a + 2) * 6 + b + 2] += s; }); g[36] = c; g[37] = this.t === 1 ? 1 : 0; g[38] = this.t / 121; return { x, g };
  }
}
function nbrs(N) { return Array.from({ length: N * N }, (_, p) => { const x = p / N | 0, y = p % N, r = []; if (x) r.push(p - N); if (x < N - 1) r.push(p + N); if (y) r.push(p - 1); if (y < N - 1) r.push(p + 1); return r; }); }

// ---- network ----
export function unpack(buf) { // [u32 header length][JSON header][int8 weights with one float scale per output row]
  const n = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), w = {}, body = buf.slice(4 + n);
  for (const t of h.tensors) { const rows = t.shape[0], len = t.shape.reduce((a, b) => a * b, 1), per = len / rows, sc = new Float32Array(body, t.at, rows), q = new Int8Array(body, t.at + 4 * rows, len), d = new Float32Array(len); for (let r = 0; r < rows; r++) for (let i = 0; i < per; i++) d[r * per + i] = q[r * per + i] * sc[r]; w[t.name] = { d, s: t.shape }; }
  return { cfg: h.cfg, info: h.info, w };
}
const lin = (W, B, v) => { const [o, n] = W.s, y = new Float32Array(o); for (let i = 0; i < o; i++) { let s = B.d[i]; for (let j = 0; j < n; j++) s += W.d[i * n + j] * v[j]; y[i] = s; } return y; };
const relu = (v) => { for (let i = 0; i < v.length; i++) if (v[i] < 0) v[i] = 0; return v; };
function gn(x, c, P, W, B) { const y = new Float32Array(x.length), g = c / 8, m = g * P; for (let k = 0; k < 8; k++) { let a = 0, b = 0; for (let i = k * m; i < (k + 1) * m; i++) { a += x[i]; b += x[i] * x[i]; } a /= m; const s = 1 / Math.sqrt(b / m - a * a + 1e-5); for (let ch = k * g; ch < (k + 1) * g; ch++) for (let p = 0; p < P; p++) y[ch * P + p] = (x[ch * P + p] - a) * s * W.d[ch] + B.d[ch]; } return y; }
function conv(x, N, W, B) { // 1x1 or 3x3 with zero padding
  const [o, c, k] = W.s, P = N * N, M = N + 2, y = new Float32Array(o * P);
  if (k === 1) { for (let a = 0; a < o; a++) { const at = a * P; y.fill(B.d[a], at, at + P); for (let i = 0; i < c; i++) { const w = W.d[a * c + i], xi = i * P; if (w) for (let p = 0; p < P; p++) y[at + p] += w * x[xi + p]; } } return y; }
  const pad = new Float32Array(c * M * M); for (let i = 0; i < c; i++) for (let r = 0; r < N; r++) pad.set(x.subarray(i * P + r * N, i * P + r * N + N), i * M * M + (r + 1) * M + 1);
  for (let a = 0; a < o; a++) { const at = a * P; y.fill(B.d[a], at, at + P); for (let i = 0; i < c; i++) { const w = (a * c + i) * 9, d = W.d, w0 = d[w], w1 = d[w + 1], w2 = d[w + 2], w3 = d[w + 3], w4 = d[w + 4], w5 = d[w + 5], w6 = d[w + 6], w7 = d[w + 7], w8 = d[w + 8], b = i * M * M;
    for (let r = 0; r < N; r++) { let u = b + r * M, e = at + r * N; for (let q = 0; q < N; q++, u++, e++) y[e] += w0 * pad[u] + w1 * pad[u + 1] + w2 * pad[u + 2] + w3 * pad[u + M] + w4 * pad[u + M + 1] + w5 * pad[u + M + 2] + w6 * pad[u + 2 * M] + w7 * pad[u + 2 * M + 1] + w8 * pad[u + 2 * M + 2]; } } }
  return y;
}
const pool = (x, c, P) => { const m = new Float32Array(2 * c); for (let i = 0; i < c; i++) { let s = 0, h = -Infinity; for (let p = 0; p < P; p++) { const v = x[i * P + p]; s += v; if (v > h) h = v; } m[i] = s / P; m[c + i] = h; } return m; };
const cat = (...a) => { const y = new Float32Array(a.reduce((s, v) => s + v.length, 0)); let k = 0; a.forEach((v) => { y.set(v, k); k += v.length; }); return y; };
export function forward(net, game) {
  const { w, cfg } = net, c = cfg.c, N = game.N, P = N * N, T = (n) => w[n], { x: x0, g: g0 } = game.inputs();
  let x = conv(x0, N, T('stem.weight'), T('stem.bias')); const g = relu(lin(T('g.2.weight'), T('g.2.bias'), relu(lin(T('g.0.weight'), T('g.0.bias'), g0))));
  for (let b = 0; b < cfg.b; b++) {
    const n = `blocks.${b}.`, W = (k) => [T(n + k + '.weight'), T(n + k + '.bias')];
    let y = conv(relu(gn(x, c, P, ...W('n1'))), N, ...W('c1')); const add = lin(...W('g'), cat(g, pool(y, c, P))); for (let i = 0; i < c; i++) for (let p = 0; p < P; p++) y[i * P + p] += add[i];
    y = conv(relu(gn(y, c, P, ...W('n2'))), N, ...W('c2')); for (let i = 0; i < x.length; i++) x[i] += y[i];
    if (cfg.sten) { // features travel along the voting stencil
      const p = conv(x, N, ...W('sten.a')), h = p.length / P, S = N - 1, sq = new Float32Array(h * P), out = new Float32Array(h * P), sg = game.sten.map((s) => s[2]);
      for (let i = 0; i < h; i++) for (let k = 0; k < S * S; k++) { let s = 0; for (let v = 0; v < 3; v++) s += sg[v] * p[i * P + game.V[k][v]]; sq[i * P + (k / S | 0) * N + (k % S)] = s; }
      const r = relu(conv(cat(sq, p), N, ...W('sten.b'))); for (let i = 0; i < h; i++) for (let k = 0; k < S * S; k++) for (let v = 0; v < 3; v++) out[i * P + game.V[k][v]] += sg[v] * r[i * P + (k / S | 0) * N + (k % S)];
      const z = conv(out, N, ...W('sten.o')); for (let i = 0; i < x.length; i++) x[i] += z[i];
    }
  }
  x = relu(gn(x, c, P, T('norm.weight'), T('norm.bias'))); const pl = cat(pool(x, c, P), g), pol = conv(x, N, T('pol.weight'), T('pol.bias')), pas = lin(T('pas.weight'), T('pas.bias'), pl)[0];
  const logits = Array.from(pol).concat(pas).map((v, i) => (game.legal[i] ? v : -Infinity)), v = Math.tanh(lin(T('val.2.weight'), T('val.2.bias'), relu(lin(T('val.0.weight'), T('val.0.bias'), pl)))[0]);
  return { logits, value: v };
}
export function choose(logits, temp = 0.25, rnd = Math.random) { const m = Math.max(...logits), e = logits.map((v) => Math.exp((v - m) / temp)); let r = rnd() * e.reduce((a, b) => a + b, 0); for (let i = 0; i < e.length; i++) { r -= e[i]; if (r <= 0 && e[i] > 0) return i; } return logits.indexOf(m); }
