// FewRun V1 draft page: the ten tasks, each with a small working diagram of its rule.
// Rule text comes verbatim from V1_TASKS.md via v1/data.json. Diagram parameters marked "example" are illustrations.
const $ = (s, r = document) => r.querySelector(s);
import { mountPros } from './v1pros.js';
const NS = 'http://www.w3.org/2000/svg';
const root = document.documentElement, listeners = new Set();
const lang = () => (root.dataset.lang === 'zh' ? 'zh' : 'en');
const t = (en, zh) => (lang() === 'zh' ? zh : en);
function el(tag, attrs = {}, ...kids) { const n = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, v); n.append(...kids.filter((k) => k != null)); return n; }
function sv(tag, attrs = {}, text) { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); if (text != null) n.textContent = text; return n; }
const svgBox = (w, h) => sv('svg', { viewBox: `0 0 ${w} ${h}`, width: '100%', style: `max-width:${w}px` });
function seg(label, opts, cur, pick) {
  const g = el('div', { class: 'steps', role: 'group', 'aria-label': label }, el('span', {}, label));
  opts.forEach((o, i) => { const b = el('button', { type: 'button', 'aria-pressed': String(i === cur) }, o); b.addEventListener('click', () => { g.querySelectorAll('button').forEach((x, j) => x.setAttribute('aria-pressed', String(j === i))); pick(i); }); g.append(b); });
  return g;
}
const btn = (label, f) => { const b = el('button', { type: 'button', class: 'v1-btn' }, label); b.addEventListener('click', f); return b; };
const rng = (s) => () => { s = (s + 0x6d2b79f5) | 0; let z = Math.imul(s ^ (s >>> 15), 1 | s); z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z; return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
const note = (en, zh) => el('p', { class: 'v1-cap' }, t(en, zh));

// ---------------------------------------------------------------- 1 Upkeep
function upkeep(box) {
  const N = 9, need = [(s) => 1, (s) => (s <= 2 ? 3 : s <= 4 ? 2 : 1), (s) => 1 + Math.floor(s / 3)];
  const P = ['.W.......', 'WBW......', '.........', '....WWW..', '.........', '.........', '.........', 'BBBB.....', 'WWWWWWB..'];
  let b = P.map((r) => [...r].map((c) => (c === 'B' ? 1 : c === 'W' ? -1 : 0))), w = 1;
  const draw = () => {
    const S = 40, M = 26, svg = svgBox(N * S + 2 * M, N * S + 2 * M), seen = new Set(), chains = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      if (!b[i][j] || seen.has(i * N + j)) continue;
      const c = b[i][j], q = [[i, j]], st = [], lib = new Set(); seen.add(i * N + j);
      while (q.length) { const [x, y] = q.pop(); st.push([x, y]); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, e = y + dy; if (a < 0 || e < 0 || a >= N || e >= N) continue; if (!b[a][e]) lib.add(a * N + e); else if (b[a][e] === c && !seen.has(a * N + e)) { seen.add(a * N + e); q.push([a, e]); } } }
      chains.push({ c, st, lib: lib.size, u: need[w](st.length) });
    }
    svg.append(sv('rect', { x: M - 14, y: M - 14, width: (N - 1) * S + 28, height: (N - 1) * S + 28, fill: '#efe3c4', rx: 2 }));
    for (let k = 0; k < N; k++) svg.append(sv('line', { x1: M, x2: M + (N - 1) * S, y1: M + k * S, y2: M + k * S, stroke: '#8a7a55', 'stroke-width': 1 }), sv('line', { y1: M, y2: M + (N - 1) * S, x1: M + k * S, x2: M + k * S, stroke: '#8a7a55', 'stroke-width': 1 }));
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const hit = sv('rect', { x: M + j * S - S / 2, y: M + i * S - S / 2, width: S, height: S, fill: 'transparent', style: 'cursor:pointer' });
      hit.addEventListener('click', () => { b[i][j] = b[i][j] === 0 ? 1 : b[i][j] === 1 ? -1 : 0; draw(); });
      svg.append(hit);
    }
    for (const ch of chains) for (const [i, j] of ch.st) {
      const short = ch.lib < ch.u;
      svg.append(sv('circle', { cx: M + j * S, cy: M + i * S, r: S * 0.42, fill: ch.c > 0 ? '#1d272a' : '#fbfaf6', stroke: short ? '#b3261e' : '#1d272a', 'stroke-width': short ? 3 : 1.2, style: 'pointer-events:none' }));
    }
    for (const ch of chains) { const [i, j] = ch.st[0]; svg.append(sv('text', { x: M + j * S, y: M + i * S + 4.5, 'text-anchor': 'middle', class: 'v1-small', fill: ch.c > 0 ? '#fbfaf6' : '#1d272a', style: 'pointer-events:none' }, `${ch.lib}/${ch.u}`)); }
    const short = chains.filter((c) => c.lib < c.u);
    box.replaceChildren(
      el('div', { class: 'fig-head' }, seg(t('World', '世界'), [t('Go, u = 1', '围棋 u = 1'), 'World A', 'World B'], w, (i) => { w = i; draw(); }), btn(t('Reset', '重置'), () => { b = P.map((r) => [...r].map((c) => (c === 'B' ? 1 : c === 'W' ? -1 : 0))); draw(); })),
      el('div', { class: 'v1-two' }, svg, el('div', { class: 'v1-side' },
        el('p', {}, t('Each chain is labelled liberties / needed liberties on its first stone. A red ring means the chain is short of what this world requires, so it could not stand on the board.', '每个棋块在第一颗子上标出「气数 / 所需气数」。红圈表示这个棋块的气不够本世界的要求，它不可能留在棋盘上。')),
        el('p', { class: 'v1-big' }, short.length ? t(`${short.length} chain${short.length > 1 ? 's' : ''} short of liberties`, `${short.length} 个棋块气不够`) : t('Every chain has enough liberties', '每个棋块的气都够')),
        el('p', {}, t('Click a point to cycle empty, black, white.', '点击交叉点，在空、黑、白之间切换。')))));
  };
  draw(); return draw;
}

