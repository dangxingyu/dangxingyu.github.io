// Figures of the FewRun page. All measured numbers come from data/results.json.
import { TASKS } from './tasks.js';

const NS = 'http://www.w3.org/2000/svg';
const LLM = ['qwen_kshot_icl', 'qwen_embed_ridge', 'qwen_lora_sft', 'qwen_ttt_lora', 'qwen_agentic_features'];
const NAMES = {
  qwen_structured_v4: ['Structured solver', '结构化求解器'],
  qwen_kshot_icl: ['In-context learning', '上下文学习'],
  qwen_embed_ridge: ['Embedding regression', '嵌入回归'],
  qwen_lora_sft: ['LoRA fine-tuning (1.7B)', 'LoRA 微调（1.7B）'],
  qwen_ttt_lora: ['Test-time LoRA', '测试时 LoRA'],
  qwen_agentic_features: ['Model-written features', '模型编写特征'],
  classical_ml: ['Classical ML', '传统机器学习'],
  random_floor: ['Random guessing', '随机猜测'],
};
const pct = (v, d = 0) => `${(v * 100).toFixed(d)}%`;
const fine = (v) => pct(v, v > 0 && v < 0.01 ? 1 : 0);
const num = (n) => n.toLocaleString('en-US');
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, v);
  n.append(...kids.filter((k) => k != null));
  return n;
}
function sv(tag, attrs, text) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text != null) n.textContent = text;
  return n;
}

// ---- tooltip ----
const tip = document.getElementById('tip');
function showTip(x, y, title, rows) {
  tip.replaceChildren(el('div', { class: 'tip-h' }, title), ...rows.map((r) => el('div', { class: 'tip-r' },
    el('i', { style: `background:${r.color}` }), el('b', {}, r.value), el('span', {}, r.name))));
  tip.hidden = false;
  const w = tip.offsetWidth, h = tip.offsetHeight;
  tip.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, x + 14))}px`;
  tip.style.top = `${y + h + 20 > innerHeight ? y - h - 12 : y + 14}px`;
}
const hideTip = () => { tip.hidden = true; };
addEventListener('scroll', hideTip, { passive: true });

const legend = (items) => el('div', { class: 'legend' }, ...items.map((i) => el('span', {}, el('i', { class: i.kind || 'line', style: `--c:${i.color}` }), i.name)));
const stepper = (budgets, cur, label, pick) => el('div', { class: 'steps', role: 'group', 'aria-label': label },
  el('span', {}, label), ...budgets.map((b, i) => {
    const n = el('button', { type: 'button', 'aria-pressed': String(i === cur) }, num(b));
    n.addEventListener('click', () => pick(i));
    return n;
  }));
const press = (root, i) => root.querySelectorAll('.steps button').forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));

// ---- Figure 1: ten tasks at one budget ----
export function mountBudget(root, data, t) {
  let cur = data.budgets.length - 1, timer = 0, played = false;
  const best = (g, i) => LLM.map((s) => [g[s][i], s]).reduce((a, b) => (b[0] > a[0] ? b : a));
  const build = () => {
    const plot = el('div', { class: 'cols' }, ...[0, 0.25, 0.5, 0.75, 1].map((v) => el('div', { class: 'gl', style: `bottom:${v * 100}%` }, el('span', {}, pct(v)))),
      ...TASKS.map((k) => {
        const g = el('div', { class: 'grp', tabindex: '0', 'data-id': k.id }, el('div', { class: 'bar llm' }, el('b')), el('div', { class: 'bar st' }, el('b')));
        const over = (e) => {
          const d = data.grid[k.id], [v, s] = best(d, cur), r = g.getBoundingClientRect();
          showTip(e.clientX ?? r.left, e.clientY ?? r.top, `${t(k.en, k.zh)} · ${num(data.budgets[cur])}`, [
            { color: 'var(--blue)', value: fine(d.qwen_structured_v4[cur]), name: t(...NAMES.qwen_structured_v4) },
            { color: 'var(--orange)', value: fine(v), name: t(...NAMES[s]) },
            { color: 'var(--grey)', value: fine(d.random_floor[cur]), name: t(...NAMES.random_floor) }]);
        };
        g.addEventListener('pointermove', over); g.addEventListener('focus', over);
        g.addEventListener('pointerleave', hideTip); g.addEventListener('blur', hideTip);
        return g;
      }));
    root.replaceChildren(
      el('div', { class: 'fig-head' }, legend([
        { color: 'var(--blue)', kind: 'box', name: t('Structured solver', '结构化求解器') },
        { color: 'var(--orange)', kind: 'box', name: t('Best general Qwen3 method', '最好的通用 Qwen3 方法') }]),
      stepper(data.budgets, cur, t('Examples', '样本数'), (i) => { clearTimeout(timer); played = true; set(i); })),
      el('div', { class: 'scroll' }, el('div', { class: 'cols-wrap' }, plot,
        el('div', { class: 'cats' }, ...TASKS.map((k) => el('a', { href: `#task-${k.id}` }, t(k.en, k.zh)))))));
    set(cur);
  };
  const set = (i) => {
    cur = i; press(root, i);
    root.querySelectorAll('.grp').forEach((g) => {
      const d = data.grid[g.dataset.id];
      for (const [cls, v] of [['.llm', best(d, i)[0]], ['.st', d.qwen_structured_v4[i]]]) {
        const b = g.querySelector(cls); b.style.height = `${v * 100}%`; b.firstChild.textContent = fine(v);
      }
    });
  };
  build();
  // Walk once from 16 to 1,024 examples when the figure is first seen.
  new IntersectionObserver((en, ob) => {
    if (!en[0].isIntersecting) return;
    ob.disconnect();
    if (played || still()) return;
    const go = (i) => { if (played) return; set(i); if (i < data.budgets.length - 1) timer = setTimeout(go, 1300, i + 1); };
    timer = setTimeout(go, 500, 0);
  }, { threshold: 0.4 }).observe(root);
  return build;
}

