// FewRun · B4 Stateful Nonlinear Delayed-Credit Assembly — interactive demo.
// Zero-dependency native ES module (vanilla JS + SVG). See site/DEMO_CONTRACT.md.
//
// Data (data.worlds[i]):
//   symbol_names[12], base_bits[12], classes[12] (0..2), interact_matrix[3][3],
//   adapt_episode / eval_oracle / eval_single_symbol = { eval_mode, agent, steps[], num_correct, episode_score }
//   step = { symbol, prev_symbol, symbol_class, prev_class, base_bit, interact_flip, required, action, correct }
//   required = base_bit XOR interact_matrix[prev_class][symbol_class]   (base bit alone at t = 0)

const STYLE_ID = 'fr-style-b4';

const C = {
  O: '#7d3089', I: '#9a6400', P: '#0f766e', E: '#c0392b', BASE: '#b6bdc8', SLATE: '#6b7482',
  INK: '#1d272a', TEXT: '#4a5356', MUTED: '#6b7275', FAINT: '#9aa19e',
  RULE: '#e4e1d8', RULE2: '#cfcbc0', PANEL: '#f4f2ec', WO: '#f3e8f4', WI: '#f8eedb', WP: '#e2f0ee', WE: '#f8e6e4',
};
const CLASS_COL = [C.O, C.I, C.P];

const MODES = [
  { k: 'adapt_episode', en: (n) => `Adapt Ep (len ${n} · Masked Credit)`, zh: (n) => `适配回合（长 ${n} · 掩码归因）` },
  { k: 'eval_oracle', en: (n) => `OOD Eval · Oracle (len ${n} · Exact)`, zh: (n) => `OOD 评测 · 神谕（长 ${n} · 精确）` },
  { k: 'eval_single_symbol', en: () => 'OOD Eval · Single-Symbol Baseline (FAILS)', zh: () => 'OOD 评测 · 单符号基线（失败）' },
];

// Conveyor geometry (SVG user units, ~1:1 at the 880px figure width)
const W = 860;
const PX = 18;
const Y0 = 60;
const BH = 104;
const H = 214;

