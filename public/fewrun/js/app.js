// FewRun page: language switch, figures and the task picker.
import { TASKS, TRACKS } from './tasks.js';
import { mountBudget, mountCurves, mountFresh, mountSearch, mountFolds, mountExact, mountHero, mountAlgo, mountPlans } from './charts.js';

const DEMOS = {
  a1: ['demo_a1_othello.js', 'mountA1'], a2: ['demo_a2_algebra.js', 'mountA2'], a3: ['demo_a3_dsl.js', 'mountA3'],
  b1: ['demo_b1_alchemy.js', 'mountB1'], b2: ['demo_b2_causal.js', 'mountB2'], b3: ['demo_b3_diagnostic.js', 'mountB3'], b4: ['demo_b4_assembly.js', 'mountB4'],
  c1: ['demo_c1_judge.js', 'mountC1'], c2: ['demo_c2_manifold.js', 'mountC2'], c3: ['demo_c3_glyph.js', 'mountC3'],
};
const root = document.documentElement, listeners = new Set(), $ = (id) => document.getElementById(id);
const lang = () => (root.dataset.lang === 'zh' ? 'zh' : 'en');
const t = (en, zh) => (lang() === 'zh' ? zh : en);

function setLang(next) {
  root.dataset.lang = next;
  root.lang = next === 'zh' ? 'zh-Hans' : 'en';
  $('btn-lang-en').setAttribute('aria-pressed', String(next === 'en'));
  $('btn-lang-zh').setAttribute('aria-pressed', String(next === 'zh'));
  for (const f of listeners) f(next);
}
$('btn-lang-en').addEventListener('click', () => setLang('en'));
$('btn-lang-zh').addEventListener('click', () => setLang('zh'));

const json = (f) => fetch(new URL(`../data/${f}`, import.meta.url)).then((r) => { if (!r.ok) throw new Error(`${f}: ${r.status}`); return r.json(); });
const tracks = {};
const track = (k) => (tracks[k] ??= json(`track_${k}.json`));

const h = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids); return n; };

function mountTasks(data) {
  const picker = $('task-picker'), stage = $('task-stage'), panes = {};
  let cur = null;
  for (const k of Object.keys(TRACKS)) {
    const label = h('span', 'tk-label');
    const row = h('div', 'tk-row');
    picker.append(h('div', `tk-track n${TASKS.filter((x) => x.track === k).length}`, label, row));
    listeners.add(() => { label.textContent = t(...TRACKS[k]); });
    label.textContent = t(...TRACKS[k]);
    for (const x of TASKS.filter((y) => y.track === k)) {
      const b = h('button', 'tk'), name = h('span');
      b.type = 'button'; b.id = `tab-${x.id}`; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', `panel-${x.id}`);
      b.innerHTML = x.icon; b.append(name);
      const say = () => { name.textContent = t(x.en, x.zh); };
      say(); listeners.add(say);
      b.addEventListener('click', () => { history.replaceState(null, '', `#task-${x.id}`); show(x.id); });
      b.addEventListener('keydown', (e) => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!d) return;
        const n = TASKS[(TASKS.findIndex((y) => y.id === x.id) + d + TASKS.length) % TASKS.length].id;
        show(n); $(`tab-${n}`).focus();
      });
      row.append(b);
      const title = h('h3'), desc = h('p'), score = h('p', 'tk-score'), box = h('div', 'wbox');
      const pane = panes[x.id] = h('div', 'tk-pane', h('div', 'tk-text', title, h('div', '', desc, score)), box);
      pane.id = `panel-${x.id}`; pane.setAttribute('role', 'tabpanel'); pane.setAttribute('aria-labelledby', b.id);
      pane.hidden = true;
      const write = () => {
        const r = data.fresh[x.id], p = (v) => `${(v * 100).toFixed(1).replace(/\.0$/, '')}%`, n = r.budget.toLocaleString('en-US');
        title.textContent = t(x.en, x.zh); desc.textContent = t(...x.d);
        score.textContent = t(`The structured solver averages ${p(r.mean)} on 800 new worlds after ${n} ${x.unit[0]}. The target is ${p(r.target)}.`,
          `结构化求解器使用 ${n} ${x.unit[1]}后，在 800 个新世界上平均达到 ${p(r.mean)}，目标是 ${p(r.target)}。`);
      };
      write(); listeners.add(write);
      stage.append(pane);
    }
  }
  const mounted = new Set();
  async function show(id) {
    cur = id;
    for (const x of TASKS) {
      const on = x.id === id, b = $(`tab-${x.id}`);
      b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1;
      panes[x.id].hidden = !on;
    }
    if (mounted.has(id)) return;
    mounted.add(id);
    const box = panes[id].lastChild;
    box.textContent = t('Loading…', '加载中…');
    try {
      const [m, d] = await Promise.all([import(`./${DEMOS[id][0]}`), track(id[0])]);
      box.textContent = '';
      m[DEMOS[id][1]](box, d[id], { lang, t, onLangChange: (f) => { listeners.add(f); return () => listeners.delete(f); }, receipts: receipts(data, id, d[id].spec) });
    } catch (e) {
      console.error(e);
      mounted.delete(id);
      box.textContent = t('This demo could not be loaded.', '演示加载失败。');
    }
  }
  // Links such as #task-b2 open that task.
  const fromHash = (scroll) => {
    const id = /^#task-([abc]\d)$/.exec(location.hash)?.[1];
    if (id && panes[id]) { show(id); if (scroll) $('task-picker').scrollIntoView(); } else if (!cur) show('a1');
  };
  addEventListener('hashchange', () => fromHash(true));
  document.addEventListener('click', (e) => { const a = e.target.closest?.('a[href^="#task-"]'); if (a && a.hash === location.hash) fromHash(true); });
  fromHash(true);
}