// ---- line chart ----
function lines(host, { xs, series, height, target, targetName, refs = [], yMax = 1, ends = false, title, fmtX = num, mark, pad = {}, yTicks = [0, 0.5, 1] }) {
  const svg = sv('svg', { role: 'img', 'aria-label': title, tabindex: 0 });
  host.append(svg);
  let at = mark ?? null;
  const draw = () => {
    const W = host.clientWidth, H = height;
    if (!W) return;
    const p = { l: 42, r: ends ? 170 : 14, t: 12, b: 30, ...pad };
    const lx = xs.map(Math.log2), x = (v) => p.l + ((Math.log2(v) - lx[0]) / (lx.at(-1) - lx[0])) * (W - p.l - p.r);
    const y = (v) => p.t + (1 - v / yMax) * (H - p.t - p.b);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H);
    svg.replaceChildren();
    for (const v of yTicks) {
      svg.append(sv('line', { x1: p.l, x2: W - p.r, y1: y(v), y2: y(v), class: 'g' }), sv('text', { x: p.l - 8, y: y(v) + 4, 'text-anchor': 'end', class: 'ax' }, pct(v)));
    }
    xs.forEach((v) => svg.append(sv('text', { x: x(v), y: H - 8, 'text-anchor': 'middle', class: 'ax' }, fmtX(v))));
    if (target != null) svg.append(sv('line', { x1: p.l, x2: W - p.r, y1: y(target), y2: y(target), class: 'ref' }));
    for (const r of refs) svg.append(sv('line', { x1: p.l, x2: W - p.r, y1: y(r.v), y2: y(r.v), class: 'ref' }), sv('text', { x: W - p.r + 10, y: y(r.v) + 5, class: 'end' }, r.name));
    if (at != null) svg.append(sv('line', { x1: x(xs[at]), x2: x(xs[at]), y1: p.t, y2: H - p.b, class: 'cur' }));
    for (const s of series) {
      const pts = xs.map((v, i) => [v, s.v[i]]).filter((q) => q[1] != null);
      svg.append(sv('path', { d: pts.map((q, i) => `${i ? 'L' : 'M'}${x(q[0]).toFixed(1)} ${y(q[1]).toFixed(1)}`).join(''), class: 'ln', ...(s.dash ? {} : { pathLength: 1 }), fill: 'none', stroke: s.color, 'stroke-width': s.w || 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'stroke-dasharray': s.dash || 'none' }));
      if (s.end) svg.append(sv('circle', { cx: x(pts.at(-1)[0]), cy: y(pts.at(-1)[1]), r: 4, fill: s.color, stroke: 'var(--paper)', 'stroke-width': 1.5 }));
      if (s.dots) pts.forEach((q) => svg.append(sv('circle', { cx: x(q[0]), cy: y(q[1]), r: 4.5, fill: s.color, stroke: 'var(--paper)', 'stroke-width': 2 })));
      if (ends) svg.append(sv('text', { x: x(pts.at(-1)[0]) + 12, y: y(pts.at(-1)[1]) + 5 + (s.dy || 0), class: 'end' }, s.name));
    }
    svg.onpointermove = (e) => {
      const r = svg.getBoundingClientRect(), mx = e.clientX - r.left;
      const i = xs.reduce((b, v, j) => (Math.abs(x(v) - mx) < Math.abs(x(xs[b]) - mx) ? j : b), 0);
      let c = svg.querySelector('.hov');
      if (!c) { c = sv('line', { class: 'hov', y1: p.t, y2: H - p.b }); svg.append(c); }
      c.setAttribute('x1', x(xs[i])); c.setAttribute('x2', x(xs[i]));
      showTip(e.clientX, e.clientY, title ? `${title} · ${num(xs[i])}` : num(xs[i]), series.filter((s) => s.v[i] != null).map((s) => ({ color: s.color, value: fine(s.v[i]), name: s.name })).concat(target != null ? [{ color: 'var(--ink-2)', value: pct(target), name: targetName }] : []));
    };
    svg.onpointerleave = () => { hideTip(); svg.querySelector('.hov')?.remove(); };
  };
  const ro = new ResizeObserver(draw); ro.observe(host);
  draw();
  return { mark: (i) => { at = i; draw(); } };
}