// ---------------------------------------------------------------- 2 Switch Crossing
function switchCrossing(box) {
  const N = 9; // the pilot's two stencils, taken from scripts/v1_pilot/pilot.cpp
  const ST = [{ off: [[-1, 0], [2, 1], [0, 2]], sg: [1, 1, 1] }, { off: [[-1, 0], [2, 1], [0, -2]], sg: [-1, -1, 1] }];
  const R = (v) => { while (v < 0 || v >= N) v = v < 0 ? -v - 1 : 2 * N - 1 - v; return v; };
  const P0 = [[1, 3, 1], [2, 3, 1], [2, 4, 1], [3, 5, 1], [4, 5, 1], [5, 4, 1], [3, 2, -1], [4, 3, -1], [4, 6, -1], [3, 4, -1], [6, 4, 1], [6, 5, -1]];
  let b, w = 0, hov = null;
  const reset = () => { b = Array.from({ length: N }, () => Array(N).fill(0)); P0.forEach(([i, j, c]) => { b[i][j] = c; }); };
  reset();
  const votes = (i, j) => ST[w].off.map(([dr, dc], m) => { const r = R(i + dr), c = R(j + dc); return { r, c, v: b[r][c] * ST[w].sg[m], sg: ST[w].sg[m] }; });
  const diag = (i, j) => votes(i, j).reduce((s, x) => s + x.v, 0); // >0 black may cross, <0 white
  const connected = (c) => { // c=1 black north-south, -1 white west-east
    const seen = new Set(), q = [];
    for (let k = 0; k < N; k++) { const [i, j] = c > 0 ? [0, k] : [k, 0]; if (b[i][j] === c) { seen.add(i * N + j); q.push([i, j]); } }
    while (q.length) { const [x, y] = q.pop(); if ((c > 0 ? x : y) === N - 1) return true;
      for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) { if (!dx && !dy) continue; const a = x + dx, e = y + dy; if (a < 0 || e < 0 || a >= N || e >= N || seen.has(a * N + e) || b[a][e] !== c) continue; if (dx && dy && diag(Math.min(x, a), Math.min(y, e)) * c <= 0) continue; seen.add(a * N + e); q.push([a, e]); } }
    return false;
  };
  const draw = () => {
    const S = 44, M = 30, svg = svgBox((N - 1) * S + 2 * M, (N - 1) * S + 2 * M);
    svg.append(sv('rect', { x: M - 6, y: M - 18, width: (N - 1) * S + 12, height: 5, fill: '#1d272a' }), sv('rect', { x: M - 6, y: M + (N - 1) * S + 13, width: (N - 1) * S + 12, height: 5, fill: '#1d272a' }),
      sv('rect', { y: M - 6, x: M - 18, height: (N - 1) * S + 12, width: 5, fill: '#7d3089' }), sv('rect', { y: M - 6, x: M + (N - 1) * S + 13, height: (N - 1) * S + 12, width: 5, fill: '#7d3089' }));
    for (let i = 0; i < N - 1; i++) for (let j = 0; j < N - 1; j++) {
      const z = diag(i, j), sq = sv('rect', { x: M + j * S, y: M + i * S, width: S, height: S, fill: z > 0 ? 'rgba(29,39,42,.06)' : z < 0 ? 'rgba(125,48,137,.06)' : 'transparent', stroke: '#d8d3c6', 'stroke-width': 1 });
      sq.addEventListener('pointerenter', () => { hov = [i, j]; paintHover(); });
      svg.append(sq);
      for (const [a, c, e, d] of [[i, j, i + 1, j + 1], [i, j + 1, i + 1, j]]) {
        const col = b[a][c]; if (col && b[e][d] === col && z * col > 0) svg.append(sv('line', { x1: M + c * S, y1: M + a * S, x2: M + d * S, y2: M + e * S, stroke: col > 0 ? '#1d272a' : '#7d3089', 'stroke-width': 4, 'stroke-linecap': 'round', style: 'pointer-events:none' }));
      }
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      if (b[i][j]) for (const [a, c] of [[i + 1, j], [i, j + 1]]) if (a < N && c < N && b[a][c] === b[i][j]) svg.append(sv('line', { x1: M + j * S, y1: M + i * S, x2: M + c * S, y2: M + a * S, stroke: b[i][j] > 0 ? '#1d272a' : '#7d3089', 'stroke-width': 4, style: 'pointer-events:none' }));
    }
    const over = sv('g', { style: 'pointer-events:none' }); svg.append(over);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const p = sv('circle', { cx: M + j * S, cy: M + i * S, r: b[i][j] ? 12 : 4, fill: b[i][j] > 0 ? '#1d272a' : b[i][j] < 0 ? '#7d3089' : '#cfcbc0', style: 'cursor:pointer' });
      const hit = sv('circle', { cx: M + j * S, cy: M + i * S, r: 15, fill: 'transparent', style: 'cursor:pointer' });
      hit.addEventListener('click', () => { b[i][j] = b[i][j] === 0 ? 1 : b[i][j] === 1 ? -1 : 0; draw(); });
      svg.append(p, hit);
    }
    svg.addEventListener('pointerleave', () => { hov = null; paintHover(); });
    const readP = el('p');
    const paintHover = () => {
      over.replaceChildren();
      if (hov) {
        over.append(sv('rect', { x: M + hov[1] * S, y: M + hov[0] * S, width: S, height: S, fill: 'rgba(201,138,23,.2)' }));
        votes(hov[0], hov[1]).forEach((v) => over.append(sv('circle', { cx: M + v.c * S, cy: M + v.r * S, r: 17, fill: 'none', stroke: v.sg > 0 ? '#1f7a6d' : '#b3261e', 'stroke-width': 2.5, 'stroke-dasharray': v.sg > 0 ? 'none' : '4 3' })));
      }
      readP.textContent = readText();
    };
    const readText = () => { let read = t('Point at a square to see its three voters: solid teal rings count for the stone\'s owner, dashed red rings for the other side.', '把鼠标移到一个方格上，会圈出它的三个投票点：青色实线圈投给棋子主人，红色虚线圈投给对方。');
    if (hov) { const z = diag(hov[0], hov[1]); read = z > 0 ? t('Black has more votes here and may cross this square diagonally.', '这里黑方票多，黑方可以斜着穿过这个方格。') : z < 0 ? t('Purple has more votes here and may cross this square diagonally.', '这里紫方票多，紫方可以斜着穿过这个方格。') : t('The votes are tied here: no one may cross diagonally.', '这里票数持平，谁都不能斜穿。'); }
    return read; };
    const win = connected(1) ? t('Black connects north to south.', '黑方已经连通南北。') : connected(-1) ? t('Purple connects west to east.', '紫方已经连通东西。') : t('No one connects yet.', '还没有人连通。');
    paintHover();
    box.replaceChildren(el('div', { class: 'fig-head' }, seg(t('Stencil', '投票模板'), [t('World A: + + +', '世界 A：+ + +'), t('World B: − − +', '世界 B：− − +')], w, (i) => { w = i; draw(); }), btn(t('Reset', '重置'), () => { reset(); draw(); })),
      el('div', { class: 'v1-two' }, svg, el('div', { class: 'v1-side' }, readP, el('p', { class: 'v1-big' }, win),
        el('p', {}, t('Black joins north to south, purple west to east (white in the rules). Click a point to cycle empty, black, purple. The two stencils are the ones used in the search pilot.', '黑方连通南北，紫方（规则里的白方）连通东西。点击交叉点在空、黑、紫之间切换。两个投票模板就是搜索试验里用的那两个。')))));
  };
  draw(); return draw;
}

