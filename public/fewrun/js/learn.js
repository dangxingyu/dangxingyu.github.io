// "Can a language model keep learning?": language switch and the figures. Numbers come from learn/data.json (llm/gpu/site_data.py).
const NS = 'http://www.w3.org/2000/svg', root = document.documentElement, $ = (id) => document.getElementById(id);
const t = (en, zh) => (root.dataset.lang === 'zh' ? zh : en);
const h = (tag, a = {}, ...k) => { const n = document.createElement(tag); for (const [x, v] of Object.entries(a)) if (v != null) n.setAttribute(x, v); n.append(...k); return n; };
const s = (tag, a, txt) => { const n = document.createElementNS(NS, tag); for (const [x, v] of Object.entries(a)) n.setAttribute(x, v); if (txt != null) n.textContent = txt; return n; };
const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, pct = (v) => `${Math.round(v)}%`, tip = $('tip');
const draws = [];
function setLang(next) {
  root.dataset.lang = next; root.lang = next === 'zh' ? 'zh-Hans' : 'en';
  for (const l of ['en', 'zh']) $(`btn-lang-${l}`).setAttribute('aria-pressed', String(l === next));
  draws.forEach((f) => f());
}
$('btn-lang-en').addEventListener('click', () => setLang('en'));
$('btn-lang-zh').addEventListener('click', () => setLang('zh'));

const legend = (items, box) => h('div', { class: 'legend' }, ...items.map(([c, name]) => h('span', {}, h('i', { class: box ? 'box' : 'line', style: `--c:${c}` }), name)));
function hover(node, info) {
  node.addEventListener('pointermove', (ev) => {
    const d = info(ev); if (!d) { tip.hidden = true; return; }
    tip.replaceChildren(h('div', { class: 'tip-h' }, d.title), ...d.rows.map(([c, val, name]) => h('div', { class: 'tip-r lr' }, h('i', { style: `background:${c}` }), h('b', {}, val), h('span', {}, name))));
    tip.hidden = false; tip.style.left = `${Math.min(innerWidth - tip.offsetWidth - 8, ev.clientX + 14)}px`; tip.style.top = `${ev.clientY + 16}px`;
  });
  node.addEventListener('pointerleave', () => { tip.hidden = true; });
}
const seeds = (v) => (v.length > 1 ? `${Math.round(mean(v))}% (${v.map((x) => Math.round(x)).join(', ')})` : pct(v[0]));