// ---- Figure 2: small multiples ----
export function mountCurves(root, data, t) {
  const build = () => {
    root.replaceChildren(el('div', { class: 'fig-head' }, legend([
      { color: 'var(--blue)', name: t('Structured solver', '结构化求解器') },
      { color: 'var(--orange)', name: t('Five general Qwen3 methods', '五种通用 Qwen3 方法') },
      { color: 'var(--grey)', name: t('Classical ML', '传统机器学习') }])));
    const grid = el('div', { class: 'multi' });
    root.append(grid);
    TASKS.forEach((k) => {
      const host = el('div'), g = data.grid[k.id];
      grid.append(el('div', {}, el('a', { href: `#task-${k.id}` }, t(k.en, k.zh)), host));
      const S = (s, color, w) => ({ v: g[s], color, w, name: t(...NAMES[s]) });
      lines(host, { xs: data.budgets, height: 168, title: t(k.en, k.zh),
        fmtX: (v) => (v >= 1000 ? '1K' : v), pad: { l: 40, r: 12, b: 26 },
        series: [S('classical_ml', 'var(--grey)', 1.25), ...LLM.map((s) => S(s, 'var(--orange)', 1.25)), { ...S('qwen_structured_v4', 'var(--blue)', 2.25), end: true }] });
    });
  };
  build();
  return build;
}

// ---- table: 800 new worlds ----
export function mountFresh(root, data, t) {
  const build = () => {
    const h = [t('Task', '任务'), t('Budget', '预算'), t('Accuracy', '准确率'), t('Target', '目标'), t('Random guessing', '随机猜测'), t('Groups passing', '通过的组')];
    root.replaceChildren(el('thead', {}, el('tr', {}, ...h.map((x) => el('th', {}, x)))), el('tbody', {}, ...TASKS.map((k) => {
      const r = data.fresh[k.id];
      return el('tr', {}, el('td', {}, el('a', { href: `#task-${k.id}` }, t(k.en, k.zh))), el('td', {}, `${num(r.budget)} ${t(...k.unit)}`),
        el('td', {}, el('b', {}, pct(r.mean, 1))), el('td', {}, pct(r.target)), el('td', {}, pct(r.random, 1)), el('td', {}, `${r.groups} / ${r.of}`));
    })));
  };
  build();
  return build;
}

