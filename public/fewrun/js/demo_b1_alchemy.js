// FewRun · B1 Alchemy Tech Tree — fog-of-war crafting-DAG explorer.
// Zero dependencies. Scoped CSS (.fr-b1-*), injected once. Bilingual via ctx.t / ctx.onLangChange.

const STYLE_ID = 'fr-style-b1';
const C = {
  ink: '#10151c', text: '#2e3540', muted: '#667080', faint: '#98a1ae', rule: '#e4e7ec', rule2: '#cdd3dc',
  panel: '#f3f5f8', O: '#1f5db8', I: '#c8661a', peer: '#0f766e', err: '#c0392b', base: '#b6bdc8',
  washO: '#eef4fc', washI: '#fbf1e7', washP: '#e3f1ef', washE: '#f9e9e7',
};
const STATION_COLOR = [C.O, C.I];
const STATION_WASH = [C.washO, C.washI];

const CSS = `
.fr-b1-root{position:relative}
.fr-b1-hctl{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}
.fr-b1-grp{display:inline-flex;align-items:center;gap:7px}
.fr-b1-k{font:700 9.5px/1 var(--sans);letter-spacing:.09em;text-transform:uppercase;color:#8d97a6}
.fr-b1-rev{font:600 12px/1 var(--sans);color:#e6eaf0;background:transparent;border:1px solid rgba(255,255,255,.28);border-radius:8px;padding:7px 11px;min-height:30px;cursor:pointer;display:inline-flex;align-items:center;gap:7px;transition:background .14s,color .14s,border-color .14s}
.fr-b1-rev:hover{border-color:#fff;color:#fff}
.fr-b1-rev[aria-pressed="true"]{background:#fff;color:var(--ink);border-color:#fff}
.fr-b1-rev:focus-visible{outline:2px solid #8fb4ef;outline-offset:2px}
.fr-b1-rev i{width:9px;height:9px;border-radius:50%;border:1.5px solid currentColor;display:inline-block}
.fr-b1-rev[aria-pressed="true"] i{background:var(--I);border-color:var(--I)}
.fr-b1-legend{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;padding:8px 16px;border-bottom:1px solid var(--rule);font:12px/1.35 var(--sans);color:var(--muted);background:#fff}
.fr-b1-legend span{display:inline-flex;align-items:center;gap:6px}
.fr-b1-legend b{font-weight:600;color:var(--ink)}
.fr-b1-sw{width:18px;height:3px;border-radius:2px;display:inline-block}
.fr-b1-box{width:14px;height:10px;border-radius:3px;display:inline-block;border:1.3px solid var(--rule-2);background:#fff}
.fr-b1-box.ghost{border-style:dashed;background:#fafbfc}
.fr-b1-box.dep{border-color:var(--err);background:var(--wash-e)}
.fr-b1-tag{font:700 9px/1 var(--sans);letter-spacing:.06em;padding:3px 5px;border-radius:2px;color:#fff;background:var(--ink)}
.fr-b1-tag.goal{background:var(--O)}
.fr-b1-mode{margin-left:auto;font:600 11px/1.2 var(--mono);color:var(--muted);background:var(--panel);border:1px solid var(--rule);border-radius:999px;padding:3px 9px}
.fr-b1-mode.on{color:var(--I);background:var(--wash-i);border-color:rgba(200,102,26,.3)}
.fr-b1-svgwrap{overflow-x:auto;-webkit-overflow-scrolling:touch;background:#fff}
.fr-b1-svgwrap svg{display:block;width:100%;min-width:600px;height:auto;font-family:var(--sans)}
.fr-b1-svgwrap text{font-variant-numeric:tabular-nums}
.fr-b1-node{cursor:pointer;outline:none;transition:opacity .18s}
.fr-b1-node:focus-visible rect.fr-b1-body{stroke:var(--O);stroke-width:2.4}
.fr-b1-edge{transition:opacity .18s}
.fr-b1-dim{opacity:.16}
.fr-b1-sel rect.fr-b1-body{stroke:var(--ink);stroke-width:2.6}
.fr-b1-hl rect.fr-b1-body{stroke-width:2}
.fr-b1-pop{transform-box:fill-box;transform-origin:center;animation:fr-b1-pop .55s cubic-bezier(.2,1.4,.4,1)}
.fr-b1-flow{stroke-dasharray:7 5;animation:fr-b1-dash .8s linear infinite}
.fr-b1-halo{animation:fr-b1-breathe 1.4s ease-in-out infinite}
.fr-b1-shake{transform-box:fill-box;transform-origin:center;animation:fr-b1-shake .45s}
@keyframes fr-b1-pop{0%{transform:scale(.78);opacity:.2}100%{transform:scale(1);opacity:1}}
@keyframes fr-b1-dash{to{stroke-dashoffset:-24}}
@keyframes fr-b1-breathe{0%,100%{opacity:.16}50%{opacity:.34}}
@keyframes fr-b1-shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-3px)}40%{transform:translateX(3px)}60%{transform:translateX(-2px)}80%{transform:translateX(2px)}}
.fr-b1-inspect{display:flex;align-items:flex-start;gap:10px;padding:8px 16px 9px;min-height:44px;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule);background:#fafbfc;font:12.5px/1.5 var(--sans);color:var(--muted)}
.fr-b1-inspect b{color:var(--ink)}
.fr-b1-inspect .fr-b1-ik{flex:none;font:700 9.5px/1.9 var(--sans);letter-spacing:.08em;text-transform:uppercase;color:var(--faint)}
.fr-b1-inspect .s0{color:var(--O);font-weight:600}.fr-b1-inspect .s1{color:var(--I);font-weight:600}
.fr-b1-inspect .hid{color:var(--err);font-weight:600}
.fr-b1-panels{display:grid;grid-template-columns:minmax(0,1.42fr) minmax(0,1fr)}
.fr-b1-bench{padding:13px 16px 15px;border-right:1px solid var(--rule);min-width:0}
.fr-b1-logp{padding:13px 16px 15px;min-width:0}
.fr-b1-kick{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:9px;font:700 10px/1.2 var(--sans);letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.fr-b1-kick span:last-child{font:600 11px/1.2 var(--mono);letter-spacing:0;text-transform:none;color:var(--faint)}
.fr-b1-eq{display:flex;flex-wrap:wrap;align-items:center;gap:7px 7px;min-height:30px;font:13px/1.2 var(--sans)}
.fr-b1-chip{display:inline-flex;align-items:center;gap:5px;padding:5px 9px;border-radius:7px;border:1px solid var(--rule-2);background:#fff;font-weight:600;color:var(--ink);white-space:nowrap}
.fr-b1-chip i{font:500 10.5px/1 var(--mono);color:var(--faint);font-style:normal}
.fr-b1-chip.st0{background:var(--wash-o);border-color:rgba(31,93,184,.4);color:var(--O)}
.fr-b1-chip.st1{background:var(--wash-i);border-color:rgba(200,102,26,.4);color:var(--I)}
.fr-b1-chip.st0 i,.fr-b1-chip.st1 i{color:inherit;opacity:.7}
.fr-b1-chip.ok{background:var(--wash-p);border-color:rgba(15,118,110,.45);color:var(--peer)}
.fr-b1-chip.ok i{color:var(--peer);opacity:.75}
.fr-b1-chip.bad{background:var(--wash-e);border-color:rgba(192,57,43,.4);color:var(--err);text-decoration:line-through;text-decoration-thickness:1.5px}
.fr-b1-op{font:600 14px/1 var(--mono);color:var(--muted)}
.fr-b1-at{font:600 11px/1 var(--mono);color:var(--muted)}
.fr-b1-banner{margin-top:10px;display:flex;align-items:center;gap:9px;padding:8px 12px;border-radius:8px;font:700 12px/1.3 var(--sans);letter-spacing:.05em;text-transform:uppercase}
.fr-b1-banner.fz{background:var(--err);color:#fff;animation:fr-b1-shake .45s}
.fr-b1-banner.ok{background:var(--wash-p);color:var(--peer);border:1px solid rgba(15,118,110,.35)}
.fr-b1-banner.win{background:var(--peer);color:#fff}
.fr-b1-banner.lose{background:var(--ink);color:#fff}
.fr-b1-banner.info{background:var(--panel);color:var(--ink);border:1px solid var(--rule);text-transform:none;letter-spacing:0;font-weight:600}
.fr-b1-banner small{font:500 11px/1.3 var(--mono);letter-spacing:0;text-transform:none;opacity:.85;margin-left:auto}
.fr-b1-raw{margin-top:7px;font:11px/1.45 var(--mono);color:var(--faint);overflow-wrap:anywhere}
.fr-b1-invh{margin-top:15px}
.fr-b1-inv{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:6px}
.fr-b1-cell{position:relative;border:1px solid var(--rule);border-radius:7px;padding:6px 8px 7px;background:#fff;display:flex;flex-direction:column;gap:5px;min-width:0;transition:background .2s,border-color .2s}
.fr-b1-cell .nm{font:600 11.5px/1.15 var(--sans);color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-right:22px}
.fr-b1-cell .nm i{font:500 9.5px/1 var(--mono);color:var(--faint);font-style:normal;margin-right:4px}
.fr-b1-cell.crafted{border-color:rgba(15,118,110,.45);background:var(--wash-p)}
.fr-b1-cell.goal{border-color:var(--peer);box-shadow:inset 0 0 0 1px var(--peer)}
.fr-b1-cell.dep{border-color:rgba(192,57,43,.4);background:var(--wash-e)}
.fr-b1-cell.dep .nm{color:var(--err);text-decoration:line-through;opacity:.8}
.fr-b1-cell.chg{box-shadow:0 0 0 2px rgba(31,93,184,.18)}
.fr-b1-dl{position:absolute;top:5px;right:6px;font:700 10.5px/1 var(--mono)}
.fr-b1-dl.neg{color:var(--err)}.fr-b1-dl.pos{color:var(--peer)}
.fr-b1-pips{display:flex;align-items:center;gap:3px;font:600 10.5px/1 var(--mono);color:var(--muted)}
.fr-b1-pip{width:9px;height:9px;border-radius:50%;background:var(--ink);flex:none}
.fr-b1-cell.crafted .fr-b1-pip{background:var(--peer)}
.fr-b1-pip.lost{background:transparent;box-shadow:inset 0 0 0 1.4px var(--err)}
.fr-b1-pips b{margin-left:auto;font-weight:700;color:var(--ink)}
.fr-b1-cell.dep .fr-b1-pips b{color:var(--err)}
.fr-b1-logl{list-style:none;margin:0;padding:0;max-height:268px;overflow-y:auto;scrollbar-width:thin}
.fr-b1-logl li+li{margin-top:1px}
.fr-b1-logl button{all:unset;box-sizing:border-box;width:100%;display:grid;grid-template-columns:20px minmax(0,1fr) 14px;gap:6px;align-items:center;padding:4px 7px;border-radius:6px;font:11.5px/1.35 var(--mono);color:var(--text);cursor:pointer}
.fr-b1-logl button:hover{background:var(--panel)}
.fr-b1-logl button:focus-visible{outline:2px solid var(--O);outline-offset:-1px}
.fr-b1-logl li.cur button{background:var(--wash-o);box-shadow:inset 2.5px 0 0 var(--O)}
.fr-b1-logl .n{color:var(--faint)}
.fr-b1-logl .tx{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fr-b1-logl .tx em{font-style:normal;font-weight:700}
.fr-b1-logl .m0{color:var(--O)}.fr-b1-logl .m1{color:var(--I)}
.fr-b1-logl .r{font-weight:700;text-align:right}
.fr-b1-logl .r.ok{color:var(--peer)}.fr-b1-logl .r.bad{color:var(--err)}
.fr-b1-logl li.fut button{color:var(--faint);cursor:pointer}
.fr-b1-logl li.fut .tx{letter-spacing:.2em}
.fr-b1-summ{margin-top:10px;display:flex;flex-wrap:wrap;gap:6px;font:600 11px/1 var(--mono)}
.fr-b1-summ span{padding:4px 7px;border-radius:5px;background:var(--panel);color:var(--text)}
.fr-b1-summ span.ok{background:var(--wash-p);color:var(--peer)}
.fr-b1-summ span.bad{background:var(--wash-e);color:var(--err)}
.fr-b1-ctrl input[type=range]{flex:1 1 150px;min-width:120px;max-width:260px}
.fr-b1-ctrl .wbtn-sm{min-width:30px}
.fr-b1-ctrl .fr-b1-play{min-width:78px}
@media (max-width:720px){
  .fr-b1-panels{grid-template-columns:1fr}
  .fr-b1-bench{border-right:0;border-bottom:1px solid var(--rule)}
  .fr-b1-mode{margin-left:0}
  .fr-b1-ctrl .wstat{margin-left:0;width:100%}
}
@media (prefers-reduced-motion:reduce){
  .fr-b1-pop,.fr-b1-flow,.fr-b1-halo,.fr-b1-shake,.fr-b1-banner.fz{animation:none!important}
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
const f1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
const r1 = (v) => Math.round(v * 10) / 10;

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

// ---------------- World analysis & layout ----------------
function analyzeWorld(w) {
  const N = w.item_names.length;
  const recipeOf = new Map();
  const uses = Array.from({ length: N }, () => []);
  for (const r of w.recipes) {
    recipeOf.set(r.product, r);
    uses[r.i].push(r);
    if (r.j !== r.i) uses[r.j].push(r);
  }
  const tier = new Array(N).fill(-1);
  const tierOf = (k, depth) => {
    if (tier[k] >= 0) return tier[k];
    tier[k] = 0;
    const r = recipeOf.get(k);
    if (r && depth < 40) tier[k] = 1 + Math.max(tierOf(r.i, depth + 1), tierOf(r.j, depth + 1));
    return tier[k];
  };
  for (let k = 0; k < N; k++) tierOf(k, 0);
  const nameIdx = new Map(w.item_names.map((n, k) => [n, k]));
  const A = { w, N, recipeOf, uses, tier, nameIdx };
  A.layout = layoutTree(A);
  A.eps = {};
  for (const ag of Object.keys(w.episodes || {})) A.eps[ag] = decodeEpisode(A, w.episodes[ag] || []);
  return A;
}

function layoutTree(A) {
  const { N, tier, recipeOf } = A;
  const nT = Math.max(...tier) + 1;
  const cols = Array.from({ length: nT }, () => []);
  for (let k = 0; k < N; k++) cols[tier[k]].push(k);
  const W = 880, nodeW = 152, nodeH = 32, pitch = 47, padL = 44, padR = 12, top = 40, jOff = 17;
  const span = nT > 1 ? (W - padL - padR - nodeW) / (nT - 1) : 0;
  const colX = cols.map((_, ti) => padL + ti * span);
  const maxRows = Math.max(...cols.map((c) => c.length));
  const lo = top + pitch / 2;
  const hi = top + pitch / 2 + (maxRows - 1) * pitch;
  const H = Math.round(hi + pitch / 2 + 10);
  const y = new Array(N).fill(0);
  // tier 0: by index, centered in the band
  const c0 = cols[0].slice().sort((a, b) => a - b);
  const off0 = ((maxRows - c0.length) * pitch) / 2;
  c0.forEach((k, r) => { y[k] = lo + off0 + r * pitch; });
  cols[0] = c0;
  // tiers >= 1: barycenter of recipe parents, then min-gap resolve
  for (let ti = 1; ti < nT; ti++) {
    const items = cols[ti].map((k) => {
      const r = recipeOf.get(k);
      const d = r ? (y[r.i] + y[r.j]) / 2 : (lo + hi) / 2;
      return { k, d };
    }).sort((a, b) => a.d - b.d || a.k - b.k);
    const ys = items.map((it) => it.d);
    for (let q = 0; q < ys.length; q++) ys[q] = Math.max(ys[q], q ? ys[q - 1] + pitch : lo);
    if (ys.length && ys[ys.length - 1] > hi) ys[ys.length - 1] = hi;
    for (let q = ys.length - 2; q >= 0; q--) ys[q] = Math.min(ys[q], ys[q + 1] - pitch);
    for (let q = 0; q < ys.length; q++) ys[q] = Math.max(ys[q], q ? ys[q - 1] + pitch : lo);
    items.forEach((it, q) => { y[it.k] = Math.round(ys[q]); });
    cols[ti] = items.map((it) => it.k);
  }
  const L = { W, H, nodeW, nodeH, pitch, padL, top, jOff, colX, cols, y, nT };
  // channel routing for edges that skip columns
  const chanUse = new Map();
  const channel = (m, target) => {
    const ys = cols[m].map((k) => y[k]).sort((a, b) => a - b);
    const cand = [ys[0] - nodeH / 2 - 8];
    for (let q = 0; q + 1 < ys.length; q++) cand.push((ys[q] + ys[q + 1]) / 2);
    cand.push(ys[ys.length - 1] + nodeH / 2 + 8);
    let bi = 0;
    for (let q = 1; q < cand.length; q++) if (Math.abs(cand[q] - target) < Math.abs(cand[bi] - target)) bi = q;
    const key = `${m}:${bi}`;
    const n = chanUse.get(key) || 0;
    chanUse.set(key, n + 1);
    return cand[bi] + (n === 0 ? 0 : (n % 2 ? 4 : -4) * Math.ceil(n / 2));
  };
  L.paths = new Map(); // `${product}:${slot}` -> d
  L.junction = new Map();
  for (const r of A.w.recipes) {
    const b = tier[r.product];
    const jx = colX[b] - jOff, jy = y[r.product];
    L.junction.set(r.product, [jx, jy]);
    const ins = r.i === r.j ? [r.i] : [r.i, r.j];
    ins.forEach((p, slot) => {
      const a = tier[p];
      const pts = [[colX[a] + nodeW, y[p], 'C']];
      for (let m = a + 1; m < b; m++) {
        const frac = (m - a) / (b - a);
        const gy = channel(m, y[p] + (jy - y[p]) * frac);
        pts.push([colX[m] - 2, gy, 'C'], [colX[m] + nodeW + 2, gy, 'L']);
      }
      pts.push([jx, jy, 'C']);
      let d = `M${r1(pts[0][0])},${r1(pts[0][1])}`;
      for (let q = 1; q < pts.length; q++) {
        const [x0, y0] = pts[q - 1];
        const [x1, y1, kind] = pts[q];
        if (kind === 'L') d += ` L${r1(x1)},${r1(y1)}`;
        else {
          const dx = (x1 - x0) * 0.5;
          d += ` C${r1(x0 + dx)},${r1(y0)} ${r1(x1 - dx)},${r1(y1)} ${r1(x1)},${r1(y1)}`;
        }
      }
      L.paths.set(`${r.product}:${slot}`, d);
    });
  }
  return L;
}

function decodeEpisode(A, frames) {
  const { N, w, nameIdx } = A;
  return frames.map((f) => {
    const inv = new Array(N).fill(0);
    for (const it of f.inventory || []) if (it && it.item >= 0 && it.item < N) inv[it.item] = it.count;
    const out = { f, inv, i: null, j: null, mode: null, ok: false, product: null, kind: 'start' };
    if (Array.isArray(f.action_triple)) {
      const [i, j, mode] = f.action_triple;
      Object.assign(out, { i, j, mode, kind: 'fizzle' });
      const res = String(f.result || '');
      let product = null;
      if (f.produced != null) product = f.produced;
      else if (/botch|fizzl|both lost|fail/i.test(res)) product = null;
      else {
        const m = /->\s*(.+?)\s*$/.exec(res);
        if (m && nameIdx.has(m[1])) product = nameIdx.get(m[1]);
        else {
          const rec = w.recipes.find((r) => r.mode === mode && ((r.i === i && r.j === j) || (r.i === j && r.j === i)));
          if (rec) product = rec.product;
        }
      }
      if (product != null) { out.product = product; out.ok = true; out.kind = 'craft'; }
    }
    return out;
  });
}

// ---------------- Mount ----------------
export function mountB1(container, data, ctx) {
  injectStyle();
  const spec = data.spec || {};
  const worlds = data.worlds || [];
  const t = (en, zh) => ctx.t(en, zh);
  const uid = 'frb1' + Math.random().toString(36).slice(2, 8);
  const S = { w: 0, agent: 'oracle', reveal: false, step: 0, playing: false, pin: null, hover: null };
  const cache = new Map();
  let timer = null;
  let destroyed = false;

  const world = () => worlds[S.w];
  const A = () => {
    if (!cache.has(S.w)) cache.set(S.w, analyzeWorld(world()));
    return cache.get(S.w);
  };
  const ep = () => A().eps[S.agent] || [];
  const last = () => Math.max(0, ep().length - 1);
  const nm = (k) => world().item_names[k];
  const stName = (m) => world().station_names[m];

  container.classList.add('fr-b1-root');

  function stopPlay() {
    if (timer) { clearInterval(timer); timer = null; }
    S.playing = false;
  }
  function startPlay() {
    stopPlay();
    if (S.step >= last()) S.step = 0;
    S.playing = true;
    timer = setInterval(() => {
      if (destroyed) return stopPlay();
      if (S.step >= last()) { stopPlay(); updateStep(); return; }
      S.step += 1;
      updateStep();
      if (S.step >= last()) { stopPlay(); updateStep(); }
    }, 1050);
  }

  // ----- derived state for current step -----
  function derive() {
    const E = ep();
    const st = Math.min(S.step, last());
    const fr = E[st];
    const prev = st > 0 ? E[st - 1] : null;
    const discovered = new Set();
    const firstAt = new Map();
    for (let q = 1; q <= st; q++) if (E[q].ok) { discovered.add(E[q].product); if (!firstAt.has(E[q].product)) firstAt.set(E[q].product, q); }
    const maxHeld = new Array(A().N).fill(0);
    for (let q = 0; q <= st; q++) E[q].inv.forEach((c, k) => { if (c > maxHeld[k]) maxHeld[k] = c; });
    const delta = fr.inv.map((c, k) => c - (prev ? prev.inv[k] : c));
    return { E, st, fr, prev, discovered, firstAt, maxHeld, delta };
  }

  function visibleRecipes(D) {
    return world().recipes.filter((r) => S.reveal || D.discovered.has(r.product));
  }

  function highlightSets(D) {
    const sel = S.pin ?? S.hover;
    if (sel == null) return null;
    const vis = visibleRecipes(D);
    const byP = new Map(vis.map((r) => [r.product, r]));
    const nodes = new Set([sel]);
    const recs = new Set();
    const stack = [sel];
    while (stack.length) {
      const k = stack.pop();
      const r = byP.get(k);
      if (!r) continue;
      recs.add(r.product);
      for (const p of [r.i, r.j]) if (!nodes.has(p)) { nodes.add(p); stack.push(p); }
    }
    const kids = [];
    for (const r of vis) if (r.i === sel || r.j === sel) { recs.add(r.product); nodes.add(r.product); kids.push(r); }
    return { sel, nodes, recs, kids };
  }

  // ----- SVG -----
  function svgHTML(D) {
    const a = A();
    const L = a.layout;
    const w = world();
    const fr = D.fr;
    const vis = visibleRecipes(D);
    const tierName = [t('Tier 0 · base ×3', '第 0 层 · 基础原料 ×3'), t('Tier 1', '第 1 层'), t('Tier 2', '第 2 层'), t('Tier 3', '第 3 层')];
    const out = [];
    out.push(`<svg viewBox="0 0 ${L.W} ${L.H}" role="img" aria-label="${esc(t('Crafting recipe DAG, four tiers', '四层合成配方 DAG'))}">`);
    out.push(`<defs>${[0, 1].map((m) => `<marker id="${uid}-ar${m}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0.6 L7.6,4 L0,7.4 z" fill="${STATION_COLOR[m]}"/></marker>`).join('')}</defs>`);
    // column headers + faint column bands
    L.colX.forEach((x, ti) => {
      const nItems = L.cols[ti].length;
      out.push(`<rect x="${r1(x - 6)}" y="${L.top - 6}" width="${L.nodeW + 12}" height="${r1(L.H - L.top)}" rx="10" fill="${C.panel}" opacity="0.55"/>`);
      out.push(`<text x="${r1(x)}" y="${L.top - 15}" font-size="10" font-weight="700" letter-spacing="0.7" fill="${C.muted}">${esc((tierName[ti] || `Tier ${ti}`).toUpperCase())}</text>`);
      out.push(`<text x="${r1(x + L.nodeW)}" y="${L.top - 15}" font-size="10" text-anchor="end" fill="${C.faint}" font-family="var(--mono)">${nItems} ${esc(t('items', '种'))}</text>`);
    });
    // edges
    const activeProd = fr.kind === 'craft' ? fr.product : null;
    for (const r of vis) {
      const known = D.discovered.has(r.product);
      const active = r.product === activeProd;
      const col = STATION_COLOR[r.mode] || C.muted;
      const op = active ? 1 : known ? 0.92 : 0.5;
      const ins = r.i === r.j ? [0] : [0, 1];
      out.push(`<g class="fr-b1-edge" data-rec="${r.product}">`);
      for (const slot of ins) {
        const d = L.paths.get(`${r.product}:${slot}`);
        if (active) out.push(`<path d="${d}" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" class="fr-b1-halo"/>`);
        out.push(`<path d="${d}" fill="none" stroke="${col}" stroke-width="${active ? 2.6 : known ? 1.7 : 1.3}" stroke-opacity="${op}" ${!known && !active ? 'stroke-dasharray="4 3"' : ''} ${active ? 'class="fr-b1-flow"' : ''} stroke-linecap="round"/>`);
      }
      const [jx, jy] = L.junction.get(r.product);
      const px = L.colX[a.tier[r.product]];
      out.push(`<line x1="${r1(jx + 4)}" y1="${jy}" x2="${r1(px - 1.5)}" y2="${jy}" stroke="${col}" stroke-width="${active ? 2.4 : 1.6}" stroke-opacity="${op}" marker-end="url(#${uid}-ar${r.mode})"/>`);
      out.push(`<circle cx="${r1(jx)}" cy="${jy}" r="${active ? 5.5 : 4.5}" fill="${known || active ? col : '#fff'}" stroke="${col}" stroke-width="1.6" stroke-opacity="${op}"><title>${esc(`${nm(r.i)} + ${nm(r.j)} @ ${stName(r.mode)} → ${nm(r.product)}`)}</title></circle>`);
      out.push(`</g>`);
    }
    // fizzle arc
    if (fr.kind === 'fizzle') out.push(fizzleArc(L, a, fr));
    // nodes
    for (let k = 0; k < a.N; k++) out.push(nodeHTML(k, D, L, a));
    out.push('</svg>');
    return out.join('');
  }

  function fizzleArc(L, a, fr) {
    const { i, j } = fr;
    const box = (k) => ({ x: L.colX[a.tier[k]], y: L.y[k] });
    const P = box(i), Q = box(j);
    let d;
    if (i === j) {
      d = `M${r1(P.x)},${r1(P.y - 7)} C${r1(P.x - 34)},${r1(P.y - 22)} ${r1(P.x - 34)},${r1(P.y + 22)} ${r1(P.x)},${r1(P.y + 7)}`;
    } else if (a.tier[i] === a.tier[j]) {
      const k = Math.min(36, 16 + Math.abs(P.y - Q.y) * 0.12);
      d = `M${r1(P.x)},${r1(P.y)} C${r1(P.x - k)},${r1(P.y)} ${r1(Q.x - k)},${r1(Q.y)} ${r1(Q.x)},${r1(Q.y)}`;
    } else {
      const [lo, hi] = a.tier[i] < a.tier[j] ? [P, Q] : [Q, P];
      const x0 = lo.x + L.nodeW, x1 = hi.x, dx = (x1 - x0) * 0.5;
      d = `M${r1(x0)},${r1(lo.y)} C${r1(x0 + dx)},${r1(lo.y)} ${r1(x1 - dx)},${r1(hi.y)} ${r1(x1)},${r1(hi.y)}`;
    }
    let mx, my;
    if (i === j) { mx = P.x - 26; my = P.y; }
    else if (a.tier[i] === a.tier[j]) { mx = P.x - Math.min(36, 16 + Math.abs(P.y - Q.y) * 0.12) * 0.75; my = (P.y + Q.y) / 2; }
    else { const [lo, hi] = a.tier[i] < a.tier[j] ? [P, Q] : [Q, P]; mx = (lo.x + L.nodeW + hi.x) / 2; my = (lo.y + hi.y) / 2; }
    return `<g class="fr-b1-shake"><path d="${d}" fill="none" stroke="${C.err}" stroke-width="2" stroke-dasharray="3 3" stroke-linecap="round"/>`
      + `<circle cx="${r1(mx)}" cy="${r1(my)}" r="8" fill="${C.err}" stroke="#fff" stroke-width="1.5"/>`
      + `<path d="M${r1(mx - 3)},${r1(my - 3)} L${r1(mx + 3)},${r1(my + 3)} M${r1(mx + 3)},${r1(my - 3)} L${r1(mx - 3)},${r1(my + 3)}" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></g>`;
  }

  function nodeHTML(k, D, L, a) {
    const w = world();
    const fr = D.fr;
    const x = L.colX[a.tier[k]], yc = L.y[k], W = L.nodeW, H = L.nodeH;
    const base = a.tier[k] === 0;
    const known = base || S.reveal || D.discovered.has(k);
    const cnt = fr.inv[k];
    const everHeld = D.maxHeld[k] > 0;
    const depleted = everHeld && cnt === 0;
    const isGoal = k === fr.f.target;
    const ood = k === w.heldout_tier2 || k === w.heldout_tier3;
    const consumed = fr.kind !== 'start' && (k === fr.i || k === fr.j);
    const produced = fr.kind === 'craft' && k === fr.product;
    const goalDone = isGoal && cnt > 0;
    let fill = '#fff', stroke = C.rule2, sw = 1.2, dash = '', nameCol = C.ink;
    if (!known) { fill = '#fafbfc'; dash = '4 3'; nameCol = C.faint; stroke = C.base; }
    else if (!base && !everHeld) { fill = '#fff'; stroke = C.base; nameCol = C.text; }
    if (cnt > 0 && !base) { fill = C.washP; stroke = 'rgba(15,118,110,.55)'; }
    if (depleted) { fill = C.washE; stroke = 'rgba(192,57,43,.55)'; nameCol = C.err; }
    if (isGoal) { stroke = goalDone ? C.peer : C.O; sw = 2.2; }
    if (consumed) { stroke = fr.kind === 'fizzle' ? C.err : STATION_COLOR[fr.mode]; sw = 2.4; }
    if (produced) { stroke = C.peer; sw = 2.6; }
    const g = [];
    g.push(`<g class="fr-b1-node" data-item="${k}" tabindex="0" role="button" aria-label="${esc(`${w.item_names[k]} #${k}`)}" transform="translate(${r1(x)},${r1(yc - H / 2)})">`);
    g.push(`<g${produced ? ' class="fr-b1-pop"' : ''}>`);
    if (produced || (consumed && fr.kind === 'craft')) {
      const hc = produced ? C.peer : STATION_COLOR[fr.mode];
      g.push(`<rect x="-4" y="-4" width="${W + 8}" height="${H + 8}" rx="10" fill="none" stroke="${hc}" stroke-width="5" class="fr-b1-halo"/>`);
    }
    if (consumed && fr.kind === 'fizzle') g.push(`<rect x="-4" y="-4" width="${W + 8}" height="${H + 8}" rx="10" fill="none" stroke="${C.err}" stroke-width="5" class="fr-b1-halo"/>`);
    g.push(`<rect class="fr-b1-body" width="${W}" height="${H}" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`);
    // id
    g.push(`<text x="9" y="${H / 2 + 3.5}" font-size="9.5" font-family="var(--mono)" fill="${C.faint}">${String(k).padStart(2, '0')}</text>`);
    // name
    const label = w.item_names[k];
    const maxW = W - 29 - 35;
    const fit = label.length * 6.75 > maxW ? `textLength="${maxW}" lengthAdjust="spacingAndGlyphs"` : '';
    g.push(`<text x="29" y="${H / 2 + 4}" font-size="12" font-weight="${known ? 600 : 500}" fill="${nameCol}" ${fit} ${!known ? 'font-style="italic"' : ''} ${depleted ? 'text-decoration="line-through"' : ''}>${esc(label)}</text>`);
    // count pill
    if (everHeld || cnt > 0) {
      const pc = depleted ? C.err : cnt > 0 && !base ? C.peer : C.ink;
      const pf = depleted ? '#fff' : cnt > 0 && !base ? '#fff' : C.panel;
      g.push(`<rect x="${W - 31}" y="8" width="25" height="16" rx="4" fill="${pf}" stroke="${depleted ? C.err : 'none'}" stroke-width="1"/>`);
      g.push(`<text x="${W - 18.5}" y="19.6" font-size="10.5" font-weight="700" text-anchor="middle" font-family="var(--mono)" fill="${pc}">×${cnt}</text>`);
    } else if (!known) {
      g.push(`<text x="${W - 12}" y="${H / 2 + 4}" font-size="11" font-weight="700" text-anchor="middle" fill="${C.base}">?</text>`);
    }
    // badges (straddle top border, right-aligned)
    const badges = [];
    if (ood) badges.push({ txt: t('OOD TARGET', 'OOD 目标'), bg: C.ink });
    if (isGoal) badges.push({ txt: goalDone ? t('GOAL ✓', '目标 ✓') : t('GOAL', '目标'), bg: goalDone ? C.peer : C.O });
    let bx = W - 4;
    for (const b of badges) {
      const bw = Math.round(b.txt.length * 5.6 + 10);
      bx -= bw;
      g.push(`<rect x="${bx}" y="-7" width="${bw}" height="13" rx="2" fill="${b.bg}"/>`);
      g.push(`<text x="${bx + bw / 2}" y="2.6" font-size="8.6" font-weight="700" letter-spacing="0.5" text-anchor="middle" fill="#fff">${esc(b.txt)}</text>`);
      bx -= 4;
    }
    // delta tag (straddle top-left)
    const dl = D.delta[k];
    if (D.st > 0 && dl !== 0) {
      const txt = dl > 0 ? `+${dl}` : `−${-dl}`;
      const bg = dl > 0 ? C.peer : fr.kind === 'fizzle' ? C.err : STATION_COLOR[fr.mode] ?? C.muted;
      g.push(`<rect x="6" y="-7" width="22" height="13" rx="2" fill="${bg}"/>`);
      g.push(`<text x="17" y="2.6" font-size="9" font-weight="700" text-anchor="middle" fill="#fff" font-family="var(--mono)">${txt}</text>`);
    }
    g.push(`<title>${esc(`${w.item_names[k]} (#${k}) · Tier ${a.tier[k]}`)}</title>`);
    g.push('</g></g>');
    return g.join('');
  }

  function applyHL(D) {
    const svg = container.querySelector('[data-slot="svg"] svg');
    if (!svg) return;
    const HL = highlightSets(D);
    svg.querySelectorAll('[data-item]').forEach((n) => {
      const k = Number(n.dataset.item);
      n.classList.toggle('fr-b1-dim', !!HL && !HL.nodes.has(k));
      n.classList.toggle('fr-b1-sel', !!HL && HL.sel === k);
      n.setAttribute('aria-pressed', String(S.pin === k));
    });
    svg.querySelectorAll('[data-rec]').forEach((g) => {
      g.classList.toggle('fr-b1-dim', !!HL && !HL.recs.has(Number(g.dataset.rec)));
    });
    const ins = container.querySelector('[data-slot="inspect"]');
    if (ins) ins.innerHTML = inspectHTML(D);
  }

  // ----- Panels -----
  function chip(k, cls = '') { return `<span class="fr-b1-chip ${cls}"><i>${String(k).padStart(2, '0')}</i>${esc(nm(k))}</span>`; }
  function stationChip(m) { return `<span class="fr-b1-chip st${m}"><i>S${m}</i>${esc(stName(m))}</span>`; }

  function benchHTML(D) {
    const fr = D.fr;
    const tgt = fr.f.target;
    const parts = [];
    parts.push(`<div class="fr-b1-kick"><span>${t('Workbench', '工作台')}</span><span>${t('step', '步')} ${D.st}/${last()}</span></div>`);
    if (fr.kind === 'start') {
      parts.push(`<div class="fr-b1-eq"><span class="fr-b1-at">${t('GOAL', '目标')}</span>${chip(tgt, 'ok')}<span class="fr-b1-at">· ${t('Tier', '第')} ${A().tier[tgt]}${t('', ' 层')}</span></div>`);
      parts.push(`<div class="fr-b1-banner info">${t('Episode start — 3× each of the 6 base ingredients. Every wrong guess destroys both reagents.', '回合开始 —— 6 种基础原料各 3 份。每次错误尝试都会销毁两份原料。')}</div>`);
    } else {
      const same = fr.i === fr.j;
      parts.push(`<div class="fr-b1-eq">${chip(fr.i, fr.kind === 'fizzle' ? 'bad' : '')}<span class="fr-b1-op">+</span>${chip(fr.j, fr.kind === 'fizzle' ? 'bad' : '')}<span class="fr-b1-at">@</span>${stationChip(fr.mode)}<span class="fr-b1-op">→</span>${fr.kind === 'craft' ? chip(fr.product, 'ok') : `<span class="fr-b1-chip bad"><i>∅</i>${t('nothing', '无产物')}</span>`}</div>`);
      if (fr.kind === 'fizzle') {
        parts.push(`<div class="fr-b1-banner fz">✕ ${t('Destructive fizzle — 2 items lost!', '破坏性失败 —— 损失 2 份原料！')}<small>${same ? `${esc(nm(fr.i))} −2` : `${esc(nm(fr.i))} −1 · ${esc(nm(fr.j))} −1`}</small></div>`);
      } else {
        const first = D.firstAt.get(fr.product) === D.st;
        parts.push(`<div class="fr-b1-banner ok">✓ ${t('Crafted', '合成成功')} ${esc(nm(fr.product))}<small>${first ? t('new recipe discovered', '发现新配方') : t('recipe re-used', '复用已知配方')} · ${t('Tier', '第')} ${A().tier[fr.product]}${t('', ' 层')}</small></div>`);
      }
      if (fr.f.done) {
        const sc = fr.f.score ?? 0;
        if (sc >= 1) parts.push(`<div class="fr-b1-banner win">★ ${t('Goal crafted — episode score', '目标合成 —— 回合得分')} ${f1(sc)}<small>${D.st} ${t('steps', '步')}</small></div>`);
        else {
          const empty = fr.inv.every((c) => c === 0);
          parts.push(`<div class="fr-b1-banner lose">■ ${t('Episode over — score', '回合结束 —— 得分')} ${f1(sc)}<small>${empty ? t('inventory exhausted', '原料耗尽') : t('step budget spent', '步数用尽')}</small></div>`);
        }
      }
    }
    parts.push(`<div class="fr-b1-raw">env › ${esc(fr.f.result)}</div>`);
    // inventory
    const N = A().N;
    const cells = [];
    for (let k = 0; k < N; k++) {
      const cnt = fr.inv[k];
      const mx = Math.max(D.maxHeld[k], cnt);
      if (mx === 0) continue;
      const base = A().tier[k] === 0;
      const dep = cnt === 0;
      const dl = D.delta[k];
      const cls = ['fr-b1-cell', dep ? 'dep' : !base ? 'crafted' : '', k === fr.f.target && cnt > 0 ? 'goal' : '', D.st > 0 && dl ? 'chg' : ''].join(' ');
      let pips = '';
      for (let q = 0; q < mx; q++) pips += `<span class="fr-b1-pip${q < cnt ? '' : ' lost'}"></span>`;
      cells.push(`<div class="${cls}" title="${esc(`${nm(k)} #${k}: ${cnt}`)}"><div class="nm"><i>${String(k).padStart(2, '0')}</i>${esc(nm(k))}</div><div class="fr-b1-pips">${pips}<b>${cnt}</b></div>${D.st > 0 && dl ? `<span class="fr-b1-dl ${dl > 0 ? 'pos' : 'neg'}">${dl > 0 ? '+' : '−'}${Math.abs(dl)}</span>` : ''}</div>`);
    }
    const total = fr.inv.reduce((s, c) => s + c, 0);
    parts.push(`<div class="fr-b1-kick fr-b1-invh"><span>${t('Depleting inventory', '消耗中的背包')}</span><span>${total} ${t('units held', '件在手')}</span></div>`);
    parts.push(`<div class="fr-b1-inv">${cells.join('') || `<div class="fr-b1-cell dep"><div class="nm">${t('Empty', '空')}</div></div>`}</div>`);
    return parts.join('');
  }

  function logHTML(D) {
    const E = D.E;
    const rows = [];
    let nOk = 0, nBad = 0;
    for (let q = 0; q < E.length; q++) {
      const e = E[q];
      if (q <= D.st && q > 0) { if (e.ok) nOk++; else nBad++; }
      const cur = q === D.st;
      if (q > D.st) {
        rows.push(`<li class="fut"><button type="button" data-step="${q}" aria-label="${t('Jump to step', '跳到第')} ${q}"><span class="n">${String(q).padStart(2, '0')}</span><span class="tx">· · · · · ·</span><span></span></button></li>`);
        continue;
      }
      let tx, r = '', rc = '';
      if (e.kind === 'start') tx = t('start · 3× base', '开始 · 基础原料各 3 份');
      else {
        tx = `${esc(nm(e.i))} + ${esc(nm(e.j))} <em class="m${e.mode}">@S${e.mode}</em>${e.ok ? ` → <em>${esc(nm(e.product))}</em>` : ''}`;
        r = e.ok ? '✓' : '✕';
        rc = e.ok ? 'ok' : 'bad';
      }
      rows.push(`<li class="${cur ? 'cur' : ''}"><button type="button" data-step="${q}" ${cur ? 'aria-current="step"' : ''}><span class="n">${String(q).padStart(2, '0')}</span><span class="tx">${tx}</span><span class="r ${rc}">${r}</span></button></li>`);
    }
    const lim = spec.max_episode_steps ?? 16;
    return `<div class="fr-b1-kick"><span>${t('Episode log', '回合日志')} · ${S.agent === 'oracle' ? t('Oracle', '神谕') : t('Random', '随机')}</span><span>${t('limit', '上限')} ${lim} ${t('steps', '步')}</span></div>`
      + `<ol class="fr-b1-logl">${rows.join('')}</ol>`
      + `<div class="fr-b1-summ"><span class="ok">✓ ${nOk} ${t('crafts', '次合成')}</span><span class="bad">✕ ${nBad} ${t('fizzles', '次失败')}</span><span>${D.discovered.size}/${world().recipes.length} ${t('recipes found', '配方已发现')}</span></div>`;
  }

  function inspectHTML(D) {
    const sel = S.pin ?? S.hover;
    const k0 = `<span class="fr-b1-ik">${t('Inspect', '检视')}</span>`;
    if (sel == null) {
      return `${k0}<span>${t('Hover or click any item to trace the ingredients it requires and what it crafts into.', '悬停或点击任一物品，追踪它所需的原料链以及它能合成什么。')} ${S.reveal ? '' : t('Fog-of-war: only recipes discovered so far are drawn.', '战争迷雾：只绘制目前已发现的配方。')}</span>`;
    }
    const a = A();
    const w = world();
    const D2 = D;
    const r = a.recipeOf.get(sel);
    const known = S.reveal || D2.discovered.has(sel);
    let rec;
    if (!r) rec = t('base ingredient (given 3× at start)', '基础原料（开局给 3 份）');
    else if (known) rec = `${t('requires', '需要')} <b>${esc(nm(r.i))}</b> + <b>${esc(nm(r.j))}</b> @ <span class="s${r.mode}">${esc(stName(r.mode))}</span>`;
    else rec = `<span class="hid">${t('recipe hidden — not yet discovered this episode', '配方未知 —— 本回合尚未发现')}</span>`;
    const HL = highlightSets(D2);
    const kids = HL ? HL.kids : [];
    const uses = kids.length
      ? `${t('crafts into', '可合成')} ${kids.map((q) => `<b>${esc(nm(q.product))}</b> <span class="s${q.mode}">(+${esc(nm(q.i === sel ? q.j : q.i))})</span>`).join(', ')}`
      : (a.uses[sel].length && !S.reveal ? t('downstream uses hidden', '下游用途未知') : t('terminal item', '终端产物'));
    const tags = [];
    if (sel === D2.fr.f.target) tags.push(t('episode goal', '本回合目标'));
    if (sel === w.heldout_tier2 || sel === w.heldout_tier3) tags.push(t('held-out OOD target (never asked during adapt)', '留出 OOD 目标（适配阶段从未要求）'));
    return `${k0}<span><b>${esc(nm(sel))}</b> <span style="font-family:var(--mono);font-size:11px">#${sel} · ${t('Tier', '第')} ${a.tier[sel]}${t('', ' 层')}</span>${tags.length ? ` · <span style="color:var(--ink)">${tags.join(' · ')}</span>` : ''} — ${rec}; ${uses}. ${t('Held', '持有')}: <b>${D2.fr.inv[sel]}</b>${S.pin != null ? ` <span style="color:var(--faint)">· ${t('pinned — click again to release', '已固定 —— 再次点击释放')}</span>` : ''}</span>`;
  }

  function statHTML(D) {
    const fr = D.fr;
    const tgt = fr.f.target;
    const held = fr.inv[tgt] > 0;
    const done = fr.f.done;
    const sc = done ? fr.f.score : null;
    const status = held ? t('CRAFTED', '已合成') : done ? t('FAILED', '失败') : t('pending', '进行中');
    const cls = done ? (sc >= 1 ? 'teal' : 'err') : '';
    return { cls, html: `${t('Step', '步')} <b>${D.st}</b>/${last()} · ${t('Target', '目标')} ${esc(nm(tgt))}: <b>${status}</b> · ${t('Score', '得分')} <b>${sc == null ? '—' : f1(sc)}</b>` };
  }

  // ----- full render -----
  function render() {
    if (destroyed) return;
    const w = world();
    const D = derive();
    const st = statHTML(D);
    container.innerHTML = `
      <div class="wbar-dark">
        <div>
          <div class="wtitle">B1 · ${t('Alchemy Tech Tree', '炼金合成科技树')}</div>
          <div class="wsub">${t(`World ${S.w} · 16 nonce items · 2 stations · goal`, `世界 ${S.w} · 16 种原料 · 2 个工坊 · 目标`)} <b style="color:#fff">${esc(w.item_names[D.fr.f.target])}</b></div>
        </div>
        <div class="fr-b1-hctl">
          <span class="fr-b1-grp"><span class="fr-b1-k">${t('World', '世界')}</span><span class="wseg" role="group" aria-label="${t('World', '世界')}">${worlds.map((_, i) => `<button type="button" class="wbtn" data-world="${i}" aria-pressed="${S.w === i}">W${i}</button>`).join('')}</span></span>
          <span class="fr-b1-grp"><span class="fr-b1-k">${t('Agent', '智能体')}</span><span class="wseg" role="group" aria-label="${t('Agent', '智能体')}">${['oracle', 'random'].filter((ag) => w.episodes && w.episodes[ag]).map((ag) => `<button type="button" class="wbtn" data-agent="${ag}" aria-pressed="${S.agent === ag}">${ag === 'oracle' ? t('Oracle', '神谕') : t('Random', '随机')}</button>`).join('')}</span></span>
          <button type="button" class="fr-b1-rev" data-act="reveal" aria-pressed="${S.reveal}"><i></i>${t('Reveal hidden recipe DAG', '揭示隐藏配方 DAG')}</button>
        </div>
      </div>
      <div class="fr-b1-legend">
        <span><i class="fr-b1-sw" style="background:var(--O)"></i>S0 <b>${esc(w.station_names[0])}</b></span>
        <span><i class="fr-b1-sw" style="background:var(--I)"></i>S1 <b>${esc(w.station_names[1])}</b></span>
        <span><i class="fr-b1-box ghost"></i>${t('undiscovered', '未发现')}</span>
        <span><i class="fr-b1-box dep"></i>${t('depleted', '已耗尽')}</span>
        <span><span class="fr-b1-tag">${t('OOD TARGET', 'OOD 目标')}</span>${t('held-out', '留出')}</span>
        <span class="fr-b1-mode ${S.reveal ? 'on' : ''}">${S.reveal ? t(`oracle view · all ${w.recipes.length} recipes`, `神谕视角 · 全部 ${w.recipes.length} 条配方`) : t('agent view · fog-of-war', '智能体视角 · 战争迷雾')}</span>
      </div>
      <div class="fr-b1-svgwrap" data-slot="svg">${svgHTML(D)}</div>
      <div class="fr-b1-inspect" data-slot="inspect" aria-live="polite"></div>
      <div class="fr-b1-panels">
        <div class="fr-b1-bench" data-slot="bench">${benchHTML(D)}</div>
        <div class="fr-b1-logp" data-slot="log">${logHTML(D)}</div>
      </div>
      <div class="wctrl fr-b1-ctrl">
        <button type="button" class="wbtn-sm primary fr-b1-play" data-act="play" aria-label="${S.playing ? t('Pause', '暂停') : t('Play', '播放')}">${S.playing ? '❚❚ ' + t('Pause', '暂停') : '▶ ' + t('Play', '播放')}</button>
        <button type="button" class="wbtn-sm" data-act="prev" aria-label="${t('Previous step', '上一步')}">◀</button>
        <button type="button" class="wbtn-sm" data-act="next" aria-label="${t('Next step', '下一步')}">▶</button>
        <label>${t('Step', '步')} <input type="range" min="0" max="${last()}" step="1" value="${D.st}" data-act="slider" aria-label="${t('Episode step', '回合步数')}"></label>
        <span class="wstat ${st.cls}" data-slot="stat">${st.html}</span>
      </div>
      ${benchStripHTML(ctx, spec)}
    `;
    applyHL(D);
    scrollLog();
  }

  // ----- partial update for step / hover changes -----
  function updateStep(opts = {}) {
    if (destroyed) return;
    const D = derive();
    const q = (s) => container.querySelector(`[data-slot="${s}"]`);
    const svg = q('svg');
    if (!svg) return render();
    if (opts.hoverOnly) { applyHL(D); return; }
    svg.innerHTML = svgHTML(D);
    applyHL(D);
    {
      q('bench').innerHTML = benchHTML(D);
      q('log').innerHTML = logHTML(D);
      const st = statHTML(D);
      const stat = q('stat');
      stat.className = `wstat ${st.cls}`;
      stat.innerHTML = st.html;
      const sl = container.querySelector('[data-act="slider"]');
      if (sl && Number(sl.value) !== D.st) sl.value = String(D.st);
      const pb = container.querySelector('[data-act="play"]');
      if (pb) {
        pb.textContent = S.playing ? '❚❚ ' + t('Pause', '暂停') : '▶ ' + t('Play', '播放');
        pb.setAttribute('aria-label', S.playing ? t('Pause', '暂停') : t('Play', '播放'));
      }
      scrollLog();
    }
  }

  function scrollLog() {
    const list = container.querySelector('.fr-b1-logl');
    const cur = list && list.querySelector('li.cur');
    if (!list || !cur) return;
    const top = cur.offsetTop - list.offsetTop;
    if (top < list.scrollTop || top + cur.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = Math.max(0, top - list.clientHeight / 2);
    }
  }

  function setStep(n) {
    S.step = Math.max(0, Math.min(last(), n));
    updateStep();
  }

  // ----- events (delegated) -----
  function onClick(e) {
    const el = e.target.closest('[data-world],[data-agent],[data-act],[data-step],[data-item]');
    if (!el || !container.contains(el)) return;
    if (el.dataset.world != null) {
      const n = Number(el.dataset.world);
      if (n !== S.w) { stopPlay(); S.w = n; S.step = 0; S.pin = null; S.hover = null; if (!world().episodes[S.agent]) S.agent = 'oracle'; render(); }
      return;
    }
    if (el.dataset.agent != null) {
      if (el.dataset.agent !== S.agent) { stopPlay(); S.agent = el.dataset.agent; S.step = 0; S.pin = null; render(); }
      return;
    }
    if (el.dataset.step != null) { stopPlay(); setStep(Number(el.dataset.step)); return; }
    if (el.dataset.item != null) {
      const k = Number(el.dataset.item);
      S.pin = S.pin === k ? null : k;
      updateStep({ hoverOnly: true });
      return;
    }
    const act = el.dataset.act;
    if (act === 'reveal') { S.reveal = !S.reveal; render(); }
    else if (act === 'play') { if (S.playing) stopPlay(); else startPlay(); updateStep(); }
    else if (act === 'prev') { stopPlay(); setStep(S.step - 1); }
    else if (act === 'next') { stopPlay(); setStep(S.step + 1); }
  }
  function onInput(e) {
    if (e.target.dataset && e.target.dataset.act === 'slider') { stopPlay(); setStep(Number(e.target.value)); }
  }
  function setHover(k) {
    if (k === S.hover) return;
    S.hover = k;
    if (S.pin == null) updateStep({ hoverOnly: true });
  }
  function onOver(e) {
    const n = e.target.closest && e.target.closest('[data-item]');
    setHover(n && container.contains(n) ? Number(n.dataset.item) : null);
  }
  function onLeave(e) {
    if (!e.relatedTarget || !container.contains(e.relatedTarget)) setHover(null);
  }
  function onFocusIn(e) {
    const n = e.target.closest && e.target.closest('[data-item]');
    if (n) setHover(Number(n.dataset.item));
  }
  function onKey(e) {
    const n = e.target.closest && e.target.closest('[data-item]');
    if (n && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      const k = Number(n.dataset.item);
      S.pin = S.pin === k ? null : k;
      updateStep({ hoverOnly: true });
    }
  }

  container.addEventListener('click', onClick);
  container.addEventListener('input', onInput);
  container.addEventListener('mouseover', onOver);
  container.addEventListener('mouseout', onLeave);
  container.addEventListener('keydown', onKey);
  container.addEventListener('focusin', onFocusIn);
  const unLang = ctx.onLangChange(() => render());

  if (!worlds.length) {
    container.innerHTML = `<div class="demo-loading">${t('No B1 worlds in data.', 'B1 数据缺失。')}</div>`;
    return { destroy() {} };
  }
  render();

  return {
    destroy() {
      destroyed = true;
      stopPlay();
      if (typeof unLang === 'function') unLang();
      container.removeEventListener('click', onClick);
      container.removeEventListener('input', onInput);
      container.removeEventListener('mouseover', onOver);
      container.removeEventListener('mouseout', onLeave);
      container.removeEventListener('keydown', onKey);
      container.removeEventListener('focusin', onFocusIn);
    },
  };
}