// ---------------------------------------------------------------- 3 Blind Claims
function blindClaims(box) {
  const N = 9; let w = 0, seed = 3, map, probed, show = false;
  const make = () => {
    const r = rng(seed * 97 + w), v = Array.from({ length: N }, () => Array(N).fill(0));
    if (w === 0) { // veins: two thin random walks of rich points over a slightly poor background
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) v[i][j] = r() < 0.6 ? -1 : 0;
      for (let k = 0; k < 2; k++) { let x = Math.floor(r() * N), y = 0; const dir = r() < 0.5 ? 1 : -1; for (let s = 0; s < 11; s++) { v[x][y] = r() < 0.6 ? 3 : 2; if (r() < 0.6) y = Math.min(N - 1, y + 1); else x = Math.max(0, Math.min(N - 1, x + dir)); } }
    } else { // rich points ringed by poison
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) v[i][j] = r() < 0.5 ? 1 : 0;
      for (let k = 0; k < 4; k++) { const x = 1 + Math.floor(r() * (N - 2)), y = 1 + Math.floor(r() * (N - 2)); for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) v[x + dx][y + dy] = dx || dy ? (r() < 0.5 ? -3 : -2) : 3; }
    }
    // the rules require every map to sum to a positive number: lift the poorest background points until it does
    const cells = [...Array(N * N).keys()].sort((x, y) => v[Math.floor(x / N)][x % N] - v[Math.floor(y / N)][y % N]);
    for (let k = 0; v.flat().reduce((a, b) => a + b, 0) <= 0; k = (k + 1) % cells.length) { const c = cells[k], i = Math.floor(c / N), j = c % N; if (v[i][j] < 1 && v[i][j] > -2) v[i][j]++; }
    map = v; probed = new Set();
  };
  make();
  const col = (x) => (x > 0 ? `rgba(31,122,109,${0.18 + x * 0.22})` : x < 0 ? `rgba(179,38,30,${0.12 + -x * 0.2})` : '#f1ede3');
  const draw = () => {
    const S = 46, svg = svgBox(N * S, N * S), sum = map.flat().reduce((a, b) => a + b, 0);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const k = i * N + j, open = show || probed.has(k), c = sv('rect', { x: j * S + 1, y: i * S + 1, width: S - 2, height: S - 2, fill: open ? col(map[i][j]) : '#e7e2d6', style: 'cursor:pointer' });
      c.addEventListener('click', () => { if (probed.size < 40) { probed.add(k); draw(); } });
      svg.append(c);
      if (open) svg.append(sv('text', { x: j * S + S / 2, y: i * S + S / 2 + 5, 'text-anchor': 'middle', class: 'v1-num', style: 'pointer-events:none' }, map[i][j] > 0 ? `+${map[i][j]}` : map[i][j]));
      if (probed.has(k)) svg.append(sv('circle', { cx: j * S + S - 8, cy: i * S + 8, r: 3.5, fill: '#c98a17', style: 'pointer-events:none' }));
    }
    box.replaceChildren(el('div', { class: 'fig-head' }, seg(t('World', '世界'), [t('A: veins', 'A：矿脉'), t('B: poison rings', 'B：毒圈')], w, (i) => { w = i; make(); draw(); }),
      el('span', { class: 'v1-row' }, btn(show ? t('Hide map', '隐藏地图') : t('Reveal map', '揭开地图'), () => { show = !show; draw(); }), btn(t('New map', '换一张图'), () => { seed++; make(); draw(); }))),
    el('div', { class: 'v1-two' }, svg, el('div', { class: 'v1-side' },
      el('p', {}, t('Click a point to probe it. You learn its value; the ochre dot marks what your opponent sees, which is only where you looked.', '点击一个点就是偷看它。你知道它的值；赭色小点是对手能看到的信息，也就是你看了哪里。')),
      el('p', { class: 'v1-big' }, t(`${probed.size} of 40 probes used`, `已用 40 次偷看中的 ${probed.size} 次`)),
      el('p', {}, t(`In World A a rich point usually has a rich neighbour along its vein, so a second probe gives the vein away. In World B a +3 sits inside a ring of poison. This map sums to ${sum > 0 ? '+' : ''}${sum}.`, `世界 A 里，好点旁边通常沿矿脉还有好点，所以第二次偷看会把矿脉暴露给对手。世界 B 里，+3 被一圈毒点包围。这张图的总和是 ${sum > 0 ? '+' : ''}${sum}。`)),
      note('Maps here come from a small example generator; real worlds use their own hidden sources.', '这里的地图来自一个简单的示例生成器；真正的世界各有自己隐藏的分布。'))));
  };
  draw(); return draw;
}

// ---------------------------------------------------------------- 4 False Colours
function falseColours(box) {
  const V = { A: [[1, 0], [1, 1], [1, -1], [2, 0]], B: [[1, 0], [0, 1], [0, -1], [2, 2]], C: [[1, 1], [-1, 0], [2, -1], [0, 2]] };
  const COL = { A: '#7d3089', B: '#c98a17', C: '#1f7a6d' };
  let pick = null, w = 0;
  const draw = () => {
    const S = 38, R = 3, svg = svgBox((2 * R + 1) * S + 40, (2 * R + 1) * S + 40), o = 20;
    for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) {
      const who = Object.keys(V).filter((k) => V[k].some(([a, b]) => a === -i && b === j)); // forward is up
      const x = o + (j + R) * S, y = o + (i + R) * S, c = sv('rect', { x, y, width: S - 2, height: S - 2, fill: who.length ? '#fff' : '#f1ede3', stroke: pick && pick[0] === i && pick[1] === j ? '#1d272a' : '#d8d3c6', 'stroke-width': pick && pick[0] === i && pick[1] === j ? 2 : 1, style: who.length ? 'cursor:pointer' : '' });
      if (who.length) c.addEventListener('click', () => { pick = [i, j]; draw(); });
      svg.append(c);
      who.forEach((k, n) => svg.append(sv('circle', { cx: x + S / 2 - 1 + (n - (who.length - 1) / 2) * 11, cy: y + S / 2 - 1, r: 4.5, fill: COL[k], style: 'pointer-events:none' })));
      if (!i && !j) svg.append(sv('text', { x: x + S / 2 - 1, y: y + S / 2 + 4, 'text-anchor': 'middle', class: 'v1-small' }, t('token', '棋子')));
    }
    let read = t('Click a highlighted square: a jump there is consistent with every type whose dot it carries.', '点击一个有色点的格子：跳到那里，与格中每个颜色对应的类型都相符。');
    if (pick) { const who = Object.keys(V).filter((k) => V[k].some(([a, b]) => a === -pick[0] && b === pick[1])); read = who.length > 1 ? t(`Types ${who.join(' and ')} can both make this jump, so it keeps the secret.`, `类型 ${who.join(' 和 ')} 都能这样跳，所以这一步不暴露身份。`) : t(`Only type ${who[0]} can make this jump. Made by any other token it is a lie.`, `只有类型 ${who[0]} 能这样跳。别的棋子这样走就是在撒谎。`); }
    const price = [[t('one extra move for the opponent', '对手多走一步'), t('a token of the challenger\'s choice', '质疑者自选一枚棋子')], [t('the token itself', '这枚棋子本身'), t('one extra move for the opponent', '对手多走一步')]][w];
    box.replaceChildren(el('div', { class: 'fig-head' }, seg(t('World', '世界'), ['World A', 'World B'], w, (i) => { w = i; draw(); }),
      el('span', { class: 'legend' }, ...Object.keys(V).map((k) => el('span', {}, el('i', { class: 'box', style: `--c:${COL[k]}` }), t(`type ${k}`, `类型 ${k}`))))),
    el('div', { class: 'v1-two' }, svg, el('div', { class: 'v1-side' }, el('p', {}, read),
      el('table', { class: 'v1-t' }, el('tr', {}, el('td', {}, t('A caught lie costs', '谎言被抓住的代价')), el('td', {}, price[0])), el('tr', {}, el('td', {}, t('A wrong challenge costs', '质疑错了的代价')), el('td', {}, price[1]))),
      el('p', {}, t('Each side hides 8!/(3!·3!·2!) = 560 type assignments, times 8 choices of crown: 4,480 arrangements.', '每方隐藏的类型分配有 8!/(3!·3!·2!) = 560 种，再乘以 8 种王冠选择，共 4,480 种。')),
      note('The jump vectors are an example; worlds print their own, and the first player\'s are turned round for the second.', '跳跃向量是示例；每个世界印出自己的向量，后手的向量是先手的旋转。'))));
  };
  draw(); return draw;
}