// ---- Figure 3: pair coverage and the model search ----
export function mountSearch(root, data, world, t) {
  let cur = 1;
  const held = world.holdout_matrix, train = [];
  for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) if (!held[a][b]) for (const o of [0, 1]) train.push(a * 16 + b * 2 + o);
  let seed = 20261221;
  const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let z = Math.imul(seed ^ (seed >>> 15), 1 | seed); z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z; return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
  const draws = Array.from({ length: 1024 }, () => train[Math.floor(rnd() * train.length)]);
  const glyph = (g) => {
    const c = el('canvas', { width: 10, height: 10 }), x = c.getContext('2d');
    x.fillStyle = '#1d272a';
    world.prototypes[g].forEach((r, i) => r.forEach((v, j) => { if (v > 0.5) x.fillRect(j, i, 1, 1); }));
    return c;
  };
  let chart, counts = new Map();
  const cellTip = (e) => {
    const c = e.target.closest('.c');
    if (!c) return hideTip();
    const k = +c.dataset.k, a = k >> 4, b = (k >> 1) & 7, held = c.classList.contains('held');
    showTip(e.clientX, e.clientY, t(`Glyph ${a + 1} with glyph ${b + 1}`, `字形 ${a + 1} 与字形 ${b + 1}`), held
      ? [{ color: 'var(--orange)', value: '—', name: t('Never in training; the test uses only pairs like this', '从不出现在训练中；测试只考这样的字形对') }]
      : [0, 1].map((o) => ({ color: 'var(--blue)', value: `${counts.get(k + o) || 0}×`, name: t(`with operator ${o + 1}, in ${num(data.budgets[cur])} examples`, `运算符 ${o + 1}，共 ${num(data.budgets[cur])} 个样本中`) })));
  };
  const build = () => {
    const mat = el('div', { class: 'mat' }, el('span'), ...Array.from({ length: 8 }, (_, b) => glyph(b)));
    for (let a = 0; a < 8; a++) {
      mat.append(glyph(a));
      for (let b = 0; b < 8; b++) mat.append(el('div', { class: held[a][b] ? 'c held' : 'c', 'data-k': a * 16 + b * 2 }, el('i'), el('i')));
    }
    mat.addEventListener('pointermove', cellTip); mat.addEventListener('pointerleave', hideTip);
    const right = el('div', { class: 'plot' });
    root.replaceChildren(
      el('div', { class: 'fig-head' }, legend([
        { color: 'var(--blue)', kind: 'box', name: t('Seen in training', '训练中见过') },
        { color: 'var(--orange)', kind: 'ring', name: t('Test only', '只用于测试') }]),
      stepper(data.budgets, cur, t('Examples', '样本数'), set)),
      el('div', { class: 'two' }, el('div', {}, mat, el('p', { class: 'read' })), right));
    chart = lines(right, { xs: data.budgets, height: 400, yMax: 0.6, yTicks: [0, 0.2, 0.4, 0.6], ends: true, mark: cur,
      refs: [{ v: 0.125, name: t('Random guessing', '随机猜测') }],
      series: [{ v: data.c3.validation, color: 'var(--blue)', w: 2.25, dots: 1, name: t('Cross-validation', '交叉验证') },
        { v: data.c3.heldout, color: 'var(--orange)', w: 2.25, dots: 1, name: t('Test', '测试') }] });
    set(cur);
  };
  const set = (i) => {
    cur = i; press(root, i);
    const N = data.budgets[i], seen = new Set(draws.slice(0, N));
    counts = new Map(); draws.slice(0, N).forEach((k) => counts.set(k, (counts.get(k) || 0) + 1));
    root.querySelectorAll('.mat .c').forEach((c) => [...c.children].forEach((h, o) => h.classList.toggle('on', seen.has(+c.dataset.k + o))));
    const p = 1 - (95 / 96) ** (0.75 * N);
    root.querySelector('.read').replaceChildren(el('b', {}, pct(p, p > 0.99 ? 2 : 0)), t(' of validation items repeat a combination from the training folds.', ' 的验证题重复了训练折中的组合。'));
    chart.mark(i);
  };
  build();
  return build;
}

// ---- Figure 4: two ways to split folds ----
export function mountFolds(root, data, t) {
  const build = () => {
    const f = data.c3.folds;
    root.replaceChildren(el('div', { class: 'fig-head' }, legend([
      { color: 'var(--orange)', kind: 'box', name: t('Random folds', '随机分折') },
      { color: 'var(--blue)', kind: 'box', name: t('Each glyph pair in one fold', '每个字形对只在一个折里') }])),
    el('div', { class: 'cols-wrap' }, el('div', { class: 'cols few' }, ...[0, 0.2, 0.4, 0.6].map((v) => el('div', { class: 'gl', style: `bottom:${v / 0.006}%` }, el('span', {}, pct(v)))),
      ...[0, 1].map((i) => el('div', { class: 'grp' }, ...[['llm', f.random[i]], ['st', f.grouped[i]]].map(([c, v]) => el('div', { class: `bar ${c}`, style: `height:${v / 0.006}%` }, el('b', {}, fine(v))))))),
    el('div', { class: 'cats' }, ...[256, 1024].map((n) => el('span', {}, `${num(n)} ${t('examples', '个样本')}`)))));
  };
  build();
  return build;
}

// ---- Figure 5: exact inference on Glyph Machine ----
export function mountExact(root, data, t) {
  const build = () => {
    const host = el('div'), r = data.c3.exact.filter((e) => e.n >= 8);
    root.replaceChildren(el('div', { class: 'fig-head' }, legend([
      { color: 'var(--blue)', name: t('New solver', '新求解器') },
      { color: 'var(--grey)', name: t('Previous solver', '之前的求解器') },
      { color: 'var(--teal)', name: t('Ideal learner given glyph identities', '已知字形身份的理想学习器') }])), host);
    lines(host, { xs: r.map((e) => e.n), height: 340, yTicks: [0, 0.25, 0.5, 0.75, 1], title: t('Examples', '样本数'),
      series: [{ v: r.map((e) => e.old), color: 'var(--grey)', w: 2.25, dots: 1, name: t('Previous solver', '之前的求解器') },
        { v: r.map((e) => e.new), color: 'var(--blue)', w: 2.25, dots: 1, name: t('New solver', '新求解器') },
        { v: r.map((e) => e.ideal), color: 'var(--teal)', w: 1.5, name: t('Ideal learner', '理想学习器') }] });
  };
  build();
  return build;
}