// The demos read their benchmark scores in this shape.
function receipts(data, id, spec) {
  return Object.entries(data.grid[id]).flatMap(([s, v]) => v.map((score, i) => ({
    task_id: spec.task_id, solver_name: s, budget: data.budgets[i], score, std: data.spread[id]?.[s]?.[i] ?? 0, split: 'dev', num_worlds: 5, certified: false, base_model: '', solver_sha: '' })));
}

// Header: progress along the page and the section in view.
{
  const links = [...document.querySelectorAll('.top nav a[href^="#"], .toc a')], secs = links.map((a) => $(a.hash.slice(1))), prog = $('prog'), toc = document.querySelector('.toc');
  let tick = 0;
  const mark = () => {
    tick = 0;
    const max = root.scrollHeight - innerHeight;
    prog.style.setProperty('--p', max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0);
    const first = $('results').querySelector('h2').getBoundingClientRect().top;
    // the margin list steps aside while a wide figure passes behind it
    const tr = toc.getBoundingClientRect(), clash = [...document.querySelectorAll('figure.wide, figure.hero, figure.mid, .wide.tasks')].some((w) => {
      const r = w.getBoundingClientRect(); return r.left < tr.right && r.top < tr.bottom && r.bottom > tr.top;
    });
    toc.classList.toggle('show', first < innerHeight * 0.9 && !clash);
    const hit = new Set();
    secs.forEach((sec, i) => { if (sec && sec.getBoundingClientRect().top < innerHeight * 0.35) hit.add(i); });
    // the deepest section above the line wins, separately for the header and the margin list
    for (const group of [links.filter((a) => a.closest('.top')), links.filter((a) => a.closest('.toc'))]) {
      let on = null;
      for (const a of group) if (hit.has(links.indexOf(a))) on = a;
      if (first > innerHeight * 0.6) on = null;
      group.forEach((a) => a.classList.toggle('on', a === on));
    }
  };
  const ask = () => { tick ||= requestAnimationFrame(mark); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); mark();
}

// Figures rise in the first time they are seen, and their lines draw.
function reveal() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    e.target.classList.add('seen', 'drawing');
    setTimeout(() => e.target.classList.remove('drawing'), 1700);
  }), { threshold: 0.12 });
  document.querySelectorAll('figure, .tbl, #cite .bibcard').forEach((n) => {
    if (n.getBoundingClientRect().top < innerHeight * 0.9) return;
    n.classList.add('rv'); io.observe(n);
  });
}

const data = await json('results.json');
listeners.add(mountHero($('fig-hero'), data, t));
listeners.add(mountAlgo($('algo'), data, t));
listeners.add(mountPlans($('fig-plans'), data, t));
listeners.add(mountBudget($('fig-budget'), data, t));
listeners.add(mountCurves($('fig-curves'), data, t));
listeners.add(mountFresh($('tbl-fresh'), data, t));
listeners.add(mountFolds($('fig-folds'), data, t));
listeners.add(mountExact($('fig-exact'), data, t));
mountTasks(data);
reveal();
track('c').then((c) => listeners.add(mountSearch($('fig-search'), data, c.c3.worlds[0], t)));