// ---------------------------------------------------------------- 5 Code Reef
function codeReef(box) {
  const W = [{ copy: 2, w: 3 }, { copy: 8, w: 24 }]; let w = 0, timer = 0, tick = 0;
  const L = 96;
  let writes, threads;
  const reset = () => { writes = new Map(); threads = [{ at: 0, alive: true, own: 0 }, { at: 48, alive: true, own: 1 }]; tick = 0; };
  reset();
  const step = () => {
    tick++;
    const p = W[w];
    // program 0 copies itself forward every p.copy rounds; program 1 walks into the ring one cell per round
    if (tick % p.copy === 0) for (let k = 0; k < 4; k++) writes.set((threads[0].at + 6 + k) % L, { t: tick, own: 0 });
    if (tick % p.copy === 0) threads[0].at = (threads[0].at + 6) % L;
    const th = threads[1];
    if (th.alive) { th.at = (th.at + L - 1) % L; const wr = writes.get(th.at); if (wr && tick - wr.t < p.w) th.alive = false; }
    if (!th.alive || tick > 200) { clearInterval(timer); timer = 0; }
  };
  const draw = () => {
    const S = 360, c = S / 2, r = 140, svg = svgBox(S, S), p = W[w];
    for (let k = 0; k < L; k++) {
      const a = (k / L) * 2 * Math.PI - Math.PI / 2, wr = writes.get(k), hot = wr && tick - wr.t < p.w;
      svg.append(sv('rect', { x: c + Math.cos(a) * r - 4, y: c + Math.sin(a) * r - 4, width: 8, height: 8, transform: `rotate(${(a * 180) / Math.PI} ${c + Math.cos(a) * r} ${c + Math.sin(a) * r})`, fill: hot ? '#b3261e' : wr ? '#b884c0' : '#e7e2d6' }));
    }
    threads.forEach((th) => { const a = (th.at / L) * 2 * Math.PI - Math.PI / 2; svg.append(sv('circle', { cx: c + Math.cos(a) * (r - 18), cy: c + Math.sin(a) * (r - 18), r: 7, fill: th.alive ? (th.own ? '#c98a17' : '#7d3089') : '#cfcbc0' })); });
    svg.append(sv('text', { x: c, y: c - 6, 'text-anchor': 'middle', class: 'v1-num' }, t(`round ${tick}`, `第 ${tick} 轮`)), sv('text', { x: c, y: c + 16, 'text-anchor': 'middle', class: 'v1-small' }, threads[1].alive ? t('ochre thread alive', '赭色线程存活') : t('ochre thread killed', '赭色线程被杀')));
    box.replaceChildren(el('div', { class: 'fig-head' }, seg(t('World', '世界'), [t('A: fast copy, small w', 'A：复制快，w 小'), t('B: slow copy, large w', 'B：复制慢，w 大')], w, (i) => { w = i; reset(); draw(); }),
      el('span', { class: 'v1-row' }, btn(t('Run', '运行'), () => { if (!timer) timer = setInterval(() => { step(); draw(); }, 70); }), btn(t('Reset', '重置'), () => { clearInterval(timer); timer = 0; reset(); draw(); }))),
    el('div', { class: 'v1-two' }, svg, el('div', { class: 'v1-side' },
      el('p', {}, t(`The purple program copies four cells forward every ${p.copy} rounds. Red cells were written less than w = ${p.w} rounds ago: a thread that steps on one dies. Light purple cells are old writes, safe to cross. The ochre thread walks backwards one cell a round.`, `紫色程序每 ${p.copy} 轮向前复制 4 格。红格是不到 w = ${p.w} 轮前刚写过的格子，线程踩上去就死；浅紫格是旧写入，可以安全通过。赭色线程每轮倒退一格。`)),
      el('p', {}, t('With a large w a fresh write stays deadly for a long time, which is why World B rewards hiding and one well-placed strike.', 'w 大时，新写的格子在很长时间里都致命，所以世界 B 鼓励潜伏、精准一击。')),
      note('A toy of 96 cells with two scripted programs; the real ring has 8,191 cells and runs your 40-cell program among seven residents.', '这是只有 96 格、两个固定程序的玩具；真实的环有 8,191 格，你的 40 格程序和七个原住程序一起运行。'))));
  };
  draw(); return draw;
}

// ---------------------------------------------------------------- 6 Prize Ferries
function prizeFerries(box) {
  // 16 harbours with three roads each: an outer 8-cycle, an inner 8-cycle with step 3, and spokes
  const pos = [...Array(16)].map((_, i) => { const outer = i < 8, k = i % 8, a = (k / 8) * 2 * Math.PI - Math.PI / 2 + (outer ? 0 : Math.PI / 8), R = outer ? 150 : 72; return [200 + Math.cos(a) * R, 180 + Math.sin(a) * R]; });
  const E = []; for (let k = 0; k < 8; k++) { E.push([k, (k + 1) % 8], [8 + k, 8 + ((k + 3) % 8)], [k, 8 + k]); }
  const adj = [...Array(16)].map(() => []); E.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
  const dist = (s) => { const d = Array(16).fill(-1); d[s] = 0; const q = [s]; while (q.length) { const x = q.shift(); for (const y of adj[x]) if (d[y] < 0) { d[y] = d[x] + 1; q.push(y); } } return d; };
  const prizes = [2, 9, 5, 14, 0, 11];
  const ferryOf = (w, i) => { const next = prizes[i + 1] ?? prizes[0], d = dist(next); const cands = [...Array(16).keys()].filter((h) => h !== prizes[i]); return w === 0 ? cands.reduce((a, h) => (d[h] === 1 && h !== next ? h : a), adj[next][0]) : cands.reduce((a, h) => (d[h] > d[a] ? h : a), cands[0]); };
  let w = 0, i = 0;
  const draw = () => {
    const svg = svgBox(400, 360), f = ferryOf(w, i), next = prizes[i + 1] ?? prizes[0], dn = dist(f)[next];
    E.forEach(([a, b]) => svg.append(sv('line', { x1: pos[a][0], y1: pos[a][1], x2: pos[b][0], y2: pos[b][1], stroke: '#cfcbc0', 'stroke-width': 1.5 })));
    const [x1, y1] = pos[prizes[i]], [x2, y2] = pos[f], mx = (x1 + x2) / 2 + (y2 - y1) * 0.25, my = (y1 + y2) / 2 - (x2 - x1) * 0.25;
    svg.append(sv('path', { d: `M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}`, fill: 'none', stroke: '#1f7a6d', 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }));
    pos.forEach(([x, y], h) => {
      const isP = h === prizes[i], isN = prizes.slice(i + 1, i + 3).includes(h);
      svg.append(sv('circle', { cx: x, cy: y, r: isP ? 13 : 9, fill: isP ? '#c98a17' : isN ? '#f8eedb' : '#fff', stroke: h === f ? '#1f7a6d' : isN ? '#c98a17' : '#9aa19e', 'stroke-width': h === f ? 3 : 1.5 }));
      if (isP || isN) svg.append(sv('text', { x, y: y + 4, 'text-anchor': 'middle', class: 'v1-small' }, isP ? '$' : `${prizes.indexOf(h) - i}`));
    });
    box.replaceChildren(el('div', { class: 'fig-head' }, seg(t('World', '世界'), [t('A: ferries feed the next prize', 'A：渡船送你去下一个奖'), t('B: ferries carry you away', 'B：渡船把你送走')], w, (k) => { w = k; draw(); }),
      el('span', { class: 'v1-row' }, btn(t('Next round', '下一轮'), () => { i = (i + 1) % (prizes.length - 1); draw(); }))),
    el('div', { class: 'v1-two' }, svg, el('div', { class: 'v1-side' },
      el('p', {}, t('The ochre harbour holds this round\'s prize; numbered harbours hold the next announced ones. Whoever wins the prize is carried by the dashed teal ferry.', '赭色港口是本轮的奖；带数字的港口是已公布的后续奖。赢下本轮奖的船员会被青色虚线的渡船运走。')),
      el('p', { class: 'v1-big' }, t(`The ferry lands ${dn} road${dn === 1 ? '' : 's'} from the next prize.`, `渡船落地处离下一个奖 ${dn} 条路。`)),
      el('p', {}, w === 0 ? t('Winning puts your crews next to the next prize, so wins snowball.', '赢了会把船员送到下一个奖旁边，所以越赢越顺。') : t('Winning ships your crews far from the next prizes, so a cheap loss can be worth more than a win.', '赢了会把船员送到远离后续奖的地方，所以有时故意输掉更划算。')),
      note('The map and ferries are an example built for this diagram.', '地图和渡船是为这张图构造的示例。'))));
  };
  draw(); return draw;
}