const CSS = `
.fr-b4-root { position: relative; outline: none; }
.fr-b4-ttl { min-width: 0; }
.fr-b4-ctrls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }
.fr-b4-cg { display: inline-flex; align-items: center; gap: 7px; flex-wrap: wrap; }
.fr-b4-glbl { font: 700 10px/1 var(--sans); letter-spacing: .08em; text-transform: uppercase; color: #8d97a6; }
.fr-b4-modes .wbtn[data-m="eval_single_symbol"][aria-pressed="true"] { background: var(--err); }
.fr-b4-rev {
  display: inline-flex; align-items: center; gap: 7px; min-height: 30px; padding: 6px 12px;
  font: 600 12.5px/1 var(--sans); color: #e7ebf1; background: transparent; cursor: pointer;
  border: 1px solid rgba(255,255,255,.32); border-radius: 999px; transition: background .14s, border-color .14s, color .14s;
}
.fr-b4-rev:hover { border-color: #fff; color: #fff; background: rgba(255,255,255,.08); }
.fr-b4-rev[aria-pressed="true"] { background: var(--I); border-color: var(--I); color: #fff; }
.fr-b4-rev:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
.fr-b4-rev svg { width: 13px; height: 13px; flex: none; }

.fr-b4-sech { display: flex; justify-content: space-between; align-items: baseline; gap: 6px 12px; flex-wrap: wrap; padding: 10px 16px 0;
  font: 700 11px/1.3 var(--sans); letter-spacing: .06em; text-transform: uppercase; color: var(--ink); }
.fr-b4-sech span { font: 600 11px/1.3 var(--mono); letter-spacing: 0; text-transform: none; color: var(--muted); }
.fr-b4-convwrap { overflow-x: auto; padding: 2px 6px 0; -webkit-overflow-scrolling: touch; }
.fr-b4-conv { display: block; width: 100%; height: auto; }
.fr-b4-conv text { font-family: var(--mono); font-variant-numeric: tabular-nums; }
.fr-b4-conv text.nm { font-family: var(--sans); }
.fr-b4-slot { cursor: pointer; outline: none; }
.fr-b4-slot:hover .fr-b4-box { stroke-width: 2px; }
.fr-b4-slot:focus-visible .fr-b4-box { stroke: var(--ink); stroke-width: 2.6px; }
.fr-b4-belt { animation: none; }
.fr-b4-run .fr-b4-belt { animation: fr-b4-belt .9s linear infinite; }
@keyframes fr-b4-belt { to { stroke-dashoffset: -12; } }
.fr-b4-pulse { transform-box: fill-box; transform-origin: center; animation: fr-b4-pulse 1.5s ease-out infinite; }
@keyframes fr-b4-pulse { 0% { opacity: .85; transform: scale(1); } 100% { opacity: 0; transform: scale(1.12); } }

.fr-b4-verdict { margin: 6px 16px 12px; padding: 10px 13px; border-radius: 10px; border: 1px solid var(--rule); background: #faf9f5;
  display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; font-size: 12.5px; line-height: 1.5; color: var(--text); min-height: 50px; }
.fr-b4-verdict b { color: var(--ink); }
.fr-b4-verdict .mono { font-family: var(--mono); font-variant-numeric: tabular-nums; white-space: nowrap; }
.fr-b4-verdict.mask { background: repeating-linear-gradient(135deg, #f5f6f8 0 8px, #eef0f4 8px 16px); border-color: var(--rule-2); }
.fr-b4-verdict.good { background: var(--wash-p); border-color: rgba(15,118,110,.3); }
.fr-b4-verdict.bad { background: var(--wash-e); border-color: rgba(192,57,43,.3); }
.fr-b4-pill { display: inline-flex; align-items: center; gap: 8px; padding: 6px 13px; border-radius: 999px; font: 700 13.5px/1.25 var(--sans);
  background: var(--ink); color: #fff; white-space: nowrap; }
.fr-b4-pill .mono { font-size: 14px; }
.fr-b4-pill em { font-style: italic; font-weight: 600; color: #f3c79f; }
.fr-b4-pill.good { background: var(--peer); }
.fr-b4-pill.bad { background: var(--err); }
.fr-b4-cells { display: inline-flex; gap: 4px; }
.fr-b4-cell { display: inline-grid; place-items: center; width: 22px; height: 22px; border-radius: 5px; font: 700 12px/1 var(--mono); }
.fr-b4-cell.q { background: #fff; color: var(--faint); border: 1.2px dashed var(--rule-2); }
.fr-b4-cell.ok { background: var(--peer); color: #fff; }
.fr-b4-cell.no { background: var(--err); color: #fff; }
.fr-b4-cell.pend { background: transparent; color: var(--faint); border: 1px solid var(--rule); }
.fr-b4-vtxt { flex: 1 1 260px; min-width: 0; }
.fr-b4-vtxt .err { color: var(--err); font-weight: 700; }
.fr-b4-vtxt .ok { color: var(--peer); font-weight: 700; }
.fr-b4-cmp { font: 600 11.5px/1.3 var(--mono); padding: 3px 9px; border-radius: 6px; background: #fff; border: 1px solid var(--rule); color: var(--ink); white-space: nowrap; }

.fr-b4-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); border-top: 1px solid var(--rule); }
.fr-b4-grid > section { padding: 12px 16px 14px; min-width: 0; }
.fr-b4-grid > section + section { border-left: 1px solid var(--rule); }
.fr-b4-h { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; flex-wrap: wrap; margin-bottom: 9px;
  font: 700 11px/1.3 var(--sans); letter-spacing: .06em; text-transform: uppercase; color: var(--ink); }
.fr-b4-h span { font: 600 11px/1.3 var(--mono); letter-spacing: 0; text-transform: none; color: var(--muted); }
.fr-b4-insp-t { font-size: 13px; line-height: 1.45; color: var(--text); margin-bottom: 9px; }
.fr-b4-insp-t b { color: var(--ink); }
.fr-b4-eq { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 0; font: 12px/1.3 var(--mono); font-variant-numeric: tabular-nums; border: 1px solid var(--rule); border-radius: 8px; overflow: hidden; }
.fr-b4-eq > div { padding: 6px 10px; border-bottom: 1px solid var(--rule); }
.fr-b4-eq > div:nth-last-child(-n+2) { border-bottom: 0; }
.fr-b4-eq .k { color: var(--muted); background: #faf9f5; border-right: 1px solid var(--rule); white-space: nowrap; font-family: var(--sans); font-size: 11.5px; }
.fr-b4-eq .v { color: var(--ink); }
.fr-b4-eq .v b { font-size: 13px; }
.fr-b4-eq .hl { background: var(--wash-o); }
.fr-b4-eq .q { color: var(--faint); }
.fr-b4-dot { display: inline-block; width: 9px; height: 9px; border-radius: 50%; margin-right: 5px; vertical-align: 0; }
.fr-b4-dot.q { background: #fff; box-shadow: inset 0 0 0 1.3px var(--faint); }
.fr-b4-x1 { color: var(--I); font-weight: 700; }
.fr-b4-ok { color: var(--peer); font-weight: 700; }
.fr-b4-no { color: var(--err); font-weight: 700; }
.fr-b4-mk { display: inline-flex; align-items: center; gap: 3px; padding: 1px 6px; border-radius: 4px; font: 600 10.5px/1.4 var(--sans); color: var(--muted); border: 1px dashed var(--rule-2); background: #f5f6f8; }
.fr-b4-note { margin-top: 9px; font-size: 12px; line-height: 1.5; color: var(--muted); }
.fr-b4-note b { color: var(--ink); }
.fr-b4-note.err { color: var(--err); }

.fr-b4-rgt { display: grid; grid-template-columns: auto minmax(0, 1fr); grid-template-areas: "mx sep" "sym sym"; gap: 12px 16px; align-items: center; }
.fr-b4-rgt > .a-mx { grid-area: mx; }
.fr-b4-rgt > .a-sep { grid-area: sep; }
.fr-b4-rgt > .a-sym { grid-area: sym; }
.fr-b4-mx { display: grid; grid-template-columns: 40px repeat(3, 44px); grid-auto-rows: 40px; gap: 3px; font-family: var(--mono); }
.fr-b4-mx .hd { display: flex; align-items: center; justify-content: center; gap: 4px; font: 700 10.5px/1.1 var(--mono); color: var(--muted); border-radius: 6px; }
.fr-b4-mx .hd.act { color: var(--ink); background: var(--panel); }
.fr-b4-mx .corner { font: 600 8.5px/1.15 var(--sans); color: var(--faint); text-align: center; }
.fr-b4-mx .c { position: relative; display: grid; place-items: center; border-radius: 7px; font: 700 15px/1 var(--mono); background: var(--panel); color: var(--muted);
  transition: box-shadow .2s, transform .2s; }
.fr-b4-mx .c.one { background: var(--wash-i); color: var(--I); box-shadow: inset 0 0 0 1px rgba(201,138,23,.3); }
.fr-b4-mx .c.q { background: repeating-linear-gradient(135deg, #f4f6f8 0 5px, #e9ecf0 5px 10px); color: var(--faint); font-size: 13px; }
.fr-b4-mx .c.act { box-shadow: 0 0 0 2.5px var(--O), 0 2px 8px rgba(125,48,137,.25); transform: scale(1.06); z-index: 1; }
.fr-b4-mx .c.act.bad { box-shadow: 0 0 0 2.5px var(--err), 0 2px 8px rgba(192,57,43,.25); }
.fr-b4-mx .c small { position: absolute; top: 3px; right: 5px; font: 600 8.5px/1 var(--mono); opacity: .7; }
.fr-b4-sep { font-size: 11.5px; line-height: 1.5; color: var(--muted); }
.fr-b4-sep .f { font-family: var(--mono); font-size: 11px; color: var(--ink); white-space: nowrap; }
.fr-b4-sep b { color: var(--ink); }
.fr-b4-syms { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px 8px; }
.fr-b4-scol { min-width: 0; }
.fr-b4-shd { display: flex; align-items: center; gap: 5px; font: 700 10px/1.2 var(--sans); letter-spacing: .05em; text-transform: uppercase; color: var(--muted); padding: 2px 4px 4px; border-bottom: 1px solid var(--rule); margin-bottom: 3px; }
.fr-b4-srow { display: grid; grid-template-columns: 26px minmax(0, 1fr) 22px; align-items: center; gap: 4px; height: 21px; padding: 0 4px; border-radius: 4px; font-size: 11.5px; }
.fr-b4-srow .id { font: 600 10.5px/1 var(--mono); color: var(--faint); }
.fr-b4-srow .n { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--text); }
.fr-b4-srow .b { font: 700 11px/1 var(--mono); text-align: center; border-radius: 4px; padding: 2px 0; background: var(--panel); color: var(--ink); }
.fr-b4-srow .b.q { color: var(--faint); background: transparent; border: 1px dashed var(--rule-2); }
.fr-b4-srow.cur { background: var(--wash-o); box-shadow: inset 2px 0 0 var(--O); }
.fr-b4-srow.cur .n { color: var(--O); font-weight: 700; }
.fr-b4-srow.prv { box-shadow: inset 2px 0 0 var(--I); background: var(--wash-i); }
.fr-b4-slg { margin-top: 7px; font: 10.5px/1.4 var(--mono); color: var(--faint); }

.fr-b4-stepl { font: 600 12px/1 var(--mono); color: var(--ink); min-width: 46px; }
.fr-b4-bs-tgt { color: var(--muted); }

@media (max-width: 720px) {
  .fr-b4-conv { min-width: 620px; }
  .fr-b4-grid { grid-template-columns: 1fr; }
  .fr-b4-grid > section + section { border-left: 0; border-top: 1px solid var(--rule); }
}
@media (max-width: 460px) {
  .fr-b4-syms { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (prefers-reduced-motion: reduce) {
  .fr-b4-run .fr-b4-belt, .fr-b4-pulse { animation: none; }
  .fr-b4-mx .c { transition: none; }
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
function choose(n, k) {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}
// Witness that M is not of the form f(prev) XOR g(cur): some 2x2 minor has odd parity.
function separabilityWitness(m) {
  for (let i = 0; i < 3; i++) for (let k = i + 1; k < 3; k++) for (let j = 0; j < 3; j++) for (let l = j + 1; l < 3; l++) {
    if ((m[i][j] ^ m[i][l] ^ m[k][j] ^ m[k][l]) === 1) return { i, k, j, l };
  }
  return null;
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
    return `<span class="fr-bs-pill ${cls}" title="${esc(title)}">${esc(lab)} <b>${r.score.toFixed(3)}</b> <span style="opacity:.7">@N=${r.budget}</span>${r.certified ? ` ✓ ${T('CERT', '认证')}` : ''}</span>`;
  }).join('');
  const meta = tgt != null ? `<span class="fr-b4-bs-tgt">${T('target', '目标')} ≥ ${Number(tgt).toFixed(2)} · ${T('floor', '随机')} ${Number(spec.random_floor ?? 0).toFixed(4)}</span>` : '';
  return `<div class="fr-bench-strip">${head}${pills}${meta}</div>`;
}

export function mountB4(container, data, ctx) {
  if (!container) return () => {};
  if (typeof container.__frB4Destroy === 'function') container.__frB4Destroy();
  injectStyle();

  const T = (en, zh) => (ctx && typeof ctx.t === 'function' ? ctx.t(en, zh) : en);
  const spec = (data && data.spec) || {};
  const worlds = ((data && data.worlds) || []).slice().sort((a, b) => a.world_index - b.world_index);
  if (!worlds.length) {
    container.innerHTML = '<div class="demo-loading">B4: no world data</div>';
    return () => {};
  }

  const uid = `b4${Math.random().toString(36).slice(2, 8)}`;
  const reduceMotion = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = { w: 0, mode: 'adapt_episode', reveal: false, c: 0, sel: null, playing: false };
  let timer = null;
  let io = null;
  let unLang = null;
  let autoStarted = false;
  const R = {};

  const world = () => worlds[S.w];
  const ep = () => world()[S.mode] || { steps: [], num_correct: 0, episode_score: 0, agent: '?' };
  const steps = () => ep().steps || [];
  const isAdapt = () => S.mode === 'adapt_episode';
  const masked = () => isAdapt() && !S.reveal;
  const selT = () => (S.sel != null && S.sel < S.c ? S.sel : S.c - 1);
  const sname = (i) => (i >= 0 ? world().symbol_names[i] ?? `#${i}` : '—');
  const agentLabel = (a) => ({
    random: T('random explorer', '随机探索者'),
    oracle: T('oracle', '神谕'),
    single_symbol_only: T('single-symbol baseline', '单符号基线'),
  }[a] || a);

  // ---------- Conveyor SVG ----------
  function conveyorSVG() {
    const st = steps();
    const n = st.length;
    const sp = (W - 2 * PX) / Math.max(1, n);
    const bw = Math.min(118, sp - 18);
    const cx = (t) => PX + sp * (t + 0.5);
    const sec = S.reveal;
    const mk = masked();
    const sel = selT();
    const P = [];
    P.push(`<defs>
      <pattern id="${uid}-fog" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#eef0f4"/><rect width="3" height="6" fill="#e3e7ec"/></pattern>
      <marker id="${uid}-ag" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="${C.FAINT}"/></marker>
      <marker id="${uid}-ai" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="${C.I}"/></marker>
      <marker id="${uid}-ae" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="${C.E}"/></marker>
    </defs>`);

    // Belt
    const beltY = Y0 + BH + 30;
    P.push(`<rect x="${PX - 6}" y="${beltY - 6}" width="${W - 2 * PX + 12}" height="12" rx="6" fill="${C.PANEL}" stroke="${C.RULE2}"/>`);
    P.push(`<line class="fr-b4-belt" x1="${PX + 4}" y1="${beltY}" x2="${W - PX - 4}" y2="${beltY}" stroke="${C.FAINT}" stroke-width="1.4" stroke-dasharray="6 6"/>`);
    for (const x of [PX, W - PX]) P.push(`<circle cx="${x}" cy="${beltY}" r="7" fill="#fff" stroke="${C.RULE2}" stroke-width="1.3"/><circle cx="${x}" cy="${beltY}" r="1.8" fill="${C.FAINT}"/>`);

    // Bridges prev -> cur
    for (let t = 1; t < n; t++) {
      const s = st[t];
      const shown = t < S.c;
      const x1 = cx(t - 1) + bw * 0.2;
      const x2 = cx(t) - bw * 0.2;
      const xm = (x1 + x2) / 2;
      const peak = Y0 - 25;
      const d = `M${x1.toFixed(1)},${Y0 - 2} Q${xm.toFixed(1)},${Y0 - 50} ${x2.toFixed(1)},${Y0 - 2}`;
      if (!shown) {
        P.push(`<path d="${d}" fill="none" stroke="${C.RULE2}" stroke-width="1.1" stroke-dasharray="3 3"/>`);
        continue;
      }
      const flip = s.interact_flip === 1;
      const wrongVisible = !mk && !s.correct;
      let col = C.FAINT; let m = 'ag'; let pillFill = '#fff'; let pillStroke = C.RULE2; let txtCol = C.MUTED; let lab = '⊕?'; let dash = ' stroke-dasharray="4 3"';
      if (sec) {
        dash = '';
        lab = `⊕${s.interact_flip}`;
        if (flip) {
          const hot = wrongVisible ? C.E : C.I;
          col = hot; m = wrongVisible ? 'ae' : 'ai'; pillFill = hot; pillStroke = hot; txtCol = '#fff';
        } else { col = C.BASE; pillStroke = C.BASE; txtCol = C.MUTED; }
      }
      const sw = sec && flip ? 2.2 : 1.4;
      const tip = sec ? `M[${s.prev_class}][${s.symbol_class}] = ${s.interact_flip}` : T('pairwise interaction (secret)', '成对交互（秘密）');
      P.push(`<g><title>${esc(tip)}</title><path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}"${dash} marker-end="url(#${uid}-${m})"/>`);
      P.push(`<rect x="${(xm - 17).toFixed(1)}" y="${peak - 9}" width="34" height="18" rx="9" fill="${pillFill}" stroke="${pillStroke}" stroke-width="1.2"/>`);
      P.push(`<text x="${xm.toFixed(1)}" y="${peak + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="${txtCol}">${lab}</text></g>`);
    }
    // t = 0 marker
    P.push(`<text x="${(cx(0) - bw / 2 + 2).toFixed(1)}" y="${Y0 - 36}" font-size="9" fill="${C.MUTED}">${T('t=0 · no prev', 't=0 · 无前驱')}</text>`);

    // Slots
    for (let t = 0; t < n; t++) {
      const s = st[t];
      const x = cx(t);
      const x0 = x - bw / 2;
      const shown = t < S.c;
      const isCur = t === S.c - 1;
      const isSel = t === sel;
      P.push(`<g class="fr-b4-slot" data-t="${t}" tabindex="0" role="button" aria-label="${esc(`t=${t}${shown ? ` ${sname(s.symbol)}` : ''}`)}">`);
      if (!shown) {
        P.push(`<rect class="fr-b4-box" x="${x0}" y="${Y0}" width="${bw}" height="${BH}" rx="9" fill="#faf9f5" stroke="${C.RULE2}" stroke-width="1.1" stroke-dasharray="4 3"/>`);
        P.push(`<text x="${x0 + 8}" y="${Y0 + 16}" font-size="9.5" fill="${C.FAINT}">t=${t}</text>`);
        P.push(`<text x="${x}" y="${Y0 + BH / 2 + 4}" text-anchor="middle" font-size="16" fill="${C.RULE2}">…</text>`);
        P.push(`<text x="${x}" y="${Y0 + BH / 2 + 22}" text-anchor="middle" font-size="9" fill="${C.FAINT}">${T('incoming', '待到达')}</text>`);
        P.push('</g>');
        continue;
      }
      const wrongVisible = !mk && !s.correct;
      let stroke = C.INK; let sw = 1.2;
      if (wrongVisible) { stroke = C.E; sw = 1.8; }
      if (isCur) { stroke = wrongVisible ? C.E : C.O; sw = 2.6; }
      if (isCur && S.playing) P.push(`<rect class="fr-b4-pulse" x="${x0}" y="${Y0}" width="${bw}" height="${BH}" rx="9" fill="none" stroke="${stroke}" stroke-width="2"/>`);
      if (isSel && !isCur) P.push(`<rect x="${x0 - 4}" y="${Y0 - 4}" width="${bw + 8}" height="${BH + 8}" rx="12" fill="none" stroke="${C.INK}" stroke-width="1.3" stroke-dasharray="4 3"/>`);
      P.push(`<rect class="fr-b4-box" x="${x0}" y="${Y0}" width="${bw}" height="${BH}" rx="9" fill="${wrongVisible ? '#fffafa' : '#fff'}" stroke="${stroke}" stroke-width="${sw}"/>`);
      P.push(`<text x="${x0 + 8}" y="${Y0 + 15}" font-size="9.5" fill="${C.MUTED}">t=${t}</text>`);
      P.push(`<text x="${x0 + bw - 8}" y="${Y0 + 15}" text-anchor="end" font-size="9.5" fill="${C.FAINT}">S${s.symbol}</text>`);
      P.push(`<text class="nm" x="${x}" y="${Y0 + 35}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${C.INK}">${esc(sname(s.symbol))}</text>`);
      // class dot + base bit
      const dotX = x - 26;
      if (sec) P.push(`<circle cx="${dotX}" cy="${Y0 + 51}" r="5.5" fill="${CLASS_COL[s.symbol_class] || C.BASE}"/>`);
      else P.push(`<circle cx="${dotX}" cy="${Y0 + 51}" r="5.5" fill="#fff" stroke="${C.FAINT}" stroke-width="1.2" stroke-dasharray="2 1.6"/><text x="${dotX}" y="${Y0 + 54}" text-anchor="middle" font-size="7.5" font-weight="700" fill="${C.FAINT}">?</text>`);
      P.push(`<text x="${dotX + 10}" y="${Y0 + 55}" font-size="10.5" fill="${sec ? C.INK : C.FAINT}">${sec ? `C${s.symbol_class}` : 'C?'} · b=${sec ? s.base_bit : '?'}</text>`);
      P.push(`<line x1="${x0 + 7}" y1="${Y0 + 66}" x2="${x0 + bw - 7}" y2="${Y0 + 66}" stroke="${C.RULE}"/>`);
      // action pill
      P.push(`<rect x="${x0 + 7}" y="${Y0 + 75}" width="38" height="20" rx="5" fill="${C.O}"/><text x="${x0 + 26}" y="${Y0 + 89}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">a=${s.action}</text>`);
      // outcome
      if (mk) {
        const fw = Math.min(58, bw - 56);
        const fx = x0 + bw - 7 - fw;
        P.push(`<rect x="${fx}" y="${Y0 + 75}" width="${fw}" height="20" rx="5" fill="url(#${uid}-fog)" stroke="${C.RULE2}" stroke-dasharray="3 2"/>`);
        P.push(`<text x="${fx + fw / 2}" y="${Y0 + 89}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${C.MUTED}">? ${T('masked', '掩码')}</text>`);
      } else {
        const ox = x0 + bw - 19;
        P.push(`<circle cx="${ox}" cy="${Y0 + 85}" r="10.5" fill="${s.correct ? C.P : C.E}"/><text x="${ox}" y="${Y0 + 89.5}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff">${s.correct ? '✓' : '✗'}</text>`);
      }
      // under-box: required bit (secret)
      if (sec) {
        const needCol = mk ? C.MUTED : s.correct ? C.P : C.E;
        P.push(`<text x="${x}" y="${Y0 + BH + 15}" text-anchor="middle" font-size="10" font-weight="600" fill="${needCol}">${T('need', '需')} ${s.required}${t > 0 ? ` = ${s.base_bit}⊕${s.interact_flip}` : ''}</text>`);
      }
      P.push('</g>');
    }
    return `<svg class="fr-b4-conv" viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(T('Assembly conveyor timeline', '装配传送带时间线'))}">${P.join('')}</svg>`;
  }

  // ---------- Verdict / delayed reward panel ----------
  function verdictHTML() {
    const e = ep();
    const st = steps();
    const n = st.length;
    const seen = st.slice(0, S.c);
    const kSeen = seen.filter((s) => s.correct).length;
    const end = S.c >= n;
    const cells = (showTruth) => st.map((s, t) => {
      if (t >= S.c) return `<span class="fr-b4-cell pend">${t}</span>`;
      if (!showTruth) return '<span class="fr-b4-cell q">?</span>';
      return `<span class="fr-b4-cell ${s.correct ? 'ok' : 'no'}">${s.correct ? '✓' : '✗'}</span>`;
    }).join('');

    if (isAdapt()) {
      const k = e.num_correct;
      if (!end) {
        const cls = masked() ? 'mask' : '';
        const txt = masked()
          ? T(`<b>No feedback yet.</b> The environment stays silent until all ${n} components are assembled (t = ${S.c}/${n}). Each step's correctness is never revealed.`,
            `<b>尚无反馈。</b>环境在全部 ${n} 个零件装配完成前保持沉默（t = ${S.c}/${n}）。每一步的对错永远不会被告知。`)
          : T(`<b>Mask lifted (secret view):</b> ${kSeen}/${S.c} correct so far — the agent itself still sees nothing.`,
            `<b>已揭开掩码（秘密视角）：</b>目前 ${kSeen}/${S.c} 正确 — 智能体本身仍一无所知。`);
        return { cls, html: `<span class="fr-b4-cells">${cells(!masked())}</span><span class="fr-b4-vtxt">${txt}</span>` };
      }
      const pill = `<span class="fr-b4-pill">${T('Final count:', '最终计数：')} <span class="mono">${k} / ${n}</span> ${T('correct', '正确')} — <em>${T('which steps?', '是哪几步？')}</em></span>`;
      if (masked()) {
        const hyp = choose(n, k);
        return { cls: 'mask', html: `${pill}<span class="fr-b4-cells">${cells(false)}</span><span class="fr-b4-vtxt">${T(
          `<b>C(${n},${k}) = ${hyp}</b> credit assignments fit this single number equally well. Reward <span class="mono">${e.episode_score.toFixed(3)}</span>. Toggle <b>Reveal</b> to lift the mask.`,
          `<b>C(${n},${k}) = ${hyp}</b> 种归因方式与这一个数字同样吻合。奖励 <span class="mono">${e.episode_score.toFixed(3)}</span>。开启<b>揭示</b>以揭开掩码。`)}</span>` };
      }
      const okT = st.map((s, t) => (s.correct ? t : null)).filter((v) => v != null);
      const noT = st.map((s, t) => (!s.correct ? t : null)).filter((v) => v != null);
      return { cls: '', html: `${pill}<span class="fr-b4-cells">${cells(true)}</span><span class="fr-b4-vtxt">${T(
        `Mask lifted — <span class="ok">✓ at t = ${okT.join(', ') || '—'}</span> · <span class="err">✗ at t = ${noT.join(', ') || '—'}</span>. The learner only ever receives “${k}”.`,
        `掩码已揭开 — <span class="ok">✓ 于 t = ${okT.join(', ') || '—'}</span> · <span class="err">✗ 于 t = ${noT.join(', ') || '—'}</span>。学习者只会收到「${k}」。`)}</span>` };
    }

    // Eval modes: per-step truth shown, all-or-nothing scoring
    const other = S.mode === 'eval_oracle' ? world().eval_single_symbol : world().eval_oracle;
    const otherN = other ? other.steps.length : n;
    const cmp = other
      ? `<span class="fr-b4-cmp">${S.mode === 'eval_oracle' ? T('Single-symbol on same seq:', '单符号基线同序列：') : T('Oracle on same seq:', '神谕同序列：')} ${other.num_correct}/${otherN} → ${other.episode_score.toFixed(3)}</span>`
      : '';
    const anyWrong = seen.some((s) => !s.correct);
    if (!end) {
      const txt = anyWrong
        ? T(`<span class="err">Already doomed:</span> ${kSeen}/${S.c} right so far, but one miss zeroes the whole sequence.`, `<span class="err">已注定失败：</span>目前 ${kSeen}/${S.c} 正确，但错一步即整条序列归零。`)
        : T(`${kSeen}/${S.c} right so far — still alive. No feedback during eval; all ${n} must be exact.`, `目前 ${kSeen}/${S.c} 正确 — 仍有希望。评测期间无反馈；${n} 步必须全对。`);
      return { cls: anyWrong ? 'bad' : '', html: `<span class="fr-b4-cells">${cells(true)}</span><span class="fr-b4-vtxt">${txt}</span>${cmp}` };
    }
    const k = e.num_correct;
    const ok = e.episode_score >= 1;
    const pill = `<span class="fr-b4-pill ${ok ? 'good' : 'bad'}">${T('All-or-nothing', '全对或零分')} <span class="mono">${k}/${n} ⇒ ${e.episode_score.toFixed(3)}</span></span>`;
    let txt;
    if (ok) {
      txt = T(`Exact on every step: the oracle tracks the <b>previous component's class</b> and applies <span class="mono">b ⊕ M[prev][cur]</span>.`,
        `每一步都精确：神谕追踪<b>前一个零件的类别</b>并计算 <span class="mono">b ⊕ M[前][当前]</span>。`);
    } else {
      const miss = st.map((s, t) => (!s.correct ? t : null)).filter((v) => v != null);
      const allFlip = miss.every((t) => st[t].interact_flip === 1);
      txt = T(`<b>${k}/${n}</b> individual steps right (${Math.round((100 * k) / n)}%) — yet the episode scores <span class="err">0.000</span>. Misses at t = ${miss.join(', ')}`,
        `<b>${k}/${n}</b> 单步正确（${Math.round((100 * k) / n)}%）— 但整回合得分 <span class="err">0.000</span>。失误于 t = ${miss.join(', ')}`);
      txt += S.reveal
        ? (allFlip ? T(' — exactly where the pairwise flip <span class="mono">M[prev][cur] = 1</span> fires.', ' — 恰好是成对翻转 <span class="mono">M[前][当前] = 1</span> 生效之处。') : '.')
        : T(' — reveal the secret matrix to see why.', ' — 揭示秘密矩阵以查看原因。');
    }
    return { cls: ok ? 'good' : 'bad', html: `${pill}<span class="fr-b4-cells">${cells(true)}</span><span class="fr-b4-vtxt">${txt}</span>${cmp}` };
  }

  // ---------- Step inspector (live XOR computation) ----------
  function inspectorHTML() {
    const st = steps();
    const t = selT();
    const head = `<div class="fr-b4-h">${T('Step inspector', '单步检视')}<span>required = b ⊕ M[prev][cur]</span></div>`;
    if (t < 0) {
      return `${head}<div class="fr-b4-insp-t">${T('Press <b>Play</b> or <b>Next</b>: components arrive one at a time and the agent must emit a bit for each. Click any slot on the conveyor to inspect it.',
        '点击<b>播放</b>或<b>下一步</b>：零件逐个到达，智能体需为每个零件输出一个比特。点击传送带上任意槽位以检视。')}</div>`;
    }
    const s = st[t];
    const sec = S.reveal;
    const mk = masked();
    const q = '<span class="q">?</span>';
    const dot = (c) => (sec ? `<span class="fr-b4-dot" style="background:${CLASS_COL[c]}"></span>C${c}` : `<span class="fr-b4-dot q"></span>${q}`);
    const title = t === 0
      ? T(`<b>t = 0</b> · <b>${esc(sname(s.symbol))}</b> (S${s.symbol}) · first component — no predecessor`, `<b>t = 0</b> · <b>${esc(sname(s.symbol))}</b>（S${s.symbol}）· 首个零件 — 无前驱`)
      : T(`<b>t = ${t}</b> · <b>${esc(sname(s.symbol))}</b> (S${s.symbol}) after <b>${esc(sname(s.prev_symbol))}</b> (S${s.prev_symbol})`,
        `<b>t = ${t}</b> · <b>${esc(sname(s.symbol))}</b>（S${s.symbol}）接在 <b>${esc(sname(s.prev_symbol))}</b>（S${s.prev_symbol}）之后`);
    const rows = [];
    rows.push([T('prev class', '前驱类别'), t === 0 ? `<span class="q">— ${T('none', '无')}</span>` : dot(s.prev_class)]);
    rows.push([T('cur class', '当前类别'), dot(s.symbol_class)]);
    rows.push([T('interaction', '交互项'), t === 0
      ? `<span class="q">— ${T('position 0: base bit only', '位置 0：仅基础位')}</span>`
      : sec ? `M[${s.prev_class}][${s.symbol_class}] = <b class="${s.interact_flip ? 'fr-b4-x1' : ''}">${s.interact_flip}</b>${s.interact_flip ? ` <span class="fr-b4-x1">${T('flip!', '翻转！')}</span>` : ''}` : `M[?][?] = ${q}`]);
    rows.push([T('base bit', '基础位'), sec ? `b(S${s.symbol}) = <b>${s.base_bit}</b>` : `b(S${s.symbol}) = ${q}`]);
    rows.push([T('required', '应输出'), sec ? `${s.base_bit} ⊕ ${t === 0 ? 0 : s.interact_flip} = <b>${s.required}</b>` : `${q} ⊕ ${q} = ${q}`]);
    const outcome = mk ? `<span class="fr-b4-mk">? ${T('masked', '掩码')}</span>` : s.correct ? `<span class="fr-b4-ok">✓ ${T('correct', '正确')}</span>` : `<span class="fr-b4-no">✗ ${T('wrong', '错误')}</span>`;
    rows.push([T('agent action', '智能体动作'), `a = <b>${s.action}</b> &nbsp;${outcome}`]);
    const grid = rows.map(([k, v], i) => `<div class="k${i === 4 ? ' hl' : ''}">${k}</div><div class="v${i === 4 ? ' hl' : ''}">${v}</div>`).join('');
    let note = '';
    if (S.mode === 'eval_single_symbol' && !s.correct) {
      note = sec
        ? `<div class="fr-b4-note err">${T(`The baseline emits one fixed bit per component (here ${s.action} = its base bit) and never sees that <b>M[${s.prev_class}][${s.symbol_class}] = 1</b> flips it.`, `基线对每个零件只输出固定比特（此处 ${s.action} = 基础位），看不到 <b>M[${s.prev_class}][${s.symbol_class}] = 1</b> 会将其翻转。`)}</div>`
        : `<div class="fr-b4-note err">${T('This miss is invisible to a per-symbol model — it depends on the previous component. Reveal to see the flip.', '此类失误对逐符号模型不可见 — 它取决于前一个零件。揭示以查看翻转。')}</div>`;
    } else if (mk) {
      note = `<div class="fr-b4-note">${T('Adaptation feedback is a single end-of-episode count, so this step’s credit cannot be isolated.', '适配反馈只有回合结束时的一个总数，因此无法单独确定此步的功劳。')}</div>`;
    } else if (isAdapt()) {
      note = `<div class="fr-b4-note">${T(`Adapt agent: <b>${agentLabel(ep().agent)}</b> — actions are exploratory.`, `适配智能体：<b>${agentLabel(ep().agent)}</b> — 动作为探索性的。`)}</div>`;
    }
    return `${head}<div class="fr-b4-insp-t">${title}</div><div class="fr-b4-eq">${grid}</div>${note}`;
  }

  // ---------- Secret matrix + symbol table ----------
  function secretHTML() {
    const wd = world();
    const m = wd.interact_matrix;
    const sec = S.reveal;
    const t = selT();
    const s = t >= 0 ? steps()[t] : null;
    const act = sec && s && t > 0 ? [s.prev_class, s.symbol_class] : null;
    const actBad = act && !masked() && !s.correct;
    let mx = `<div class="hd corner">${T('prev ↓<br>cur →', '前 ↓<br>当前 →')}</div>`;
    for (let j = 0; j < 3; j++) mx += `<div class="hd${act && act[1] === j ? ' act' : ''}">${sec ? `<span class="fr-b4-dot" style="background:${CLASS_COL[j]};margin:0"></span>` : ''}C${j}</div>`;
    for (let i = 0; i < 3; i++) {
      mx += `<div class="hd${act && act[0] === i ? ' act' : ''}">${sec ? `<span class="fr-b4-dot" style="background:${CLASS_COL[i]};margin:0"></span>` : ''}C${i}</div>`;
      for (let j = 0; j < 3; j++) {
        const v = m[i][j];
        const isAct = act && act[0] === i && act[1] === j;
        const cls = ['c', sec ? (v ? 'one' : '') : 'q', isAct ? 'act' : '', isAct && actBad ? 'bad' : ''].filter(Boolean).join(' ');
        mx += `<div class="${cls}" title="M[${i}][${j}]${sec ? ` = ${v}` : ''}">${sec ? `${v ? '⊕1' : '0'}` : '?'}${isAct ? '<small>●</small>' : ''}</div>`;
      }
    }
    const wit = separabilityWitness(m);
    const sep = sec
      ? (wit
        ? T(`<b>Not XOR-separable.</b> No split M[p][c] = f(p) ⊕ g(c) exists: the 2×2 minor <span class="f">M[${wit.i}][${wit.j}]⊕M[${wit.i}][${wit.l}]⊕M[${wit.k}][${wit.j}]⊕M[${wit.k}][${wit.l}] = 1</span>. So no per-symbol bit can absorb the interaction — the agent must remember the previous class.`,
          `<b>不可异或分解。</b>不存在 M[p][c] = f(p) ⊕ g(c) 的拆分：2×2 子式 <span class="f">M[${wit.i}][${wit.j}]⊕M[${wit.i}][${wit.l}]⊕M[${wit.k}][${wit.j}]⊕M[${wit.k}][${wit.l}] = 1</span>。因此任何逐符号比特都无法吸收该交互 — 智能体必须记住前一个零件的类别。`)
        : T('This matrix happens to be XOR-separable.', '该矩阵恰好可异或分解。'))
      : T('Secret 3×3 interaction between consecutive classes — reveal to read it.', '相邻零件类别之间的秘密 3×3 交互 — 揭示后可见。');

    // Symbol table: grouped by class when revealed, by index otherwise
    const curSym = s ? s.symbol : -1;
    const prvSym = s && t > 0 ? s.prev_symbol : -1;
    const row = (i) => `<div class="fr-b4-srow${i === curSym ? ' cur' : i === prvSym ? ' prv' : ''}"><span class="id">S${i}</span><span class="n" title="${esc(wd.symbol_names[i])}">${esc(wd.symbol_names[i])}</span><span class="b${sec ? '' : ' q'}">${sec ? wd.base_bits[i] : '?'}</span></div>`;
    let cols;
    if (sec) {
      cols = [0, 1, 2].map((c) => {
        const ids = wd.classes.map((cl, i) => (cl === c ? i : -1)).filter((i) => i >= 0);
        return `<div class="fr-b4-scol"><div class="fr-b4-shd"><span class="fr-b4-dot" style="background:${CLASS_COL[c]};margin:0"></span>${T('Class', '类')} ${c}</div>${ids.map(row).join('')}</div>`;
      }).join('');
    } else {
      const n = wd.symbol_names.length;
      const per = Math.ceil(n / 3);
      cols = [0, 1, 2].map((c) => {
        const ids = Array.from({ length: per }, (_, r) => c * per + r).filter((i) => i < n);
        return `<div class="fr-b4-scol"><div class="fr-b4-shd"><span class="fr-b4-dot q" style="margin:0"></span>${T('Class ?', '类 ?')}</div>${ids.map(row).join('')}</div>`;
      }).join('');
    }
    return `<div class="fr-b4-h">${T('Secret rule', '秘密规则')}<span>${sec ? T('revealed', '已揭示') : T('hidden', '隐藏')}</span></div>
      <div class="fr-b4-rgt">
        <div class="a-mx"><div class="fr-b4-mx" role="table" aria-label="${esc(T('3x3 interaction matrix', '3×3 交互矩阵'))}">${mx}</div></div>
        <div class="a-sep fr-b4-sep">${sep}</div>
        <div class="a-sym"><div class="fr-b4-syms">${cols}</div><div class="fr-b4-slg">${T('12 symbols · base bit b · ', '12 个零件 · 基础位 b · ')}<span style="color:var(--O)">▌${T('current', '当前')}</span> <span style="color:var(--I)">▌${T('previous', '前驱')}</span></div></div>
      </div>`;
  }

  function statHTML() {
    const e = ep();
    const st = steps();
    const n = st.length;
    const seen = st.slice(0, S.c);
    const k = seen.filter((s) => s.correct).length;
    const end = S.c >= n;
    if (isAdapt()) {
      const acc = masked() ? `<b>?</b>/${n} ${T('masked', '掩码')}` : `<b>${k}</b>/${S.c}`;
      return { cls: '', html: `${T('Step Acc', '单步准确')} ${acc} · ${T('Delayed reward', '延迟奖励')} <b>${end ? `${e.num_correct}/${n} = ${e.episode_score.toFixed(3)}` : '—'}</b>` };
    }
    const anyWrong = seen.some((s) => !s.correct);
    const aon = end ? e.episode_score.toFixed(3) : anyWrong ? '0.000' : '—';
    return {
      cls: anyWrong ? ' err' : end && e.episode_score >= 1 ? ' teal' : '',
      html: `${T('Step Acc', '单步准确')} <b>${k}</b>/${S.c} · ${T('All-or-Nothing', '全对或零分')} <b>${aon}</b>`,
    };
  }

  // ---------- Shell (rebuilt on language change) ----------
  function shell() {
    container.innerHTML = `
      <div class="fr-b4-root" tabindex="-1">
        <div class="wbar-dark">
          <div class="fr-b4-ttl">
            <div class="wtitle">${T('B4 · Delayed-Credit Assembly', 'B4 · 延迟归因装配线')}</div>
            <div class="wsub" data-r="sub"></div>
          </div>
          <div class="fr-b4-ctrls">
            <div class="fr-b4-cg"><span class="fr-b4-glbl">${T('World', '世界')}</span>
              <div class="wseg" role="group" aria-label="${T('World', '世界')}">${worlds.map((w, i) => `<button type="button" class="wbtn" data-w="${i}" aria-pressed="false">${w.world_index}</button>`).join('')}</div>
            </div>
            <button type="button" class="fr-b4-rev" data-act="reveal" aria-pressed="false"></button>
          </div>
          <div class="fr-b4-cg" style="flex-basis:100%">
            <span class="fr-b4-glbl">${T('Mode', '模式')}</span>
            <div class="wseg fr-b4-modes" role="group" aria-label="${T('Episode mode', '回合模式')}">${MODES.map((md) => {
              const n = (worlds[0][md.k] && worlds[0][md.k].steps.length) || 0;
              return `<button type="button" class="wbtn" data-m="${md.k}" aria-pressed="false">${T(md.en(n), md.zh(n))}</button>`;
            }).join('')}</div>
          </div>
        </div>
        <div class="fr-b4-sech">${T('Assembly conveyor', '装配传送带')}<span data-r="convsub"></span></div>
        <div class="fr-b4-convwrap" data-r="conv"></div>
        <div class="fr-b4-verdict" data-r="verdict" aria-live="polite"></div>
        <div class="fr-b4-grid">
          <section data-r="insp"></section>
          <section data-r="secret"></section>
        </div>
        <div class="wctrl">
          <button type="button" class="wbtn-sm primary" data-act="play"></button>
          <button type="button" class="wbtn-sm" data-act="prev" aria-label="${T('Previous step', '上一步')}">◀ ${T('Prev', '上一步')}</button>
          <button type="button" class="wbtn-sm" data-act="next" aria-label="${T('Next step', '下一步')}">${T('Next', '下一步')} ▶</button>
          <label>t <input type="range" min="0" max="1" step="1" value="0" data-r="slider" aria-label="${T('Assembly step', '装配步数')}"><span class="fr-b4-stepl" data-r="stepl"></span></label>
          <span class="wstat" data-r="stat"></span>
        </div>
        <div data-r="bench">${benchStripHTML(ctx && ctx.receipts, spec, T)}</div>
      </div>`;
    const q = (k) => container.querySelector(`[data-r="${k}"]`);
    R.root = container.querySelector('.fr-b4-root');
    R.sub = q('sub'); R.convsub = q('convsub'); R.conv = q('conv'); R.verdict = q('verdict');
    R.insp = q('insp'); R.secret = q('secret'); R.slider = q('slider'); R.stepl = q('stepl'); R.stat = q('stat');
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
      const slot = ev.target.closest('.fr-b4-slot');
      if (slot && R.conv.contains(slot)) { selectSlot(+slot.getAttribute('data-t')); return; }
      const b = ev.target.closest('button');
      if (!b || !R.root.contains(b)) return;
      if (b.dataset.w != null) { setWorld(+b.dataset.w); return; }
      if (b.dataset.m != null) { setMode(b.dataset.m); return; }
      const act = b.dataset.act;
      if (act === 'reveal') { S.reveal = !S.reveal; update(); }
      else if (act === 'play') { if (S.playing) pause(); else play(); }
      else if (act === 'prev') { pause(); S.sel = null; go(S.c - 1); }
      else if (act === 'next') { pause(); S.sel = null; go(S.c + 1); }
    });
    R.slider.addEventListener('input', () => { pause(); S.sel = null; go(+R.slider.value); });
    R.root.addEventListener('keydown', (ev) => {
      if (ev.target === R.slider) return;
      const slot = ev.target.closest && ev.target.closest('.fr-b4-slot');
      if (slot && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); selectSlot(+slot.getAttribute('data-t')); return; }
      if (ev.key === 'ArrowRight') { ev.preventDefault(); pause(); S.sel = null; go(S.c + 1); }
      else if (ev.key === 'ArrowLeft') { ev.preventDefault(); pause(); S.sel = null; go(S.c - 1); }
    });
  }

  function selectSlot(t) {
    pause();
    if (t >= S.c) S.c = t + 1;
    S.sel = t;
    update();
    const g = R.conv.querySelector(`.fr-b4-slot[data-t="${t}"]`);
    if (g && typeof g.focus === 'function' && document.activeElement && document.activeElement.closest && document.activeElement.closest('.fr-b4-slot')) g.focus();
  }

  // ---------- Update (state -> DOM) ----------
  function update() {
    const e = ep();
    const n = steps().length;
    R.sub.textContent = T(
      `World ${world().world_index} · ${e.eval_mode ? 'OOD eval · no feedback' : 'adaptation · delayed count'} · agent: ${agentLabel(e.agent)}`,
      `世界 ${world().world_index} · ${e.eval_mode ? 'OOD 评测 · 无反馈' : '适配 · 延迟计数'} · 智能体：${agentLabel(e.agent)}`);
    R.convsub.textContent = T(`${n} components · ${e.eval_mode ? 'scored all-or-nothing' : 'one count at the end'}`, `${n} 个零件 · ${e.eval_mode ? '全对或零分' : '结尾仅一个计数'}`);
    container.querySelectorAll('[data-w]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.w === S.w)));
    container.querySelectorAll('[data-m]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === S.mode)));
    R.rev.setAttribute('aria-pressed', String(S.reveal));
    R.rev.innerHTML = `${S.reveal ? UNLOCK_SVG : LOCK_SVG}<span>${S.reveal ? T('Hide Hidden Classes & 3×3 XOR Matrix', '隐藏类别与 3×3 异或矩阵') : T('Reveal Hidden Classes & 3×3 XOR Matrix', '揭示隐藏类别与 3×3 异或矩阵')}</span>`;

    R.conv.classList.toggle('fr-b4-run', S.playing);
    R.conv.innerHTML = conveyorSVG();
    const v = verdictHTML();
    R.verdict.className = `fr-b4-verdict ${v.cls}`;
    R.verdict.innerHTML = v.html;
    R.insp.innerHTML = inspectorHTML();
    R.secret.innerHTML = secretHTML();

    R.slider.max = String(n);
    R.slider.value = String(S.c);
    R.stepl.textContent = `${S.c} / ${n}`;
    const st = statHTML();
    R.stat.className = `wstat${st.cls}`;
    R.stat.innerHTML = st.html;
    R.play.textContent = S.playing ? T('❚❚ Pause', '❚❚ 暂停') : (S.c >= n ? T('↻ Replay', '↻ 重播') : T('▶ Play', '▶ 播放'));
    R.play.setAttribute('aria-pressed', String(S.playing));
    container.querySelector('[data-act="prev"]').disabled = S.c <= 0;
    container.querySelector('[data-act="next"]').disabled = S.c >= n;
  }

  function go(c) {
    const n = steps().length;
    S.c = Math.max(0, Math.min(n, c));
    update();
  }
  function setWorld(i) {
    if (i === S.w) return;
    pause();
    S.w = i; S.c = 0; S.sel = null;
    update();
    if (!reduceMotion) play();
  }
  function setMode(m) {
    if (m === S.mode) return;
    pause();
    S.mode = m; S.c = 0; S.sel = null;
    update();
    if (!reduceMotion) play();
  }
  function play() {
    if (timer) clearInterval(timer);
    const n = steps().length;
    if (S.c >= n) S.c = 0;
    S.sel = null;
    S.playing = true;
    update();
    timer = setInterval(() => {
      const nn = steps().length;
      if (S.c >= nn) { pause(); return; }
      S.c += 1;
      if (S.c >= nn) { S.playing = false; clearInterval(timer); timer = null; }
      update();
    }, 1050);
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
    if (container.__frB4Destroy === destroy) container.__frB4Destroy = null;
  }

  shell();
  update();

  if (ctx && typeof ctx.onLangChange === 'function') {
    unLang = ctx.onLangChange(() => { shell(); update(); });
  }
  if (typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (en.isIntersecting && !autoStarted && !reduceMotion) { autoStarted = true; play(); }
        else if (!en.isIntersecting && S.playing) pause();
      }
    }, { threshold: 0.35 });
    io.observe(container);
  }

  container.__frB4Destroy = destroy;
  return destroy;
}
