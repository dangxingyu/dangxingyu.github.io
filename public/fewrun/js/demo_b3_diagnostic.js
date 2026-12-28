// FewRun · B3 Adaptive Diagnostic Lab — interactive demo.
// Zero-dependency native ES module (vanilla JS + SVG). See site/DEMO_CONTRACT.md.
//
// Data (data.worlds[i]):
//   disease_names[16], test_names[20], node_tests[15] (heap: root 0, left 2h+1 = result 0, right 2h+2 = result 1),
//   leaf_diseases[16] (leaf L <-> heap 15+L), decoy_tests[5],
//   episodes[] = { episode_idx, true_disease, frames[] = { step, action, action_type, result, on_active_path, posterior[16], done, score } }

const STYLE_ID = 'fr-style-b3';

const C = {
  O: '#7d3089', I: '#9a6400', P: '#0f766e', E: '#c0392b', BASE: '#b6bdc8', SLATE: '#6b7482',
  INK: '#1d272a', TEXT: '#4a5356', MUTED: '#6b7275', FAINT: '#9aa19e',
  RULE: '#e4e1d8', RULE2: '#cfcbc0', PANEL: '#f4f2ec', WO: '#f3e8f4', WP: '#e2f0ee', WE: '#f8e6e4',
};

// Tree geometry (SVG user units; rendered ~1:1 at the 880px figure width)
const W = 860;
const PADX = 16;
const LEVEL_Y = [30, 92, 154, 216, 280];
const NODE_W = 46;
const NODE_H = 24;
const LEAF_W = 44;
const LEAF_H = 34;
const H = 336;
const MAX_TESTS = 4;

const CSS = `
.fr-b3-root { position: relative; outline: none; }
.fr-b3-ttl { min-width: 0; }
.fr-b3-ctrls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }
.fr-b3-cg { display: inline-flex; align-items: center; gap: 7px; }
.fr-b3-glbl { font: 700 10px/1 var(--sans); letter-spacing: 0.08em; text-transform: uppercase; color: #8d97a6; }
.fr-b3-rev {
  display: inline-flex; align-items: center; gap: 7px; min-height: 30px; padding: 6px 12px;
  font: 600 12.5px/1 var(--sans); color: #e7ebf1; background: transparent; cursor: pointer;
  border: 1px solid rgba(255,255,255,0.32); border-radius: 999px; transition: background .14s, border-color .14s, color .14s;
}
.fr-b3-rev:hover { border-color: #fff; color: #fff; background: rgba(255,255,255,0.08); }
.fr-b3-rev[aria-pressed="true"] { background: var(--I); border-color: var(--I); color: #fff; }
.fr-b3-rev:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
.fr-b3-rev svg { width: 13px; height: 13px; flex: none; }

.fr-b3-legend {
  display: flex; flex-wrap: wrap; align-items: center; gap: 5px 14px; padding: 8px 16px;
  border-bottom: 1px solid var(--rule); background: #faf9f5; font-size: 11.5px; color: var(--muted);
}
.fr-b3-legend span { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }
.fr-b3-legend i { display: inline-block; width: 12px; height: 12px; border-radius: 3px; }
.fr-b3-legend i.hid { background: var(--panel); border: 1.2px dashed var(--rule-2); }
.fr-b3-legend i.halo { height: 6px; width: 16px; border-radius: 3px; background: rgba(15,118,110,0.28); }
.fr-b3-legend .star { color: var(--peer); font-size: 13px; line-height: 1; }
.fr-b3-legend .lg-note { margin-left: auto; color: var(--faint); font-family: var(--mono); font-size: 11px; }

.fr-b3-treewrap { overflow-x: auto; padding: 8px 6px 0; -webkit-overflow-scrolling: touch; }
.fr-b3-tree { display: block; width: 100%; height: auto; }
.fr-b3-tree text { font-family: var(--mono); font-variant-numeric: tabular-nums; }
.fr-b3-hitg { cursor: pointer; outline: none; }
.fr-b3-hitg:focus-visible .fr-b3-box, .fr-b3-hitg.fr-b3-sel .fr-b3-box { stroke: var(--ink); stroke-width: 2.6px; stroke-dasharray: none; }
.fr-b3-hitg:hover .fr-b3-box { stroke-width: 2.2px; }
.fr-b3-pulse { transform-box: fill-box; transform-origin: center; animation: fr-b3-pulse 1.5s ease-out infinite; }
@keyframes fr-b3-pulse { 0% { opacity: .9; transform: scale(1); } 100% { opacity: 0; transform: scale(1.5); } }

.fr-b3-detail {
  margin: 2px 16px 12px; padding: 9px 12px; min-height: 46px;
  border: 1px solid var(--rule); border-left: 3px solid var(--O); border-radius: 8px;
  background: #faf9f5; font-size: 12.5px; line-height: 1.55; color: var(--text);
}
.fr-b3-detail b { color: var(--ink); }
.fr-b3-detail.flip { border-left-color: var(--err); background: var(--wash-e); }
.fr-b3-detail.ok { border-left-color: var(--peer); background: var(--wash-p); }
.fr-b3-detail.pin::before { content: "PINNED"; float: right; margin-left: 8px; font: 700 9.5px/1.6 var(--sans); letter-spacing: .07em; color: var(--muted); }
.fr-b3-detail .mono { font-family: var(--mono); font-variant-numeric: tabular-nums; }
.fr-b3-detail .err { color: var(--err); font-weight: 700; }
.fr-b3-detail .ok { color: var(--peer); font-weight: 700; }

.fr-b3-decoys {
  display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; padding: 9px 16px;
  border-top: 1px solid var(--rule); background: #faf9f5; font-size: 12px;
}
.fr-b3-dlbl { font: 700 10.5px/1.2 var(--sans); letter-spacing: .06em; text-transform: uppercase; color: var(--ink); margin-right: 4px; }
.fr-b3-dk {
  display: inline-flex; align-items: center; gap: 6px; padding: 3px 4px 3px 8px; border-radius: 6px;
  font: 600 11px/1.3 var(--mono); color: #4d5562; border: 1px solid var(--base);
  background: repeating-linear-gradient(135deg, #f4f6f8 0 5px, #eceff3 5px 10px);
}
.fr-b3-dk em { font-style: normal; font: 700 9px/1.3 var(--sans); letter-spacing: .05em; color: #fff; background: #7d8796; padding: 2px 5px; border-radius: 4px; }
.fr-b3-dk.lock { color: var(--faint); border-style: dashed; padding-right: 8px; }
.fr-b3-dk.used { border-color: var(--err); }
.fr-b3-dnote { margin-left: auto; font: 11px/1.3 var(--mono); color: var(--muted); }

.fr-b3-grid { display: grid; grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr); border-top: 1px solid var(--rule); }
.fr-b3-grid > section { padding: 12px 16px 14px; min-width: 0; }
.fr-b3-grid > section + section { border-left: 1px solid var(--rule); }
.fr-b3-h { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; flex-wrap: wrap; margin-bottom: 8px;
  font: 700 11px/1.3 var(--sans); letter-spacing: .06em; text-transform: uppercase; color: var(--ink); }
.fr-b3-h span { font: 600 11px/1.3 var(--mono); letter-spacing: 0; text-transform: none; color: var(--muted); font-variant-numeric: tabular-nums; }
.fr-b3-h span b { color: var(--O); }

.fr-b3-prow {
  display: grid; grid-template-columns: 13px 30px minmax(0, 72px) minmax(0, 1fr) 50px; align-items: center; gap: 6px;
  height: 20px; padding: 0 4px; border-radius: 4px; font-size: 11.5px; color: var(--text);
}
.fr-b3-prow + .fr-b3-prow { margin-top: 1px; }
.fr-b3-prow .st { color: var(--peer); font-size: 11px; text-align: center; }
.fr-b3-prow .cd { font: 700 11px/1 var(--mono); color: var(--ink); }
.fr-b3-prow .nm { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--muted); }
.fr-b3-prow .trk { position: relative; height: 11px; background: var(--panel); border-radius: 3px; overflow: hidden; }
.fr-b3-prow .fill { position: absolute; left: 0; top: 0; bottom: 0; background: var(--base); border-radius: 3px;
  transition: width .6s cubic-bezier(.22,.8,.26,1), background-color .3s; }
.fr-b3-prow .pri { position: absolute; top: -1px; bottom: -1px; width: 0; border-left: 1px dashed rgba(16,21,28,.35); }
.fr-b3-prow .pc { font: 600 11px/1 var(--mono); text-align: right; color: var(--muted); font-variant-numeric: tabular-nums; }
.fr-b3-prow.map .fill { background: var(--O); }
.fr-b3-prow.tie .fill { background: rgba(125,48,137,.55); }
.fr-b3-prow.map .pc, .fr-b3-prow.map .cd { color: var(--O); }
.fr-b3-prow.true { background: var(--wash-p); box-shadow: inset 2px 0 0 var(--peer); }
.fr-b3-prow.true .nm { color: var(--peer); font-weight: 600; }
.fr-b3-prow.dxbad { box-shadow: inset 2px 0 0 var(--err); background: var(--wash-e); }
.fr-b3-pfoot { display: flex; justify-content: space-between; gap: 8px; margin-top: 7px; font: 10.5px/1.3 var(--mono); color: var(--faint); }

.fr-b3-log { width: 100%; border-collapse: collapse; font-size: 12px; font-variant-numeric: tabular-nums; }
.fr-b3-log th { font: 700 9.5px/1.2 var(--sans); letter-spacing: .06em; text-transform: uppercase; color: var(--muted);
  text-align: left; padding: 4px 5px 5px; border-bottom: 1.5px solid var(--ink); white-space: nowrap; }
.fr-b3-log td { padding: 6px 5px; border-bottom: 1px solid var(--rule); vertical-align: middle; }
.fr-b3-log td.r, .fr-b3-log th.r { text-align: right; }
.fr-b3-log .mono { font-family: var(--mono); }
.fr-b3-log .tn { color: var(--muted); }
.fr-b3-log tr.cur td { background: var(--wash-o); }
.fr-b3-log tr.fut td { color: var(--faint); }
.fr-b3-log tr.dx td { border-bottom: 0; }
.fr-b3-res { display: inline-grid; place-items: center; width: 20px; height: 20px; border-radius: 5px; font: 700 11.5px/1 var(--mono); }
.fr-b3-res.r1 { background: var(--ink); color: #fff; }
.fr-b3-res.r0 { background: #fff; color: var(--ink); box-shadow: inset 0 0 0 1.5px var(--ink); }
.fr-b3-bdg { display: inline-flex; align-items: center; gap: 4px; padding: 2px 7px; border-radius: 999px; font: 600 10.5px/1.35 var(--sans); white-space: nowrap; }
.fr-b3-bdg.on { background: var(--wash-p); color: var(--peer); }
.fr-b3-bdg.off { background: #eceff3; color: #4d5562; }
.fr-b3-bdg.flip { background: var(--wash-e); color: var(--err); }
.fr-b3-bdg.dec { background: #eceff3; color: #4d5562; border: 1px dashed var(--base); }
.fr-b3-bdg.hid { background: transparent; color: var(--faint); border: 1px dashed var(--rule-2); }
.fr-b3-bdg.good { background: var(--peer); color: #fff; }
.fr-b3-bdg.bad { background: var(--err); color: #fff; }
.fr-b3-out { margin-top: 10px; padding: 9px 11px; border-radius: 8px; background: var(--panel); font-size: 12px; line-height: 1.5; color: var(--text); }
.fr-b3-out b { color: var(--ink); }
.fr-b3-out .big { font: 700 15px/1.2 var(--mono); }
.fr-b3-out.good { background: var(--wash-p); }
.fr-b3-out.good .big { color: var(--peer); }
.fr-b3-out.bad { background: var(--wash-e); }
.fr-b3-out.bad .big { color: var(--err); }
.fr-b3-stepl { font: 600 12px/1 var(--mono); color: var(--ink); min-width: 38px; }
.fr-b3-bs-tgt { color: var(--muted); }

@media (max-width: 720px) {
  .fr-b3-tree { min-width: 640px; }
  .fr-b3-grid { grid-template-columns: 1fr; }
  .fr-b3-grid > section + section { border-left: 0; border-top: 1px solid var(--rule); }
  .fr-b3-log .hsm { display: none; }
  .fr-b3-legend .lg-note { margin-left: 0; }
  .fr-b3-dnote { margin-left: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .fr-b3-pulse { animation: none; opacity: .5; }
  .fr-b3-prow .fill { transition: none; }
}
`;

