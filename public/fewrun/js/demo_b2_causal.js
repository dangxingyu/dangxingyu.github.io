// FewRun · B2 Causal Lab — observational conditioning vs Pearl's do() graph surgery on a 12-node Boolean SCM.
// Zero dependencies. Scoped CSS (.fr-b2-*), injected once. Bilingual via ctx.t / ctx.onLangChange.

const STYLE_ID = 'fr-style-b2';
const C = {
  ink: '#10151c', text: '#2e3540', muted: '#667080', faint: '#98a1ae', rule: '#e4e7ec', rule2: '#cdd3dc',
  panel: '#f3f5f8', O: '#1f5db8', I: '#c8661a', peer: '#0f766e', err: '#c0392b', base: '#b6bdc8', edge: '#8e98a7',
};
const YID = 11;

const CSS = `
.fr-b2-root{position:relative}
.fr-b2-hd{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 14px;width:100%}
.fr-b2-hctl{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}
.fr-b2-grp{display:inline-flex;align-items:center;gap:7px;flex-wrap:wrap}
.fr-b2-k{font:700 9.5px/1 var(--sans);letter-spacing:.09em;text-transform:uppercase;color:#8d97a6}
.fr-b2-rev{font:600 12px/1 var(--sans);color:#e6eaf0;background:transparent;border:1px solid rgba(255,255,255,.28);border-radius:8px;padding:7px 11px;min-height:30px;cursor:pointer;display:inline-flex;align-items:center;gap:7px;transition:background .14s,color .14s,border-color .14s}
.fr-b2-rev:hover{border-color:#fff;color:#fff}
.fr-b2-rev[aria-pressed="true"]{background:#fff;color:var(--ink);border-color:#fff}
.fr-b2-rev:focus-visible,.fr-b2-mbtn:focus-visible,.fr-b2-auto:focus-visible{outline:2px solid #8fb4ef;outline-offset:2px}
.fr-b2-rev i{width:9px;height:9px;border-radius:2px;border:1.5px solid currentColor;display:inline-block}
.fr-b2-rev[aria-pressed="true"] i{background:var(--O);border-color:var(--O)}
.fr-b2-cases{display:flex;flex-wrap:wrap;align-items:center;gap:7px 10px;width:100%;padding-top:10px;border-top:1px solid rgba(255,255,255,.12)}
.fr-b2-cases .wseg{gap:4px}
.fr-b2-case{display:inline-flex!important;align-items:center;gap:7px}
.fr-b2-case .n{font:700 12px/1 var(--mono)}
.fr-b2-pill{font:700 8.8px/1 var(--sans);letter-spacing:.07em;padding:3px 6px;border-radius:999px;text-transform:uppercase}
.fr-b2-pill.conf{background:var(--err);color:#fff}
.fr-b2-pill.alig{background:var(--peer);color:#fff}
.wbar-dark .wbtn.fr-b2-case[aria-pressed="true"]{background:#fff;color:var(--ink)}
.fr-b2-casesum{margin-left:auto;font:600 11px/1.3 var(--mono);color:#aab3c0}
.fr-b2-casesum b{color:#fff}
.fr-b2-modebar{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;gap:10px;padding:12px 16px;background:#fafbfc;border-bottom:1px solid var(--rule);align-items:stretch}
.fr-b2-mbtn{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:4px;padding:10px 14px 11px;border-radius:10px;border:1.5px solid var(--rule-2);background:#fff;transition:background .25s,border-color .25s,color .25s,box-shadow .25s;min-width:0}
.fr-b2-mbtn:hover{border-color:var(--ink)}
.fr-b2-mbtn .t{display:flex;align-items:center;gap:8px;font:700 10.5px/1.2 var(--sans);letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.fr-b2-mbtn .t i{width:10px;height:10px;border-radius:50%;border:2px solid currentColor;flex:none}
.fr-b2-mbtn .f{font:600 15px/1.25 var(--mono);color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fr-b2-mbtn .s{font:12px/1.35 var(--sans);color:var(--muted)}
.fr-b2-mbtn[data-mode="obs"][aria-pressed="true"]{background:var(--ink);border-color:var(--ink);box-shadow:0 2px 10px rgba(16,21,28,.18)}
.fr-b2-mbtn[data-mode="do"][aria-pressed="true"]{background:var(--I);border-color:var(--I);box-shadow:0 2px 12px rgba(200,102,26,.3)}
.fr-b2-mbtn[aria-pressed="true"] .t,.fr-b2-mbtn[aria-pressed="true"] .s{color:rgba(255,255,255,.82)}
.fr-b2-mbtn[aria-pressed="true"] .f{color:#fff}
.fr-b2-mbtn[aria-pressed="true"] .t i{background:#fff;border-color:#fff}
.fr-b2-auto{align-self:center}
.fr-b2-query{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;padding:9px 16px;border-bottom:1px solid var(--rule);font:12.5px/1.3 var(--sans);color:var(--muted)}
.fr-b2-query .q{font:600 12.5px/1.3 var(--mono);color:var(--ink)}
.fr-b2-qchip{display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:6px;font:600 12px/1.2 var(--mono);border:1px solid var(--rule-2);background:#fff;color:var(--ink);transition:background .3s,color .3s,border-color .3s}
.fr-b2-qchip i{font-style:normal;font-weight:500;color:var(--faint);transition:color .3s}
.fr-b2-qchip b{font-weight:700}
.fr-b2-do .fr-b2-qchip{background:var(--wash-i);border-color:rgba(200,102,26,.45);color:var(--I)}
.fr-b2-do .fr-b2-qchip i{color:var(--I);opacity:.7}
.fr-b2-qstat{margin-left:auto;font:600 11.5px/1.2 var(--mono);padding:4px 9px;border-radius:6px;background:var(--panel);color:var(--ink)}
.fr-b2-qstat.cut{background:var(--wash-e);color:var(--err)}
.fr-b2-svgwrap{overflow-x:auto;-webkit-overflow-scrolling:touch;background:#fff}
.fr-b2-svgwrap svg{display:block;width:100%;min-width:590px;height:auto;font-family:var(--sans)}
.fr-b2-svgwrap text{font-variant-numeric:tabular-nums}
.fr-b2-e{fill:none;stroke:${C.edge};stroke-width:1.45;stroke-linecap:round;transition:stroke .35s,stroke-width .35s,opacity .35s,stroke-opacity .35s}
.fr-b2-e.bd{stroke:var(--err);stroke-width:2.3}
.fr-b2-e.bdn{stroke:var(--ink);stroke-width:2.1}
.fr-b2-e.prop{stroke:var(--I);stroke-width:2.1}
.fr-b2-e.cut{stroke:${C.faint};stroke-dasharray:3 4;stroke-opacity:.75;stroke-width:1.3}
.fr-b2-e.tail.cut{opacity:0}
.fr-b2-e.dim{opacity:.13}
.fr-b2-sc{opacity:0;transition:opacity .3s;pointer-events:none}
.fr-b2-sc.on{opacity:1}
.fr-b2-sc .in{transform-box:fill-box;transform-origin:center;transform:scale(.3);transition:transform .38s cubic-bezier(.2,1.5,.4,1)}
.fr-b2-sc.on .in{transform:scale(1)}
.fr-b2-bub{opacity:0;transition:opacity .3s}
.fr-b2-bub.on{opacity:1}
.fr-b2-node{cursor:pointer;outline:none;transition:opacity .25s}
.fr-b2-node.dim{opacity:.28}
.fr-b2-node:focus-visible .ring{stroke:var(--O);stroke-width:3}
.fr-b2-liq{transform-box:fill-box;transform-origin:50% 100%;transition:transform .65s cubic-bezier(.3,.8,.25,1),fill .35s}
.fr-b2-obsm .fr-b2-liq{fill:#7c889b;fill-opacity:.42}
.fr-b2-dom .fr-b2-liq{fill:var(--O);fill-opacity:.3}
.fr-b2-node .ring{fill:none;stroke:${C.rule2};stroke-width:1.5;transition:stroke .3s,stroke-width .3s}
.fr-b2-node.ins .ring{stroke:var(--ink);stroke-width:2.4;stroke-dasharray:4 2.5}
.fr-b2-dom .fr-b2-node.ins .ring{stroke:var(--I);stroke-width:3;stroke-dasharray:none}
.fr-b2-lock{opacity:0;transform-box:fill-box;transform-origin:center;transform:scale(.6);transition:opacity .3s,transform .4s cubic-bezier(.2,1.5,.4,1)}
.fr-b2-dom .fr-b2-node.ins .fr-b2-lock{opacity:1;transform:scale(1)}
.fr-b2-obstag{opacity:0;transition:opacity .3s}
.fr-b2-obsm .fr-b2-node.ins .fr-b2-obstag{opacity:1}
.fr-b2-gate{opacity:0;transition:opacity .3s}
.fr-b2-rv .fr-b2-gate{opacity:1}
.fr-b2-yring{fill:none;stroke-width:3;transition:stroke .35s}
.fr-b2-legend{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;padding:8px 16px;border-top:1px solid var(--rule);font:11.5px/1.35 var(--sans);color:var(--muted);background:#fff}
.fr-b2-legend span{display:inline-flex;align-items:center;gap:6px}
.fr-b2-legend svg{flex:none}
.fr-b2-inspect{display:flex;align-items:flex-start;gap:10px;padding:8px 16px 9px;min-height:42px;border-top:1px solid var(--rule);background:#fafbfc;font:12.5px/1.5 var(--sans);color:var(--muted)}
.fr-b2-inspect b{color:var(--ink)}
.fr-b2-inspect .ik{flex:none;font:700 9.5px/1.9 var(--sans);letter-spacing:.08em;text-transform:uppercase;color:var(--faint)}
.fr-b2-inspect code{font:600 11.5px var(--mono);background:none;padding:0}
.fr-b2-verdict{padding:14px 16px 16px;border-top:1px solid var(--rule)}
.fr-b2-vk{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;margin-bottom:10px;font:700 10px/1.2 var(--sans);letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.fr-b2-vk span:last-child{font:600 11px/1.2 var(--mono);letter-spacing:0;text-transform:none;color:var(--faint)}
.fr-b2-meters{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}
.fr-b2-meter{border:1px solid var(--rule);border-radius:10px;padding:10px 12px 11px;background:#fff;transition:border-color .3s,box-shadow .3s}
.fr-b2-meter.on[data-m="obs"]{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)}
.fr-b2-meter.on[data-m="do"]{border-color:var(--I);box-shadow:inset 0 0 0 1px var(--I)}
.fr-b2-meter .mh{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:8px}
.fr-b2-meter .mt{font:700 10.5px/1.2 var(--sans);letter-spacing:.07em;text-transform:uppercase;color:var(--ink)}
.fr-b2-meter[data-m="do"] .mt{color:var(--I)}
.fr-b2-meter code{font:600 11.5px var(--mono);background:none;padding:0;color:var(--muted);white-space:nowrap}
.fr-b2-mbar{position:relative;height:16px;border-radius:5px;background:var(--panel);overflow:hidden}
.fr-b2-mzone{position:absolute;top:0;bottom:0;width:50%;background:repeating-linear-gradient(135deg,rgba(15,118,110,.16) 0 4px,rgba(15,118,110,.07) 4px 8px);transition:left .4s}
.fr-b2-mfill{position:absolute;left:0;top:3px;bottom:3px;border-radius:3px;transition:width .6s cubic-bezier(.3,.8,.25,1),background .3s}
.fr-b2-mfill.ok{background:var(--peer)}
.fr-b2-mfill.bad{background:var(--err)}
.fr-b2-mthr{position:absolute;left:50%;top:-2px;bottom:-2px;width:0;border-left:2px dashed var(--ink)}
.fr-b2-mscale{display:flex;justify-content:space-between;margin-top:4px;font:500 10px/1 var(--mono);color:var(--faint)}
.fr-b2-mscale span:nth-child(2){color:var(--ink);font-weight:700}
.fr-b2-mfoot{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;margin-top:8px;font:12px/1.3 var(--sans);color:var(--muted)}
.fr-b2-mfoot .v{font:700 20px/1 var(--mono);color:var(--ink);font-variant-numeric:tabular-nums}
.fr-b2-mfoot .p{font:600 12px/1.2 var(--mono);color:var(--ink)}
.fr-b2-mfoot .vd{margin-left:auto;font:700 10.5px/1 var(--sans);letter-spacing:.06em;text-transform:uppercase;padding:4px 7px;border-radius:5px}
.fr-b2-mfoot .vd.ok{background:var(--wash-p);color:var(--peer)}
.fr-b2-mfoot .vd.bad{background:var(--wash-e);color:var(--err)}
.fr-b2-call{margin-top:12px;display:grid;gap:8px}
.fr-b2-cl{display:flex;align-items:flex-start;gap:10px;padding:10px 12px;border-radius:9px;font:13px/1.45 var(--sans)}
.fr-b2-cl .h{display:block;font:800 12.5px/1.25 var(--sans);letter-spacing:.06em;text-transform:uppercase}
.fr-b2-cl .x{flex:none;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font:800 13px/1 var(--sans);color:#fff}
.fr-b2-cl.fail{background:var(--wash-e);border:1px solid rgba(192,57,43,.4);color:#7a241b}
.fr-b2-cl.fail .h{color:var(--err)}.fr-b2-cl.fail .x{background:var(--err)}
.fr-b2-cl.win{background:var(--wash-p);border:1px solid rgba(15,118,110,.4);color:#0b4f4a}
.fr-b2-cl.win .h{color:var(--peer)}.fr-b2-cl.win .x{background:var(--peer)}
.fr-b2-cl.neu{background:var(--panel);border:1px solid var(--rule);color:var(--text)}
.fr-b2-cl.neu .h{color:var(--ink)}.fr-b2-cl.neu .x{background:var(--peer)}
.fr-b2-cl code{font:600 11.5px var(--mono);background:rgba(255,255,255,.7);padding:1px 4px;border-radius:4px;color:inherit}
@media (max-width:720px){
  .fr-b2-modebar{grid-template-columns:1fr}
  .fr-b2-meters{grid-template-columns:1fr}
  .fr-b2-casesum{margin-left:0}
  .fr-b2-qstat{margin-left:0}
}
@media (prefers-reduced-motion:reduce){
  .fr-b2-liq,.fr-b2-mfill,.fr-b2-e,.fr-b2-sc,.fr-b2-sc .in,.fr-b2-lock{transition:none!important}
}
`;

