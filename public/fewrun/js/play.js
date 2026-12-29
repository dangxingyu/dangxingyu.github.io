// Play a trained pro in the browser. Networks are loaded from v1/pros/ when first needed.
import { Upkeep, Switch, unpack, forward, choose } from './pro.js';
const NS = 'http://www.w3.org/2000/svg';
const h = (tag, a = {}, ...k) => { const n = document.createElement(tag); for (const [x, v] of Object.entries(a)) if (v != null) n.setAttribute(x, v); n.append(...k.filter((v) => v != null)); return n; };
const s = (tag, a, txt) => { const n = document.createElementNS(NS, tag); for (const [x, v] of Object.entries(a)) n.setAttribute(x, v); if (txt != null) n.textContent = txt; return n; };
const INK = '#1d272a', PLUM = '#7d3089';

export function mountPlay(root, M, t) {
  const S = { game: 'upkeep', world: 'A', level: 'mid', you: 1, busy: false, msg: null }, nets = {};
  let g, past = [], run = 0;
  const entry = () => M.pros.find((p) => p.game === S.game && p.world === S.world && p.level === S.level);
  const load = async (e) => (nets[e.file] ??= fetch(new URL(`../v1/pros/${e.file}`, import.meta.url)).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(unpack));
  const W = () => M.worlds[S.game][S.world];
  // Persons alternate every ply; after a swap the person who moved first plays white.
  const swapped = () => S.game === 'switch' && past.some((x) => x.a === 121);
  const yours = () => (g.t % 2 === 0) === (S.you === 1);
  const yourColour = () => (swapped() ? -S.you : S.you);
  const start = () => { run++; g = S.game === 'upkeep' ? new Upkeep(W().rule, W().komi) : new Switch(W().rule); past = []; S.eval = null; S.err = null; draw(); reply(); };
  const move = (a) => { past.push({ g: g.clone(), a }); g.play(a); };
  async function reply() {
    if (g.over || yours()) return draw();
    const id = run; S.busy = true; draw();
    try {
      const net = await load(entry()); await new Promise((r) => setTimeout(r, 30));
      if (id !== run) return;
      const o = forward(net, g); S.eval = o.value; move(choose(o.logits, 0.25));
    } catch (e) { console.error(e); S.err = true; }
    S.busy = false; if (id === run) draw();
  }
  const click = (a) => { if (S.busy || g.over || !yours() || !g.legal[a]) return; move(a); reply(); };
  const undo = () => { if (S.busy || !past.length) return; do { g = past.pop().g; } while (past.length && !yours()); if (!yours()) reply(); else draw(); };
  const seg = (label, key, opts) => { const n = h('div', { class: 'steps', role: 'group', 'aria-label': label }, h('span', {}, label)); for (const [v, name] of opts) { const b = h('button', { type: 'button', 'aria-pressed': String(S[key] === v) }, name); b.addEventListener('click', () => { S[key] = v; start(); }); n.append(b); } return n; };
  const btn = (name, f, off) => { const b = h('button', { type: 'button', class: 'v1-btn' }, name); b.disabled = !!off; b.addEventListener('click', f); return b; };
  function board() {
    const N = g.N, C = 420 / N, m = 24, L = (N - 1) * C, v = s('svg', { viewBox: `0 0 ${L + 2 * m} ${L + 2 * m}`, width: '100%', style: 'max-width:470px', role: 'img', 'aria-label': t('Game board', '棋盘') });
    const at = (p) => [m + (p % N) * C, m + Math.floor(p / N) * C], up = S.game === 'upkeep';
    if (up) v.append(s('rect', { x: m - C / 2.4, y: m - C / 2.4, width: L + C / 1.2, height: L + C / 1.2, fill: '#efe3c4' }));
    else for (const [x, y, w, k, c] of [[m, m - 14, L, 4, INK], [m, m + L + 10, L, 4, INK], [m - 14, m, 4, L, PLUM], [m + L + 10, m, 4, L, PLUM]]) v.append(s('rect', { x, y, width: w, height: k, fill: c }));
    for (let i = 0; i < N; i++) v.append(s('line', { x1: m, x2: m + L, y1: m + i * C, y2: m + i * C, stroke: up ? '#8a7a55' : '#d8d3c6' }), s('line', { y1: m, y2: m + L, x1: m + i * C, x2: m + i * C, stroke: up ? '#8a7a55' : '#d8d3c6' }));
    if (!up) for (let p = 0; p < g.P; p++) for (const q of [p + 1, p + N, p + N + 1, p + N - 1]) if (q < g.P && Math.abs((q % N) - (p % N)) <= 1 && g.link(p, q)) { const [a, b] = at(p), [c, d] = at(q); v.append(s('line', { x1: a, y1: b, x2: c, y2: d, stroke: g.b[p] > 0 ? INK : PLUM, 'stroke-width': 4, 'stroke-linecap': 'round' })); }
    const mine = !S.busy && !g.over && yours();
    for (let p = 0; p < g.P; p++) {
      const [x, y] = at(p), c = g.b[p];
      if (c) {
        v.append(s('circle', { cx: x, cy: y, r: C * (up ? 0.44 : 0.3), fill: c > 0 ? INK : up ? '#fbfaf6' : PLUM, stroke: INK, 'stroke-width': up ? 1 : 0 }));
        if (g.last === p) v.append(s('circle', { cx: x, cy: y, r: 4, fill: '#e0622c' }));
        if (up) { const k = g.chain(g.b, p), spare = k.lib - g.need(k.st.length); if (spare === 0) v.append(s('circle', { cx: x, cy: y, r: C * 0.44, fill: 'none', stroke: '#b3261e', 'stroke-width': 2 })); }
      } else {
        if (!up) v.append(s('circle', { cx: x, cy: y, r: 2.5, fill: '#cfcbc0' }));
        if (mine && g.legal[p]) { const hit = s('circle', { cx: x, cy: y, r: C * 0.46, fill: 'transparent', class: 'play-hit' }); hit.addEventListener('click', () => click(p)); v.append(hit); }
      }
    }
    return v;
  }
  function draw() {
    const e = entry(), up = S.game === 'upkeep', c = yourColour(), side = c > 0 ? t('black', '黑') : up ? t('white', '白') : t('purple', '紫');
    let line;
    if (S.err) line = t('The pro could not be loaded. Try again.', 'pro 加载失败，请重试。');
    else if (g.over) { const w = g.winner() === c; line = (w ? t('You win', '你赢了') : t('The pro wins', 'pro 赢了')) + (up ? t(` by ${Math.abs(g.score())} points.`, `，差 ${Math.abs(g.score())} 目。`) : t('.', '。')); }
    else line = S.busy ? t('The pro is thinking…', 'pro 正在想……') : t(`Your move, you are ${side}.`, `轮到你，你执${side}。`);
    const goal = up ? t(`You need area. A chain of s stones needs u(s) liberties; here u = ${W().text}. A red ring marks a chain with none to spare. White gets ${W().komi} points.`, `比谁占的地盘大。s 颗子的棋块需要 u(s) 口气，这里 u = ${W().text.replace('then 1', '之后都是 1')}。红圈表示这块棋一口多余的气都没有。白方贴 ${W().komi} 目。`)
      : t(`Black joins top and bottom, purple joins left and right. Diagonal links appear when the square's three voters favour you${S.world === 'B' ? '; here two of the three votes count against the stone\'s owner' : ''}.`, `黑方连通上下，紫方连通左右。方格的三个投票点偏向你时，斜线才能连上${S.world === 'B' ? '；这个世界里三票中有两票是投给对方的' : ''}。`);
    root.replaceChildren(
      h('div', { class: 'fig-head play-head' }, seg(t('Game', '游戏'), 'game', [['upkeep', 'Upkeep'], ['switch', 'Switch Crossing']]), seg(t('World', '世界'), 'world', [['A', 'A'], ['B', 'B']]),
        seg(t('Pro', '对手'), 'level', [['low', t('low', '低')], ['mid', t('middle', '中')], ['high', t('high', '高')]]), seg(t('You play', '你'), 'you', [[1, t('first', '先手')], [-1, t('second', '后手')]])),
      h('div', { class: 'v1-two' }, board(), h('div', { class: 'v1-side', 'aria-live': 'polite' }, h('p', { class: 'v1-big' }, line), h('p', {}, goal),
        h('p', { class: 'v1-row' }, up ? btn(t('Pass', '过'), () => click(81), S.busy || g.over || !yours()) : g.legal[121] && yours() ? btn(t('Swap sides', '换边'), () => click(121), S.busy) : null, btn(t('Undo', '悔棋'), undo, S.busy || !past.length), btn(t('New game', '重新开始'), start)),
        S.eval != null ? h('p', {}, t(`The pro gives itself a ${Math.round((S.eval + 1) * 50)}% chance.`, `pro 认为自己的胜率是 ${Math.round((S.eval + 1) * 50)}%。`)) : null,
        e ? h('p', { class: 'v1-cap' }, t(`Rating ${Math.round(e.elo)}, where tree search with 400 simulations per move is 0.`, `等级分 ${Math.round(e.elo)}；每步模拟 400 次的树搜索为 0 分。`)) : null)));
  }
  start(); return draw;
}