// ---- Hero: twenty learning curves with notes on either side ----
export function mountHero(root, data, t) {
  const B = data.budgets, G = data.grid, task = (id) => TASKS.find((k) => k.id === id);
  const gen = (id) => B.map((_, i) => Math.max(...LLM.map((s) => G[id][s][i])));
  const genBest = (id, i) => LLM.reduce((a, s) => (G[id][s][i] > G[id][a][i] ? s : a), LLM[0]);
  const st = (id) => G[id].qwen_structured_v4;
  const P = (v) => pct(v);
  const F = data.fresh;
  // n: badge number; id: task; who: 'st' or 'gen'; seg: segment of the line that carries the badge
  const NOTES = [
    { n: 1, id: 'c3', who: 'st', seg: 0, h: ['Sixteen examples', '十六个样本'],
      p: () => [`On Glyph Machine the structured solver is at <b class="c-st">${P(st('c3')[0])}</b> after 16 examples and <b class="c-st">${P(st('c3')[1])}</b> from 64.`,
        `在「字形机器」上，结构化求解器用 16 个样本就有 <b class="c-st">${P(st('c3')[0])}</b>，64 个起达到 <b class="c-st">${P(st('c3')[1])}</b>。`] },
    { n: 2, id: 'a2', who: 'st', seg: 1, h: ['A table fills itself', '表格自己填满'],
      p: () => [`Alien Algebra stays at <b class="c-st">${P(st('a2')[1])}</b> until 256 queries pin down its Latin squares, then reaches <b class="c-st">${P(st('a2')[2])}</b>.`,
        `「外星代数」一直停在 <b class="c-st">${P(st('a2')[1])}</b>，直到 256 次查询把拉丁方确定下来，随即达到 <b class="c-st">${P(st('a2')[2])}</b>。`] },
    { n: 3, id: 'b4', who: 'st', seg: 2, h: ['One score for five moves', '五步只给一个分'],
      p: () => [`Delayed Assembly reports one total per five choices. Untangling them takes 1,024 steps, then the structured solver reaches <b class="c-st">${P(st('b4')[3])}</b>.`,
        `「延迟装配」每五次选择只给一个总分。把它们拆开需要 1,024 步，之后结构化求解器达到 <b class="c-st">${P(st('b4')[3])}</b>。`] },
    { n: 4, id: 'c1', who: 'gen', seg: 2, h: ['Where language helps', '语言有用的地方'],
      p: () => [`Hidden Judge is where a general method comes closest: <span class="c-gen">${t(...NAMES[genBest('c1', 3)])}</span> reaches <b class="c-gen">${P(gen('c1')[3])}</b>.`,
        `「隐藏评审」是通用方法最接近的任务：<span class="c-gen">${t(...NAMES[genBest('c1', 3)])}</span>达到 <b class="c-gen">${P(gen('c1')[3])}</b>。`] },
    { n: 5, id: 'b3', who: 'st', seg: 2, h: ['The slowest task', '最慢的任务'],
      p: () => [`Diagnostic Lab is at <b class="c-st">${P(st('b3')[2])}</b> after 256 steps and <b class="c-st">${P(st('b3')[3])}</b> after 1,024. With 2,048 it averages <b class="c-st">${pct(F.b3.mean)}</b> on 800 new worlds.`,
        `「诊断实验室」256 步时 <b class="c-st">${P(st('b3')[2])}</b>，1,024 步时 <b class="c-st">${P(st('b3')[3])}</b>。用 2,048 步时，在 800 个新世界上平均 <b class="c-st">${pct(F.b3.mean)}</b>。`] },
    { n: 6, id: 'b2', who: 'gen', seg: 1, h: ['A coin flip', '抛硬币'],
      p: () => [`On Causal Lab the best general method stays at <b class="c-gen">${P(gen('b2')[3])}</b>, where guessing gives ${P(G.b2.random_floor[3])}. The structured solver reaches <b class="c-st">${P(st('b2')[3])}</b>.`,
        `在「因果实验室」上，最好的通用方法停在 <b class="c-gen">${P(gen('b2')[3])}</b>，瞎猜也有 ${P(G.b2.random_floor[3])}。结构化求解器达到 <b class="c-st">${P(st('b2')[3])}</b>。`] },
  ];
  let svg, host, focus = null, x, y;
  const series = TASKS.flatMap((k) => [{ id: k.id, who: 'gen', v: gen(k.id) }, { id: k.id, who: 'st', v: st(k.id) }]);
  const key = (s) => `${s.id}-${s.who}`;
  const note = (n) => el('div', { class: 'note', 'data-k': `${n.id}-${n.who}` });
  const build = () => {
    const l = el('div', { class: 'notes l' }), r = el('div', { class: 'notes r' });
    NOTES.forEach((n) => {
      const d = note(n), [en, zh] = n.p();
      d.innerHTML = `<h4><i>${n.n}</i>${t(...n.h)}</h4><p>${t(en, zh)}</p>`;
      d.addEventListener('pointerenter', () => setFocus(d.dataset.k)); d.addEventListener('pointerleave', () => setFocus(null));
      (n.n % 2 ? l : r).append(d);
    });
    host = el('div', { class: 'hero-plot' });
    const foot = el('div', { class: 'foot-row' });
    foot.innerHTML = `<span>${t('Each <b class="c-st">purple line</b> is the structured solver on one task. The <b class="c-gen">ochre band</b> spans the best general Qwen3 method across all ten tasks. Five worlds per point.',
      '每条<b class="c-st">紫线</b>是结构化求解器在一个任务上的结果；<b class="c-gen">赭色区域</b>是最好的通用 Qwen3 方法在全部十个任务上的范围。每个点为五个世界的平均。')}</span><span>${t('Point at a line or a note.', '把鼠标移到线或注释上。')}</span>`;
    root.replaceChildren(el('div', { class: 'hero-in' }, l, host, r), foot);
    svg = sv('svg', { role: 'img', 'aria-label': t('Accuracy against examples for ten tasks', '十个任务的准确率随样本数变化') });
    host.append(svg);
    new ResizeObserver(draw).observe(host);
    draw();
  };
  // Monotone cubic through equally spaced points (Fritsch–Carlson), so jumps read as smooth S-curves without overshoot.
  const smooth = (pts) => {
    const n = pts.length, d = [], m = [];
    for (let i = 0; i < n - 1; i++) d.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]));
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    for (let i = 0; i < n - 1; i++) {
      if (!d[i]) { m[i] = m[i + 1] = 0; continue; }
      const a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b;
      if (h > 9) { const k = 3 / Math.sqrt(h); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; }
    }
    let path = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < n - 1; i++) {
      const h = (pts[i + 1][0] - pts[i][0]) / 3;
      path += `C${(pts[i][0] + h).toFixed(1)} ${(pts[i][1] + m[i] * h).toFixed(1)} ${(pts[i + 1][0] - h).toFixed(1)} ${(pts[i + 1][1] - m[i + 1] * h).toFixed(1)} ${pts[i + 1][0].toFixed(1)} ${pts[i + 1][1].toFixed(1)}`;
    }
    return path;
  };
  const draw = () => {
    const W = host.clientWidth, H = Math.max(360, Math.min(480, W * 0.7));
    if (!W) return;
    const p = { l: 40, r: 14, t: 16, b: 34 };
    x = (i) => p.l + (i / (B.length - 1)) * (W - p.l - p.r);
    y = (v) => p.t + (1 - v) * (H - p.t - p.b);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H);
    svg.replaceChildren();
    const defs = sv('defs', {});
    const grad = sv('linearGradient', { id: 'gen-wash', x1: 0, y1: 0, x2: 0, y2: 1 });
    grad.append(sv('stop', { offset: 0, 'stop-color': 'var(--gen)', 'stop-opacity': 0.22 }), sv('stop', { offset: 1, 'stop-color': 'var(--gen)', 'stop-opacity': 0.06 }));
    defs.append(grad); svg.append(defs);
    for (const v of [0, 0.5, 1]) svg.append(sv('line', { x1: p.l, x2: W - p.r, y1: y(v), y2: y(v), class: 'g' }), sv('text', { x: p.l - 8, y: y(v) + 4, 'text-anchor': 'end', class: 'ax' }, pct(v)));
    B.forEach((b, i) => svg.append(sv('text', { x: x(i), y: H - 10, 'text-anchor': i ? (i === B.length - 1 ? 'end' : 'middle') : 'start', class: 'ax' }, i === B.length - 1 ? t(`${num(b)} examples`, `${num(b)} 个样本`) : num(b))));
    const curve = (v) => smooth(v.map((q, i) => [x(i), y(q)]));
    // where the general methods live: the band between the lowest and highest of their ten curves
    const gens = TASKS.map((k) => gen(k.id)), hi = B.map((_, i) => Math.max(...gens.map((g) => g[i]))), lo = B.map((_, i) => Math.min(...gens.map((g) => g[i])));
    const top = curve(hi), bottom = smooth(lo.map((q, i) => [x(i), y(q)]).reverse());
    svg.append(sv('path', { d: `${top}L${bottom.slice(1)}Z`, fill: 'url(#gen-wash)', stroke: 'none' }));
    const bandLabel = sv('text', { x: x(0) + 14, y: y(0.34), class: 'band-l' }, t('general Qwen3 methods, all ten tasks', '通用 Qwen3 方法，全部十个任务'));
    svg.append(bandLabel);
    const marked = new Map(NOTES.map((n) => [`${n.id}-${n.who}`, n]));
    const order = [...series].sort((a, b) => (a.who === 'st') - (b.who === 'st') || marked.has(key(a)) - marked.has(key(b)));
    for (const s of order) {
      const k = key(s), on = marked.has(k), isSt = s.who === 'st';
      if (!isSt && !on) continue; // unmarked general curves are inside the band
      const g = sv('g', { 'data-k': k });
      g.append(sv('path', { d: curve(s.v), class: 'hl ln', pathLength: 1, stroke: isSt ? 'var(--st)' : 'var(--gen-ink)', 'stroke-width': on ? 2.25 : 1.25, opacity: on ? 0.95 : 0.32 }), sv('path', { d: curve(s.v), class: 'hit' }));
      g.addEventListener('pointerenter', () => setFocus(k));
      g.addEventListener('pointermove', (e) => {
        const kk = task(s.id), i = Math.round(((e.clientX - svg.getBoundingClientRect().left) - p.l) / ((W - p.l - p.r) / (B.length - 1)));
        const j = Math.max(0, Math.min(B.length - 1, i));
        showTip(e.clientX, e.clientY, `${t(kk.en, kk.zh)} · ${num(B[j])}`, [
          { color: 'var(--st)', value: fine(st(s.id)[j]), name: t(...NAMES.qwen_structured_v4) },
          { color: 'var(--gen)', value: fine(gen(s.id)[j]), name: t(...NAMES[genBest(s.id, j)]) }]);
      });
      g.addEventListener('pointerleave', () => { setFocus(null); hideTip(); });
      svg.append(g);
      if (isSt) {
        const end = sv('circle', { cx: x(B.length - 1), cy: y(s.v.at(-1)), r: on ? 3.5 : 2.5, fill: 'var(--st)', opacity: on ? 1 : 0.4, 'data-k': k, class: 'endpt' });
        svg.append(end);
      }
    }
    // badges sit on their curve, slid along it until they clear one another
    const placed = [];
    for (const n of NOTES) {
      const path = svg.querySelector(`g[data-k="${n.id}-${n.who}"] .hl`), L = path.getTotalLength();
      const atX = (X) => { let lo2 = 0, hi2 = L; for (let it = 0; it < 30; it++) { const mid = (lo2 + hi2) / 2; if (path.getPointAtLength(mid).x < X) lo2 = mid; else hi2 = mid; } return path.getPointAtLength(lo2); };
      let best = null;
      for (const f of [0.5, 0.36, 0.64, 0.24, 0.76, 0.12, 0.88]) {
        const q = atX(x(n.seg) + f * (x(n.seg + 1) - x(n.seg)));
        const dmin = Math.min(Infinity, ...placed.map((r) => Math.hypot(r.x - q.x, r.y - q.y)));
        if (!best || dmin > best.d) best = { x: q.x, y: q.y, d: dmin };
        if (dmin > 30) break;
      }
      placed.push(best);
      const b = sv('g', { class: 'badge', 'data-k': `${n.id}-${n.who}` });
      b.append(sv('circle', { cx: best.x, cy: best.y, r: 9 }), sv('text', { x: best.x, y: best.y + 3.8 }, n.n));
      b.addEventListener('pointerenter', () => setFocus(b.dataset.k)); b.addEventListener('pointerleave', () => setFocus(null));
      svg.append(b);
    }
    setFocus(focus);
  };
  const setFocus = (k) => {
    focus = k;
    root.classList.toggle('focus', !!k);
    root.querySelectorAll('.note').forEach((d) => d.classList.toggle('on', d.dataset.k === k));
    svg.querySelectorAll('g[data-k]').forEach((g) => {
      const path = g.querySelector('.hl');
      if (!path) { g.style.opacity = !k || g.dataset.k === k ? 1 : 0.25; return; }
      const dot = svg.querySelector(`.endpt[data-k="${g.dataset.k}"]`);
      if (dot) dot.style.opacity = !k ? '' : g.dataset.k === k ? 1 : 0.15;
      const base = +path.getAttribute('opacity') > 0.5;
      path.style.opacity = !k ? '' : g.dataset.k === k ? 1 : base ? 0.25 : 0.12;
      path.style.strokeWidth = g.dataset.k === k ? 2.75 : '';
      if (g.dataset.k === k) g.parentNode.insertBefore(g, svg.querySelector('.badge, .endpt'));
    });
  };
  build();
  return build;
}