// ---------------------------------------------------------------- 7 Freight Hands
function freightHands(box) {
  const SU = ['♠', '♥', '♦', '♣', '★'], SC = ['#1d272a', '#b3261e', '#c98a17', '#1f7a6d', '#7d3089'];
  const T = [[[0, 0, 0, 1], [1, 1, 1, 2], [2, 2, 2, 3], [3, 3, 3, 4], [4, 4, 4, 0]], [[1, 1, 1, 1], [2, 2, 2, 2], [3, 3, 3, 3], [4, 4, 4, 4], [0, 0, 0, 0]]];
  let w = 0, led = 0;
  const draw = () => {
    const tb = el('table', { class: 'v1-cargo' }, el('tr', {}, el('th', {}, t('card suit', '牌的花色')), ...['1–3', '4–6', '7–9', '10–12'].map((x) => el('th', {}, x))));
    T[w].forEach((row, s) => tb.append(el('tr', {}, el('th', { style: `color:${SC[s]}` }, SU[s]), ...row.map((c) => el('td', { class: c === led ? 'on' : '', style: `--c:${SC[c]}` }, SU[c])))));
    const n = T[w].flat().filter((c) => c === led).length;
    box.replaceChildren(el('div', { class: 'fig-head' }, seg(t('World', '世界'), [t('A: suits mostly carry themselves', 'A：花色大多运自己'), t('B: cargo runs in a cycle', 'B：货物成环')], w, (i) => { w = i; draw(); }),
      seg(t('Led suit', '首攻花色'), SU, led, (i) => { led = i; draw(); })),
    el('div', { class: 'v1-two' }, tb, el('div', { class: 'v1-side' },
      el('p', {}, t('Each cell is the cargo suit of cards of that suit and rank band. When a trick is won, the winners first deliver every warehouse card whose cargo is the led suit, then load the four cards just played.', '每格是对应花色、点数段的牌的货物花色。赢下一墩时，赢家先从仓库里送出所有货物花色等于首攻花色的牌，再把这一墩的四张牌装进仓库。')),
      el('p', { class: 'v1-big' }, t(`Leading ${SU[led]} can deliver the ${n} highlighted kinds of card.`, `首攻 ${SU[led]} 可以送出高亮的 ${n} 类牌。`)),
      el('p', {}, w === 0 ? t('Here a suit mostly delivers itself, so a long suit you can keep winning pays for its own cargo.', '这里一个花色大多运自己，所以能连续赢的长套能把自己的货送出去。') : t('Here ♠ cargo needs a ♥ lead, ♥ needs ♦ and so on, so you must win a trick in one suit to cash cards of another, and pass the lead at the right moment.', '这里 ♠ 的货要靠首攻 ♥ 才能送，♥ 的货要靠 ♦，依此类推，所以要在一个花色上赢墩来兑现另一个花色的货，并在恰当的时机交出出牌权。')),
      note('Example tables; each satisfies the rule that every suit appears four times.', '示例表格；都满足「每个花色恰好出现四次」。'))));
  };
  draw(); return draw;
}

// ---------------------------------------------------------------- 8 Road Claims
function roadClaims(box) {
  const N = 9, LET = 'ABCDEF';
  const PORTS = [ // [row, col, letter] on a 9x9 example board
    [[0, 1, 0], [0, 2, 1], [1, 0, 2], [8, 7, 0], [8, 6, 1], [7, 8, 2], [0, 7, 3], [1, 8, 4], [2, 8, 5], [8, 1, 3], [7, 0, 4], [6, 0, 5], [4, 0, 0], [4, 8, 1], [0, 4, 2], [8, 4, 3], [2, 0, 4], [6, 8, 5]],
    [[2, 2, 0], [2, 4, 0], [3, 3, 1], [5, 3, 1], [6, 6, 2], [6, 4, 2], [5, 5, 3], [3, 5, 3], [1, 6, 4], [3, 7, 4], [7, 2, 5], [5, 1, 5], [2, 6, 0], [4, 6, 1], [6, 2, 2], [4, 2, 3], [1, 3, 4], [7, 5, 5]],
  ];
  let w = 0, stones = new Set(), scored = new Set(), total = 0;
  const key = (i, j) => i * N + j;
  const nbr = (i, j) => [[0, -1], [0, 1], [-1, 0], [1, 0], [-1, i % 2 ? 1 : -1], [1, i % 2 ? 1 : -1]].map(([a, b]) => [i + a, j + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N);
  const portAt = () => new Map(PORTS[w].map(([i, j, l]) => [key(i, j), l]));
  const groups = () => { const seen = new Set(), out = []; for (const s of stones) { if (seen.has(s)) continue; const g = [], q = [s]; seen.add(s); while (q.length) { const x = q.pop(); g.push(x); for (const [a, b] of nbr(Math.floor(x / N), x % N)) { const k = key(a, b); if (stones.has(k) && !seen.has(k)) { seen.add(k); q.push(k); } } } out.push(g); } return out; };
  const value = (g) => { const pm = portAt(), touched = new Set(); g.forEach((x) => nbr(Math.floor(x / N), x % N).forEach(([a, b]) => { if (pm.has(key(a, b))) touched.add(key(a, b)); })); const byL = {}; touched.forEach((p) => { (byL[pm.get(p)] ??= []).push(p); }); let n = 0; const pairs = []; Object.values(byL).forEach((ps) => { for (let x = 0; x < ps.length; x++) for (let y = x + 1; y < ps.length; y++) { const id = `${Math.min(ps[x], ps[y])}-${Math.max(ps[x], ps[y])}`; if (!scored.has(id)) { n++; pairs.push(id); } } }); return { n, pairs }; };
  const draw = () => {
    const S = 34, H = S * 0.866, svg = svgBox(N * S + S, N * H + S), pm = portAt(), gs = groups();
    const gid = new Map(); gs.forEach((g, k) => g.forEach((x) => gid.set(x, k)));
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const cx = S * 0.7 + j * S + (i % 2 ? S / 2 : 0), cy = S * 0.7 + i * H, k = key(i, j), hex = [...Array(6)].map((_, m) => { const a = (Math.PI / 3) * m + Math.PI / 6; return `${cx + Math.cos(a) * S * 0.56},${cy + Math.sin(a) * S * 0.56}`; }).join(' ');
      const isPort = pm.has(k), h = sv('polygon', { points: hex, fill: isPort ? '#f8eedb' : stones.has(k) ? '#7d3089' : '#fff', stroke: '#d8d3c6', style: isPort ? '' : 'cursor:pointer' });
      if (!isPort) h.addEventListener('click', () => { stones.has(k) ? stones.delete(k) : stones.add(k); draw(); });
      svg.append(h);
      if (isPort) svg.append(sv('text', { x: cx, y: cy + 4.5, 'text-anchor': 'middle', class: 'v1-num' }, LET[pm.get(k)]));
    }
    const rows = gs.map((g) => ({ g, ...value(g) })).filter((r) => r.n > 0);
    const side = el('div', { class: 'v1-side' }, el('p', {}, t('Click cells to build purple groups. A group may be cashed when it touches two ports with the same letter: it scores every new pair of equal letters it touches, and then the whole group is removed.', '点击格子放置紫色棋子。一个棋块碰到两个同字母的港口时就可以兑现：它碰到的每一对尚未计分的同字母港口都得一分，然后整个棋块被移走。')));
    if (rows.length) rows.forEach((r, k) => side.append(el('p', { class: 'v1-row' }, el('span', { class: 'v1-big' }, t(`Group ${k + 1}: +${r.n}`, `棋块 ${k + 1}：+${r.n}`)), btn(t('Cash it', '兑现'), () => { r.pairs.forEach((p) => scored.add(p)); total += r.n; r.g.forEach((x) => stones.delete(x)); draw(); }))));
    else side.append(el('p', { class: 'v1-big' }, t('No group can be cashed yet.', '还没有可以兑现的棋块。')));
    side.append(el('p', {}, t(`Pairs scored so far: ${total}.`, `已计分的对数：${total}。`)), note('A 9×9 example board; the real board is 13×13.', '9×9 的示例棋盘；真实棋盘是 13×13。'));
    box.replaceChildren(el('div', { class: 'fig-head' }, seg(t('World', '世界'), [t('A: equal letters far apart', 'A：同字母相距很远'), t('B: short races overlap', 'B：短程竞争交错')], w, (i) => { w = i; stones = new Set(); scored = new Set(); total = 0; draw(); }),
      btn(t('Clear', '清空'), () => { stones = new Set(); scored = new Set(); total = 0; draw(); })), el('div', { class: 'v1-two' }, svg, side));
  };
  draw(); return draw;
}

