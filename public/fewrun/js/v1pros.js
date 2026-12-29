// "Playing with pros" on the V1 page: how the pros were made, what a learner gains from them, and a board to play them.
import { mountPlay } from './play.js';
const NS = 'http://www.w3.org/2000/svg';
const h = (tag, a = {}, ...k) => { const n = document.createElement(tag); for (const [x, v] of Object.entries(a)) if (v != null) n.setAttribute(x, v); n.append(...k.filter((v) => v != null)); return n; };
const s = (tag, a, txt) => { const n = document.createElementNS(NS, tag); for (const [x, v] of Object.entries(a)) n.setAttribute(x, v); if (txt != null) n.textContent = txt; return n; };
const num = (v) => (Math.round(v) || 0).toLocaleString('en-US'), short = (v) => (v >= 1e9 ? `${v / 1e9}B` : v >= 1e6 ? `${Math.round(v / 1e6)}M` : v >= 1e3 ? `${v / 1e3}K` : `${v}`);
const GAME = { upkeep: 'Upkeep', switch: 'Switch Crossing' }, WS = [['upkeep', 'A'], ['upkeep', 'B'], ['switch', 'A'], ['switch', 'B']];
const legend = (items) => h('div', { class: 'legend' }, ...items.map(([c, name]) => h('span', {}, h('i', { class: 'line', style: `--c:${c}` }), name)));