// ---- What the structured solver does on each task ----
const ALGO = {
  a1: ['Lists every combination of the hidden rules (edge wrapping, capture directions, scoring), rules out those that contradict the games it has seen, then plays with a depth-3 alpha-beta search.', '列出隐藏规则（边界回绕、翻子方向、计分方式）的所有组合，排除与已见对局矛盾的那些，再用深度 3 的 alpha-beta 搜索下棋。'],
  a2: ['Queries the operation tables. Every row and column of a Latin square is a permutation, so each answer fixes other cells for free.', '查询运算表。拉丁方的每行每列都是一个排列，所以每查到一格，都能顺带推出其他格。'],
  a3: ['Finds an instruction whose square is invertible, uses it to turn three-step results into single-step transitions, learns each instruction, and then simulates long programs.', '找到一条平方后可逆的指令，用它把三步程序的结果拆成单步转移，学出每条指令的含义，再模拟长程序。'],
  b1: ['Plans the whole experiment before using any ingredients, discovers the recipe tree tier by tier, then crafts the target in dependency order.', '动用原料之前先规划整套实验，逐层试出配方树，再按依赖顺序合成目标。'],
  b2: ['Intervenes on variables and fits every noisy logic gate jointly, under the constraint that the graph has no cycles, then answers multi-variable interventions with that graph.', '对变量做干预，在「图中无环」的约束下联合拟合每个带噪声的逻辑门，再用这张图回答多变量干预。'],
  b3: ['Fits one decision tree to all patients, assigning tests to nodes by maximum-weight matching, and picks the next test by approximate information gain.', '用所有病人拟合一棵决策树，以最大权匹配把检测分配到各节点，再按近似信息增益选下一项检测。'],
  b4: ['Spreads each five-step total back over pairs of consecutive parts with ridge regression, which recovers the 3×3 rule between neighbours.', '用岭回归把每五步的总分摊回相邻零件对上，从而还原相邻零件之间的 3×3 规则。'],
  c1: ['<span class="qw">Calls Qwen3-4B.</span> Mines the judging criteria from training texts, pairs opposite phrasings, asks the model which way each clause leans, and fits a utility over the criteria.', '<span class="qw">调用 Qwen3-4B。</span>从训练文本中找出评审标准，把意思相反的说法配成对，让模型判断每个子句偏向哪一边，再拟合一个关于这些标准的效用函数。'],
  c2: ['Reduces the 64 channels, then fits a low-rank quadratic boundary while modelling the 8% of flipped labels explicitly.', '先给 64 路信号降维，再拟合一个低秩二次边界，同时显式建模 8% 被翻转的标签。'],
  c3: ['Clusters the glyphs while allowing for shifts, which recovers the eight prototypes, then solves for their values modulo 8.', '在允许平移的前提下对字形聚类，还原出八个原型，再解出它们模 8 下代表的数。'],
};
export function mountAlgo(root, data, t) {
  const build = () => {
    root.replaceChildren(...TASKS.flatMap((k) => {
      const dd = el('dd'); dd.innerHTML = t(...ALGO[k.id]);
      return [el('dt', {}, el('a', { href: `#task-${k.id}` }, t(k.en, k.zh))), dd];
    }));
  };
  build();
  return build;
}

