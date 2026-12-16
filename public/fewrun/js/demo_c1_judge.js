// FewRun · C1 Hidden Semantic Judge — prose pair comparison, OOD-synonym reveal,
// diverging 8-attribute utility breakdown with live ablation, FM-lift receipts.
// Zero dependencies. Scoped CSS prefix: .fr-c1-

const STYLE_ID = 'fr-style-c1';

const CSS = `
.fr-c1-root { container-type: inline-size; }
.fr-c1-ctrls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }
.fr-c1-grp { display: inline-flex; align-items: center; gap: 7px; }
.fr-c1-glbl { font: 700 10px/1 var(--sans); letter-spacing: .08em; text-transform: uppercase; color: #8d97a5; }
.fr-c1-reveal.wbtn[aria-pressed="true"] { background: var(--I) !important; color: #fff !important; }
.fr-c1-ctx { display: flex; gap: 12px; align-items: flex-start; padding: 12px 16px; background: #fafbfc; border-bottom: 1px solid var(--rule); }
.fr-c1-ctx-k { flex: none; font: 700 10px/1.2 var(--sans); letter-spacing: .08em; text-transform: uppercase; color: var(--muted); padding-top: 4px; min-width: 64px; }
.fr-c1-ctx-t { font: 400 14.5px/1.55 var(--read); color: var(--text); }
.fr-c1-attrs { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 7px; }
.fr-c1-attr { font: 600 11px/1.2 var(--mono); padding: 3px 7px; border-radius: 5px; background: var(--bg); border: 1px solid var(--rule); color: var(--text); font-variant-numeric: tabular-nums; }
.fr-c1-attr i { font-style: normal; color: var(--muted); font-weight: 500; }
.fr-c1-attr.pos i { color: var(--peer); }
.fr-c1-attr.neg i { color: var(--err); }
.fr-c1-attr.masked { color: var(--faint); border-style: dashed; }
.fr-c1-cards { display: grid; grid-template-columns: 1fr 1fr; }
.fr-c1-card { padding: 14px 16px 16px; min-width: 0; position: relative; }
.fr-c1-card + .fr-c1-card { border-left: 1px solid var(--rule); }
.fr-c1-card.win-a { background: linear-gradient(180deg, var(--wash-o), rgba(238,244,252,0) 70%); }
.fr-c1-card.win-b { background: linear-gradient(180deg, var(--wash-i), rgba(251,241,231,0) 70%); }
.fr-c1-chead { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; margin-bottom: 8px; }
.fr-c1-opt { font: 700 12px/1 var(--sans); letter-spacing: .06em; text-transform: uppercase; padding: 5px 9px; border-radius: 6px; color: #fff; }
.fr-c1-opt.a { background: var(--O); }
.fr-c1-opt.b { background: var(--I); }
.fr-c1-cnt { font: 600 11px/1.2 var(--mono); color: var(--muted); font-variant-numeric: tabular-nums; }
.fr-c1-badge { font: 700 10.5px/1 var(--sans); letter-spacing: .05em; text-transform: uppercase; padding: 4px 7px; border-radius: 5px; border: 1px solid; }
.fr-c1-badge.clean { color: var(--peer); background: var(--wash-p); border-color: rgba(15,118,110,.3); }
.fr-c1-badge.lab { color: var(--ink); background: var(--bg); border-color: var(--rule-2); }
.fr-c1-badge.flip { color: #fff; background: var(--err); border-color: var(--err); }
.fr-c1-prose { font: 400 15px/1.74 var(--read); color: var(--text); margin: 0; text-wrap: pretty; }
.fr-c1-syn { white-space: nowrap; background: var(--wash-i); color: #9a4a0e; border: 1px solid rgba(200,102,26,.38); border-radius: 5px; padding: 0 4px; font-weight: 600; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
.fr-c1-neg { color: var(--err); text-decoration: underline 2px var(--err); text-underline-offset: 3px; text-decoration-skip-ink: none; font-weight: 600; }
.fr-c1-legend { display: flex; flex-wrap: wrap; gap: 6px 18px; padding: 8px 16px; border-top: 1px solid var(--rule); font: 12px/1.45 var(--sans); color: var(--muted); }
.fr-c1-legend .fr-c1-syn, .fr-c1-legend .fr-c1-neg { font-size: 11.5px; }
.fr-c1-lower { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr); border-top: 1px solid var(--rule); }
.fr-c1-panel { padding: 14px 16px 16px; min-width: 0; }
.fr-c1-panel + .fr-c1-panel { border-left: 1px solid var(--rule); background: #fcfcfd; }
.fr-c1-ph { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
.fr-c1-pt { font: 700 12.5px/1.3 var(--sans); color: var(--ink); }
.fr-c1-ps { font: 11.5px/1.35 var(--sans); color: var(--muted); }
.fr-c1-axhead { display: grid; grid-template-columns: var(--fr-c1-cols); align-items: end; gap: 0 8px; font: 600 10.5px/1.2 var(--sans); letter-spacing: .03em; color: var(--muted); margin-bottom: 4px; }
.fr-c1-axhead .l { text-align: right; color: var(--O); padding-right: 6px; }
.fr-c1-axhead .r { color: var(--I); padding-left: 6px; }
.fr-c1-axhead .dir { display: grid; grid-template-columns: 1fr 1fr; }
.fr-c1-rows { --fr-c1-cols: minmax(0, 150px) minmax(0, 1fr) 54px; }
.fr-c1-row { display: grid; grid-template-columns: var(--fr-c1-cols); align-items: center; gap: 0 8px; padding: 3px 4px; margin: 0 -4px; border-radius: 6px; cursor: pointer; user-select: none; transition: background .12s; }
.fr-c1-row:hover { background: var(--panel); }
.fr-c1-row:focus-visible { outline: 2px solid var(--O); outline-offset: 1px; }
.fr-c1-row.off { opacity: .38; }
.fr-c1-row.off .fr-c1-an { text-decoration: line-through; }
.fr-c1-row.quad { margin-top: 4px; border-top: 1px dashed var(--rule-2); border-radius: 0 0 6px 6px; padding-top: 6px; }
.fr-c1-row.total { cursor: default; margin-top: 6px; padding-top: 8px; border-top: 1.5px solid var(--ink); border-radius: 0; }
.fr-c1-row.total:hover { background: transparent; }
.fr-c1-lab { min-width: 0; line-height: 1.2; }
.fr-c1-an { display: block; font: 600 12.5px/1.25 var(--sans); color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fr-c1-am { display: block; font: 500 10.5px/1.3 var(--mono); color: var(--muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
.fr-c1-track { position: relative; display: grid; grid-template-columns: 1fr 1fr; height: 18px; }
.fr-c1-track::before { content: ""; position: absolute; left: 50%; top: -3px; bottom: -3px; width: 1.5px; margin-left: -0.75px; background: var(--ink); }
.fr-c1-half { display: flex; align-items: center; position: relative; }
.fr-c1-half.l { justify-content: flex-end; }
.fr-c1-half.l::after, .fr-c1-half.r::after { content: ""; position: absolute; inset: 0; background: repeating-linear-gradient(90deg, transparent 0 calc(25% - 1px), var(--rule) calc(25% - 1px) 25%); pointer-events: none; z-index: 0; }
.fr-c1-bar { height: 12px; position: relative; z-index: 1; }
.fr-c1-bar.a { background: var(--O); border-radius: 3px 0 0 3px; }
.fr-c1-bar.b { background: var(--I); border-radius: 0 3px 3px 0; }
.fr-c1-row.quad .fr-c1-bar { background-image: repeating-linear-gradient(135deg, rgba(255,255,255,.38) 0 3px, transparent 3px 6px); }
.fr-c1-row.total .fr-c1-bar { height: 16px; }
.fr-c1-val { font: 600 12px/1 var(--mono); text-align: right; font-variant-numeric: tabular-nums; }
.fr-c1-val.a { color: var(--O); }
.fr-c1-val.b { color: var(--I); }
.fr-c1-val.z { color: var(--faint); }
.fr-c1-sum { display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: center; margin-top: 10px; font: 12px/1.45 var(--sans); color: var(--muted); }
.fr-c1-u { font: 600 12.5px/1 var(--mono); padding: 5px 8px; border-radius: 6px; font-variant-numeric: tabular-nums; }
.fr-c1-u.a { color: var(--O); background: var(--wash-o); }
.fr-c1-u.b { color: var(--I); background: var(--wash-i); }
.fr-c1-u.win { box-shadow: inset 0 0 0 1.5px currentColor; }
.fr-c1-flipnote { font: 600 12px/1.4 var(--sans); color: var(--err); }
.fr-c1-hint { font: 11.5px/1.45 var(--sans); color: var(--faint); margin-top: 8px; }
.fr-c1-fog { border: 1.5px dashed var(--rule-2); border-radius: 10px; padding: 16px; background: repeating-linear-gradient(135deg, #fafbfc 0 10px, #f5f7fa 10px 20px); }
.fr-c1-fog-rows { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; margin-bottom: 14px; }
.fr-c1-fog-cell { font: 600 11px/1.2 var(--mono); color: var(--faint); background: var(--bg); border: 1px dashed var(--rule-2); border-radius: 6px; padding: 7px 6px; text-align: center; }
.fr-c1-fog p { margin: 0 0 12px; font: 13.5px/1.55 var(--sans); color: var(--text); }
.fr-c1-guess { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.fr-c1-guess .wbtn-sm[aria-pressed="true"].ga { background: var(--O); color: #fff; border-color: var(--O); }
.fr-c1-guess .wbtn-sm[aria-pressed="true"].gb { background: var(--I); color: #fff; border-color: var(--I); }
.fr-c1-verdict { font: 600 12.5px/1.4 var(--sans); padding: 7px 10px; border-radius: 7px; margin-top: 10px; }
.fr-c1-verdict.ok { background: var(--wash-p); color: var(--peer); }
.fr-c1-verdict.bad { background: var(--wash-e); color: var(--err); }
.fr-c1-lift-row { display: grid; grid-template-columns: minmax(0, 118px) minmax(0, 1fr) 46px; gap: 0 8px; align-items: center; margin: 7px 0; }
.fr-c1-lift-n { font: 600 11.5px/1.25 var(--sans); color: var(--ink); }
.fr-c1-lift-n small { display: block; font: 500 10px/1.2 var(--mono); color: var(--muted); }
.fr-c1-lift-tr { position: relative; height: 16px; background: var(--panel); border-radius: 3px; }
.fr-c1-lift-bar { position: absolute; top: 2px; bottom: 2px; border-radius: 2px; }
.fr-c1-lift-err { position: absolute; top: 7px; height: 2px; background: var(--ink); opacity: .55; }
.fr-c1-lift-err::before, .fr-c1-lift-err::after { content: ""; position: absolute; top: -3px; width: 1.5px; height: 8px; background: var(--ink); }
.fr-c1-lift-err::before { left: 0; } .fr-c1-lift-err::after { right: 0; }
.fr-c1-lift-ref { position: absolute; top: -4px; bottom: -4px; width: 0; border-left: 1.5px dashed; }
.fr-c1-lift-v { font: 600 12px/1 var(--mono); text-align: right; color: var(--ink); font-variant-numeric: tabular-nums; }
.fr-c1-lift-ax { position: relative; height: 16px; margin-left: calc(min(118px, 100%) + 8px); margin-right: 54px; font: 500 10px/1 var(--mono); color: var(--muted); }
.fr-c1-lift-ax span { position: absolute; transform: translateX(-50%); top: 4px; }
.fr-c1-lift-cap { font: 12px/1.5 var(--sans); color: var(--muted); margin-top: 10px; }
.fr-c1-lift-cap b { color: var(--ink); }
.fr-c1-refkey { display: flex; flex-wrap: wrap; gap: 4px 12px; font: 11px/1.3 var(--sans); color: var(--muted); margin-top: 6px; }
.fr-c1-refkey i { display: inline-block; width: 12px; height: 0; border-top: 1.5px dashed; vertical-align: middle; margin-right: 5px; }
@container (max-width: 720px) {
  .fr-c1-cards, .fr-c1-lower { grid-template-columns: 1fr; }
  .fr-c1-card + .fr-c1-card, .fr-c1-panel + .fr-c1-panel { border-left: 0; border-top: 1px solid var(--rule); }
  .fr-c1-rows { --fr-c1-cols: minmax(0, 112px) minmax(0, 1fr) 48px; }
  .fr-c1-fog-rows { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .fr-c1-ctx { flex-direction: column; gap: 4px; }
}
`;