// ---------------------------------------------------------------- 9 Seed Forge
function seedForge(box) {
  const RULES = [{ b: [3], s: [2, 3], seed: [[0, 1], [0, 2], [1, 0], [1, 1], [2, 1]], en: 'Example A: Conway\'s Life', zh: '示例 A：康威生命游戏' },
    { b: [3], s: [0, 1, 2, 3, 4, 5, 6, 7, 8], seed: [[0, 0], [0, 1], [1, 1], [1, 2], [2, 1], [3, 1]], en: 'Example B: Life without death', zh: '示例 B：不死的生命游戏' }];
  const G = 150; let w = 0, cells, gen = 0, timer = 0, hist = [];
  const reset = () => { cells = new Uint8Array(G * G); RULES[w].seed.forEach(([i, j]) => { cells[(G / 2 + i) * G + G / 2 + j] = 1; }); gen = 0; hist = [count()]; };
  const count = () => cells.reduce((a, b) => a + b, 0);
  const step = () => { const r = RULES[w], n = new Uint8Array(G * G); for (let i = 1; i < G - 1; i++) for (let j = 1; j < G - 1; j++) { let k = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (a || b) k += cells[(i + a) * G + j + b]; const on = cells[i * G + j]; n[i * G + j] = on ? (r.s.includes(k) ? 1 : 0) : r.b.includes(k) ? 1 : 0; } cells = n; gen++; hist.push(count()); if (gen >= 1200) stop(); };
  const stop = () => { clearInterval(timer); timer = 0; };
  reset();
  const canvas = el('canvas', { width: G * 3, height: G * 3, class: 'v1-ca' });
  const paint = () => { const x = canvas.getContext('2d'); x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, G * 3, G * 3); x.fillStyle = '#7d3089'; for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) if (cells[i * G + j]) x.fillRect(j * 3, i * 3, 3, 3); };
  const spark = () => { const W = 260, H = 70, s = svgBox(W, H), mx = Math.max(...hist, 1), l = Math.log2(1 + mx); s.append(sv('path', { d: hist.map((v, i) => `${i ? 'L' : 'M'}${((i / Math.max(1, hist.length - 1)) * W).toFixed(1)} ${(H - (Math.log2(1 + v) / l) * (H - 6)).toFixed(1)}`).join(''), fill: 'none', stroke: '#7d3089', 'stroke-width': 1.5 })); return s; };
  const draw = () => {
    paint();
    const live = hist.at(-1);
    box.replaceChildren(el('div', { class: 'fig-head' }, seg(t('Rule', '规则'), RULES.map((r) => t(r.en, r.zh)), w, (i) => { stop(); w = i; reset(); draw(); }),
      el('span', { class: 'v1-row' }, btn(t('Run', '运行'), () => { if (!timer) timer = setInterval(() => { for (let k = 0; k < 4; k++) if (timer) step(); draw(); }, 40); }), btn(t('Reset', '重置'), () => { stop(); reset(); draw(); }))),
    el('div', { class: 'v1-two' }, canvas, el('div', { class: 'v1-side' },
      el('p', { class: 'v1-big' }, t(`step ${gen} · ${live} live cells · score log2(1 + live) = ${Math.log2(1 + live).toFixed(2)}`, `第 ${gen} 步 · ${live} 个活格 · 分数 log2(1 + 活格数) = ${Math.log2(1 + live).toFixed(2)}`)), spark(),
      el('p', {}, w === 0 ? t('A five-cell seed in Life grows into debris, gliders and still lifes, then settles near 116 cells after about 1,100 steps. Building lasting growth needs collisions placed by hand.', '在生命游戏里，这个五格种子先长出碎片、滑翔机和静物，大约 1,100 步后稳定在 116 格左右。要持续增长，就得手工安排碰撞。') : t('In Life without death nothing dies, and some seeds start a ladder: a fuse that grows in one direction for ever.', '在不死的生命游戏里，活格永不死亡，有些种子会长出一条「梯子」：沿一个方向永远生长的导火索。')),
      note('Both rules are well-known illustrations. FewRun worlds use unstudied rules that pass an acceptance test against automatic seed search, and run 8,192 steps.', '两条规则都是有名的示例。FewRun 的世界用没人研究过、并通过「自动搜索种子做不出来」检验的规则，运行 8,192 步。'))));
  };
  draw(); return draw;
}