// ---- Qwen's two answers on Glyph Machine ----
export function mountPlans(root, data, t) {
  const P = data.c3.plans, at = [256, 1024];
  let cur = 0;
  const show = (raw) => {
    const pre = el('pre');
    raw.forEach((o, i) => {
      pre.append(i ? ',\n{' : '[{');
      Object.entries(o).forEach(([k, v], j, a) => {
        pre.append(`\n  "${k}": `);
        const txt = JSON.stringify(v);
        if (k === 'clusters') pre.append(el('mark', {}, txt)); else pre.append(txt);
        if (j < a.length - 1) pre.append(',');
      });
      pre.append('\n}');
    });
    pre.append(']');
    return pre;
  };
  const build = () => {
    const card = (arm, h) => el('div', { class: `plan ${arm}` }, el('h4', {}, h), show(P[arm].raw),
      el('div', { class: 'acc' }, el('b'), el('span')), el('div', { class: 'meter' }, el('i')));
    root.replaceChildren(el('div', { class: 'fig-head' }, el('span', {}, t('Test accuracy of the search that used each answer', '使用各回答的搜索的测试准确率')),
      stepper(at, cur, t('Examples', '样本数'), set)),
    el('div', { class: 'plans' }, card('blind', t('Without the description', '看不到任务说明')), card('desc', t('With the description', '看到任务说明'))));
    set(cur);
  };
  const set = (i) => {
    cur = i; press(root, i);
    for (const arm of ['blind', 'desc']) {
      const c = root.querySelector(`.plan.${arm}`), v = P[arm].acc[i];
      c.querySelector('.acc b').textContent = pct(v, 1);
      c.querySelector('.acc span').textContent = t(`at ${num(at[i])} examples`, `${num(at[i])} 个样本时`);
      c.querySelector('.meter i').style.width = `${v * 100}%`;
    }
  };
  build();
  return build;
}