// lines: [{c, name, pts: [[u 0..1, [win rates]]], label}]
function lines({ W = 600, H = 330, y0, y1, step, xs, series, right = 16, title, aria }) {
  const L = 44, T = 14, B = 34, v = s('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', role: 'img', 'aria-label': aria });
  const X = (u) => L + 10 + u * (W - L - 10 - right), Y = (e) => T + (1 - (e - y0) / (y1 - y0)) * (H - T - B);
  for (let e = y0; e <= y1; e += step) v.append(s('line', { x1: L, x2: W - right, y1: Y(e), y2: Y(e), class: 'g' }), s('text', { x: L - 8, y: Y(e) + 4, 'text-anchor': 'end', class: 'ax' }, `${e}%`));
  xs.forEach(([u, lab]) => v.append(s('text', { x: X(u), y: H - 10, 'text-anchor': 'middle', class: 'ax' }, lab)));
  for (const l of series) {
    v.append(s('path', { d: l.pts.map(([u, e], i) => `${i ? 'L' : 'M'}${X(u).toFixed(1)} ${Y(mean(e)).toFixed(1)}`).join(''), fill: 'none', stroke: l.c, 'stroke-width': 2.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
    l.pts.forEach(([u, e]) => v.append(s('circle', { cx: X(u), cy: Y(mean(e)), r: 4, fill: l.c, stroke: 'var(--paper)', 'stroke-width': 1.5 })));
    if (l.label) { const [u, e] = l.pts.at(-1); v.append(s('text', { x: X(u) + 11, y: Y(mean(e)) + 5 + (l.dy || 0), class: 'end' }, l.label)); }
  }
  hover(v, (ev) => {
    const r = v.getBoundingClientRect(), u = ((ev.clientX - r.left) * (W / r.width) - L - 10) / (W - L - 10 - right);
    const at = xs.reduce((a, b) => (Math.abs(b[0] - u) < Math.abs(a[0] - u) ? b : a)), rows = series.map((l) => [l, l.pts.find((p) => p[0] === at[0])]).filter((x) => x[1]).sort((a, b) => mean(b[1][1]) - mean(a[1][1]));
    return rows.length ? { title: title(at[1]), rows: rows.map(([l, p]) => [l.c, seeds(p[1]), l.name]) } : null;
  });
  return v;
}

// grouped columns: groups [{name, bars: [{c, v: [win rates], name}]}]
function columns(groups, few) {
  const plot = h('div', { class: `cols lr-cols${few ? ' few' : ''}` });
  for (const e of [0, 25, 50, 75, 100]) plot.append(h('div', { class: 'gl', style: `bottom:${e}%` }, h('span', {}, `${e}%`)));
  for (const g of groups) {
    const grp = h('div', { class: 'grp' }, ...g.bars.map((b) => h('div', { class: 'bar', style: `height:${mean(b.v)}%;background:${b.c}` }, h('b', {}, String(Math.round(mean(b.v)))))));
    hover(grp, () => ({ title: g.full || g.name, rows: g.bars.map((b) => [b.c, seeds(b.v), b.name]) }));
    plot.append(grp);
  }
  return h('div', { class: 'scroll' }, h('div', { class: 'cols-wrap lr-wrap' }, plot, h('div', { class: 'cats' }, ...groups.map((g) => h('span', {}, g.name)))));
}

const D = await (await fetch(new URL('../learn/data.json', import.meta.url))).json();
const fig = (id, f) => { const go = () => $(id).replaceChildren(...f()); draws.push(go); go(); };

fig('fig-keep', () => {
  const old = t('old rule', '旧规则'), now = t('new rule', '新规则'), G = [
    ['before', t('before the new rule', '学新规则之前')], ['none', t('nothing', '什么都不混')], ['r3', t('3 old records', '3 局旧棋谱')], ['u3', t('3 old records, repeated', '3 局旧棋谱，反复练')],
    ['r10', t('10 old records', '10 局旧棋谱')], ['self', t('30 games against itself', '自己和自己下的 30 局')], ['r30', t('30 old records', '30 局旧棋谱')]];
  return [h('div', { class: 'fig-head' }, legend([['var(--st)', old], ['var(--gen)', now]], true)),
    columns(G.map(([k, name]) => ({ name, bars: [{ c: 'var(--st)', v: D.keep[k].B, name: old }, { c: 'var(--gen)', v: D.keep[k].A, name: now }] })))];
});

fig('fig-steps', () => {
  const X = { 640: 0, 1290: 1 / 3, 2580: 2 / 3, 3870: 1 }, C = { 10: 'var(--gen)', 30: 'var(--teal)', 100: 'var(--grey)', 900: 'var(--st)' }, name = (k) => t(`${k} records`, `${k} 局棋谱`);
  return [h('div', { class: 'fig-head' }, legend(Object.keys(C).map((k) => [C[k], name(k)]))),
    lines({ W: 860, H: 360, y0: 50, y1: 100, step: 10, right: 30, aria: 'win rate by training steps', xs: [[0, '640'], [1 / 3, '1,290'], [2 / 3, '2,580'], [1, '3,870']], title: (x) => t(`${x} steps`, `${x} 步`),
      series: ['100', '10', '30', '900'].map((k) => ({ c: C[k], name: name(k), pts: Object.entries(D.steps[k]).map(([x, v]) => [X[x], v]) })) }),
    h('p', { class: 'lr-x' }, t('Training steps', '训练步数'))];
});

fig('fig-pro', () => {
  const N = { go: ['Go', '围棋'], A: ['A', 'A'], B: ['B', 'B'], C: [t('C (new)', 'C（新）'), t('C (new)', 'C（新）')], D: [t('D (new)', 'D（新）'), t('D (new)', 'D（新）')] };
  return [columns(Object.entries(N).map(([k, n]) => ({ name: t(...n), bars: [{ c: 'var(--st)', v: [D.pro[k]], name: t('400 games', '400 局') }] })), true)];
});

fig('fig-hard', () => {
  const C = { 0: 'var(--grey)', 30: 'var(--teal)', 250: 'var(--gen)', 900: 'var(--st)' }, steps = (x) => t(`${Number(x).toLocaleString('en')} steps`, `${Number(x).toLocaleString('en')} 步`), name = (k) => t(`${k} records`, `${k} 局棋谱`);
  const G = [['0', 0, [D.hard.none]], ...['30', '900', '250'].flatMap((k) => Object.entries(D.hard[k]).map(([x, v]) => [k, +x, v]))].sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  return [h('div', { class: 'fig-head' }, legend([['var(--teal)', name(30)], ['var(--gen)', name(250)], ['var(--st)', name(900)]], true)),
    columns(G.map(([k, x, v]) => ({ name: x ? steps(x) : t('untrained', '没训练过'), bars: [{ c: C[k], v, name: x ? name(k) : t('one exam', '一次考试') }] })), true)];
});

fig('fig-rounds', () => {
  const N = { pe: ['var(--st)', 'new expert records', '新的专家棋谱'], now: ['var(--teal)', 'its own games, played by the improving model', '自己下，用不断变强的模型'], old: ['var(--gen)', 'its own games, played by the starting model', '自己下，一直用最初的模型'], own: ['var(--grey)', 'only its own moves in games it won', '只学自己赢的棋里自己的走法'] };
  const one = (title, rows) => h('div', {}, h('p', { class: 'v1-pt' }, title), lines({ y0: 50, y1: 100, step: 10, aria: title, xs: [0, 1, 2, 3, 4].map((r) => [r / 4, r ? String(r) : t('start', '起点')]), title: (x) => (/\d/.test(x) ? t(`Round ${x}`, `第 ${x} 轮`) : t('Start: 10 records', '起点：10 局棋谱')),
    series: rows.map(([k, a]) => ({ c: N[k][0], name: t(N[k][1], N[k][2]), pts: D.rounds[a].map((v, r) => [r / 4, v]) })) }));
  return [h('div', { class: 'fig-head' }, legend(Object.values(N).map(([c, en, zh]) => [c, t(en, zh)]))),
    h('div', { class: 'lr-two' }, one(t('Learning the expert\'s move at each of its positions', '在自己走到的局面上学专家的走法'), [['old', 'xd'], ['now', 'pd'], ['pe', 'pe']]), one(t('Learning the winner\'s moves', '学赢家的走法'), [['own', 'pn'], ['old', 'xw'], ['now', 'pw'], ['pe', 'pe']])),
    h('p', { class: 'lr-x' }, t('Round. Each adds 60 games or records and 660 training steps.', '轮次。每轮加 60 局，再练 660 步。'))];
});

fig('fig-outcome', () => {
  const N = { ar: ['var(--st)', 'games weighted by their result', '按输赢加权'], as: ['var(--grey)', 'the same weights, shuffled between games', '同样的权重，在各局之间打乱'] };
  return [h('div', { class: 'fig-head' }, legend(Object.values(N).map(([c, en, zh]) => [c, t(en, zh)]))),
    lines({ W: 860, H: 330, y0: 50, y1: 100, step: 10, right: 44, aria: 'learning from results only', xs: [0, 1, 2, 3].map((r) => [r / 3, r ? t(`${240 * r} games`, `${240 * r} 局`) : t('start', '起点')]), title: (x) => x,
      series: ['as', 'ar'].map((k) => ({ c: N[k][0], name: t(N[k][1], N[k][2]), pts: D.outcome[k].map((v, r) => [r / 3, v]) })) })];
});

fig('fig-notes', () => {
  const G = [['none', t('no notes', '没有笔记')], ['rules0', t('own notes, from the rules', '自己写，只看规则')], ['contrast0', t('own notes, from records', '自己写，看过棋谱')], ['goodB', t('notes written for it', '别人写好的笔记')]];
  return [columns([...G.map(([k, name]) => ({ name, bars: [{ c: 'var(--gen)', v: [D.notes[k]], name: t('192 games', '192 局') }] })), { name: t('trained on 30 records', '用 30 局棋谱训练'), bars: [{ c: 'var(--st)', v: D.steps['30'][1290], name: t('two runs, 384 games each', '两次训练，各 384 局') }] }], true)];
});

fig('fig-think', () => {
  const N = [['im30g', t('30 records', '30 局棋谱')], ['im30h', t('30 other records', '另外 30 局棋谱')], ['im900', t('900 records', '900 局棋谱')], ['pe0r2', t('10 records, two more rounds', '10 局棋谱，再加两轮')]], a = t('answers at once', '直接出招'), b = t('thinks first', '先思考');
  return [h('div', { class: 'fig-head' }, legend([['var(--st)', a], ['var(--gen)', b]], true)),
    columns(N.map(([k, name]) => ({ name, bars: [{ c: 'var(--st)', v: [D.think[k][0]], name: a }, { c: 'var(--gen)', v: [D.think[k][1]], name: b }] })))];
});