// ---------------------------------------------------------------- 10 Crowded Auction
function crowdedAuction(box) {
  const TH = ['♠', '♥', '♦', '♣'];
  const SEQ = [[[1, 0, 'N'], [4, 2, 'E'], ['X', 0, 'S'], [5, 1, 'W'], ['P'], ['P'], ['P']], [[1, 0, 'N'], [1, 2, 'E'], [1, 3, 'S'], [2, 1, 'W'], [2, 2, 'N'], [3, 0, 'E'], [3, 2, 'S'], ['P'], ['P'], ['P']]];
  let w = 0, k = 0;
  const draw = () => {
    const seq = SEQ[w], done = seq.slice(0, k), bids = done.filter((x) => typeof x[0] === 'number'), last = bids.at(-1), lastIdx = last ? (last[0] - 1) * 4 + last[1] : -1;
    const grid = el('div', { class: 'v1-ladder' });
    for (let lv = 7; lv >= 1; lv--) { grid.append(el('span', { class: 'lv' }, String(lv))); TH.forEach((th, j) => { const idx = (lv - 1) * 4 + j, b = bids.find((x) => (x[0] - 1) * 4 + x[1] === idx); grid.append(el('span', { class: idx === lastIdx ? 'cur' : idx < lastIdx ? 'gone' : b ? 'bid' : '' }, `${lv}${th}`)); }); }
    const used = lastIdx + 1;
    const log = el('ol', { class: 'v1-log' }, ...done.map((x) => el('li', {}, x[0] === 'P' ? t('pass', '过') : x[0] === 'X' ? `${x[2]}: ${t('double', '加倍')}` : `${x[2]}: ${x[0]}${TH[x[1]]}`)));
    box.replaceChildren(el('div', { class: 'fig-head' }, seg(t('World', '世界'), [t('A: failing is cheap', 'A：失败代价小'), t('B: failing is dear', 'B：失败代价大')], w, (i) => { w = i; k = 0; draw(); }),
      el('span', { class: 'v1-row' }, btn(t('Next call', '下一口叫'), () => { k = Math.min(SEQ[w].length, k + 1); draw(); }), btn(t('Restart', '重来'), () => { k = 0; draw(); }))),
    el('div', { class: 'v1-two' }, grid, el('div', { class: 'v1-side' }, log,
      el('p', { class: 'v1-big' }, t(`${used} of 28 contracts used up`, `28 个合约中已用掉 ${used} 个`)),
      el('p', {}, w === 0 ? t('A jump to 4♦ wipes out ten contracts at once, leaving the other side little room to tell each other anything.', '一口跳到 4♦ 一下子吃掉十个合约，对方几乎没有空间互相传递信息。') : t('Small steps keep room to ask about split pairs, but every bid also tells the opponents what you hold.', '小步叫牌留出空间询问拆开的牌对，但每一口叫牌也在告诉对手你的牌。')),
      note('Example auctions; themes are drawn as the four suits.', '示例叫牌；四个主题用四种花色表示。'))));
  };
  draw(); return draw;
}

const VIS = [upkeep, switchCrossing, blindClaims, falseColours, codeReef, prizeFerries, freightHands, roadClaims, seedForge, crowdedAuction];
const ZH = {
  1: ['围棋，但棋块需要多少口气由世界规定', '吃子的规则一变，「活」的含义就变了'], 2: ['连接两边；斜线能不能通，由远处棋子的投票决定', '多下一子可能切断自己的桥'],
  3: ['每个点有隐藏价值，偷看要花一手，而且对手看得到你看了哪', '什么时候花一手换信息，对手的偷看又透露了什么'], 4: ['棋子身份保密，可以谎报走法，对手可以质疑', '在很多步里讲一个假故事'],
  5: ['写一段最多 40 格的程序，放进一群共同进化过的程序里厮杀', '在陌生的生态里写出能活下来、能捕猎的程序'], 6: ['双方暗中同时派船员抢奖，赢家被渡船送走', '隐藏的同时分配，而且赢是有代价的'],
  7: ['搭档打牌，赢来的货要靠以后再赢对应花色才能送达', '长线的先后安排，以及用不得不出的牌给搭档传信息'], 8: ['连接同字母的港口，兑现时整条路会消失', '知道什么时候亲手拆掉自己的成果'],
  9: ['在陌生的元胞自动机里放一个种子，让它尽量长大', '找出陌生物理里的「粒子」，再用它们搭机器'], 10: ['只叫牌不打牌，每口叫牌既占空间又泄露信息', '设计一种语言：每个词都占空间，也会告诉对手'],
};

// Points where the draft rules left me unsure, or where the pilot code differs from the text.
const Q = {
  1: [['The second player\'s compensation is "set per world", but no value is printed for World A or B. The pilot used 6.5 in every world.', '规则说后手的补偿「每个世界各自设定」，但没有给出世界 A、B 的数值。试验里所有世界都用了 6.5。']],
  2: [['Equal votes, including squares whose voter points are all empty, allow no diagonal; the text implies this but does not say it.', '票数相等（包括投票点全空的方格）时谁都不能斜连；规则隐含了这一点，但没有明说。'],
    ['The two worlds\' stencils are not printed. The pilot\'s World B is two negative votes and one positive, so "negative votes" in the text means mostly negative. The pilot also skipped the swap rule.', '规则没有印出两个世界的投票模板。试验里的世界 B 是两票负、一票正，所以文中的「负票」其实是「多数为负」。试验也没有实现换边规则。']],
  3: [['"A player may probe a point once, and 40 points in all": I read the 40 as per player. Whether a probe may target a point under a stone is not said; I assumed empty points only, as written.', '「每个点只能偷看一次，总共 40 个点」：我理解成每位玩家各 40 次。能否偷看有棋子的点没有说明，我按字面理解为只能看空点。']],
  4: [['The "fixed squares" for eight tokens on a 7-wide board are not given.', '7 列的棋盘上放 8 枚棋子，「固定的格子」具体在哪里没有给出。'],
    ['If a challenged move was a capture and turns out to be a lie, the text says the move is undone, but not whether the captured token returns and whether its type stays revealed.', '如果被质疑的一步是吃子并且被证明是谎言，规则说这步撤销，但没说被吃的棋子是否放回、它被揭示的类型是否仍然公开。']],
  5: [['A thread that dies on a blank cell nobody wrote gives no kill; the text implies this. A program still alive with zero kills scores zero, the same as a dead one, so surviving alone is worth nothing.', '线程死在没人写过的空格上不算任何人的击杀，规则隐含了这一点。活到最后但击杀为零的程序得零分，和死掉的一样，所以光活下来不值分。']],
  6: [['"More bidding crews take the prize" compares the two sides\' counts at that harbour, I assume. The law that draws prize amounts is not described for either world.', '「出价船员多的一方拿奖」我理解为比较双方在该港口的人数。两个世界的奖金抽取方式都没有描述。']],
  7: [['A winning partnership loads all four cards of the trick, including the opponents\' two, but "every undelivered card costs 1 to the partnership that played it". So cards left in your warehouse can cost the other side. If that is intended it is a strong incentive and worth stating.', '赢墩的一方会把这一墩四张牌全部装进仓库，其中两张是对手的；而「没送出的牌由出这张牌的一方扣 1 分」。所以留在你仓库里的牌可能扣的是对方的分。如果这是有意设计，它是很强的激励，值得明说。']],
  8: [['Port positions and letters for the two worlds are not given, and neither is whether stones of both colours can share a group (I assumed one colour per group, as in Go).', '两个世界的港口位置和字母都没有给出；也没说两种颜色的棋子能否组成同一个棋块（我按围棋的习惯理解为同色才连）。']],
  9: [['Accepting a rule needs a hand-checked construction that grows past 10,000 cells. Someone must build one by hand for every world, which may limit how many worlds can be made.', '一条规则要被接受，需要有人手工构造出长到 10,000 格以上的种子。每个世界都要人手做一个，这可能限制能生成的世界数量。']],
  10: [['The level rewards, thresholds and penalty schedule are not printed for either world, and the bonus for split pairs has no size.', '两个世界的各级奖励、门槛和罚分表都没有给出，拆开的牌对加多少分也没有说明。']],
};