function injectStyle() {
  if (document.getElementById(STYLE_ID)) return;
  const s = document.createElement('style');
  s.id = STYLE_ID;
  s.textContent = CSS;
  document.head.appendChild(s);
}

const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const r1 = (v) => Math.round(v * 10) / 10;
const p2 = (v) => (v == null || !isFinite(v) ? '—' : v.toFixed(2));
const p3 = (v) => (v == null || !isFinite(v) ? '—' : v.toFixed(3));
const svgNS = 'http://www.w3.org/2000/svg';

// ---------------- Shared Day-1 receipt strip ----------------
const SOLVERS = {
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
const SOLVER_ORDER = Object.keys(SOLVERS);

function benchStripHTML(ctx, spec) {
  const t = ctx.t;
  const rs = Array.isArray(ctx.receipts) ? ctx.receipts : [];
  const lbl = `<span class="fr-bs-lbl">${t('Day-1 verified receipts', 'Day-1 验证收据')}</span>`;
  if (!rs.length) return `<div class="fr-bench-strip">${lbl}<span>${t('No receipts loaded for this task.', '本任务暂无收据。')}</span></div>`;
  const best = new Map();
  for (const r of rs) {
    const p = best.get(r.solver_name);
    if (!p || r.score > p.score + 1e-12 || (Math.abs(r.score - p.score) <= 1e-12 && r.budget < p.budget)) best.set(r.solver_name, r);
  }
  const rank = (n) => { const i = SOLVER_ORDER.indexOf(n); return i < 0 ? 50 : i; };
  const names = [...best.keys()].sort((a, b) => rank(a) - rank(b));
  const pills = names.map((n) => {
    const r = best.get(n);
    const lab = SOLVERS[n] ? t(SOLVERS[n][0], SOLVERS[n][1]) : n;
    const cls = r.certified ? 'pass' : n.startsWith('qwen') ? 'fm' : n === 'classical_ml' ? 'ml' : '';
    const title = `${n} · sha ${r.solver_sha} · ${r.base_model} · N=${r.budget} · ${r.num_worlds} worlds · ${r.split}`;
    return `<span class="fr-bs-pill ${cls}" title="${esc(title)}">${esc(lab)} <b>${r.score.toFixed(3)}</b><span style="opacity:.62">±${r.std.toFixed(2)} · N=${r.budget}</span>${r.certified ? ' ✓' : ''}</span>`;
  }).join('');
  const thr = spec.target_threshold ?? spec.target_score;
  const nCert = rs.filter((r) => r.certified).length;
  const tail = thr != null
    ? `<span>${t('target', '目标')} ≥ ${Number(thr).toFixed(2)} · ${nCert ? t(`${nCert} certified`, `${nCert} 项认证`) : t('no certified pass yet — open frontier', '尚无认证通关 · 开放前沿')}</span>`
    : '';
  return `<div class="fr-bench-strip">${lbl}${pills}${tail}</div>`;
}

// ---------------- Layered DAG layout (Sugiyama-style) ----------------
function pav(z, w) {
  // weighted isotonic regression (non-decreasing), pool-adjacent-violators
  const blocks = [];
  for (let i = 0; i < z.length; i++) {
    blocks.push({ v: z[i], w: w[i], n: 1 });
    while (blocks.length > 1 && blocks[blocks.length - 2].v > blocks[blocks.length - 1].v) {
      const b = blocks.pop();
      const a = blocks.pop();
      blocks.push({ v: (a.v * a.w + b.v * b.w) / (a.w + b.w), w: a.w + b.w, n: a.n + b.n });
    }
  }
  const out = [];
  for (const b of blocks) for (let k = 0; k < b.n; k++) out.push(b.v);
  return out;
}

function layoutSCM(nodes) {
  const R = 20, RY = 28;
  const topo = nodes.slice().sort((a, b) => a.topo_pos - b.topo_pos);
  const layer = new Map();
  for (const n of topo) layer.set(n.id, n.parents.length ? 1 + Math.max(...n.parents.map((p) => layer.get(p) ?? 0)) : 0);
  let maxO = 0;
  for (const n of nodes) if (n.id !== YID) maxO = Math.max(maxO, layer.get(n.id));
  // promote nodes rightwards toward their children when that shortens total edge length
  const kids = new Map(nodes.map((n) => [n.id, []]));
  for (const n of nodes) for (const p of n.parents) kids.get(p).push(n.id);
  for (let pass = 0; pass < 6; pass++) {
    let moved = false;
    for (const n of topo.slice().reverse()) {
      if (n.id === YID) continue;
      const ch = kids.get(n.id);
      if (!ch.length || ch.length <= n.parents.length) continue;
      const cap = Math.min(...ch.map((c) => layer.get(c))) - 1;
      if (cap > layer.get(n.id)) { layer.set(n.id, cap); moved = true; }
    }
    if (!moved) break;
  }
  maxO = 0;
  for (const n of nodes) if (n.id !== YID) maxO = Math.max(maxO, layer.get(n.id));
  if (layer.has(YID)) layer.set(YID, Math.max(layer.get(YID), maxO + 1));
  const nL = Math.max(...layer.values()) + 1;

  const items = new Map();
  let layers = Array.from({ length: nL }, () => []);
  const add = (it) => { items.set(it.key, it); layers[it.l].push(it); return it; };
  for (const n of topo) add({ key: 'n' + n.id, real: true, id: n.id, l: layer.get(n.id), up: [], dn: [] });
  const chains = [];
  for (const n of topo) {
    n.parents.forEach((p, pi) => {
      const keys = ['n' + p];
      for (let l = layer.get(p) + 1; l < layer.get(n.id); l++) {
        const k = `d${p}_${n.id}_${l}`;
        add({ key: k, real: false, l, up: [], dn: [] });
        keys.push(k);
      }
      keys.push('n' + n.id);
      for (let q = 0; q + 1 < keys.length; q++) {
        items.get(keys[q]).dn.push(keys[q + 1]);
        items.get(keys[q + 1]).up.push(keys[q]);
      }
      chains.push({ p, c: n.id, pi, inv: (n.in_pol || [])[pi] === 1, keys });
    });
  }

  // --- ordering: barycenter sweeps, keep best crossing count
  const pos = new Map();
  const setPos = () => layers.forEach((L) => L.forEach((it, i) => pos.set(it.key, i)));
  setPos();
  const crossings = () => {
    let c = 0;
    for (let l = 0; l + 1 < nL; l++) {
      const es = [];
      for (const it of layers[l]) for (const d of it.dn) es.push([pos.get(it.key), pos.get(d)]);
      for (let a = 0; a < es.length; a++) for (let b = a + 1; b < es.length; b++) {
        if ((es[a][0] - es[b][0]) * (es[a][1] - es[b][1]) < 0) c++;
      }
    }
    return c;
  };
  let best = layers.map((L) => L.slice());
  let bestC = crossings();
  for (let it = 0; it < 28; it++) {
    const down = it % 2 === 0;
    const seq = [];
    if (down) for (let l = 1; l < nL; l++) seq.push(l);
    else for (let l = nL - 2; l >= 0; l--) seq.push(l);
    for (const l of seq) {
      const L = layers[l];
      const bary = new Map();
      for (const x of L) {
        const nb = down ? x.up : x.dn;
        bary.set(x.key, nb.length ? nb.reduce((s, k) => s + pos.get(k), 0) / nb.length : pos.get(x.key));
      }
      L.sort((a, b) => bary.get(a.key) - bary.get(b.key) || pos.get(a.key) - pos.get(b.key));
      L.forEach((x, i) => pos.set(x.key, i));
    }
    const c = crossings();
    if (c < bestC) { bestC = c; best = layers.map((L) => L.slice()); }
  }
  layers = best;
  setPos();

  // --- vertical placement: neighbour averaging + weighted isotonic spacing
  const ext = (it) => {
    if (!it.real) return { t: 6, b: 6 };
    if (it.id === YID) return { t: RY + 22, b: RY + 38 };
    return { t: R + 22, b: R + 22 };
  };
  const gapOf = (a, b) => ext(a).b + ext(b).t + (a.real && b.real ? 18 : a.real || b.real ? 8 : 12);
  const y = new Map();
  layers.forEach((L) => {
    let acc = 0;
    L.forEach((it, i) => { if (i) acc += gapOf(L[i - 1], it); y.set(it.key, acc); });
    L.forEach((it) => y.set(it.key, y.get(it.key) - acc / 2));
  });
  const place = (L, desired) => {
    const c = [0];
    for (let i = 1; i < L.length; i++) c[i] = c[i - 1] + gapOf(L[i - 1], L[i]);
    const z = desired.map((d, i) => d - c[i]);
    const zf = pav(z, L.map((it) => (it.real ? 3 : 1)));
    return zf.map((v, i) => v + c[i]);
  };
  for (let it = 0; it < 60; it++) {
    const seq = [];
    if (it % 2 === 0) for (let l = 0; l < nL; l++) seq.push(l);
    else for (let l = nL - 1; l >= 0; l--) seq.push(l);
    for (const l of seq) {
      const L = layers[l];
      const desired = L.map((x) => {
        const nb = x.up.concat(x.dn);
        return nb.length ? nb.reduce((s, k) => s + y.get(k), 0) / nb.length : y.get(x.key);
      });
      const ys = place(L, desired);
      L.forEach((x, i) => y.set(x.key, ys[i]));
    }
  }
  let minT = Infinity, maxB = -Infinity;
  for (const it of items.values()) {
    const e = ext(it);
    minT = Math.min(minT, y.get(it.key) - e.t);
    maxB = Math.max(maxB, y.get(it.key) + e.b);
  }
  const W = 900, mL = 56, mR = 84, padT = 10, padB = 6;
  const H = Math.ceil(maxB - minT + padT + padB);
  const step = nL > 1 ? (W - mL - mR) / (nL - 1) : 0;
  const P = new Map();
  for (const it of items.values()) P.set(it.key, { x: mL + it.l * step, y: y.get(it.key) - minT + padT });
  const node = new Map();
  for (const n of nodes) {
    const p = P.get('n' + n.id);
    node.set(n.id, { x: p.x, y: p.y, r: n.id === YID ? RY : R });
  }

  // --- ports: spread incoming/outgoing ends around the circle
  const outPorts = new Map(), inPorts = new Map();
  for (const ch of chains) {
    if (!outPorts.has(ch.p)) outPorts.set(ch.p, []);
    if (!inPorts.has(ch.c)) inPorts.set(ch.c, []);
    outPorts.get(ch.p).push(ch);
    inPorts.get(ch.c).push(ch);
  }
  const angles = (k) => {
    if (k <= 1) return [0];
    const A = Math.min(52, 17 * (k - 1)) * Math.PI / 180;
    return Array.from({ length: k }, (_, i) => -A + (2 * A * i) / (k - 1));
  };
  for (const [id, list] of outPorts) {
    list.sort((a, b) => P.get(a.keys[1]).y - P.get(b.keys[1]).y);
    const an = angles(list.length);
    const nd = node.get(id);
    list.forEach((ch, i) => { ch.start = [nd.x + (nd.r + 1) * Math.cos(an[i]), nd.y + (nd.r + 1) * Math.sin(an[i])]; });
  }
  for (const [id, list] of inPorts) {
    list.sort((a, b) => P.get(a.keys[a.keys.length - 2]).y - P.get(b.keys[b.keys.length - 2]).y);
    const an = angles(list.length);
    const nd = node.get(id);
    list.forEach((ch, i) => {
      const ca = Math.cos(an[i]), sa = Math.sin(an[i]);
      ch.end = [nd.x - (nd.r + 1.5) * ca, nd.y + (nd.r + 1.5) * sa];
      ch.bub = [nd.x - (nd.r + 4.6) * ca, nd.y + (nd.r + 4.6) * sa];
    });
  }

  // --- geometry: chained cubic segments with horizontal tangents; last segment split at the cut point
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const f = (p) => `${r1(p[0])},${r1(p[1])}`;
  for (const ch of chains) {
    const pts = [ch.start];
    for (let q = 1; q + 1 < ch.keys.length; q++) { const p = P.get(ch.keys[q]); pts.push([p.x, p.y]); }
    pts.push(ch.end);
    let head = `M${f(pts[0])}`;
    for (let q = 1; q + 1 < pts.length; q++) {
      const a = pts[q - 1], b = pts[q], dx = (b[0] - a[0]) * 0.5;
      head += ` C${f([a[0] + dx, a[1]])} ${f([b[0] - dx, b[1]])} ${f(b)}`;
    }
    const a = pts[pts.length - 2], b = pts[pts.length - 1], dx = (b[0] - a[0]) * 0.5;
    const P0 = a, P1 = [a[0] + dx, a[1]], P2 = [b[0] - dx, b[1]], P3 = b;
    const tc = 0.6;
    const P01 = lerp(P0, P1, tc), P12 = lerp(P1, P2, tc), P23 = lerp(P2, P3, tc);
    const P012 = lerp(P01, P12, tc), P123 = lerp(P12, P23, tc), M = lerp(P012, P123, tc);
    ch.dHead = `${head} C${f(P01)} ${f(P012)} ${f(M)}`;
    ch.dTail = `M${f(M)} C${f(P123)} ${f(P23)} ${f(P3)}`;
    ch.cut = M;
    ch.cutAng = Math.atan2(P123[1] - P012[1], P123[0] - P012[0]) * 180 / Math.PI;
  }
  return { W, H, nL, node, chains, R, RY };
}

function gateLabel(n) {
  if (n.fn === 'ROOT' || n.is_root) return `ROOT p=${n.root_p != null ? n.root_p.toFixed(2).replace(/^0/, '') : '?'}`;
  return `${n.out_pol === 1 ? '¬' : ''}${n.fn}`;
}

// ---------------- Mount ----------------
export function mountB2(container, data, ctx) {
  injectStyle();
  const spec = data.spec || {};
  const worlds = data.worlds || [];
  const t = (en, zh) => ctx.t(en, zh);
  const uid = 'frb2' + Math.random().toString(36).slice(2, 8);
  const reduced = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = { w: 0, c: 0, mode: 'obs', reveal: false, auto: false, hover: null, pin: null };
  const layouts = new Map();
  let autoTimer = null;
  let raf = 0;
  let settle = 0;
  let destroyed = false;
  let shown = null; // displayed numbers (tween state)
  let refs = null;

  container.classList.add('fr-b2-root');

  const world = () => worlds[S.w];
  const kase = () => world().eval_cases[S.c];
  const nodeById = () => new Map(world().nodes.map((n) => [n.id, n]));
  const layout = () => {
    if (!layouts.has(S.w)) layouts.set(S.w, layoutSCM(world().nodes));
    return layouts.get(S.w);
  };
  const doSet = (cs) => new Map(Object.entries(cs.do || {}).map(([k, v]) => [Number(k), Number(v)]));
  const nameOf = (id) => (nodeById().get(id) || {}).name ?? `X${id}`;

  function stopAuto() {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    S.auto = false;
  }
  function startAuto() {
    stopAuto();
    S.auto = true;
    autoTimer = setInterval(() => {
      if (destroyed) return stopAuto();
      S.mode = S.mode === 'obs' ? 'do' : 'obs';
      update();
    }, 2300);
  }

  // ---------- SVG construction ----------
  function scissors(x, y, ang) {
    return `<g transform="translate(${r1(x)},${r1(y)}) rotate(${r1(ang)})"><g class="in">`
      + `<circle r="8.6" fill="#fff"/>`
      + `<g transform="rotate(90)" stroke="${C.err}" stroke-width="1.7" stroke-linecap="round" fill="#fff">`
      + `<line x1="-2.1" y1="3.4" x2="3.3" y2="-8.2"/><line x1="2.1" y1="3.4" x2="-3.3" y2="-8.2"/>`
      + `<circle cx="-3" cy="6" r="2.5"/><circle cx="3" cy="6" r="2.5"/>`
      + `<circle r="0.9" fill="${C.err}" stroke="none"/></g></g></g>`;
  }

  function lockIcon(x, y) {
    return `<g transform="translate(${r1(x)},${r1(y)})"><circle r="7.5" fill="${C.I}" stroke="#fff" stroke-width="1.6"/>`
      + `<path d="M-2.3,-0.6 v-1.6 a2.3,2.3 0 0 1 4.6,0 v1.6" fill="none" stroke="#fff" stroke-width="1.3"/>`
      + `<rect x="-3.3" y="-0.8" width="6.6" height="4.8" rx="1" fill="#fff"/></g>`;
  }

  function svgHTML() {
    const L = layout();
    const w = world();
    const out = [];
    out.push(`<svg viewBox="0 0 ${L.W} ${L.H}" role="img" aria-label="${esc(t('12-node structural causal model; Y on the right', '12 节点结构因果模型；Y 位于最右'))}">`);
    out.push('<defs>');
    const mk = (id, col) => `<marker id="${uid}-${id}" viewBox="0 0 10 10" refX="9.2" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto"><path d="M0.5,1 L9.5,5 L0.5,9 z" fill="${col}"/></marker>`;
    out.push(mk('a', C.edge), mk('bd', C.err), mk('bdn', C.ink), mk('prop', C.I));
    for (const n of w.nodes) out.push(`<clipPath id="${uid}-cp${n.id}"><circle r="${L.node.get(n.id).r - 1.2}"/></clipPath>`);
    out.push('</defs>');
    // edges
    out.push('<g class="fr-b2-edges">');
    L.chains.forEach((ch, i) => {
      out.push(`<g data-ch="${i}"><path class="fr-b2-e head" d="${ch.dHead}"/><path class="fr-b2-e tail" d="${ch.dTail}" marker-end="url(#${uid}-a)"/></g>`);
    });
    out.push('</g>');
    // inversion bubbles + scissors (above edges, below nodes)
    out.push('<g>');
    L.chains.forEach((ch, i) => {
      if (ch.inv) out.push(`<circle class="fr-b2-bub" data-bub="${i}" cx="${r1(ch.bub[0])}" cy="${r1(ch.bub[1])}" r="3.3" fill="#fff" stroke="${C.ink}" stroke-width="1.4"/>`);
    });
    L.chains.forEach((ch, i) => { out.push(`<g class="fr-b2-sc" data-sc="${i}">${scissors(ch.cut[0], ch.cut[1], ch.cutAng)}</g>`); });
    out.push('</g>');
    // nodes
    const ordered = w.nodes.slice().sort((a, b) => a.topo_pos - b.topo_pos);
    for (const n of ordered) {
      const g = L.node.get(n.id);
      const r = g.r;
      const isY = n.id === YID;
      const parts = [];
      parts.push(`<g class="fr-b2-node" data-node="${n.id}" tabindex="0" role="button" aria-label="${esc(`${n.name} #${n.id}`)}" transform="translate(${r1(g.x)},${r1(g.y)})">`);
      if (isY) parts.push(`<circle class="fr-b2-yring" r="${r + 5.5}"/>`);
      parts.push(`<circle r="${r}" fill="#fff"/>`);
      parts.push(`<g clip-path="url(#${uid}-cp${n.id})"><rect class="fr-b2-liq" x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" style="transform:scaleY(0)"/>`);
      if (isY) parts.push(`<line x1="${-r}" y1="0" x2="${r}" y2="0" stroke="${C.ink}" stroke-width="1" stroke-dasharray="2.5 2.5" opacity=".55"/>`);
      parts.push('</g>');
      parts.push(`<circle class="ring" r="${r}"/>`);
      if (isY) {
        parts.push(`<text y="-9" text-anchor="middle" font-size="9" font-weight="700" fill="${C.muted}" font-family="var(--mono)">P(Y=1)</text>`);
        parts.push(`<text class="pv" y="9" text-anchor="middle" font-size="13.5" font-weight="700" fill="${C.ink}" font-family="var(--mono)">—</text>`);
      } else {
        parts.push(`<text class="idt" y="-6" text-anchor="middle" font-size="8.8" font-weight="600" fill="${C.muted}" font-family="var(--mono)">#${n.id}</text>`);
        parts.push(`<text class="pv" y="8.5" text-anchor="middle" font-size="11.5" font-weight="700" fill="${C.ink}" font-family="var(--mono)">—</text>`);
      }
      // do lock badge (amber disc overlay)
      parts.push(`<g class="fr-b2-lock"><circle r="${r - 1}" fill="${C.I}"/>`
        + `<text y="-5" text-anchor="middle" font-size="8.5" font-weight="700" fill="#fff" fill-opacity=".85" font-family="var(--mono)">do</text>`
        + `<text class="dv" y="10.5" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" font-family="var(--mono)">0</text>`
        + `${lockIcon(r * 0.74, -r * 0.74)}</g>`);
      // observed tag (obs mode)
      parts.push(`<g class="fr-b2-obstag" transform="translate(${r1(r * 0.78)},${r1(-r * 0.78)})"><rect x="-9" y="-7" width="22" height="14" rx="3" fill="${C.ink}"/><text class="ov" x="2" y="3.4" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fff" font-family="var(--mono)">=0</text></g>`);
      // gate badge (reveal)
      const gl = gateLabel(n);
      const gw = Math.round(gl.length * 5.9 + 12);
      const gcol = n.fn === 'ROOT' || n.is_root ? C.peer : C.O;
      parts.push(`<g class="fr-b2-gate" transform="translate(0,${-r - 11})"><rect x="${-gw / 2}" y="-7.5" width="${gw}" height="15" rx="3" fill="#fff" stroke="${gcol}" stroke-width="1.2"/><text y="3.6" text-anchor="middle" font-size="9.5" font-weight="700" fill="${gcol}" font-family="var(--mono)">${esc(gl)}</text></g>`);
      // label
      if (isY) {
        parts.push(`<text y="${r + 18}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${C.ink}" paint-order="stroke" stroke="#fff" stroke-width="3.5" stroke-linejoin="round">Y · ${esc(n.name)}</text>`);
        parts.push(`<text class="ypred" y="${r + 32}" text-anchor="middle" font-size="10" font-weight="700" font-family="var(--mono)" paint-order="stroke" stroke="#fff" stroke-width="3" stroke-linejoin="round"></text>`);
      } else {
        parts.push(`<text y="${r + 14.5}" text-anchor="middle" font-size="11" font-weight="600" fill="${C.text}" paint-order="stroke" stroke="#fff" stroke-width="3.5" stroke-linejoin="round">${esc(n.name)}</text>`);
      }
      parts.push(`<title>${esc(`${n.name} (#${n.id})`)}</title>`);
      parts.push('</g>');
      out.push(parts.join(''));
    }
    out.push('</svg>');
    return out.join('');
  }

  function legendHTML() {
    const ln = (col, dash, extra = '') => `<svg width="26" height="10" aria-hidden="true"><line x1="1" y1="5" x2="21" y2="5" stroke="${col}" stroke-width="2" ${dash ? `stroke-dasharray="${dash}"` : ''}/>${extra}</svg>`;
    return `
      <span>${ln(C.edge, '', `<path d="M19,1.5 L25,5 L19,8.5z" fill="${C.edge}"/>`)}${t('causal mechanism', '因果机制')}</span>
      <span>${ln(C.err, '')}${t('incoming edge kept open (back-door)', '保留的入边（后门路径）')}</span>
      <span>${ln(C.faint, '3 3', `<g transform="translate(22,5) rotate(90) scale(.55)" stroke="${C.err}" stroke-width="2" fill="#fff"><line x1="-2.1" y1="3.4" x2="3.3" y2="-8.2"/><line x1="2.1" y1="3.4" x2="-3.3" y2="-8.2"/></g>`)}${t('severed by do()', '被 do() 切断')}</span>
      <span>${ln(C.I, '')}${t('intervention propagates', '干预向下游传播')}</span>
      <span><svg width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="6" fill="#fff" stroke="${C.rule2}"/><rect x="1" y="7" width="12" height="6" fill="${C.O}" fill-opacity=".35"/></svg>${t('fill = marginal P(X=1)', '填充 = 边缘概率 P(X=1)')}</span>
      ${S.reveal ? `<span><svg width="14" height="10" aria-hidden="true"><circle cx="7" cy="5" r="3.3" fill="#fff" stroke="${C.ink}" stroke-width="1.4"/></svg>${t('inverted input', '取反输入')} · ¬ ${t('inverted output', '取反输出')}</span>` : ''}`;
  }

  // ---------- derived numbers ----------
  function caseStats(w) {
    const cs = w.eval_cases;
    const nConf = cs.filter((c) => c.confounded).length;
    const obsOK = cs.filter((c) => c.obs_pred === c.target).length;
    const doOK = cs.filter((c) => (c.p_y1_do >= 0.5 ? 1 : 0) === c.target).length;
    return { n: cs.length, nConf, obsOK, doOK };
  }

  function target() {
    const cs = kase();
    const m = S.mode === 'obs' ? cs.obs_marginals : cs.do_marginals;
    return { nodes: m.slice(), pObs: cs.p_y1_obs, pDo: cs.p_y1_do };
  }

  // ---------- full render ----------
  function render() {
    if (destroyed) return;
    cancelAnimationFrame(raf);
    clearTimeout(settle);
    const w = world();
    const st = caseStats(w);
    container.innerHTML = `
      <div class="wbar-dark">
        <div class="fr-b2-hd">
          <div>
            <div class="wtitle">B2 · ${t('Causal Lab', '因果干涉实验室')}</div>
            <div class="wsub">${t(`World ${S.w} · 12-variable noisy Boolean SCM · target`, `世界 ${S.w} · 12 变量含噪布尔 SCM · 目标`)} <b style="color:#fff">Y = ${esc(nameOf(YID))}</b></div>
          </div>
          <div class="fr-b2-hctl">
            <span class="fr-b2-grp"><span class="fr-b2-k">${t('World', '世界')}</span><span class="wseg" role="group" aria-label="${t('World', '世界')}">${worlds.map((_, i) => `<button type="button" class="wbtn" data-world="${i}" aria-pressed="${S.w === i}">W${i}</button>`).join('')}</span></span>
            <button type="button" class="fr-b2-rev" data-act="reveal" aria-pressed="${S.reveal}"><i></i>${t('Reveal SCM logic gates', '揭示 SCM 逻辑门')}</button>
          </div>
        </div>
        <div class="fr-b2-cases">
          <span class="fr-b2-k">${t('Eval case', '评测样本')}</span>
          <span class="wseg" role="group" aria-label="${t('Eval case', '评测样本')}">${w.eval_cases.map((c, i) => `<button type="button" class="wbtn fr-b2-case" data-case="${i}" aria-pressed="${S.c === i}"><span class="n">${i + 1}</span><span class="fr-b2-pill ${c.confounded ? 'conf' : 'alig'}">${c.confounded ? t('Confounded', '混杂') : t('Aligned', '一致')}</span></button>`).join('')}</span>
          <span class="fr-b2-casesum">${t('obs correct', '观测正确')} <b>${st.obsOK}/${st.n}</b> · do() ${t('correct', '正确')} <b>${st.doOK}/${st.n}</b></span>
        </div>
      </div>
      <div class="fr-b2-modebar" role="group" aria-label="${t('Query mode', '查询模式')}">
        <button type="button" class="fr-b2-mbtn" data-mode="obs" aria-pressed="${S.mode === 'obs'}">
          <span class="t"><i></i>${t('Observational · seeing', '观测 · 看见')}</span>
          <span class="f">P(Y | X<sub>S</sub> = a)</span>
          <span class="s">${t('passive conditioning — back-door paths stay intact', '被动条件化 —— 后门路径保持畅通')}</span>
        </button>
        <button type="button" class="fr-b2-mbtn" data-mode="do" aria-pressed="${S.mode === 'do'}">
          <span class="t"><i></i>${t('Interventional · doing', '干预 · 动手')}</span>
          <span class="f">P(Y | do(X<sub>S</sub> = a))</span>
          <span class="s">${t("Pearl's graph surgery — every edge into X_S is cut", 'Pearl 图手术 —— 切断所有指向 X_S 的边')}</span>
        </button>
        <button type="button" class="wbtn-sm fr-b2-auto" data-act="auto" aria-pressed="${S.auto}">${S.auto ? '❚❚ ' + t('Stop', '停止') : '⇄ ' + t('Auto-flip', '自动切换')}</button>
      </div>
      <div class="fr-b2-query" data-slot="query"></div>
      <div class="fr-b2-svgwrap ${S.reveal ? 'fr-b2-rv' : ''}" data-slot="svg">${svgHTML()}</div>
      <div class="fr-b2-legend" data-slot="legend">${legendHTML()}</div>
      <div class="fr-b2-inspect" data-slot="inspect" aria-live="polite"></div>
      <div class="fr-b2-verdict" data-slot="verdict">
        <div class="fr-b2-vk"><span>${t('Verdict · which estimate predicts the true outcome?', '裁决 · 哪种估计预测对了真实结果？')}</span><span data-slot="vk"></span></div>
        <div class="fr-b2-meters">
          ${['obs', 'do'].map((m) => `
          <div class="fr-b2-meter" data-m="${m}">
            <div class="mh"><span class="mt">${m === 'obs' ? t('Observational', '观测') : t('Interventional', '干预')}</span><code>${m === 'obs' ? 'P(Y=1 | X_S=a)' : 'P(Y=1 | do(X_S=a))'}</code></div>
            <div class="fr-b2-mbar"><i class="fr-b2-mzone"></i><i class="fr-b2-mfill" style="width:0%"></i><i class="fr-b2-mthr"></i></div>
            <div class="fr-b2-mscale"><span>0</span><span>0.50</span><span>1</span></div>
            <div class="fr-b2-mfoot"><span class="v">—</span><span class="p"></span><span class="vd"></span></div>
          </div>`).join('')}
        </div>
        <div class="fr-b2-call" data-slot="call"></div>
      </div>
      ${benchStripHTML(ctx, spec)}
    `;
    const svgEl = container.querySelector('[data-slot="svg"] svg');
    refs = {
      wrap: container.querySelector('[data-slot="svg"]'),
      svg: svgEl,
      nodes: new Map([...svgEl.querySelectorAll('[data-node]')].map((g) => [Number(g.dataset.node), g])),
      chains: [...svgEl.querySelectorAll('[data-ch]')],
      sc: [...svgEl.querySelectorAll('[data-sc]')],
      bub: new Map([...svgEl.querySelectorAll('[data-bub]')].map((b) => [Number(b.dataset.bub), b])),
      meters: { obs: container.querySelector('.fr-b2-meter[data-m="obs"]'), do: container.querySelector('.fr-b2-meter[data-m="do"]') },
    };
    shown = null; // jump to values without tween on fresh DOM
    update(true);
  }

  // ---------- state → DOM ----------
  function update(instant = false) {
    if (destroyed || !refs) return;
    const w = world();
    const cs = kase();
    const L = layout();
    const D = doSet(cs);
    const isDo = S.mode === 'do';

    // header / toggles
    container.querySelectorAll('[data-case]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.case) === S.c)));
    container.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === S.mode)));
    const ab = container.querySelector('[data-act="auto"]');
    if (ab) { ab.setAttribute('aria-pressed', String(S.auto)); ab.textContent = S.auto ? '❚❚ ' + t('Stop', '停止') : '⇄ ' + t('Auto-flip', '自动切换'); }

    refs.wrap.classList.toggle('fr-b2-obsm', !isDo);
    refs.wrap.classList.toggle('fr-b2-dom', isDo);
    refs.wrap.classList.toggle('fr-b2-rv', S.reveal);

    // edges
    let nCut = 0;
    L.chains.forEach((ch, i) => {
      const g = refs.chains[i];
      const [head, tail] = g.children;
      const into = D.has(ch.c);
      const from = D.has(ch.p);
      const cut = isDo && into;
      const bd = !isDo && into;
      const prop = isDo && from && !into;
      if (into) nCut++;
      let cls = '';
      if (cut) cls = ' cut';
      else if (bd) cls = cs.confounded ? ' bd' : ' bdn';
      else if (prop) cls = ' prop';
      head.setAttribute('class', `fr-b2-e head${cls}`);
      tail.setAttribute('class', `fr-b2-e tail${cls}`);
      const mkId = cut ? null : bd ? (cs.confounded ? 'bd' : 'bdn') : prop ? 'prop' : 'a';
      const showBub = S.reveal && ch.inv && !cut;
      if (!mkId || showBub) tail.removeAttribute('marker-end');
      else tail.setAttribute('marker-end', `url(#${uid}-${mkId})`);
      const bub = refs.bub.get(i);
      if (bub) {
        bub.classList.toggle('on', showBub);
        bub.setAttribute('stroke', bd ? (cs.confounded ? C.err : C.ink) : prop ? C.I : C.ink);
      }
      refs.sc[i].classList.toggle('on', cut);
    });

    // nodes (class + static texts)
    for (const n of w.nodes) {
      const g = refs.nodes.get(n.id);
      const inS = D.has(n.id);
      g.classList.toggle('ins', inS);
      if (inS) {
        g.querySelector('.dv').textContent = String(D.get(n.id));
        g.querySelector('.ov').textContent = `=${D.get(n.id)}`;
      }
    }

    // Y verdict ring + prediction line
    const pY = isDo ? cs.p_y1_do : cs.p_y1_obs;
    const predY = isDo ? (cs.p_y1_do >= 0.5 ? 1 : 0) : cs.obs_pred;
    const okY = predY === cs.target;
    const yg = refs.nodes.get(YID);
    if (yg) {
      const ring = yg.querySelector('.fr-b2-yring');
      ring.setAttribute('stroke', okY ? C.peer : C.err);
      const yp = yg.querySelector('.ypred');
      yp.setAttribute('fill', okY ? C.peer : C.err);
      yp.textContent = `${t('pred', '预测')} ${predY} ${okY ? '✓' : '✕'} · ${t('truth', '真值')} ${cs.target}`;
    }

    // query strip
    const chips = [...D.entries()].sort((a, b) => a[0] - b[0]).map(([id, v]) => `<span class="fr-b2-qchip"><i>#${id}</i>${esc(nameOf(id))}<b>=${v}</b></span>`).join('');
    const q = container.querySelector('[data-slot="query"]');
    q.classList.toggle('fr-b2-do', isDo);
    q.innerHTML = `<span class="q">${isDo ? 'do(' : t('given ', '条件 ')}</span>${chips}<span class="q">${isDo ? ')' : ''}</span>`
      + `<span class="fr-b2-qstat ${isDo ? 'cut' : ''}">${isDo
        ? `✂ ${nCut} ${t('incoming edges severed', '条入边被切断')}`
        : `${nCut} ${t('incoming edges intact', '条入边保持畅通')}${cs.confounded ? ' · ' + t('back-door open', '后门开放') : ''}`}</span>`;

    // meters
    const mDefs = { obs: { p: cs.p_y1_obs, pred: cs.obs_pred }, do: { p: cs.p_y1_do, pred: cs.p_y1_do >= 0.5 ? 1 : 0 } };
    for (const m of ['obs', 'do']) {
      const el = refs.meters[m];
      const { p, pred } = mDefs[m];
      const ok = pred === cs.target;
      el.classList.toggle('on', S.mode === m);
      el.querySelector('.fr-b2-mzone').style.left = cs.target === 1 ? '50%' : '0%';
      const fill = el.querySelector('.fr-b2-mfill');
      fill.style.width = `${Math.max(0, Math.min(1, p)) * 100}%`;
      fill.className = `fr-b2-mfill ${ok ? 'ok' : 'bad'}`;
      el.querySelector('.p').textContent = `→ ${t('predict', '预测')} Y=${pred}`;
      const vd = el.querySelector('.vd');
      vd.className = `vd ${ok ? 'ok' : 'bad'}`;
      vd.textContent = ok ? `✓ ${t('correct', '正确')}` : `✕ ${t('wrong', '错误')}`;
      el.querySelector('.fr-b2-mbar').setAttribute('title', `${t('shaded half = true outcome', '阴影半区 = 真实结果')} Y=${cs.target}`);
    }
    const vk = container.querySelector('[data-slot="vk"]');
    vk.textContent = `${t('truth', '真值')} Y=${cs.target} · ${t('shaded half = correct side of 0.50', '阴影半区 = 0.50 的正确一侧')}`;

    // callout
    const call = container.querySelector('[data-slot="call"]');
    const obsOK = cs.obs_pred === cs.target;
    const doOK = mDefs.do.pred === cs.target;
    if (cs.confounded && !obsOK && doOK) {
      call.innerHTML = `
        <div class="fr-b2-cl fail"><span class="x">✕</span><span><span class="h">${t('Observational fails — confounder trap!', '观测失败 —— 混杂陷阱！')}</span>${t(
          `Conditioning on X<sub>S</sub> leaves ${nCut} incoming edges intact, so information leaks through common causes: <code>P(Y=1 | X_S) = ${p3(cs.p_y1_obs)}</code> predicts Y=${cs.obs_pred}, but the truth is Y=${cs.target}.`,
          `对 X<sub>S</sub> 条件化保留了 ${nCut} 条入边，信息经共同原因泄漏：<code>P(Y=1 | X_S) = ${p3(cs.p_y1_obs)}</code> 预测 Y=${cs.obs_pred}，而真值是 Y=${cs.target}。`)}</span></div>
        <div class="fr-b2-cl win"><span class="x">✓</span><span><span class="h">${t('Graph surgery solves it', '图手术解决问题')}</span>${t(
          `do() severs the ${nCut} edge${nCut === 1 ? '' : 's'} entering the ${D.size} intervened variables, closing every back-door: <code>P(Y=1 | do(X_S)) = ${p3(cs.p_y1_do)}</code> predicts Y=${mDefs.do.pred} — correct.`,
          `do() 切断指向 ${D.size} 个干预变量的全部 ${nCut} 条边，关闭所有后门：<code>P(Y=1 | do(X_S)) = ${p3(cs.p_y1_do)}</code> 预测 Y=${mDefs.do.pred} —— 正确。`)}</span></div>`;
    } else if (cs.confounded) {
      call.innerHTML = `<div class="fr-b2-cl fail"><span class="x">!</span><span><span class="h">${t('Confounded query', '混杂查询')}</span>${t(
        `Observational and interventional estimates diverge (${p3(cs.p_y1_obs)} vs ${p3(cs.p_y1_do)}); only do() is the causal answer.`,
        `观测与干预估计出现分歧（${p3(cs.p_y1_obs)} vs ${p3(cs.p_y1_do)}）；只有 do() 才是因果答案。`)}</span></div>`;
    } else {
      call.innerHTML = `<div class="fr-b2-cl neu"><span class="x">=</span><span><span class="h">${t('Aligned — no confounder trap on this query', '一致 —— 此查询无混杂陷阱')}</span>${t(
        `Both estimates land on the same side of 0.50 (<code>${p3(cs.p_y1_obs)}</code> vs <code>${p3(cs.p_y1_do)}</code>) and predict Y=${cs.obs_pred}${obsOK ? ' — correct' : ''}. Interior marginals still shift: flip the mode and watch the fills.`,
        `两种估计落在 0.50 的同一侧（<code>${p3(cs.p_y1_obs)}</code> vs <code>${p3(cs.p_y1_do)}</code>），均预测 Y=${cs.obs_pred}${obsOK ? ' —— 正确' : ''}。但内部节点的边缘概率依然会变化：切换模式观察填充。`)}</span></div>`;
    }

    // numbers (tween)
    const tg = target();
    const goal = { nodes: tg.nodes, obs: cs.p_y1_obs, do: cs.p_y1_do };
    animateTo(goal, instant || reduced);
    applyHover();
  }

  function paintNumbers(v) {
    if (!refs) return;
    const D = doSet(kase());
    for (const [id, g] of refs.nodes) {
      const p = Math.max(0, Math.min(1, v.nodes[id] ?? 0));
      const pv = g.querySelector('.pv');
      if (pv) pv.textContent = D.has(id) && S.mode === 'obs' ? `${D.get(id)}` : p2(p);
    }
    refs.meters.obs.querySelector('.v').textContent = p3(v.obs);
    refs.meters.do.querySelector('.v').textContent = p3(v.do);
  }

  function animateTo(goal, instant) {
    cancelAnimationFrame(raf);
    clearTimeout(settle);
    // liquid fills via CSS transition (transform)
    for (const [id, g] of refs.nodes) {
      const p = Math.max(0, Math.min(1, goal.nodes[id] ?? 0));
      const liq = g.querySelector('.fr-b2-liq');
      if (instant) { liq.style.transition = 'none'; liq.style.transform = `scaleY(${p})`; void liq.getBoundingClientRect(); liq.style.transition = ''; }
      else liq.style.transform = `scaleY(${p})`;
    }
    if (instant || !shown) { shown = { nodes: goal.nodes.slice(), obs: goal.obs, do: goal.do }; paintNumbers(shown); return; }
    const from = { nodes: shown.nodes.slice(), obs: shown.obs, do: shown.do };
    const t0 = performance.now();
    const dur = 520;
    const tick = (now) => {
      if (destroyed) return;
      const k = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      shown = {
        nodes: goal.nodes.map((g, i) => (from.nodes[i] ?? g) + (g - (from.nodes[i] ?? g)) * e),
        obs: from.obs + (goal.obs - from.obs) * e,
        do: from.do + (goal.do - from.do) * e,
      };
      paintNumbers(shown);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // guarantee final numbers even if rAF is throttled (background tab, headless capture)
    settle = setTimeout(() => {
      if (destroyed) return;
      cancelAnimationFrame(raf);
      shown = { nodes: goal.nodes.slice(), obs: goal.obs, do: goal.do };
      paintNumbers(shown);
    }, dur + 80);
  }

  // ---------- hover / inspect ----------
  function applyHover() {
    if (!refs) return;
    const sel = S.pin ?? S.hover;
    const L = layout();
    const ins = container.querySelector('[data-slot="inspect"]');
    const nb = nodeById();
    if (sel == null) {
      for (const g of refs.nodes.values()) g.classList.remove('dim');
      refs.chains.forEach((g) => [...g.children].forEach((p) => p.classList.remove('dim')));
      ins.innerHTML = `<span class="ik">${t('Inspect', '检视')}</span><span>${t(
        'Hover or click a variable to see its parents, its marginal under both modes, and how much do() moved it.',
        '悬停或点击变量，查看它的父节点、两种模式下的边缘概率，以及 do() 让它移动了多少。')}</span>`;
      return;
    }
    const keep = new Set([sel]);
    L.chains.forEach((ch) => { if (ch.c === sel) keep.add(ch.p); if (ch.p === sel) keep.add(ch.c); });
    for (const [id, g] of refs.nodes) g.classList.toggle('dim', !keep.has(id));
    L.chains.forEach((ch, i) => {
      const on = ch.c === sel || ch.p === sel;
      [...refs.chains[i].children].forEach((p) => p.classList.toggle('dim', !on));
    });
    const n = nb.get(sel);
    const cs = kase();
    const D = doSet(cs);
    const po = cs.obs_marginals[sel], pd = cs.do_marginals[sel];
    const parents = n.parents.length
      ? n.parents.map((p, i) => `${S.reveal && n.in_pol[i] ? '¬' : ''}<b>${esc(nameOf(p))}</b>`).join(', ')
      : t('none (root)', '无（根节点）');
    const gate = S.reveal ? ` · ${t('gate', '门')} <code>${esc(gateLabel(n))}</code>` : '';
    const role = sel === YID ? ` · <b>${t('target Y', '目标 Y')}</b>` : D.has(sel) ? ` · <span style="color:var(--I);font-weight:700">${S.mode === 'do' ? `do(=${D.get(sel)})` : `${t('observed', '观测')} =${D.get(sel)}`}</span>` : '';
    const delta = pd - po;
    ins.innerHTML = `<span class="ik">${t('Inspect', '检视')}</span><span><b>${esc(n.name)}</b> <code>#${sel}</code>${role}${gate} — ${t('parents', '父节点')}: ${parents}. <code>P_obs=${p3(po)}</code> · <code>P_do=${p3(pd)}</code> · <span style="color:${Math.abs(delta) >= 0.25 ? C.err : C.muted};font-weight:600">Δ ${delta >= 0 ? '+' : '−'}${Math.abs(delta).toFixed(3)}</span>${S.pin != null ? ` <span style="color:var(--faint)">· ${t('pinned — click again to release', '已固定 —— 再次点击释放')}</span>` : ''}</span>`;
  }

  // ---------- events ----------
  function onClick(e) {
    const el = e.target.closest('[data-world],[data-case],[data-mode],[data-act],[data-node]');
    if (!el || !container.contains(el)) return;
    if (el.dataset.world != null) {
      const n = Number(el.dataset.world);
      if (n !== S.w) { S.w = n; S.c = Math.min(S.c, worlds[n].eval_cases.length - 1); S.hover = null; S.pin = null; render(); }
      return;
    }
    if (el.dataset.case != null) { const n = Number(el.dataset.case); if (n !== S.c) { S.c = n; update(); } return; }
    if (el.dataset.mode != null) { stopAuto(); if (S.mode !== el.dataset.mode) { S.mode = el.dataset.mode; } update(); return; }
    if (el.dataset.node != null) {
      const k = Number(el.dataset.node);
      S.pin = S.pin === k ? null : k;
      applyHover();
      return;
    }
    const act = el.dataset.act;
    if (act === 'reveal') {
      S.reveal = !S.reveal;
      el.setAttribute('aria-pressed', String(S.reveal));
      container.querySelector('[data-slot="legend"]').innerHTML = legendHTML();
      update();
    } else if (act === 'auto') {
      if (S.auto) stopAuto(); else startAuto();
      update();
    }
  }
  function setHover(k) {
    if (k === S.hover) return;
    S.hover = k;
    if (S.pin == null) applyHover();
  }
  function onOver(e) {
    const n = e.target.closest && e.target.closest('[data-node]');
    setHover(n && container.contains(n) ? Number(n.dataset.node) : null);
  }
  function onOut(e) {
    if (!e.relatedTarget || !container.contains(e.relatedTarget)) setHover(null);
  }
  function onFocusIn(e) {
    const n = e.target.closest && e.target.closest('[data-node]');
    if (n) setHover(Number(n.dataset.node));
  }
  function onKey(e) {
    const n = e.target.closest && e.target.closest('[data-node]');
    if (n && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      const k = Number(n.dataset.node);
      S.pin = S.pin === k ? null : k;
      applyHover();
    }
  }

  if (!worlds.length) {
    container.innerHTML = `<div class="demo-loading">${t('No B2 worlds in data.', 'B2 数据缺失。')}</div>`;
    return { destroy() {} };
  }

  container.addEventListener('click', onClick);
  container.addEventListener('mouseover', onOver);
  container.addEventListener('mouseout', onOut);
  container.addEventListener('focusin', onFocusIn);
  container.addEventListener('keydown', onKey);
  const unLang = ctx.onLangChange(() => render());
  render();

  return {
    destroy() {
      destroyed = true;
      stopAuto();
      cancelAnimationFrame(raf);
      clearTimeout(settle);
      if (typeof unLang === 'function') unLang();
      container.removeEventListener('click', onClick);
      container.removeEventListener('mouseover', onOver);
      container.removeEventListener('mouseout', onOut);
      container.removeEventListener('focusin', onFocusIn);
      container.removeEventListener('keydown', onKey);
    },
  };
}