const NEG_CUES = [
  'not', 'never', 'hardly', 'far from', 'less', 'lacks', 'without', 'barely', 'seldom', 'no',
  'nowhere near', 'nowhere close to', 'anything but', 'polar opposite of', 'antithesis of',
  'by no means', 'neither', 'nor',
];

const LIFT_SOLVERS = [
  { key: 'classical_ml', en: 'Classical TF-IDF', zh: '传统 TF-IDF', sub: 'TF-IDF + LogReg', color: 'var(--peer)' },
  { key: 'qwen_kshot_icl', en: 'Qwen3-4B ICL', zh: 'Qwen3-4B ICL', sub: 'frozen · k-shot', color: '#ea580c' },
  { key: 'qwen_embed_ridge', en: 'Qwen3-4B Embed', zh: 'Qwen3-4B 嵌入', sub: 'frozen · ridge', color: '#9a3412' },
  { key: 'qwen_lora_sft', en: 'Qwen3-1.7B LoRA', zh: 'Qwen3-1.7B LoRA', sub: 'weights · SFT', color: '#d97706' },
  { key: 'qwen_agentic_features', en: 'Qwen3-4B Agentic', zh: 'Qwen3-4B 智能体', sub: 'frozen · agentic', color: 'var(--I)' },
];

const SOLVER_LABEL = {
  active_world_model: ['Active World Model', '主动世界模型'],
  qwen_agentic_features: ['Qwen3-4B Agentic', 'Qwen3-4B 智能体'],
  qwen_lora_sft: ['Qwen3-1.7B LoRA', 'Qwen3-1.7B LoRA'],
  qwen_embed_ridge: ['Qwen3-4B Embed', 'Qwen3-4B 嵌入'],
  qwen_icl: ['Qwen3-4B ICL', 'Qwen3-4B ICL'],
  qwen_kshot_icl: ['Qwen3-4B ICL', 'Qwen3-4B ICL'],
  world_model_v2: ['World Model v2', '世界模型 v2'],
  qwen_ttt_lora: ['Qwen3-4B TTT LoRA', 'Qwen3-4B TTT LoRA'],
  qwen_hybrid_world_model: ['Qwen3 Hybrid WM', 'Qwen3 混合世界模型'],
  classical_ml: ['Classical ML', '传统机器学习'],
  random_floor: ['Random Floor', '随机基线'],
};