function md(s) { const p = el('span'); s.split(/(`[^`]+`|\*\*[^*]+\*\*)/).forEach((x) => p.append(x.startsWith('`') ? el('code', {}, x.slice(1, -1)) : x.startsWith('**') ? el('b', {}, x.slice(2, -2)) : x)); return p; }
function body(nodes) { return nodes.map((n) => (n.p ? el('p', {}, md(n.p)) : el('ul', {}, ...n.ul.map((x) => el('li', {}, md(x)))))); }

async function main() {
  const D = await (await fetch(new URL('../v1/data.json', import.meta.url))).json();
  $('#v1-intro').append(...body(D.intro)); $('#v1-scoring').append(...body(D.scoring));
  // panel votes
  const pv = $('#fig-panel'), cols = el('div', { class: 'cols-wrap v1-cols' }), plot = el('div', { class: 'cols' });
  [0, 0.5, 1].forEach((v) => plot.append(el('div', { class: 'gl', style: `bottom:${v * 100}%` }, el('span', {}, `${v * 100}%`))));
  D.panel.forEach((r) => plot.append(el('div', { class: 'grp', title: `${r.task}: ${r.first}/14, ${r.second}/12, depth ${r.depth}` }, el('div', { class: 'bar llm', style: `height:${(r.first / 14) * 100}%` }, el('b', {}, `${r.first}`)), el('div', { class: 'bar st', style: `height:${(r.second / 12) * 100}%` }, el('b', {}, `${r.second}`)))));
  cols.append(plot, el('div', { class: 'cats' }, ...D.panel.map((r) => el('a', { href: `#t${D.tasks.find((x) => x.name === r.task).n}` }, r.task))));
  const pvHead = () => el('div', { class: 'fig-head' }, el('div', { class: 'legend' }, el('span', {}, el('i', { class: 'box', style: '--c:var(--gen)' }), t('first panel, votes of 14', '第一轮 panel，14 票中')), el('span', {}, el('i', { class: 'box', style: '--c:var(--st)' }), t('second panel, votes of 12', '第二轮 panel，12 票中'))));
  pv.append(pvHead(), el('div', { class: 'scroll' }, cols));
  listeners.add(() => pv.firstChild.replaceWith(pvHead()));
  // tasks
  const host = $('#v1-tasks');
  D.tasks.forEach((tk, i) => {
    const sec = el('section', { id: `t${tk.n}`, class: 'v1-task' }), head = el('div', { class: 'col' }), vis = el('figure', { class: 'mid v1-vis' }), text = el('div', { class: 'col' });
    const changed = { 'Code Reef': 'scoring', 'Freight Hands': 'scoring', 'False Colours': 'prices', 'Blind Claims': 'end rule' }[tk.name];
    const write = () => {
      const pr = D.panel.find((x) => x.task === tk.name);
      head.replaceChildren(el('h2', {}, el('span', { class: 'v1-n' }, String(tk.n)), tk.name), el('p', { class: 'dek' }, lang() === 'zh' ? ZH[tk.n][0] : (tk.rest[0].ul.find((x) => x.startsWith('Skill:'))?.replace('Skill: ', '') ?? '').replace(/^./, (c) => c.toUpperCase())),
        el('p', { class: 'v1-meta' }, t(`Panel votes ${pr.first} of 14, then ${pr.second} of 12 · depth guess ${pr.depth} of 10`, `panel 票数：第一轮 14 票中 ${pr.first}，第二轮 12 票中 ${pr.second} · 深度估计 ${pr.depth} / 10`)));
      const kill = D.kill[tk.name];
      text.replaceChildren(el('h3', {}, t('Rules', '规则'), lang() === 'zh' ? el('span', { class: 'v1-en' }, '（英文原文）') : null), el('p', { class: 'v1-rules' }, md(tk.rules)), ...body(tk.rest),
        ...(lang() === 'zh' ? [el('p', {}, el('b', {}, '考察的能力：'), ZH[tk.n][1])] : []),
        ...(kill ? [el('div', { class: 'v1-risk' }, el('b', {}, t('What could still kill it. ', '可能让它失效的风险。')), md(kill))] : []),
        ...(changed ? [el('div', { class: 'v1-risk soft' }, t({ scoring: 'The scoring rule was', prices: 'The prices were', 'end rule': 'The end rule was' }[changed] + ' changed after the second panel and has not been attacked again.', `它的${{ scoring: '计分规则', prices: '代价设定', 'end rule': '终局规则' }[changed]}在第二轮 panel 之后改过，还没有再被攻击检验。`))] : []),
        el('div', { class: 'v1-q' }, el('b', {}, t('Questions I had while drawing it. ', '画图时发现的疑问。')), ...Q[tk.n].map(([en, zh]) => el('p', {}, t(en, zh)))));
    };
    write(); listeners.add(write);
    sec.append(head, vis, text); host.append(sec);
    listeners.add(VIS[i](vis));
  });
  // pilot
  const pt = $('#fig-pilot');
  const drawPilot = () => {
    const rows = D.pilot.rows.flatMap((r) => { const ms = r[1].split(/, (?=\d|scatter|\d)/), ws = r[2].replace(/ of (\d+)/, '').split(', '), of = +r[2].match(/of (\d+)/)[1]; return ms.map((m, i) => ({ game: r[0], match: m, won: +ws[i], of })); });
    const tb = el('div', { class: 'v1-pilot' });
    let g0 = '';
    rows.forEach((r) => { if (r.game !== g0) { tb.append(el('div', { class: 'pg' }, r.game)); g0 = r.game; } tb.append(el('div', { class: 'pr' }, el('span', {}, r.match.replace(/(\d),(\d)/g, '$1,$2')), el('span', { class: 'pbar' }, el('i', { style: `width:${(r.won / r.of) * 100}%` })), el('span', {}, `${r.won} / ${r.of}`))); });
    pt.replaceChildren(el('div', { class: 'fig-head' }, el('span', {}, t('Games won by the first-named player', '前一位玩家的胜局数'))), tb);
  };
  drawPilot(); listeners.add(drawPilot);
  $('#v1-pilot-text').append(...body(D.pilot.text)); $('#v1-reserves').append(...body(D.reserves)); $('#v1-chosen').append(...body(D.chosen));
  mountPros(t).then((fs) => fs.forEach((f) => listeners.add(f))).catch((e) => console.error(e));
}

function setLang(next) { root.dataset.lang = next; root.lang = next === 'zh' ? 'zh-Hans' : 'en'; $('#btn-lang-en').setAttribute('aria-pressed', String(next === 'en')); $('#btn-lang-zh').setAttribute('aria-pressed', String(next === 'zh')); listeners.forEach((f) => f(next)); }
$('#btn-lang-en').addEventListener('click', () => setLang('en'));
$('#btn-lang-zh').addEventListener('click', () => setLang('zh'));
main().catch((e) => { console.error(e); });