function injectStyle() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const s = document.createElement('style');
  s.id = STYLE_ID;
  s.textContent = CSS;
  document.head.appendChild(s);
}

function esc(v) {
  return String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function pct(p) {
  if (!(p >= 0)) return '—';
  if (p > 0 && p < 0.0005) return '&lt;0.1%';
  return `${(p * 100).toFixed(1)}%`;
}
function entropyBits(ps) {
  let h = 0;
  for (const p of ps) if (p > 0) h -= p * Math.log2(p);
  return Math.max(0, h);
}
function depthOf(h) { return Math.floor(Math.log2(h + 1)); }
function nodeXY(h) {
  const d = depthOf(h);
  const p = h - (2 ** d - 1);
  const span = (W - 2 * PADX) / 2 ** d;
  return { x: PADX + (p + 0.5) * span, y: LEVEL_Y[d], d };
}
function bez(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
}
const LOCK_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7.5" rx="1.6" fill="currentColor"/><path d="M5.2 7V5.1a2.8 2.8 0 0 1 5.6 0V7" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
const UNLOCK_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7.5" rx="1.6" fill="currentColor"/><path d="M5.2 7V5.1a2.8 2.8 0 0 1 5.5-.7" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';

const SOLVER_LABEL = {
  active_world_model: ['Active World Model', '主动世界模型'],
  classical_ml: ['Classical ML', '传统机器学习'],
  random_floor: ['Random Floor', '随机基线'],
  qwen_agentic_features: ['Qwen3-4B Agentic', 'Qwen3-4B 智能体'],
  qwen_lora_sft: ['Qwen3-1.7B LoRA', 'Qwen3-1.7B LoRA'],
  qwen_embed_ridge: ['Qwen3-4B Embed', 'Qwen3-4B 嵌入'],
  qwen_icl: ['Qwen3-4B ICL', 'Qwen3-4B ICL'],
  qwen_kshot_icl: ['Qwen3-4B ICL', 'Qwen3-4B ICL'],
  world_model_v2: ['World Model v2', '世界模型 v2'],
  qwen_ttt_lora: ['Qwen3-4B TTT LoRA', 'Qwen3-4B TTT LoRA'],
  qwen_hybrid_world_model: ['Qwen3 Hybrid WM', 'Qwen3 混合世界模型'],
};

function benchStripHTML(receipts, spec, T) {
  const best = new Map();
  for (const r of receipts || []) {
    const prev = best.get(r.solver_name);
    if (!prev || r.score > prev.score || (r.score === prev.score && r.budget < prev.budget)) best.set(r.solver_name, r);
  }
  const rows = Array.from(best.values()).sort((a, b) => b.score - a.score);
  const tgt = spec.target_threshold ?? spec.target_score;
  const head = `<span class="fr-bs-lbl">${T('Day-1 verified receipts', 'Day-1 验证收据')}</span>`;
  if (!rows.length) return `<div class="fr-bench-strip">${head}<span>${T('No receipts yet', '暂无收据')}</span></div>`;
  const pills = rows.map((r) => {
    const lab = SOLVER_LABEL[r.solver_name] ? T(...SOLVER_LABEL[r.solver_name]) : r.solver_name;
    const cls = r.certified ? 'pass' : r.solver_name.startsWith('qwen') ? 'fm' : r.solver_name === 'classical_ml' ? 'ml' : '';
    const title = `${r.solver_name} @${r.solver_sha} · N=${r.budget} · ${r.score.toFixed(3)} ± ${r.std.toFixed(3)} · ${r.num_worlds} worlds · ${r.split}${r.certified ? ' · CERTIFIED' : ''}`;
    return `<span class="fr-bs-pill ${cls}" title="${esc(title)}">${esc(lab)} <b>${r.score.toFixed(3)}</b> <span style="opacity:.7">@N=${r.budget}</span>${r.certified ? ' ✓' : ''}</span>`;
  }).join('');
  const meta = tgt != null ? `<span class="fr-b3-bs-tgt">${T('target', '目标')} ≥ ${Number(tgt).toFixed(2)} · ${T('floor', '随机')} ${Number(spec.random_floor ?? 0).toFixed(4)}</span>` : '';
  return `<div class="fr-bench-strip">${head}${pills}${meta}</div>`;
}

export function mountB3(container, data, ctx) {
  if (!container) return () => {};
  if (typeof container.__frB3Destroy === 'function') container.__frB3Destroy();
  injectStyle();

  const T = (en, zh) => (ctx && typeof ctx.t === 'function' ? ctx.t(en, zh) : en);
  const spec = (data && data.spec) || {};
  const worlds = ((data && data.worlds) || []).slice().sort((a, b) => a.world_index - b.world_index);
  if (!worlds.length) {
    container.innerHTML = '<div class="demo-loading">B3: no world data</div>';
    return () => {};
  }

  const uid = `b3${Math.random().toString(36).slice(2, 8)}`;
  const reduceMotion = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = { w: 0, e: 0, s: 0, reveal: false, playing: false, pin: null, hover: null };
  let M = null;
  let timer = null;
  let io = null;
  let unLang = null;
  let autoStarted = false;
  let lastPost = null;
  let lastPostKey = '';
  const R = {};

  // ---------- Derived model for the active world / episode ----------
  function derive() {
    const world = worlds[S.w];
    const eps = world.episodes || [];
    const ep = eps[Math.min(S.e, eps.length - 1)];
    const nodeOf = new Map();
    world.node_tests.forEach((tst, h) => nodeOf.set(tst, h));
    const decoys = new Set(world.decoy_tests || []);
    const trueLeaf = world.leaf_diseases.indexOf(ep.true_disease);
    const trueBit = new Map();
    let h = 0;
    for (let d = 0; d < 4; d++) {
      const b = (trueLeaf >> (3 - d)) & 1;
      trueBit.set(h, b);
      h = 2 * h + 1 + b;
    }
    const frames = ep.frames.map((f, k) => {
      const o = { k, f, node: -1, depth: -1, decoy: false, onPath: null, flip: false, expect: null, H: entropyBits(f.posterior) };
      if (f.action_type === 'test') {
        o.node = nodeOf.has(f.action) ? nodeOf.get(f.action) : -1;
        o.depth = o.node >= 0 ? depthOf(o.node) : -1;
        o.decoy = decoys.has(f.action);
        o.onPath = typeof f.on_active_path === 'boolean' ? f.on_active_path : trueBit.has(o.node);
        if (o.onPath && trueBit.has(o.node)) {
          o.expect = trueBit.get(o.node);
          o.flip = f.result !== o.expect;
        }
      }
      return o;
    });
    const dx = frames.find((o) => o.f.action_type === 'diagnose') || null;
    const flipFrame = frames.find((o) => o.flip) || null;
    M = { world, ep, eps, trueLeaf, trueHeap: h, trueBit, frames, dx, flipFrame };
  }

  function viewAt(s) {
    const visited = new Map();
    let reachedHeap = -1;
    let testsRun = 0;
    let decoysUsed = 0;
    for (let k = 1; k <= s && k < M.frames.length; k++) {
      const o = M.frames[k];
      if (o.f.action_type !== 'test') continue;
      testsRun++;
      if (o.decoy) decoysUsed++;
      if (o.node >= 0) {
        visited.set(o.node, o);
        const c = 2 * o.node + 1 + (o.f.result ? 1 : 0);
        if (c >= 15) reachedHeap = c;
      }
    }
    const cur = M.frames[s];
    const done = !!(M.dx && s >= M.dx.k);
    return { visited, reachedHeap, testsRun, decoysUsed, cur, done, truth: S.reveal || done, post: cur.f.posterior };
  }

  function leaders(post) {
    const mx = Math.max(...post);
    const mn = Math.min(...post);
    if (mx - mn < 1e-9) return { set: new Set(), mx };
    const set = new Set();
    post.forEach((p, i) => { if (p >= mx - 1e-6) set.add(i); });
    return { set, mx };
  }

  // ---------- Tree SVG ----------
  function treeSVG(V) {
    const wd = M.world;
    const P = [];
    P.push(`<defs>
      <marker id="${uid}-aO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="${C.O}"/></marker>
      <marker id="${uid}-aE" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="${C.E}"/></marker>
      <marker id="${uid}-aS" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="${C.SLATE}"/></marker>
      <marker id="${uid}-aP" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="${C.P}"/></marker>
    </defs>`);

    const edges = [];
    for (let h = 0; h < 15; h++) {
      for (const b of [0, 1]) {
        const c = 2 * h + 1 + b;
        const p = nodeXY(h);
        const q = nodeXY(c);
        const y1 = p.y + NODE_H / 2;
        const y2 = q.y - (c >= 15 ? LEAF_H / 2 : NODE_H / 2) - 1;
        const ym = (y1 + y2) / 2;
        edges.push({ h, b, c, d: `M${p.x.toFixed(1)},${y1} C${p.x.toFixed(1)},${ym} ${q.x.toFixed(1)},${ym} ${q.x.toFixed(1)},${y2}`, p, q, y1, y2, ym });
      }
    }
    // Layer 1: hidden true path halo
    if (V.truth) {
      for (const e of edges) {
        if (M.trueBit.get(e.h) === e.b) P.push(`<path d="${e.d}" fill="none" stroke="${C.P}" stroke-opacity="0.22" stroke-width="9" stroke-linecap="round"/>`);
      }
    }
    // Layer 2: skeleton
    for (const e of edges) {
      P.push(`<path d="${e.d}" fill="none" stroke="${C.RULE2}" stroke-width="1.2"/>`);
    }
    // Layer 3: oracle traversal arrows
    for (const e of edges) {
      const o = V.visited.get(e.h);
      if (!o || (o.f.result ? 1 : 0) !== e.b) continue;
      let col = C.O;
      let mk = 'aO';
      let dash = '';
      if (V.truth) {
        if (o.flip) { col = C.E; mk = 'aE'; } else if (o.onPath) { col = C.P; mk = 'aP'; } else { col = C.SLATE; mk = 'aS'; dash = ' stroke-dasharray="5 3"'; }
      }
      P.push(`<path d="${e.d}" fill="none" stroke="${col}" stroke-width="2.6"${dash} stroke-linecap="round" marker-end="url(#${uid}-${mk})"/>`);
    }
    // Branch labels 0 / 1
    for (const e of edges) {
      const t = 0.3;
      const x = bez(e.p.x, e.p.x, e.q.x, e.q.x, t) + (e.b ? 8 : -8);
      const y = bez(e.y1, e.ym, e.ym, e.y2, t) + 3.5;
      const o = V.visited.get(e.h);
      const taken = o && (o.f.result ? 1 : 0) === e.b;
      const col = taken ? (V.truth ? (o.flip ? C.E : o.onPath ? C.P : C.SLATE) : C.O) : C.FAINT;
      P.push(`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" font-size="${taken ? 11 : 9.5}" font-weight="${taken ? 700 : 500}" fill="${col}" paint-order="stroke" stroke="#fff" stroke-width="3" stroke-linejoin="round">${e.b}</text>`);
    }

    // Internal test nodes
    const curNode = V.cur.f.action_type === 'test' ? V.cur.node : -1;
    for (let h = 0; h < 15; h++) {
      const { x, y } = nodeXY(h);
      const o = V.visited.get(h);
      const known = S.reveal || !!o;
      const tst = wd.node_tests[h];
      let fill = '#fff';
      let stroke = C.INK;
      let sw = 1.2;
      let dash = '';
      let tcol = C.INK;
      let label = `T${tst}`;
      if (!known) { fill = C.PANEL; stroke = C.RULE2; dash = ' stroke-dasharray="3 2.5"'; tcol = C.FAINT; label = '?'; }
      if (V.truth && !o && M.trueBit.has(h)) { stroke = C.P; sw = 1.8; }
      if (o) {
        fill = V.truth ? (o.flip ? C.E : o.onPath ? C.P : C.SLATE) : C.O;
        stroke = fill;
        tcol = '#fff';
      }
      const aria = known ? `${T('Node', '节点')} ${h}: T${tst} ${wd.test_names[tst]}` : `${T('Hidden node', '隐藏节点')} ${h}`;
      P.push(`<g class="fr-b3-hitg" data-k="n${h}" tabindex="0" role="button" aria-label="${esc(aria)}">`);
      if (h === curNode) P.push(`<rect class="fr-b3-pulse" x="${x - NODE_W / 2}" y="${y - NODE_H / 2}" width="${NODE_W}" height="${NODE_H}" rx="7" fill="none" stroke="${fill}" stroke-width="2"/>`);
      P.push(`<rect class="fr-b3-box" x="${x - NODE_W / 2}" y="${y - NODE_H / 2}" width="${NODE_W}" height="${NODE_H}" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dash}/>`);
      P.push(`<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${tcol}">${label}</text>`);
      if (o) {
        const bx = x - NODE_W / 2 + 1;
        const by = y - NODE_H / 2 + 1;
        P.push(`<circle cx="${bx}" cy="${by}" r="7.5" fill="#fff" stroke="${C.INK}" stroke-width="1.2"/><text x="${bx}" y="${by + 3.3}" text-anchor="middle" font-size="9" font-weight="700" fill="${C.INK}">${o.k}</text>`);
        if (V.truth && o.flip) {
          P.push(`<text x="${x + NODE_W / 2 + 4}" y="${y - 5}" font-size="9.5" font-weight="700" fill="${C.E}">↯ FLIP</text>`);
          P.push(`<text x="${x + NODE_W / 2 + 4}" y="${y + 6}" font-size="8.5" fill="${C.E}">${T('2% noise', '2% 噪声')}</text>`);
        }
      }
      P.push('</g>');
    }

    // Disease leaves
    const lead = leaders(V.post).set;
    const dxDisease = V.done && M.dx ? M.dx.f.action : -1;
    const dxCorrect = V.done && M.dx ? (M.dx.f.score ?? 0) >= 1 : false;
    for (let L = 0; L < 16; L++) {
      const hh = 15 + L;
      const { x, y } = nodeXY(hh);
      const dis = M.world.leaf_diseases[L];
      const isTrue = V.truth && L === M.trueLeaf;
      const isReached = hh === V.reachedHeap;
      const isDx = dis === dxDisease;
      const known = S.reveal || isReached || (V.done && (L === M.trueLeaf || isDx));
      let fill = known ? '#fff' : C.PANEL;
      let stroke = known ? C.INK : C.RULE2;
      let sw = known ? 1.1 : 1;
      let dash = known ? '' : ' stroke-dasharray="3 2.5"';
      let tcol = known ? C.INK : C.FAINT;
      if (isReached) { fill = C.WO; stroke = C.O; sw = 2; }
      if (isDx && dxCorrect) { fill = C.P; stroke = C.P; tcol = '#fff'; }
      if (isDx && !dxCorrect) { fill = C.WE; stroke = C.E; sw = 2; tcol = C.E; }
      if (isTrue && !isDx) { stroke = C.P; sw = 2; }
      const aria = known ? `${T('Leaf', '叶')} ${L}: D${dis} ${M.world.disease_names[dis]}` : `${T('Hidden leaf', '隐藏叶')} ${L}`;
      P.push(`<g class="fr-b3-hitg" data-k="l${L}" tabindex="0" role="button" aria-label="${esc(aria)}">`);
      P.push(`<rect class="fr-b3-box" x="${x - LEAF_W / 2}" y="${y - LEAF_H / 2}" width="${LEAF_W}" height="${LEAF_H}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dash}/>`);
      P.push(`<text x="${x}" y="${y + 1}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${tcol}">${known ? `D${dis}` : '?'}</text>`);
      if (known) {
        const p = V.post[dis] || 0;
        const tw = LEAF_W - 10;
        const barCol = isDx && dxCorrect ? '#fff' : lead.has(dis) ? C.O : C.SLATE;
        P.push(`<rect x="${x - tw / 2}" y="${y + 7}" width="${tw}" height="4" rx="2" fill="${isDx && dxCorrect ? 'rgba(255,255,255,.35)' : C.RULE}"/>`);
        P.push(`<rect x="${x - tw / 2}" y="${y + 7}" width="${Math.max(0.6, tw * p).toFixed(2)}" height="4" rx="2" fill="${barCol}"/>`);
      }
      // Under-leaf markers
      if (isTrue) {
        P.push(`<text x="${x}" y="${y + LEAF_H / 2 + 15}" text-anchor="middle" font-size="14" fill="${C.P}">★</text>`);
        P.push(`<text x="${x}" y="${y + LEAF_H / 2 + 27}" text-anchor="middle" font-size="8.5" font-weight="700" fill="${C.P}">${isDx ? T('TRUE·DX', '真·诊') : T('TRUE', '真病')}</text>`);
      } else if (isDx) {
        P.push(`<text x="${x}" y="${y + LEAF_H / 2 + 15}" text-anchor="middle" font-size="13" font-weight="700" fill="${C.E}">✗</text>`);
        P.push(`<text x="${x}" y="${y + LEAF_H / 2 + 27}" text-anchor="middle" font-size="8.5" font-weight="700" fill="${C.E}">${T('DX', '诊断')}</text>`);
      } else if (isReached && !V.done) {
        P.push(`<text x="${x}" y="${y + LEAF_H / 2 + 14}" text-anchor="middle" font-size="9" font-weight="700" fill="${C.O}">▲</text>`);
      }
      P.push('</g>');
    }

    return `<svg class="fr-b3-tree" viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(T('Depth-4 binary decision tree: 15 test nodes, 16 disease leaves', '深度 4 二元决策树：15 个检测节点，16 个疾病叶'))}">${P.join('')}</svg>`;
  }

  // ---------- Detail bar ----------
  function testName(i) { return M.world.test_names[i] ?? `#${i}`; }
  function disName(i) { return M.world.disease_names[i] ?? `#${i}`; }

  function narrate(V) {
    const o = V.cur;
    const f = o.f;
    const trueD = M.ep.true_disease;
    if (f.action_type === 'start') {
      return { cls: '', html: T(
        `<b>Patient admitted.</b> Uniform prior over 16 diseases — <span class="mono">6.25%</span> each, <span class="mono">H = 4.00 bits</span>. The oracle may run ≤ 4 of 20 tests, then must name one disease. Hover or click any node for details.`,
        `<b>病人入院。</b>16 种疾病均匀先验 — 各 <span class="mono">6.25%</span>，熵 <span class="mono">H = 4.00 比特</span>。神谕最多做 20 项检测中的 4 项，然后必须给出唯一诊断。悬停或点击任意节点查看详情。`) };
    }
    if (f.action_type === 'test') {
      const prevH = M.frames[o.k - 1] ? M.frames[o.k - 1].H : 4;
      const mx = Math.max(...f.posterior);
      const dir = f.result ? T('right', '右') : T('left', '左');
      let html = T(
        `<b>Step ${o.k}</b> · Oracle runs <b>T${f.action} “${esc(testName(f.action))}”</b>${o.node >= 0 ? ` at node #${o.node} (depth ${o.depth})` : ''} → result <b class="mono">${f.result}</b> → ${dir} branch. Entropy <span class="mono">${prevH.toFixed(2)} → <b>${o.H.toFixed(2)} bits</b></span>, max posterior <span class="mono"><b>${pct(mx)}</b></span>.`,
        `<b>第 ${o.k} 步</b> · 神谕执行 <b>T${f.action}「${esc(testName(f.action))}」</b>${o.node >= 0 ? `（节点 #${o.node}，深度 ${o.depth}）` : ''} → 结果 <b class="mono">${f.result}</b> → 走${dir}分支。熵 <span class="mono">${prevH.toFixed(2)} → <b>${o.H.toFixed(2)} 比特</b></span>，最大后验 <span class="mono"><b>${pct(mx)}</b></span>。`);
      let cls = '';
      if (o.decoy) {
        html += ' ' + T('<b>Decoy:</b> a 50/50 coin — zero information.', '<b>诱饵：</b>50/50 硬币 — 零信息量。');
      } else if (V.truth) {
        if (o.flip) {
          cls = 'flip';
          html += ' ' + T(
            `<span class="err">↯ Sensor flip:</span> true disease <b>D${trueD}</b> lies on the <b>${o.expect}</b>-branch, but 2% sensor noise returned ${f.result}. Every later test is off-path → pure fair coins.`,
            `<span class="err">↯ 传感器翻转：</span>真实疾病 <b>D${trueD}</b> 位于 <b>${o.expect}</b> 分支，但 2% 传感噪声返回了 ${f.result}。之后的每项检测都偏离真实路径 → 纯公平硬币。`);
        } else if (o.onPath) {
          cls = 'ok';
          html += ' ' + T('<span class="ok">✓ On the true path</span> — reading agrees with the hidden disease.', '<span class="ok">✓ 位于真实路径</span> — 读数与隐藏疾病一致。');
        } else {
          html += ' ' + T('Off the true path: the patient does not reach this node, so the result is a fair coin.', '偏离真实路径：病人不会到达此节点，结果只是公平硬币。');
        }
      }
      return { cls, html };
    }
    // diagnose
    const dxD = f.action;
    const ok = (f.score ?? 0) >= 1;
    let html = T(
      `<b>Diagnosis:</b> <b>D${dxD} “${esc(disName(dxD))}”</b> at <span class="mono">${pct(f.posterior[dxD])}</span> posterior. True disease: <b>D${trueD} “${esc(disName(trueD))}”</b> → `,
      `<b>诊断：</b><b>D${dxD}「${esc(disName(dxD))}」</b>，后验 <span class="mono">${pct(f.posterior[dxD])}</span>。真实疾病：<b>D${trueD}「${esc(disName(trueD))}」</b> → `);
    html += ok
      ? T('<span class="ok">✓ correct · score 1.000</span>', '<span class="ok">✓ 正确 · 得分 1.000</span>')
      : T('<span class="err">✗ wrong · score 0.000</span>', '<span class="err">✗ 错误 · 得分 0.000</span>');
    if (!ok && M.flipFrame) {
      html += ' ' + T(
        `— the sensor flip at step ${M.flipFrame.k} sent the oracle into the wrong subtree; no later test could recover.`,
        `— 第 ${M.flipFrame.k} 步的传感器翻转把神谕送进了错误子树，之后的检测无法挽回。`);
    }
    return { cls: ok ? 'ok' : 'flip', html };
  }

  function detailFor(key, V) {
    if (!key) return narrate(V);
    const wd = M.world;
    if (key[0] === 'n') {
      const h = +key.slice(1);
      const o = V.visited.get(h);
      const d = depthOf(h);
      if (!(S.reveal || o)) {
        return { cls: '', html: T(
          `<b>Hidden test node #${h}</b> · depth ${d} — not yet probed by the oracle. Toggle <b>Reveal</b> to read the secret tree.`,
          `<b>隐藏检测节点 #${h}</b> · 深度 ${d} — 神谕尚未探查。开启<b>揭示</b>查看秘密诊断树。`) };
      }
      const tst = wd.node_tests[h];
      let html = T(
        `<b>T${tst} “${esc(testName(tst))}”</b> · node #${h} · depth ${d} · result 0 → node #${2 * h + 1}, 1 → node #${2 * h + 2}`,
        `<b>T${tst}「${esc(testName(tst))}」</b> · 节点 #${h} · 深度 ${d} · 结果 0 → 节点 #${2 * h + 1}，1 → 节点 #${2 * h + 2}`);
      if (h >= 7) {
        const l0 = wd.leaf_diseases[2 * h + 1 - 15];
        const l1 = wd.leaf_diseases[2 * h + 2 - 15];
        if (S.reveal) html += T(` (leaves D${l0} / D${l1})`, `（叶 D${l0} / D${l1}）`);
      }
      if (o) html += T(` · probed at step <b>${o.k}</b> → <b class="mono">${o.f.result}</b>`, ` · 第 <b>${o.k}</b> 步探查 → <b class="mono">${o.f.result}</b>`);
      let cls = '';
      if (V.truth) {
        if (M.trueBit.has(h)) {
          html += T(` · <span class="ok">on the true path, noiseless answer = ${M.trueBit.get(h)}</span>`, ` · <span class="ok">位于真实路径，无噪声答案 = ${M.trueBit.get(h)}</span>`);
          if (o && o.flip) { cls = 'flip'; html += T(' · <span class="err">↯ observed a 2% sensor flip</span>', ' · <span class="err">↯ 观测到 2% 传感器翻转</span>'); }
        } else {
          html += T(' · off the true path → answers are fair coins', ' · 不在真实路径 → 结果为公平硬币');
        }
      }
      return { cls, html };
    }
    const L = +key.slice(1);
    const hh = 15 + L;
    const dis = wd.leaf_diseases[L];
    const known = S.reveal || hh === V.reachedHeap || (V.done && (L === M.trueLeaf || (M.dx && dis === M.dx.f.action)));
    if (!known) {
      return { cls: '', html: T(
        `<b>Hidden leaf #${L}</b> — which disease sits here is secret (diseases are relabelled per world).`,
        `<b>隐藏叶 #${L}</b> — 此处对应哪种疾病是秘密（每个世界都会重新标注疾病）。`) };
    }
    let html = T(
      `<b>D${dis} “${esc(disName(dis))}”</b> · leaf #${L} (heap ${hh}) · posterior <b class="mono">${pct(V.post[dis])}</b> · branch code <span class="mono">${L.toString(2).padStart(4, '0')}</span>`,
      `<b>D${dis}「${esc(disName(dis))}」</b> · 叶 #${L}（堆索引 ${hh}）· 后验 <b class="mono">${pct(V.post[dis])}</b> · 分支编码 <span class="mono">${L.toString(2).padStart(4, '0')}</span>`);
    let cls = '';
    if (V.truth && L === M.trueLeaf) { cls = 'ok'; html += T(' · <span class="ok">★ the patient’s true disease</span>', ' · <span class="ok">★ 病人的真实疾病</span>'); }
    if (hh === V.reachedHeap) html += T(' · leaf reached by the oracle’s 4 observed results', ' · 神谕 4 次观测结果所到达的叶');
    return { cls, html };
  }

  function refreshDetail() {
    if (!R.detail || !M) return;
    const V = viewAt(S.s);
    const key = S.hover || S.pin;
    const d = detailFor(key, V);
    R.detail.className = `fr-b3-detail ${d.cls}${S.pin && !S.hover ? ' pin' : ''}`;
    R.detail.innerHTML = d.html;
    R.tree.querySelectorAll('.fr-b3-hitg').forEach((g) => g.classList.toggle('fr-b3-sel', !!key && g.getAttribute('data-k') === key));
  }

  // ---------- Panels ----------
  function decoyHTML(V) {
    const wd = M.world;
    const lbl = `<span class="fr-b3-dlbl">${T('5 pure-noise decoys', '5 项纯噪声诱饵')}</span>`;
    if (!S.reveal) {
      const chips = (wd.decoy_tests || []).map(() => `<span class="fr-b3-dk lock">? ${T('hidden', '隐藏')}</span>`).join('');
      return `${lbl}${chips}<span class="fr-b3-dnote">${T('5 of 20 tests are coin flips — reveal to unmask', '20 项检测中 5 项是硬币 — 揭示以识别')}</span>`;
    }
    const usedSet = new Set();
    for (let k = 1; k <= S.s; k++) { const o = M.frames[k]; if (o && o.decoy) usedSet.add(o.f.action); }
    const chips = (wd.decoy_tests || []).map((i) => `<span class="fr-b3-dk${usedSet.has(i) ? ' used' : ''}" title="${esc(testName(i))}"><b>T${i}</b> ${esc(testName(i))} <em>${T('50/50 NOISE DECOY', '50/50 噪声诱饵')}</em></span>`).join('');
    return `${lbl}${chips}<span class="fr-b3-dnote">${T(`oracle spent ${V.decoysUsed}/${MAX_TESTS} tests on decoys`, `神谕在诱饵上花费 ${V.decoysUsed}/${MAX_TESTS} 次检测`)}</span>`;
  }

  function postHTML(V, from) {
    const post = V.post;
    const { set: lead, mx } = leaders(post);
    const trueD = M.ep.true_disease;
    const dxD = V.done && M.dx ? M.dx.f.action : -1;
    const dxOK = V.done && M.dx ? (M.dx.f.score ?? 0) >= 1 : false;
    const H0 = entropyBits(post);
    let mapTxt;
    if (!lead.size) mapTxt = T('uniform prior', '均匀先验');
    else if (lead.size === 1) { const i = [...lead][0]; mapTxt = `MAP <b>D${i}</b> ${pct(mx)}`; }
    else mapTxt = T(`MAP ${lead.size}-way tie ${pct(mx)}`, `MAP ${lead.size} 路并列 ${pct(mx)}`);
    const rows = post.map((p, i) => {
      const cls = [lead.size === 1 && lead.has(i) ? 'map' : '', lead.size > 1 && lead.has(i) ? 'tie' : '', V.truth && i === trueD ? 'true' : '', i === dxD && !dxOK ? 'dxbad' : ''].filter(Boolean).join(' ');
      const star = V.truth && i === trueD ? '★' : i === dxD && !dxOK ? '<span style="color:var(--err)">✗</span>' : '';
      const fw = (Math.max(0, Math.min(1, from[i])) * 100).toFixed(2);
      const tw = (Math.max(0, Math.min(1, p)) * 100).toFixed(2);
      return `<div class="fr-b3-prow ${cls}" title="${esc(`D${i} ${disName(i)}: ${(p * 100).toFixed(2)}%`)}"><span class="st">${star}</span><span class="cd">D${i}</span><span class="nm">${esc(disName(i))}</span><span class="trk"><i class="fill" style="width:${fw}%" data-to="${tw}%"></i><i class="pri" style="left:6.25%"></i></span><span class="pc">${pct(p)}</span></div>`;
    }).join('');
    return `<div class="fr-b3-h">${T('Bayesian posterior · 16 diseases', '贝叶斯后验 · 16 种疾病')}<span>H ${H0.toFixed(2)} ${T('bits', '比特')} · ${mapTxt}</span></div>${rows}
      <div class="fr-b3-pfoot"><span>┆ ${T('uniform prior 6.25%', '均匀先验 6.25%')}</span><span>${V.truth ? T('★ true disease', '★ 真实疾病') : T('true disease hidden until diagnosis', '诊断前隐藏真实疾病')}</span></div>`;
  }

  function badgeFor(o, V) {
    if (o.decoy) return `<span class="fr-b3-bdg dec">${T('Decoy · 50/50', '诱饵 · 50/50')}</span>`;
    if (!V.truth) return `<span class="fr-b3-bdg hid">? ${T('path hidden', '路径隐藏')}</span>`;
    if (o.flip) return `<span class="fr-b3-bdg flip">↯ ${T('On-path · FLIPPED', '真路径 · 已翻转')}</span>`;
    if (o.onPath) return `<span class="fr-b3-bdg on">✓ ${T('On-path', '真路径')}</span>`;
    return `<span class="fr-b3-bdg off">${T('Off-path · coin', '偏离 · 硬币')}</span>`;
  }

  function logHTML(V) {
    const rows = [];
    for (let k = 1; k < M.frames.length; k++) {
      const o = M.frames[k];
      const f = o.f;
      const shown = k <= S.s;
      const cls = !shown ? 'fut' : k === S.s ? 'cur' : '';
      if (f.action_type === 'diagnose') {
        if (!shown) {
          rows.push(`<tr class="fut dx"><td class="mono">${k}</td><td colspan="4">${T('Diagnose → …', '诊断 → …')}</td><td class="r mono hsm">—</td></tr>`);
        } else {
          const ok = (f.score ?? 0) >= 1;
          rows.push(`<tr class="${cls} dx"><td class="mono">${k}</td><td colspan="3"><b>${T('Diagnose', '诊断')}</b> → <b class="mono">D${f.action}</b> <span class="tn">${esc(disName(f.action))}</span></td><td><span class="fr-b3-bdg ${ok ? 'good' : 'bad'}">${ok ? T('✓ correct', '✓ 正确') : T('✗ wrong', '✗ 错误')}</span></td><td class="r mono hsm">${pct(f.posterior[f.action])}</td></tr>`);
        }
        continue;
      }
      if (!shown) {
        rows.push(`<tr class="fut"><td class="mono">${k}</td><td>${T('test …', '检测 …')}</td><td class="mono hsm">—</td><td>—</td><td>—</td><td class="r mono hsm">—</td></tr>`);
        continue;
      }
      rows.push(`<tr class="${cls}"><td class="mono">${k}</td><td><b class="mono">T${f.action}</b> <span class="tn">${esc(testName(f.action))}</span></td><td class="mono hsm">${o.node >= 0 ? `#${o.node}` : '—'}</td><td><span class="fr-b3-res r${f.result}">${f.result}</span></td><td>${badgeFor(o, V)}</td><td class="r mono hsm">${pct(Math.max(...f.posterior))}</td></tr>`);
    }
    let out;
    if (V.done && M.dx) {
      const ok = (M.dx.f.score ?? 0) >= 1;
      out = `<div class="fr-b3-out ${ok ? 'good' : 'bad'}"><span class="big">${T('Score', '得分')} ${(M.dx.f.score ?? 0).toFixed(3)}</span> · ${T('true disease', '真实疾病')} <b>D${M.ep.true_disease}</b> ${esc(disName(M.ep.true_disease))}${!ok && M.flipFrame ? T(` · one 2% flip at step ${M.flipFrame.k} was enough to fail`, ` · 第 ${M.flipFrame.k} 步一次 2% 翻转即足以失败`) : ''}</div>`;
    } else {
      out = `<div class="fr-b3-out">${T(`<b>2⁴ = 16 leaves:</b> four adaptive tests can pin down one disease — but only if every on-path reading is clean. Non-adaptive test choice caps accuracy near 31%.`, `<b>2⁴ = 16 个叶：</b>4 次自适应检测即可锁定一种疾病 — 前提是每次真路径读数都无噪声。非自适应选检测的准确率上限约 31%。`)}</div>`;
    }
    return `<div class="fr-b3-h">${T('Clinical test log', '临床检测日志')}<span>${T('Oracle policy', '神谕策略')}</span></div>
      <table class="fr-b3-log"><thead><tr><th>#</th><th>${T('Test', '检测')}</th><th class="hsm">${T('Node', '节点')}</th><th>${T('Res', '结果')}</th><th>${T('Path', '路径')}</th><th class="r hsm">${T('Max P', '最大后验')}</th></tr></thead><tbody>${rows.join('')}</tbody></table>${out}`;
  }

  function statHTML(V) {
    const mx = Math.max(...V.post);
    const sc = V.done && M.dx ? (M.dx.f.score ?? 0) : null;
    return `${T('Tests', '检测')} <b>${V.testsRun}</b>/${MAX_TESTS} · ${T('Max P', '最大后验')} <b>${pct(mx)}</b> · ${T('Score', '诊断分')} <b>${sc == null ? '—' : sc.toFixed(3)}</b>`;
  }

  // ---------- Shell (rebuilt on language change) ----------
  function shell() {
    const nEp = Math.max(1, ...worlds.map((w) => (w.episodes || []).length));
    container.innerHTML = `
      <div class="fr-b3-root" tabindex="-1">
        <div class="wbar-dark">
          <div class="fr-b3-ttl">
            <div class="wtitle">${T('B3 · Adaptive Diagnostic Lab', 'B3 · 自适应诊断实验室')}</div>
            <div class="wsub" data-r="sub"></div>
          </div>
          <div class="fr-b3-ctrls">
            <div class="fr-b3-cg"><span class="fr-b3-glbl">${T('World', '世界')}</span>
              <div class="wseg" role="group" aria-label="${T('World', '世界')}">${worlds.map((w, i) => `<button type="button" class="wbtn" data-w="${i}" aria-pressed="false">${w.world_index}</button>`).join('')}</div>
            </div>
            <div class="fr-b3-cg"><span class="fr-b3-glbl">${T('Patient', '病例')}</span>
              <div class="wseg" role="group" aria-label="${T('Patient episode', '病人回合')}">${Array.from({ length: nEp }, (_, i) => `<button type="button" class="wbtn" data-e="${i}" aria-pressed="false">${T('Ep', '例')} ${i + 1}</button>`).join('')}</div>
            </div>
            <button type="button" class="fr-b3-rev" data-act="reveal" aria-pressed="false"></button>
          </div>
        </div>
        <div class="fr-b3-legend">
          <span><i style="background:${C.O}"></i>${T('Oracle-tested', '神谕已检测')}</span>
          <span><i style="background:${C.P}"></i>${T('On true path', '真实路径')}</span>
          <span><i style="background:${C.E}"></i>${T('Sensor flip (2%)', '传感器翻转 (2%)')}</span>
          <span><i style="background:${C.SLATE}"></i>${T('Off-path · fair coin', '偏离 · 公平硬币')}</span>
          <span><i class="hid"></i>${T('Hidden', '隐藏')}</span>
          <span><i class="halo"></i>${T('True path', '真实路径')}</span>
          <span><b class="star">★</b>${T('True disease', '真实疾病')}</span>
          <span class="lg-note">T# = ${T('test', '检测')} · D# = ${T('disease', '疾病')}</span>
        </div>
        <div class="fr-b3-treewrap" data-r="tree"></div>
        <div class="fr-b3-detail" data-r="detail" aria-live="polite"></div>
        <div class="fr-b3-decoys" data-r="decoys"></div>
        <div class="fr-b3-grid">
          <section data-r="post" aria-label="${T('Posterior', '后验')}"></section>
          <section data-r="log" aria-label="${T('Test log', '检测日志')}"></section>
        </div>
        <div class="wctrl">
          <button type="button" class="wbtn-sm primary" data-act="play"></button>
          <button type="button" class="wbtn-sm" data-act="prev" aria-label="${T('Previous step', '上一步')}">◀ ${T('Prev', '上一步')}</button>
          <button type="button" class="wbtn-sm" data-act="next" aria-label="${T('Next step', '下一步')}">${T('Next', '下一步')} ▶</button>
          <label>${T('Step', '步')} <input type="range" min="0" max="1" step="1" value="0" data-r="slider" aria-label="${T('Episode step', '回合步数')}"><span class="fr-b3-stepl" data-r="stepl"></span></label>
          <span class="wstat" data-r="stat"></span>
        </div>
        <div data-r="bench">${benchStripHTML(ctx && ctx.receipts, spec, T)}</div>
      </div>`;
    const q = (k) => container.querySelector(`[data-r="${k}"]`);
    R.root = container.querySelector('.fr-b3-root');
    R.sub = q('sub'); R.tree = q('tree'); R.detail = q('detail'); R.decoys = q('decoys');
    R.post = q('post'); R.log = q('log'); R.slider = q('slider'); R.stepl = q('stepl'); R.stat = q('stat');
    R.play = container.querySelector('[data-act="play"]');
    R.rev = container.querySelector('[data-act="reveal"]');
    bind();
  }

  function bind() {
    // Any direct interaction cancels the one-time scroll-into-view autoplay.
    R.root.addEventListener('pointerdown', () => { autoStarted = true; });
    R.root.addEventListener('keydown', () => { autoStarted = true; });
    R.root.addEventListener('click', () => { autoStarted = true; }, true);
    R.root.addEventListener('click', (ev) => {
      const b = ev.target.closest('button');
      if (!b || !R.root.contains(b)) return;
      if (b.dataset.w != null) { setWorld(+b.dataset.w); return; }
      if (b.dataset.e != null) { setEp(+b.dataset.e); return; }
      const act = b.dataset.act;
      if (act === 'reveal') { S.reveal = !S.reveal; update(); }
      else if (act === 'play') { if (S.playing) pause(); else play(); }
      else if (act === 'prev') { pause(); go(S.s - 1); }
      else if (act === 'next') { pause(); go(S.s + 1); }
    });
    R.slider.addEventListener('input', () => { pause(); go(+R.slider.value); });
    R.root.addEventListener('keydown', (ev) => {
      if (ev.target === R.slider) return;
      if (ev.key === 'ArrowRight') { ev.preventDefault(); pause(); go(S.s + 1); }
      else if (ev.key === 'ArrowLeft') { ev.preventDefault(); pause(); go(S.s - 1); }
      else if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.closest && ev.target.closest('.fr-b3-hitg')) {
        ev.preventDefault();
        const k = ev.target.closest('.fr-b3-hitg').getAttribute('data-k');
        S.pin = S.pin === k ? null : k;
        refreshDetail();
      }
    });
    // Tree hover / focus / click-to-pin (delegated; tree SVG is re-rendered per step)
    R.tree.addEventListener('mouseover', (ev) => {
      const g = ev.target.closest('.fr-b3-hitg');
      const k = g ? g.getAttribute('data-k') : null;
      if (k !== S.hover) { S.hover = k; refreshDetail(); }
    });
    R.tree.addEventListener('mouseleave', () => { if (S.hover) { S.hover = null; refreshDetail(); } });
    R.tree.addEventListener('focusin', (ev) => {
      const g = ev.target.closest('.fr-b3-hitg');
      if (g) { S.hover = g.getAttribute('data-k'); refreshDetail(); }
    });
    R.tree.addEventListener('focusout', () => { S.hover = null; refreshDetail(); });
    R.tree.addEventListener('click', (ev) => {
      const g = ev.target.closest('.fr-b3-hitg');
      const k = g ? g.getAttribute('data-k') : null;
      S.pin = k && S.pin !== k ? k : null;
      refreshDetail();
    });
  }

  // ---------- Update (state -> DOM) ----------
  function update() {
    if (!M) derive();
    const V = viewAt(S.s);
    const last = M.frames.length - 1;

    R.sub.textContent = T(
      `World ${M.world.world_index} · Patient Ep ${S.e + 1} · Oracle: ≤4 adaptive tests, then diagnose`,
      `世界 ${M.world.world_index} · 病例 ${S.e + 1} · 神谕：≤4 次自适应检测后诊断`);
    container.querySelectorAll('[data-w]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.w === S.w)));
    container.querySelectorAll('[data-e]').forEach((b) => {
      const i = +b.dataset.e;
      b.setAttribute('aria-pressed', String(i === S.e));
      b.disabled = i >= M.eps.length;
    });
    R.rev.setAttribute('aria-pressed', String(S.reveal));
    R.rev.innerHTML = `${S.reveal ? UNLOCK_SVG : LOCK_SVG}<span>${S.reveal ? T('Hide Hidden Tree & Decoys', '隐藏秘密树与诱饵') : T('Reveal Hidden Tree & Decoys', '揭示秘密树与诱饵')}</span>`;

    R.tree.innerHTML = treeSVG(V);
    R.decoys.innerHTML = decoyHTML(V);

    const key = `${S.w}-${S.e}`;
    const from = lastPostKey === key && lastPost ? lastPost : new Array(16).fill(1 / 16);
    R.post.innerHTML = postHTML(V, from);
    lastPost = V.post.slice();
    lastPostKey = key;
    const fills = R.post.querySelectorAll('.fill[data-to]');
    void R.post.offsetWidth; // commit starting widths so the transition animates
    fills.forEach((f) => { f.style.width = f.getAttribute('data-to'); });

    R.log.innerHTML = logHTML(V);

    R.slider.max = String(last);
    R.slider.value = String(S.s);
    R.stepl.textContent = `${S.s} / ${last}`;
    R.stat.className = `wstat${V.done && M.dx ? ((M.dx.f.score ?? 0) >= 1 ? ' teal' : ' err') : ''}`;
    R.stat.innerHTML = statHTML(V);
    R.play.textContent = S.playing ? T('❚❚ Pause', '❚❚ 暂停') : (S.s >= last ? T('↻ Replay', '↻ 重播') : T('▶ Play', '▶ 播放'));
    R.play.setAttribute('aria-pressed', String(S.playing));
    container.querySelector('[data-act="prev"]').disabled = S.s <= 0;
    container.querySelector('[data-act="next"]').disabled = S.s >= last;

    refreshDetail();
  }

  function go(s) {
    const last = M.frames.length - 1;
    const n = Math.max(0, Math.min(last, s));
    if (n === S.s) { update(); return; }
    S.s = n;
    update();
  }
  function setWorld(i) {
    if (i === S.w) return;
    pause();
    S.w = i; S.e = Math.min(S.e, (worlds[i].episodes || []).length - 1); S.s = 0; S.pin = null; S.hover = null;
    derive(); update();
    if (!reduceMotion) play();
  }
  function setEp(i) {
    if (i === S.e) return;
    pause();
    S.e = i; S.s = 0; S.pin = null; S.hover = null;
    derive(); update();
    if (!reduceMotion) play();
  }
  function play() {
    clearInterval(timer);
    const last = M.frames.length - 1;
    if (S.s >= last) S.s = 0;
    S.playing = true;
    update();
    timer = setInterval(() => {
      if (S.s >= M.frames.length - 1) { pause(); return; }
      S.s += 1;
      if (S.s >= M.frames.length - 1) { S.playing = false; clearInterval(timer); timer = null; }
      update();
    }, 1300);
  }
  function pause() {
    if (timer) { clearInterval(timer); timer = null; }
    if (S.playing) { S.playing = false; if (R.play) update(); }
  }

  function destroy() {
    if (timer) { clearInterval(timer); timer = null; }
    S.playing = false;
    if (io) { io.disconnect(); io = null; }
    if (unLang) { unLang(); unLang = null; }
    if (container.__frB3Destroy === destroy) container.__frB3Destroy = null;
  }

  derive();
  shell();
  update();

  if (ctx && typeof ctx.onLangChange === 'function') {
    unLang = ctx.onLangChange(() => { shell(); update(); });
  }
  // Auto-play once when the widget first scrolls into view; pause when it leaves.
  if (typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (en.isIntersecting && !autoStarted && !reduceMotion) { autoStarted = true; play(); }
        else if (!en.isIntersecting && S.playing) pause();
      }
    }, { threshold: 0.35 });
    io.observe(container);
  }

  container.__frB3Destroy = destroy;
  return destroy;
}