function injectStyle() {
  if (document.getElementById(STYLE_ID)) return;
  const el = document.createElement('style');
  el.id = STYLE_ID;
  el.textContent = CSS;
  document.head.appendChild(el);
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const sgn = (x, d = 3) => (x > 0 ? '+' : x < 0 ? '−' : '±') + Math.abs(x).toFixed(d);
const isZero = (x) => Math.abs(x) < 5e-4;

function benchStripHtml(receipts, t, spec) {
  if (!receipts || !receipts.length) {
    return `<div class="fr-bench-strip"><span class="fr-bs-lbl">${t('Day-1 receipts', 'Day-1 收据')}</span><span>${t('No verified receipts for this task yet.', '本任务暂无已验证收据。')}</span></div>`;
  }
  const best = new Map();
  for (const r of receipts) {
    const p = best.get(r.solver_name);
    if (!p || r.score > p.score || (r.score === p.score && r.budget < p.budget)) best.set(r.solver_name, r);
  }
  const rows = Array.from(best.values()).sort((a, b) => b.score - a.score);
  const r0 = receipts[0];
  const certs = receipts.filter((r) => r.certified).length;
  const target = spec.target_score ?? spec.target_threshold;
  const pills = rows.map((r) => {
    const lab = SOLVER_LABEL[r.solver_name] || [r.solver_name, r.solver_name];
    const cls = r.certified ? 'pass' : r.solver_name.startsWith('qwen') ? 'fm' : r.solver_name === 'classical_ml' ? 'ml' : '';
    const title = `${r.solver_name} · ${r.base_model} · N=${r.budget} · ${r.score.toFixed(3)} ± ${r.std.toFixed(3)} · sha ${String(r.solver_sha || '').slice(0, 10)}`;
    return `<span class="fr-bs-pill ${cls}" title="${esc(title)}">${esc(t(lab[0], lab[1]))} <b>${r.score.toFixed(3)}</b><span style="opacity:.7">@N=${r.budget}</span>${r.certified ? ' ✓' : ''}</span>`;
  }).join('');
  return `<div class="fr-bench-strip">
    <span class="fr-bs-lbl">${t('Day-1 verified', 'Day-1 已验证')}</span>
    <span>${esc(r0.split)} · ${r0.num_worlds} ${t('worlds', '个世界')} · ${t('best per solver', '各求解器最佳')}</span>
    ${pills}
    <span style="margin-left:auto">${t('target', '目标')} ${target != null ? Number(target).toFixed(2) : '—'} · ${t('certified', '认证')} ${certs}/${receipts.length}</span>
  </div>`;
}

export function mountC1(container, data, ctx) {
  injectStyle();
  const t = ctx.t;
  const spec = data.spec || {};
  const worlds = data.worlds || [];
  const noiseMatch = /(\d+(?:\.\d+)?)%\s*noise/i.exec(spec.description || '');
  const NOISE_PCT = noiseMatch ? noiseMatch[1] : '5';
  const target = Number(spec.target_score ?? spec.target_threshold ?? 0.8);
  const floor = Number(spec.random_floor ?? 0.5);
  const ceiling = Number(spec.oracle_ceiling ?? 0.95);

  const state = { w: 0, p: 0, reveal: false, ablated: new Set(), guesses: new Map(), seen: new Set() };
  const reCache = new Map();
  const scaleCache = new Map();

  function regexFor(wi) {
    if (reCache.has(wi)) return reCache.get(wi);
    const terms = [...(worlds[wi].eval_only_terms || [])].sort((a, b) => b.length - a.length).map(reEsc);
    const negs = [...NEG_CUES].sort((a, b) => b.length - a.length).map(reEsc);
    const B = '[A-Za-z0-9\\u00C0-\\u024F-]';
    const re = new RegExp(`(?<!${B})(?:(${terms.join('|') || '(?!)'})|(${negs.join('|')}))(?!${B})`, 'gi');
    reCache.set(wi, re);
    return re;
  }

  function highlight(text, wi) {
    if (!state.reveal) return { html: esc(text), syn: 0, neg: 0 };
    const re = regexFor(wi);
    re.lastIndex = 0;
    let out = '';
    let last = 0;
    let syn = 0;
    let neg = 0;
    for (const m of text.matchAll(re)) {
      out += esc(text.slice(last, m.index));
      if (m[1]) { syn++; out += `<mark class="fr-c1-syn" title="${esc(t('held-out eval-only synonym', '仅评估出现的留出同义词'))}">${esc(m[0])}</mark>`; }
      else { neg++; out += `<span class="fr-c1-neg">${esc(m[0])}</span>`; }
      last = m.index + m[0].length;
    }
    out += esc(text.slice(last));
    return { html: out, syn, neg };
  }

  function worldScale(wi) {
    if (scaleCache.has(wi)) return scaleCache.get(wi);
    let m = 0.25;
    for (const p of worlds[wi].pairs) {
      for (const c of p.linear_contrib_a_minus_b) m = Math.max(m, Math.abs(c));
      m = Math.max(m, Math.abs(p.quad_diff_a_minus_b), Math.abs(p.u_a - p.u_b));
    }
    m *= 1.04;
    scaleCache.set(wi, m);
    return m;
  }

  function divRow({ name, meta, value, scale, idx, cls = '', off = false, interactive = true }) {
    const pct = Math.min(100, (Math.abs(value) / scale) * 100);
    const side = isZero(value) ? 'z' : value > 0 ? 'a' : 'b';
    const aria = interactive
      ? `role="button" tabindex="0" data-act="ablate" data-i="${idx}" data-fkey="abl-${idx}" aria-pressed="${off}" aria-label="${esc(`${name}: ${sgn(value)}. ${t('Toggle to ablate.', '点击以消融。')}`)}"`
      : '';
    return `<div class="fr-c1-row ${cls} ${off ? 'off' : ''}" ${aria}>
      <div class="fr-c1-lab"><span class="fr-c1-an" title="${esc(name)}">${esc(name)}</span>${meta ? `<span class="fr-c1-am">${meta}</span>` : ''}</div>
      <div class="fr-c1-track">
        <div class="fr-c1-half l">${side === 'a' ? `<div class="fr-c1-bar a" style="width:${pct.toFixed(2)}%"></div>` : ''}</div>
        <div class="fr-c1-half r">${side === 'b' ? `<div class="fr-c1-bar b" style="width:${pct.toFixed(2)}%"></div>` : ''}</div>
      </div>
      <div class="fr-c1-val ${side}">${isZero(value) ? '0.000' : sgn(value)}</div>
    </div>`;
  }

  function utilityPanel(world, pair) {
    const key = `${state.w}-${state.p}`;
    const guess = state.guesses.get(key);
    if (!state.reveal) {
      const cells = world.active_attrs.map((_, i) => `<div class="fr-c1-fog-cell">attr<sub>${i + 1}</sub> · w = ?</div>`).join('');
      return `<div class="fr-c1-ph"><span class="fr-c1-pt">${t('Hidden utility U(z) = w·z + zᵀQz', '隐藏效用 U(z) = w·z + zᵀQz')}</span><span class="fr-c1-ps">${t('agent view · fog of war', '智能体视角 · 战争迷雾')}</span></div>
      <div class="fr-c1-fog">
        <div class="fr-c1-fog-rows">${cells}</div>
        <p>${t('Eight secret attributes, eight weights and four pairwise interactions are hidden. Read both proposals — which one does the judge prefer?', '8 个秘密属性、8 个权重和 4 个两两交互项均被隐藏。阅读两个方案——评审更偏好哪一个？')}</p>
        <div class="fr-c1-guess">
          <button type="button" class="wbtn-sm ga" data-act="guess" data-v="0" data-fkey="g0" aria-pressed="${guess === 0}">${t('Judge prefers A', '评审偏好 A')}</button>
          <button type="button" class="wbtn-sm gb" data-act="guess" data-v="1" data-fkey="g1" aria-pressed="${guess === 1}">${t('Judge prefers B', '评审偏好 B')}</button>
          ${guess != null ? `<button type="button" class="wbtn-sm primary" data-act="reveal" data-fkey="rv2">${t('Reveal & check →', '揭示并核对 →')}</button>` : ''}
        </div>
      </div>`;
    }
    const scale = worldScale(state.w);
    const lin = pair.linear_contrib_a_minus_b;
    const full = pair.u_a - pair.u_b;
    let ablDelta = 0;
    for (const i of state.ablated) ablDelta += i === 8 ? pair.quad_diff_a_minus_b : lin[i];
    const live = full - ablDelta;
    const ablated = state.ablated.size > 0;
    const rows = world.active_attrs.map((name, i) => {
      const meta = `w ${sgn(world.weights[i], 2)} · A ${sgn(pair.levels_a[i], 0)} B ${sgn(pair.levels_b[i], 0)}`;
      return divRow({ name, meta, value: lin[i], scale, idx: i, off: state.ablated.has(i) });
    }).join('');
    const quad = divRow({ name: t('Pairwise zᵀQz', '两两交互 zᵀQz'), meta: t('4 interactions', '4 个交互项'), value: pair.quad_diff_a_minus_b, scale, idx: 8, cls: 'quad', off: state.ablated.has(8) });
    const total = divRow({ name: ablated ? t('Σ (ablated)', 'Σ（消融后）') : 'Δu = u_A − u_B', meta: ablated ? `${t('full', '完整')} ${sgn(full)}` : t('sum of rows above', '上方各行之和'), value: live, scale, idx: -1, cls: 'total', interactive: false });
    const cleanWin = pair.bayes_clean_label;
    const flipped = pair.label !== pair.bayes_clean_label;
    const flipsVerdict = ablated && !isZero(live) && (live > 0 ? 0 : 1) !== (full >= 0 ? 0 : 1);
    let guessNote = '';
    if (guess != null) {
      const ok = guess === pair.label;
      guessNote = `<div class="fr-c1-verdict ${ok ? 'ok' : 'bad'}">${t(`You picked ${guess ? 'B' : 'A'} — ${ok ? 'matches' : 'misses'} the scored label (${pair.label ? 'B' : 'A'})`, `你选了 ${guess ? 'B' : 'A'} —— ${ok ? '与' : '未命中'}计分标签（${pair.label ? 'B' : 'A'}）${ok ? '一致' : ''}`)}${flipped ? t(`; clean judge says ${cleanWin ? 'B' : 'A'}.`, `；无噪声评审判定 ${cleanWin ? 'B' : 'A'}。`) : '.'}</div>`;
    }
    return `<div class="fr-c1-ph"><span class="fr-c1-pt">${t('Diverging utility breakdown · A − B', '发散式效用分解 · A − B')}</span><span class="fr-c1-ps">${t('click a row to ablate it', '点击行以消融该项')}</span></div>
      <div class="fr-c1-rows">
        <div class="fr-c1-axhead"><span></span><span class="dir"><span class="l">← ${t('favors A', '偏向 A')}</span><span class="r">${t('favors B', '偏向 B')} →</span></span><span></span></div>
        ${rows}${quad}${total}
      </div>
      <div class="fr-c1-sum">
        <span class="fr-c1-u a ${pair.u_a >= pair.u_b ? 'win' : ''}">u_A = ${pair.u_a.toFixed(3)}</span>
        <span class="fr-c1-u b ${pair.u_b > pair.u_a ? 'win' : ''}">u_B = ${pair.u_b.toFixed(3)}</span>
        <span>${t('clean winner', '无噪声胜者')}: <b>${cleanWin ? 'B' : 'A'}</b> · ${t('scored label', '计分标签')}: <b>${pair.label ? 'B' : 'A'}</b></span>
        ${flipped ? `<span class="fr-c1-flipnote">${t(`label flipped by ${NOISE_PCT}% noise`, `标签被 ${NOISE_PCT}% 噪声翻转`)}</span>` : ''}
        ${flipsVerdict ? `<span class="fr-c1-flipnote">${t('ablation flips the verdict!', '消融后裁决翻转！')}</span>` : ''}
      </div>
      ${guessNote}
      <div class="fr-c1-hint">${t('Contribution = wᵢ·(levelᴬ − levelᴮ)/3; levels ∈ [−3, 3]. Bars share one scale per world.', '贡献 = wᵢ·(levelᴬ − levelᴮ)/3；levels ∈ [−3, 3]。同一世界内共用刻度。')}</div>`;
  }

  function liftPanel() {
    const rs = (ctx.receipts || []).filter((r) => r.budget === 64);
    const lo = 0.35;
    const hi = 1.0;
    const X = (v) => ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * 100;
    const rows = LIFT_SOLVERS.map((s) => {
      const cand = rs.filter((r) => r.solver_name === s.key).sort((a, b) => b.score - a.score)[0];
      const name = `<div class="fr-c1-lift-n">${esc(t(s.en, s.zh))}<small>${esc(s.sub)}</small></div>`;
      if (!cand) {
        return `<div class="fr-c1-lift-row">${name}<div class="fr-c1-lift-tr"></div><div class="fr-c1-lift-v" style="color:var(--faint)">—</div></div>`;
      }
      const a = X(Math.min(cand.score, floor));
      const b = X(Math.max(cand.score, floor));
      const e0 = X(cand.score - cand.std);
      const e1 = X(cand.score + cand.std);
      return `<div class="fr-c1-lift-row" title="${esc(`${cand.solver_name} · ${cand.base_model} · N=64 · ${cand.score.toFixed(3)} ± ${cand.std.toFixed(3)} (${cand.num_worlds} worlds)`)}">${name}
        <div class="fr-c1-lift-tr">
          <div class="fr-c1-lift-bar" style="left:${a.toFixed(2)}%;width:${Math.max(0.6, b - a).toFixed(2)}%;background:${s.color}"></div>
          <div class="fr-c1-lift-err" style="left:${e0.toFixed(2)}%;width:${(e1 - e0).toFixed(2)}%"></div>
          <div class="fr-c1-lift-ref" style="left:${X(floor).toFixed(2)}%;border-color:var(--faint)"></div>
          <div class="fr-c1-lift-ref" style="left:${X(target).toFixed(2)}%;border-color:var(--O)"></div>
          <div class="fr-c1-lift-ref" style="left:${X(ceiling).toFixed(2)}%;border-color:var(--ink);opacity:.45"></div>
        </div>
        <div class="fr-c1-lift-v">${cand.score.toFixed(3)}</div></div>`;
    }).join('');
    const ticks = [0.4, 0.6, 0.8, 1.0].map((v) => `<span style="left:${X(v).toFixed(2)}%">${v.toFixed(1)}</span>`).join('');
    const get = (k) => rs.filter((r) => r.solver_name === k).sort((a, b) => b.score - a.score)[0];
    const cl = get('classical_ml');
    const fms = LIFT_SOLVERS.slice(1).map((s) => get(s.key)).filter(Boolean).sort((a, b) => b.score - a.score);
    let cap = '';
    if (cl && fms.length) {
      const top = fms[0];
      const topLab = SOLVER_LABEL[top.solver_name] || [top.solver_name, top.solver_name];
      const dpt = ((top.score - cl.score) * 100).toFixed(1);
      cap = t(
        `Surface n-grams sit at chance (<b>${cl.score.toFixed(3)}</b>): held-out synonyms and negation frames share no tokens with training. <b>${esc(topLab[0])}</b> lifts <b>+${dpt} pts</b> over TF-IDF — real semantic signal, yet still short of the ${target.toFixed(2)} target.`,
        `表层 n-gram 停在随机水平（<b>${cl.score.toFixed(3)}</b>）：留出同义词和否定句式与训练集没有共享词元。<b>${esc(topLab[1])}</b> 比 TF-IDF 高 <b>+${dpt} 个百分点</b>——确有语义信号，但仍未达到 ${target.toFixed(2)} 目标。`
      );
    } else {
      cap = t('Receipts at N=64 are incomplete for this comparison.', 'N=64 收据不完整，无法完整比较。');
    }
    return `<div class="fr-c1-ph"><span class="fr-c1-pt">${t('FM lift over chance · N = 64', '基础模型相对随机的提升 · N = 64')}</span><span class="fr-c1-ps">${t('mean ± std', '均值 ± 标准差')}</span></div>
      ${rows}
      <div class="fr-c1-lift-ax">${ticks}</div>
      <div class="fr-c1-refkey">
        <span><i style="border-color:var(--faint)"></i>${t('chance', '随机')} ${floor.toFixed(2)}</span>
        <span><i style="border-color:var(--O)"></i>${t('target', '目标')} ${target.toFixed(2)}</span>
        <span><i style="border-color:var(--ink);opacity:.45"></i>${t('oracle', '上限')} ${ceiling.toFixed(2)}</span>
      </div>
      <div class="fr-c1-lift-cap">${cap}</div>`;
  }

  function optionCard(which, pair, wi) {
    const isA = which === 'a';
    const h = highlight(isA ? pair.option_a : pair.option_b, wi);
    const me = isA ? 0 : 1;
    const badges = [];
    if (state.reveal) {
      if (pair.bayes_clean_label === me) badges.push(`<span class="fr-c1-badge clean">${t('clean winner', '无噪声胜者')}</span>`);
      if (pair.label === me) badges.push(`<span class="fr-c1-badge lab">${t('scored label', '计分标签')}</span>`);
      if (pair.label === me && pair.label !== pair.bayes_clean_label) badges.push(`<span class="fr-c1-badge flip">${NOISE_PCT}% ${t('NOISE FLIP', '噪声翻转')}</span>`);
    }
    const win = state.reveal && pair.bayes_clean_label === me ? (isA ? 'win-a' : 'win-b') : '';
    const counts = state.reveal
      ? `<span class="fr-c1-cnt">${h.syn} ${t('OOD syn.', 'OOD 同义词')} · ${h.neg} ${t('neg. cues', '否定线索')}</span>`
      : '';
    return `<article class="fr-c1-card ${win}">
      <div class="fr-c1-chead"><span class="fr-c1-opt ${which}">${t('Option', '方案')} ${isA ? 'A' : 'B'}</span>${counts}${badges.join('')}</div>
      <p class="fr-c1-prose">${h.html}</p>
    </article>`;
  }

  function render() {
    const active = document.activeElement;
    const fkey = active && container.contains(active) ? active.getAttribute('data-fkey') : null;
    const world = worlds[state.w];
    const pair = world.pairs[state.p];
    if (state.reveal) state.seen.add(`${state.w}-${state.p}`);

    const attrChips = state.reveal
      ? world.active_attrs.map((a, i) => `<span class="fr-c1-attr ${world.weights[i] >= 0 ? 'pos' : 'neg'}">${esc(a)} <i>${sgn(world.weights[i], 2)}</i></span>`).join('')
      : world.active_attrs.map((_, i) => `<span class="fr-c1-attr masked">attr${i + 1} <i>?</i></span>`).join('');

    let tally = 0;
    let tallyN = 0;
    for (const [k, g] of state.guesses) {
      if (!state.seen.has(k)) continue;
      const [wi, pi] = k.split('-').map(Number);
      tallyN++;
      if (worlds[wi].pairs[pi].label === g) tally++;
    }

    const flipped = pair.label !== pair.bayes_clean_label;
    const stat = state.reveal
      ? `${t('World', '世界')} ${state.w} · ${t('pair', '样本对')} ${state.p + 1}: Δu = <b>${sgn(pair.u_a - pair.u_b)}</b> → ${t('clean', '无噪声')} <b>${pair.bayes_clean_label ? 'B' : 'A'}</b> · ${t('label', '标签')} <b>${pair.label ? 'B' : 'A'}</b>${flipped ? ` <span style="color:var(--err)">(${t('flipped', '已翻转')})</span>` : ''}`
      : `${t('Agent view', '智能体视角')}: <b>${world.eval_only_terms.length}</b> ${t('held-out synonyms hidden in eval prose', '个留出同义词藏于评估文本中')}`;

    container.innerHTML = `<div class="fr-c1-root">
      <div class="wbar-dark">
        <div>
          <div class="wtitle">${t('C1 · Hidden Semantic Judge', 'C1 · 隐藏语义评审')}</div>
          <div class="wsub">${t(`Prose pair → hidden U(z) = w·z + zᵀQz · label 0 = A, 1 = B · ${NOISE_PCT}% label noise`, `文本对 → 隐藏 U(z) = w·z + zᵀQz · 标签 0 = A，1 = B · ${NOISE_PCT}% 标签噪声`)}</div>
        </div>
        <div class="fr-c1-ctrls">
          <span class="fr-c1-grp"><span class="fr-c1-glbl">${t('World', '世界')}</span><span class="wseg" role="group" aria-label="${t('World', '世界')}">${worlds.map((_, i) => `<button type="button" class="wbtn" data-act="world" data-v="${i}" data-fkey="w${i}" aria-pressed="${state.w === i}">${i}</button>`).join('')}</span></span>
          <span class="fr-c1-grp"><span class="fr-c1-glbl">${t('Pair', '样本对')}</span><span class="wseg" role="group" aria-label="${t('Pair', '样本对')}">${world.pairs.map((_, i) => `<button type="button" class="wbtn" data-act="pair" data-v="${i}" data-fkey="p${i}" aria-pressed="${state.p === i}">${i + 1}</button>`).join('')}</span></span>
          <span class="wseg"><button type="button" class="wbtn fr-c1-reveal" data-act="reveal" data-fkey="rv" aria-pressed="${state.reveal}">${state.reveal ? '◉ ' : '○ '}${t('Reveal Hidden Utility & OOD Synonyms', '揭示隐藏效用与 OOD 同义词')}</button></span>
        </div>
      </div>
      <div class="fr-c1-ctx">
        <div class="fr-c1-ctx-k">${t('Context', '场景')}</div>
        <div><div class="fr-c1-ctx-t">${esc(pair.domain_context)}</div><div class="fr-c1-attrs" aria-label="${t('Active attributes', '活跃属性')}">${attrChips}</div></div>
      </div>
      <div class="fr-c1-cards">${optionCard('a', pair, state.w)}${optionCard('b', pair, state.w)}</div>
      ${state.reveal ? `<div class="fr-c1-legend">
        <span><mark class="fr-c1-syn">${t('amber pill', '琥珀标签')}</mark> ${t('eval-only synonym (never in training prose)', '仅评估出现的同义词（训练文本中从未出现）')}</span>
        <span><span class="fr-c1-neg">${t('crimson underline', '深红下划线')}</span> ${t('negation / comparative cue that inverts surface polarity', '反转表层极性的否定 / 比较线索')}</span>
      </div>` : ''}
      <div class="fr-c1-lower">
        <div class="fr-c1-panel">${utilityPanel(world, pair)}</div>
        <div class="fr-c1-panel">${liftPanel()}</div>
      </div>
      <div class="wctrl">
        <span>${stat}</span>
        <span class="wstat ${tallyN && tally / tallyN < 0.5 ? 'err' : ''}">${t('your guesses', '你的猜测')} <b>${tally}/${tallyN}</b>${tallyN ? ` · ${((tally / tallyN) * 100).toFixed(0)}%` : ''}</span>
      </div>
      ${benchStripHtml(ctx.receipts, t, spec)}
    </div>`;

    if (fkey) container.querySelector(`[data-fkey="${fkey}"]`)?.focus();
  }

  function act(el) {
    const a = el.getAttribute('data-act');
    const v = Number(el.getAttribute('data-v'));
    if (a === 'world') { if (state.w !== v) { state.w = v; state.p = 0; state.ablated.clear(); } }
    else if (a === 'pair') { if (state.p !== v) { state.p = v; state.ablated.clear(); } }
    else if (a === 'reveal') { state.reveal = !state.reveal; }
    else if (a === 'guess') { state.guesses.set(`${state.w}-${state.p}`, v); }
    else if (a === 'ablate') {
      const i = Number(el.getAttribute('data-i'));
      if (state.ablated.has(i)) state.ablated.delete(i); else state.ablated.add(i);
    } else return;
    render();
  }

  const onClick = (e) => {
    const el = e.target.closest('[data-act]');
    if (el && container.contains(el)) act(el);
  };
  const onKey = (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = e.target.closest('[data-act="ablate"]');
    if (el && container.contains(el)) { e.preventDefault(); act(el); }
  };
  container.addEventListener('click', onClick);
  container.addEventListener('keydown', onKey);
  const unsub = ctx.onLangChange(() => render());
  render();

  return {
    destroy() {
      container.removeEventListener('click', onClick);
      container.removeEventListener('keydown', onKey);
      if (typeof unsub === 'function') unsub();
      container.innerHTML = '';
    },
  };
}