function panel({ title, xs, lines, y0, y1, ticks, tip }) { // xs: positions 0..1 with labels
  const W = 280, H = 230, L = 44, R = 8, T = 10, B = 28, v = s('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', role: 'img', 'aria-label': title });
  const X = (u) => L + u * (W - L - R), Y = (e) => T + (1 - (e - y0) / (y1 - y0)) * (H - T - B);
  ticks.forEach((e) => v.append(s('line', { x1: L, x2: W - R, y1: Y(e), y2: Y(e), class: 'g' }), s('text', { x: L - 7, y: Y(e) + 4, 'text-anchor': 'end', class: 'ax' }, num(e))));
  xs.forEach(([u, label]) => v.append(s('text', { x: X(u), y: H - 8, 'text-anchor': u < 0.02 ? 'start' : u > 0.98 ? 'end' : 'middle', class: 'ax' }, label)));
  for (const l of lines) {
    const d = l.pts.map(([u, e], i) => `${i ? 'L' : 'M'}${X(u).toFixed(1)} ${Y(Math.max(y0, e)).toFixed(1)}`).join('');
    v.append(s('path', { d, fill: 'none', stroke: l.color, 'stroke-width': l.w || 2.25, opacity: l.o || 1, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
    if (l.dots) l.pts.forEach(([u, e]) => v.append(s('circle', { cx: X(u), cy: Y(e), r: 3.2, fill: l.color, stroke: 'var(--paper)', 'stroke-width': 1.2 })));
  }
  if (tip) { const box = document.getElementById('tip'); v.addEventListener('pointermove', (ev) => { const r = v.getBoundingClientRect(), u = ((ev.clientX - r.left) * (W / r.width) - L) / (W - L - R); const rows = tip(u); if (!rows) return; box.replaceChildren(h('div', { class: 'tip-h' }, rows.title), ...rows.rows.map(([c, val, name]) => h('div', { class: 'tip-r' }, h('i', { style: `background:${c}` }), h('b', {}, val), h('span', {}, name)))); box.hidden = false; box.style.left = `${Math.min(innerWidth - box.offsetWidth - 8, ev.clientX + 14)}px`; box.style.top = `${ev.clientY + 14}px`; }); v.addEventListener('pointerleave', () => { box.hidden = true; }); }
  return h('div', {}, h('p', { class: 'v1-pt' }, title), v);
}

function climb(root, D, t) {
  const draw = () => {
    const lx = (m) => Math.log2(Math.max(m, 1e6) / 1e6), all = D.climb.flatMap((c) => c.seeds.flat()), mx = Math.max(...all.map((p) => lx(p[0]))), y1 = Math.ceil(Math.max(...all.map((p) => p[1])) / 500) * 500;
    root.replaceChildren(h('div', { class: 'fig-head' }, legend([['var(--st)', t('pros used for practice', '陪练的 pro')], ['var(--gen)', t('separate pros used as examiners', '单独训练、当考官的 pro')]])),
      h('div', { class: 'v1-four' }, ...WS.map(([g, w]) => { const c = D.climb.find((x) => x.game === g && x.world === w), col = ['var(--st)', 'var(--gen)'];
        return panel({ title: `${GAME[g]}, ${t('World', '世界')} ${w}`, y0: -500, y1, ticks: [0, 1000, 2000, 3000].filter((e) => e <= y1), xs: [[0, '1M'], [lx(16e6) / mx, '16M'], [1, `${short(2 ** mx * 1e6)}`]],
          lines: [1, 0].map((i) => ({ color: col[i], pts: c.seeds[i].filter((p) => p[0] > 0).map(([m, e]) => [lx(m) / mx, e]) })) }); })));
  };
  draw(); return draw;
}

const ARMS = { high: ['var(--st)', 'always the strongest pro', '只和最强的 pro 下'], climb: ['var(--ink)', 'middle pro first, then the strongest', '先和中档下，再和最强的下'], choose: ['var(--teal)', 'learner picks the pro', '自己选 pro 的档'], self: ['var(--gen)', 'plays itself', '自己和自己下'] };
const G = [0, 100, 300, 1000, 3000, 10000, 30000], U = (g) => G.indexOf(g) / (G.length - 1);
const mean = (r, g) => { const v = Object.values(r || {}).map((x) => x[g]).filter((x) => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
const startSeg = (get, set, t) => h('div', { class: 'steps' }, h('span', {}, t('Learner starts as', '学习者起点')), ...[['beg', t('a beginner', '初学者')], ['base', t('trained on other worlds', '在其他世界练过')]].map(([k, n]) => { const b = h('button', { type: 'button', 'aria-pressed': String(k === get()) }, n); b.addEventListener('click', () => set(k)); return b; }));
const scale = (vals) => { let lo = Math.floor(Math.min(...vals) / 100) * 100, hi = Math.ceil(Math.max(...vals) / 100) * 100; if (hi - lo < 300) hi = lo + 300; const st = hi - lo > 1200 ? 500 : hi - lo > 500 ? 200 : 100, ticks = []; for (let e = Math.ceil(lo / st) * st; e <= hi; e += st) ticks.push(e); return { y0: lo, y1: hi, ticks }; };

function learn(root, D, t) {
  let start = 'beg';
  const draw = () => {
    root.replaceChildren(h('div', { class: 'fig-head' }, legend(Object.entries(ARMS).filter(([a]) => a !== 'climb' || start === 'beg').map(([, v]) => v).map(([c, en, zh]) => [c, t(en, zh)])), startSeg(() => start, (k) => { start = k; draw(); }, t)), h('div', { class: 'v1-four' }, ...WS.map(([g, w]) => {
      const all = D.learn[`${start}-${g}-${w}`] || {}, R = {};                  // the long self-play runs continue the self-play line past 3,000 games
      for (const a of Object.keys(ARMS)) if (all[a]) { R[a] = {}; for (const [sd, r] of Object.entries(all[a])) { R[a][sd] = { ...r }; if (a === 'self') for (const x of [10000, 30000]) if (all['self-long']?.[sd]?.[x] != null) R[a][sd][x] = all['self-long'][sd][x]; } }
      const use = Object.keys(R), vals = use.flatMap((a) => G.map((x) => mean(R[a], x))).filter((x) => x != null);
      if (!vals.length) return h('div');
      return panel({ title: `${GAME[g]}, ${t('World', '世界')} ${w}`, ...scale(vals), xs: [0, 100, 1000, 3000, 30000].map((x) => [U(x), x >= 1000 ? short(x) : x]),
        lines: use.flatMap((a) => [{ color: ARMS[a][0], dots: true, pts: G.map((x) => [U(x), mean(R[a], x)]).filter((p) => p[1] != null) }]),
        tip: (u) => { const x = G[Math.max(0, Math.min(G.length - 1, Math.round(u * (G.length - 1))))]; return { title: t(`${num(x)} games`, `${num(x)} 局`), rows: use.filter((a) => mean(R[a], x) != null).map((a) => [ARMS[a][0], num(mean(R[a], x)), t(ARMS[a][1], ARMS[a][2])]) }; } }); })));
  };
  draw(); return draw;
}

const PARTS = { 'high-bconly': ['var(--st)', 'copies its moves, no RL', '只模仿它的棋，不做 RL'], high: ['var(--teal)', 'copies and plays', '又模仿又对局'], 'high-nobc': ['var(--gen)', 'plays only, its moves unused', '只对局，不用它的棋'] };
function parts(root, D, t) {
  let start = 'beg';
  const draw = () => {
    const gain = (g, w, a) => { const r = D.learn[`${start}-${g}-${w}`]?.[a], e = mean(r, 3000), z = mean(r, 0); return e == null ? null : e - z; };
    const vals = WS.flatMap(([g, w]) => Object.keys(PARTS).map((a) => gain(g, w, a))).filter((x) => x != null), hi = Math.max(200, Math.ceil(Math.max(...vals) / 200) * 200), lo = Math.min(0, Math.floor(Math.min(...vals) / 100) * 100);
    root.replaceChildren(h('div', { class: 'fig-head' }, h('div', { class: 'legend' }, ...Object.values(PARTS).map(([c, en, zh]) => h('span', {}, h('i', { class: 'box', style: `--c:${c}` }), t(en, zh)))), startSeg(() => start, (k) => { start = k; draw(); }, t)), h('div', { class: 'v1-four' }, ...WS.map(([g, w]) => {
      const Wd = 280, H = 210, T = 22, B = 14, v = s('svg', { viewBox: `0 0 ${Wd} ${H}`, width: '100%', role: 'img', 'aria-label': `${GAME[g]} ${w}` }), Y = (e) => T + (1 - (e - lo) / (hi - lo)) * (H - T - B);
      Object.keys(PARTS).forEach((a, i) => { const e = gain(g, w, a); if (e == null) return; const x = 28 + i * 80, y0 = Y(0), y = Y(e); v.append(s('rect', { x, width: 62, y: Math.min(y, y0), height: Math.max(1, Math.abs(y - y0)), rx: 2, fill: PARTS[a][0] }), s('text', { x: x + 31, y: e >= 0 ? y - 6 : y + 15, 'text-anchor': 'middle', class: 'ax' }, `${e >= 0 ? '+' : '−'}${num(Math.abs(e))}`)); });
      v.append(s('line', { x1: 14, x2: Wd - 8, y1: Y(0), y2: Y(0), stroke: 'var(--ink)', 'stroke-width': 1 }));
      return h('div', {}, h('p', { class: 'v1-pt' }, `${GAME[g]}, ${t('World', '世界')} ${w}`), v); })));
  };
  draw(); return draw;
}

export async function mountPros(t) {
  const D = await (await fetch(new URL('../v1/pros.json', import.meta.url))).json(), $ = (id) => document.getElementById(id);
  return [climb($('fig-climb'), D, t), learn($('fig-learn'), D, t), parts($('fig-parts'), D, t), mountPlay($('fig-play'), D, t)];
}
