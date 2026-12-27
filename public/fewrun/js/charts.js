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
        const g = el('div', { class: 'grp', tabindex: '0', 'data-id': k.id }, el('div', { class: 'bar llm' }, el('b')), el('div', { class: 'bar st' }, el('b')),
          el('div', { class: 'target', style: `bottom:${data.fresh[k.id].target * 100}%` }));
        const over = (e) => {
          const d = data.grid[k.id], [v, s] = best(d, cur), r = g.getBoundingClientRect();
          showTip(e.clientX ?? r.left, e.clientY ?? r.top, `${t(k.en, k.zh)} · ${num(data.budgets[cur])}`, [
            { color: 'var(--blue)', value: fine(d.qwen_structured_v4[cur]), name: t(...NAMES.qwen_structured_v4) },
            { color: 'var(--orange)', value: fine(v), name: t(...NAMES[s]) },
            { color: 'var(--grey)', value: fine(d.random_floor[cur]), name: t(...NAMES.random_floor) },
            { color: 'var(--ink-2)', value: pct(data.fresh[k.id].target), name: t('Target', '目标') }]);
        };
        g.addEventListener('pointermove', over); g.addEventListener('focus', over);
        g.addEventListener('pointerleave', hideTip); g.addEventListener('blur', hideTip);
        return g;
      }));
    root.replaceChildren(
      el('div', { class: 'fig-head' }, legend([
        { color: 'var(--blue)', kind: 'box', name: t('Structured solver', '结构化求解器') },
        { color: 'var(--orange)', kind: 'box', name: t('Best general Qwen3 method', '最好的通用 Qwen3 方法') },
        { color: 'var(--ink-2)', kind: 'dash', name: t('Target', '目标') }]),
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
      if (s.end) svg.append(sv('circle', { cx: x(pts.at(-1)[0]), cy: y(pts.at(-1)[1]), r: 4, fill: s.color, stroke: '#fff', 'stroke-width': 1.5 }));
      if (s.dots) pts.forEach((q) => svg.append(sv('circle', { cx: x(q[0]), cy: y(q[1]), r: 4.5, fill: s.color, stroke: '#fff', 'stroke-width': 2 })));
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
      { color: 'var(--grey)', name: t('Classical ML', '传统机器学习') },
      { color: 'var(--ink-2)', kind: 'dash', name: t('Target', '目标') }])));
    const grid = el('div', { class: 'multi' });
    root.append(grid);
    TASKS.forEach((k) => {
      const host = el('div'), g = data.grid[k.id];
      grid.append(el('div', {}, el('a', { href: `#task-${k.id}` }, t(k.en, k.zh)), host));
      const S = (s, color, w) => ({ v: g[s], color, w, name: t(...NAMES[s]) });
      lines(host, { xs: data.budgets, height: 168, target: data.fresh[k.id].target, targetName: t('Target', '目标'), title: t(k.en, k.zh),
        fmtX: (v) => (v >= 1000 ? '1K' : v), pad: { l: 40, r: 12, b: 26 },
        series: [S('classical_ml', 'var(--grey)', 1.5), ...LLM.map((s) => S(s, 'var(--orange)', 1.5)), { ...S('qwen_structured_v4', 'var(--blue)', 3), end: true }] });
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
        el('td', {}, el('div', { class: 'acc' }, el('b', {}, pct(r.mean, 1)), el('span', { class: 'meter', 'aria-hidden': 'true' }, el('i', { style: `width:${r.mean * 100}%` }), el('u', { style: `left:${r.target * 100}%` })))), el('td', {}, pct(r.target)), el('td', {}, pct(r.random, 1)), el('td', {}, `${r.groups} / ${r.of}`));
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
    x.fillStyle = '#1f1f1f';
    world.prototypes[g].forEach((r, i) => r.forEach((v, j) => { if (v > 0.5) x.fillRect(j, i, 1, 1); }));
    return c;
  };
  let chart;
  const build = () => {
    const mat = el('div', { class: 'mat' }, el('span'), ...Array.from({ length: 8 }, (_, b) => glyph(b)));
    for (let a = 0; a < 8; a++) {
      mat.append(glyph(a));
      for (let b = 0; b < 8; b++) mat.append(el('div', { class: held[a][b] ? 'c held' : 'c', 'data-k': a * 16 + b * 2 }, el('i'), el('i')));
    }
    const right = el('div', { class: 'plot' });
    root.replaceChildren(
      el('div', { class: 'fig-head' }, legend([
        { color: 'var(--blue)', kind: 'box', name: t('Seen in training', '训练中见过') },
        { color: 'var(--orange)', kind: 'ring', name: t('Test only', '只用于测试') }]),
      stepper(data.budgets, cur, t('Examples', '样本数'), set)),
      el('div', { class: 'two' }, el('div', {}, mat, el('p', { class: 'read' })), right));
    chart = lines(right, { xs: data.budgets, height: 400, yMax: 0.6, yTicks: [0, 0.2, 0.4, 0.6], ends: true, mark: cur,
      refs: [{ v: 0.125, name: t('Random guessing', '随机猜测') }],
      series: [{ v: data.c3.validation, color: 'var(--blue)', w: 3, dots: 1, name: t('Cross-validation', '交叉验证') },
        { v: data.c3.heldout, color: 'var(--orange)', w: 3, dots: 1, name: t('Test', '测试') }] });
    set(cur);
  };
  const set = (i) => {
    cur = i; press(root, i);
    const N = data.budgets[i], seen = new Set(draws.slice(0, N));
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
      { color: 'var(--orange)', kind: 'dash', name: t('Ideal learner given glyph identities', '已知字形身份的理想学习器') }])), host);
    lines(host, { xs: r.map((e) => e.n), height: 340, yTicks: [0, 0.25, 0.5, 0.75, 1], title: t('Examples', '样本数'),
      series: [{ v: r.map((e) => e.old), color: 'var(--grey)', w: 3, dots: 1, name: t('Previous solver', '之前的求解器') },
        { v: r.map((e) => e.new), color: 'var(--blue)', w: 3, dots: 1, name: t('New solver', '新求解器') },
        { v: r.map((e) => e.ideal), color: 'var(--orange)', w: 2, dash: '6 5', name: t('Ideal learner', '理想学习器') }] });
  };
  build();
  return build;
}
