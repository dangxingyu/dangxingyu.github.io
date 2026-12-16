// FewRun · A2 Alien Algebra — active-query reconstruction of four hidden 8×8 Latin squares,
// coupled to an AST inspector that evaluates depth-4/5 OOD expressions cell by cell.
// Zero dependencies. Mount: mountA2(container, data, ctx) → returns destroy().

const STYLE_ID = 'fr-style-a2';
const CS = 20; // table cell size (svg units)
const LB = 20; // row-label band
const TB = 17; // column-label band
const TW = LB + 8 * CS + 2;
const TH = TB + 8 * CS + 2;
const SPEEDS = { 1: 190, 4: 48 };

// AST layout (sideways: leaves left → root right)
const ROWH = 22;
const COLW = 68;
const OPW = 54;
const OPH = 19;
const LFW = 28;
const LFH = 16;

const CSS = `
.fr-a2{container-type:inline-size;font-family:var(--sans);color:var(--ink)}
.fr-a2 .wbar-dark{align-items:flex-start}
.fr-a2-ctl{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center}
.fr-a2-glbl{font:700 10px/1 var(--sans);letter-spacing:.08em;text-transform:uppercase;color:#7f8a99;margin-right:2px}
.fr-a2-grp{display:inline-flex;align-items:center;gap:6px}
.fr-a2-reveal{display:inline-flex;align-items:center;gap:8px;font:600 12.5px/1 var(--sans);color:#e3e8ef;background:transparent;border:1px solid rgba(255,255,255,.28);border-radius:999px;padding:6px 12px 6px 8px;min-height:30px;cursor:pointer;transition:background .14s,border-color .14s}
.fr-a2-reveal:hover{border-color:#fff;color:#fff}
.fr-a2-reveal:focus-visible{outline:2px solid #fff;outline-offset:2px}
.fr-a2-reveal i{position:relative;width:26px;height:15px;border-radius:999px;background:rgba(255,255,255,.22);flex:none}
.fr-a2-reveal i::after{content:"";position:absolute;top:2px;left:2px;width:11px;height:11px;border-radius:50%;background:#fff;transition:transform .16s}
.fr-a2-reveal[aria-pressed="true"]{background:var(--I);border-color:var(--I);color:#fff}
.fr-a2-reveal[aria-pressed="true"] i::after{transform:translateX(11px)}
.fr-a2-body{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.08fr)}
.fr-a2-left{padding:14px 16px 12px;border-right:1px solid var(--rule);min-width:0}
.fr-a2-right{padding:14px 16px 12px;min-width:0;background:#fcfcfd;display:flex;flex-direction:column;gap:10px}
.fr-a2-prog{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:6px}
.fr-a2-kpi{border:1px solid var(--rule);border-radius:9px;padding:7px 10px;background:#fff}
.fr-a2-kpi span{display:block;font:700 9.5px/1.2 var(--sans);letter-spacing:.04em;text-transform:uppercase;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fr-a2-kpi b{display:block;font:700 19px/1.25 var(--mono);font-variant-numeric:tabular-nums;margin-top:2px}
.fr-a2-kpi b small{font-size:11.5px;color:var(--faint);font-weight:600}
.fr-a2-bar{display:flex;height:6px;border-radius:4px;overflow:hidden;background:#e6eaf0;margin:2px 0 10px}
.fr-a2-bar i{display:block;height:100%}
.fr-a2-tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 14px}
.fr-a2-tab{min-width:0}
.fr-a2-th{display:flex;justify-content:space-between;align-items:baseline;gap:6px;margin-bottom:3px;font:700 12px/1.2 var(--mono);color:var(--ink)}
.fr-a2-th em{font-style:normal;font:600 10.5px/1.2 var(--mono);color:var(--muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.fr-a2-th em.done{color:var(--peer)}
.fr-a2-tsvg{display:block;width:100%;height:auto}
.fr-a2-tsvg .c{cursor:crosshair}
.fr-a2-legend{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:10px;font:11.5px/1.3 var(--sans);color:var(--muted)}
.fr-a2-legend span{display:inline-flex;align-items:center;gap:5px}
.fr-a2-legend i{width:12px;height:12px;border-radius:3px;display:inline-block;flex:none}
.fr-a2-note{font:12px/1.5 var(--read);color:var(--muted);margin-top:8px}
.fr-a2-asth{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}
.fr-a2-asth h4{margin:0;font:700 10.5px/1.2 var(--sans);letter-spacing:.07em;text-transform:uppercase;color:var(--muted)}
.fr-a2-nav{display:inline-flex;align-items:center;gap:6px;font:600 12px/1 var(--mono);color:var(--ink);font-variant-numeric:tabular-nums}
.fr-a2-nav .wbtn-sm{min-width:28px;padding:5px 8px}
.fr-a2-dep{font:700 10.5px/1 var(--mono);padding:4px 7px;border-radius:5px;background:var(--panel);color:var(--muted)}
.fr-a2-dep.ood{background:var(--wash-i);color:var(--I)}
.fr-a2-treebox{border:1px solid var(--rule);border-radius:10px;background:#fff;padding:8px 6px;overflow-x:auto;scrollbar-width:thin}
.fr-a2-tree{display:block;margin:0 auto;max-width:100%;height:auto}
.fr-a2-tree .nd{cursor:pointer}
.fr-a2-tree .nd rect.bx{transition:stroke .12s,stroke-width .12s,fill .12s}
.fr-a2-tree .nd:hover rect.bx,.fr-a2-tree .nd.foc rect.bx{stroke:#10151c;stroke-width:2.2}
.fr-a2-tree .nd.foc rect.bx{fill:#fff8ec}
.fr-a2-tree .nd.sub rect.bx{stroke:#c8661a}
.fr-a2-tree path.e{transition:stroke .12s}
.fr-a2-tree path.e.sub{stroke:#c8661a;stroke-width:1.8}
.fr-a2-tree .nd:focus-visible{outline:none}
.fr-a2-tree .nd:focus-visible rect.bx{stroke:#1f5db8;stroke-width:2.6}
.fr-a2-info{border:1px solid var(--rule);border-radius:10px;background:#fff;padding:9px 12px;font-size:12.5px;line-height:1.5;color:var(--text)}
.fr-a2-eq{font:700 14px/1.4 var(--mono);color:var(--ink);font-variant-numeric:tabular-nums}
.fr-a2-eq .o{color:var(--muted);font-weight:600}
.fr-a2-eq .q{color:var(--O)} .fr-a2-eq .d{color:var(--peer)} .fr-a2-eq .u{color:var(--faint)}
.fr-a2-meta{font:11.5px/1.5 var(--mono);color:var(--muted);margin-top:2px}
.fr-a2-meta b{color:var(--ink)}
.fr-a2-verdict{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-top:7px;padding-top:7px;border-top:1px dashed var(--rule-2);font-size:12px}
.fr-a2-pill{display:inline-flex;align-items:center;gap:5px;font:700 11px/1 var(--mono);padding:4px 8px;border-radius:999px;border:1px solid var(--rule);background:var(--panel);color:var(--muted)}
.fr-a2-pill.ok{background:var(--wash-p);border-color:rgba(15,118,110,.35);color:var(--peer)}
.fr-a2-pill.no{background:var(--wash-e);border-color:rgba(192,57,43,.3);color:var(--err)}
.fr-a2-link{font:600 11.5px/1 var(--sans);color:var(--O);background:none;border:0;padding:2px 0;cursor:pointer;text-decoration:underline;text-underline-offset:2px}
.fr-a2-link:focus-visible{outline:2px solid var(--O);outline-offset:2px}
.fr-a2 .wctrl input[type="range"]{flex:1 1 180px;min-width:120px;width:auto}
.fr-a2 .wctrl .wseg{background:var(--panel)}
.fr-a2 .wctrl label span{white-space:nowrap}
@keyframes fr-a2-ring{0%{opacity:1;stroke-width:3.2}100%{opacity:0;stroke-width:.6}}
.fr-a2-ring{animation:fr-a2-ring 1.25s ease-out infinite}
@keyframes fr-a2-casc{0%{opacity:0;transform:scale(.4)}45%{opacity:1;transform:scale(1.12)}100%{opacity:0;transform:scale(1.5)}}
.fr-a2-casc{transform-box:fill-box;transform-origin:center;opacity:0;animation:fr-a2-casc .9s ease-out both}
@media (prefers-reduced-motion:reduce){.fr-a2-ring,.fr-a2-casc{animation:none;opacity:.9}}
@container (max-width:740px){
  .fr-a2-body{grid-template-columns:1fr}
  .fr-a2-left{border-right:0;border-bottom:1px solid var(--rule)}
}
@container (max-width:430px){
  .fr-a2-prog{grid-template-columns:1fr 1fr}
  .fr-a2-tabs{gap:8px}
}
`;

function injectStyle() {
  if (document.getElementById(STYLE_ID)) return;
  const s = document.createElement('style');
  s.id = STYLE_ID;
  s.textContent = CSS;
  document.head.appendChild(s);
}

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (v) => String(v).replace(/[&<>"']/g, (ch) => ESC[ch]);

// ---- Shared Day-1 receipt strip ----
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
function benchStrip(ctx, spec) {
  const t = ctx.t;
  const rs = Array.isArray(ctx.receipts) ? ctx.receipts : [];
  const target = spec.target_threshold ?? spec.target_score;
  const lbl = `<span class="fr-bs-lbl">${t('Day-1 verified', 'Day-1 验证')}</span>`;
  if (!rs.length) return `<div class="fr-bench-strip">${lbl}<span>${t('No verified receipts yet.', '暂无验证收据。')}</span></div>`;
  const by = new Map();
  for (const r of rs) {
    const e = by.get(r.solver_name) || { name: r.solver_name, best: null, cert: null };
    if (!e.best || r.score > e.best.score || (r.score === e.best.score && r.budget < e.best.budget)) e.best = r;
    if (r.certified && (!e.cert || r.budget < e.cert.budget)) e.cert = r;
    by.set(r.solver_name, e);
  }
  const rows = [...by.values()].sort((x, y) => (!!y.cert - !!x.cert) || (y.best.score - x.best.score));
  const pills = rows.map((e) => {
    const L = SOLVER_LABEL[e.name];
    const name = L ? t(L[0], L[1]) : e.name;
    const cls = e.cert ? 'pass' : e.name.startsWith('qwen') ? 'fm' : e.name === 'classical_ml' ? 'ml' : '';
    const b = e.best;
    const tip = `${e.name} · ${b.base_model} · best ${b.score.toFixed(3)} ± ${b.std.toFixed(3)} @ N=${b.budget}${e.cert ? ` · certified N*=${e.cert.budget}` : ''}`;
    return `<span class="fr-bs-pill ${cls}" title="${esc(tip)}">${esc(name)} <b>${b.score.toFixed(3)}</b><span style="opacity:.7">@N=${b.budget}</span>${e.cert ? ` ✓ N*=${e.cert.budget}` : ''}</span>`;
  }).join('');
  const tgt = target != null ? `<span style="margin-left:auto">${t('target', '目标')} ≥ ${Number(target).toFixed(2)} · ${t('floor', '随机')} ${Number(spec.random_floor ?? 0).toFixed(3)}</span>` : '';
  return `<div class="fr-bench-strip">${lbl}${pills}${tgt}</div>`;
}

// ---- World preprocessing: when / how each of the 256 cells becomes known ----
function prepWorld(w) {
  const info = []; // info[op][r][c] = { q, kind: 'q'|'d', ord }
  for (let o = 0; o < 4; o += 1) info.push(Array.from({ length: 8 }, () => Array(8).fill(null)));
  const trace = Array.isArray(w.propagation_trace) ? w.propagation_trace : [];
  const cumD = [0];
  trace.forEach((s, i) => {
    const q = s.q ?? i + 1;
    if (!info[s.op][s.r][s.c]) info[s.op][s.r][s.c] = { q, kind: 'q', ord: 0 };
    (s.deduced || []).forEach((d, k) => {
      // exported as [r, c, v] (op of the triggering query) or [op, r, c, v]
      const [op, r, c] = d.length >= 4 ? d : [s.op, d[0], d[1]];
      if (!info[op][r][c]) info[op][r][c] = { q, kind: 'd', ord: k + 1 };
    });
    cumD.push(cumD[i] + (s.deduced || []).length);
  });
  const total = Number.isFinite(w.total_queries_needed) ? Math.min(w.total_queries_needed, trace.length) : trace.length;
  return { info, trace, cumD, total };
}

// ---- AST helpers ----
function layoutAst(ast, tables) {
  const nodes = [];
  let leafRow = 0;
  let maxD = 0;
  const rec = (a, depth, parent) => {
    const id = nodes.length;
    const n = { id, depth, parent, kids: [] };
    nodes.push(n);
    maxD = Math.max(maxD, depth);
    if (Array.isArray(a)) {
      n.kind = 'op';
      n.op = a[0];
      const L = rec(a[1], depth + 1, id);
      const R = rec(a[2], depth + 1, id);
      n.kids = [L, R];
      n.row = (nodes[L].row + nodes[R].row) / 2;
      n.val = tables[n.op][nodes[L].val][nodes[R].val];
    } else {
      n.kind = 'leaf';
      n.sym = a;
      n.val = a;
      n.row = leafRow;
      leafRow += 1;
    }
    return id;
  };
  rec(ast, 0, -1);
  return { nodes, maxD, leaves: leafRow };
}

export function mountA2(container, data, ctx) {
  injectStyle();
  const t = ctx.t;
  const spec = data.spec || {};
  const worlds = Array.isArray(data.worlds) ? data.worlds : [];
  const preps = worlds.map(prepWorld);

  const st = { w: 0, q: 0, reveal: false, split: 'eval', ex: 0, sel: 0, hover: null, playing: false, speed: 1 };
  st.q = preps.length ? Math.min(preps[0].total, 60) : 0;
  let timer = null;
  let destroyed = false;
  let lay = null; // AST layout for current example

  const root = document.createElement('div');
  root.className = 'fr-a2';
  container.innerHTML = '';
  container.appendChild(root);

  const W = () => worlds[st.w];
  const P = () => preps[st.w];
  const sym = (i) => (W().symbols && W().symbols[i] != null ? W().symbols[i] : String(i));
  const opName = (o) => (W().ops && W().ops[o] != null ? W().ops[o] : `op${o}`);
  const examples = () => (st.split === 'train' ? W().train_examples : W().eval_examples) || [];
  const known = (op, r, c) => { const k = P().info[op][r][c]; return k && k.q <= st.q ? k : null; };

  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
    st.playing = false;
  }
  function play() {
    const total = P().total;
    if (st.q >= total) st.q = 0;
    st.playing = true;
    timer = setInterval(() => {
      if (destroyed || !root.isConnected) { destroy(); return; }
      if (st.q >= P().total) { stop(); updateAll(); return; }
      st.q += 1;
      updateAll();
    }, SPEEDS[st.speed] || SPEEDS[1]);
  }
  function setQ(q) {
    st.q = Math.max(0, Math.min(P().total, q));
    updateAll();
  }

  // Resolution of each AST node at the current q (agent's knowledge state)
  function resolve() {
    const res = new Array(lay.nodes.length);
    const visit = (id) => {
      const n = lay.nodes[id];
      if (n.kind === 'leaf') { res[id] = { ok: true }; return; }
      n.kids.forEach(visit);
      const [L, R] = n.kids.map((k) => lay.nodes[k]);
      const kidsOk = res[L.id].ok && res[R.id].ok;
      const k = known(n.op, L.val, R.val);
      res[id] = { ok: kidsOk && !!k, cell: P().info[n.op][L.val][R.val], kidsOk };
    };
    visit(0);
    return res;
  }
  function neededCells() {
    const m = new Map();
    for (const n of lay.nodes) {
      if (n.kind !== 'op') continue;
      const [L, R] = n.kids.map((k) => lay.nodes[k]);
      m.set(`${n.op},${L.val},${R.val}`, { op: n.op, r: L.val, c: R.val });
    }
    return [...m.values()];
  }
  const focusId = () => (st.hover != null ? st.hover : st.sel);
  function focusCell() {
    const id = focusId();
    const n = lay && lay.nodes[id];
    if (!n || n.kind !== 'op') return null;
    const [L, R] = n.kids.map((k) => lay.nodes[k]);
    return { op: n.op, r: L.val, c: R.val, v: n.val };
  }

  // ---------------- Tables ----------------
  function tableSvg(op) {
    const p = P();
    const tab = W().tables[op];
    const last = st.q >= 1 ? p.trace[st.q - 1] : null;
    const fc = focusCell();
    const need = new Set(neededCells().filter((x) => x.op === op).map((x) => `${x.r},${x.c}`));
    const out = [];
    // corner label + axes
    out.push(`<text x="${LB - 4}" y="${TB - 5}" text-anchor="end" font-size="7.5" font-family="var(--mono)" fill="#98a1ae">L╲R</text>`);
    for (let i = 0; i < 8; i += 1) {
      const isC = fc && fc.op === op && fc.c === i;
      const isR = fc && fc.op === op && fc.r === i;
      out.push(`<text x="${LB + i * CS + CS / 2 + 1}" y="${TB - 5}" text-anchor="middle" font-size="8.6" font-weight="${isC ? 800 : 600}" font-family="var(--mono)" fill="${isC ? '#c8661a' : '#667080'}">${esc(sym(i))}</text>`);
      out.push(`<text x="${LB - 3}" y="${TB + i * CS + CS / 2 + 4}" text-anchor="end" font-size="8.6" font-weight="${isR ? 800 : 600}" font-family="var(--mono)" fill="${isR ? '#c8661a' : '#667080'}">${esc(sym(i))}</text>`);
    }
    // crosshair bands for focused cell
    if (fc && fc.op === op) {
      out.push(`<rect x="${LB + 1}" y="${TB + fc.r * CS + 1}" width="${8 * CS}" height="${CS}" fill="#c8661a" fill-opacity="0.10"/>`);
      out.push(`<rect x="${LB + fc.c * CS + 1}" y="${TB + 1}" width="${CS}" height="${8 * CS}" fill="#c8661a" fill-opacity="0.10"/>`);
    }
    const lastDed = new Map();
    if (last && last.op === op) (last.deduced || []).forEach((d, k) => { const [r, c] = d.length >= 4 ? [d[1], d[2]] : [d[0], d[1]]; lastDed.set(`${r},${c}`, k); });
    const anim = [];
    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        const x = LB + c * CS + 1; const y = TB + r * CS + 1;
        const k = known(op, r, c);
        const v = tab[r][c];
        const fill = !k ? '#e6eaf0' : k.kind === 'q' ? '#1f5db8' : '#0f766e';
        const inf = p.info[op][r][c];
        const how = !k
          ? t(`unknown at q=${st.q} (learned at q=${inf ? inf.q : '?'})`, `q=${st.q} 时未知（于 q=${inf ? inf.q : '?'} 获得）`)
          : k.kind === 'q' ? t(`directly queried #${k.q}`, `直接查询 #${k.q}`) : t(`free Latin deduction after query #${k.q}`, `第 ${k.q} 次查询后的拉丁方免费推导`);
        out.push(`<g class="c"><rect x="${x + 0.6}" y="${y + 0.6}" width="${CS - 1.2}" height="${CS - 1.2}" rx="2.5" fill="${fill}"/>`);
        if (k) out.push(`<text x="${x + CS / 2}" y="${y + CS / 2 + 3.2}" text-anchor="middle" font-size="8.4" font-weight="700" font-family="var(--mono)" fill="#fff">${esc(sym(v))}</text>`);
        else if (st.reveal) out.push(`<text x="${x + CS / 2}" y="${y + CS / 2 + 3.2}" text-anchor="middle" font-size="8.4" font-weight="500" font-family="var(--mono)" fill="#8b95a3">${esc(sym(v))}</text>`);
        if (need.has(`${r},${c}`)) out.push(`<rect x="${x + 1.4}" y="${y + 1.4}" width="${CS - 2.8}" height="${CS - 2.8}" rx="2" fill="none" stroke="#10151c" stroke-opacity="0.55" stroke-width="1" stroke-dasharray="2 1.6"/>`);
        out.push(`<title>${esc(`${opName(op)}(${sym(r)}, ${sym(c)}) = ${k || st.reveal ? sym(v) : '?'} · ${how}`)}</title></g>`);
        if (last && last.op === op && last.r === r && last.c === c) {
          anim.push(`<rect x="${x - 0.6}" y="${y - 0.6}" width="${CS + 1.2}" height="${CS + 1.2}" rx="3.5" fill="none" stroke="#10151c" stroke-width="2"/><rect class="fr-a2-ring" x="${x - 2.5}" y="${y - 2.5}" width="${CS + 5}" height="${CS + 5}" rx="5" fill="none" stroke="#1f5db8"/>`);
        } else if (lastDed.has(`${r},${c}`)) {
          const kk = lastDed.get(`${r},${c}`);
          anim.push(`<rect x="${x - 0.2}" y="${y - 0.2}" width="${CS + 0.4}" height="${CS + 0.4}" rx="3" fill="none" stroke="#0f766e" stroke-width="1.6"/><rect class="fr-a2-casc" style="animation-delay:${120 + kk * 70}ms" x="${x - 1}" y="${y - 1}" width="${CS + 2}" height="${CS + 2}" rx="4" fill="none" stroke="#14b8a6" stroke-width="2.4"/>`);
        }
      }
    }
    out.push(...anim);
    if (fc && fc.op === op) {
      const x = LB + fc.c * CS + 1; const y = TB + fc.r * CS + 1;
      out.push(`<rect x="${x - 1.4}" y="${y - 1.4}" width="${CS + 2.8}" height="${CS + 2.8}" rx="4" fill="none" stroke="#c8661a" stroke-width="2.6"/>`);
    }
    return `<svg class="fr-a2-tsvg" viewBox="0 0 ${TW} ${TH}" role="img" aria-label="${esc(t(`Cayley table ${opName(op)}`, `${opName(op)} 运算表`))}">${out.join('')}</svg>`;
  }

  function tablesHtml() {
    return [0, 1, 2, 3].map((op) => {
      let nq = 0; let nd = 0;
      for (let r = 0; r < 8; r += 1) for (let c = 0; c < 8; c += 1) { const k = known(op, r, c); if (k) { if (k.kind === 'q') nq += 1; else nd += 1; } }
      const done = nq + nd === 64;
      return `<div class="fr-a2-tab"><div class="fr-a2-th"><span>${esc(opName(op))}</span><em class="${done ? 'done' : ''}">Q${nq} · F${nd} · ${nq + nd}/64${done ? ' ✓' : ''}</em></div>${tableSvg(op)}</div>`;
    }).join('');
  }

  function progressHtml() {
    const p = P();
    const D = p.cumD[st.q] || 0;
    const rec = st.q + D;
    const freeRate = rec ? Math.round((100 * D) / rec) : 0;
    return `
      <div class="fr-a2-prog">
        <div class="fr-a2-kpi"><span>${t('Queries', '查询')}</span><b style="color:var(--O)">${st.q}<small> / ${p.total}</small></b></div>
        <div class="fr-a2-kpi"><span title="${t('Free Latin-square deductions', '拉丁方免费推导')}">${t('Free deduced', '免费推导')}</span><b style="color:var(--peer)">${D}<small> · ${freeRate}%</small></b></div>
        <div class="fr-a2-kpi"><span>${t('Reconstructed', '已还原')}</span><b>${rec}<small> / 256</small></b></div>
      </div>
      <div class="fr-a2-bar" role="img" aria-label="${esc(t(`${st.q} queried, ${D} deduced, ${256 - rec} unknown`, `${st.q} 查询，${D} 推导，${256 - rec} 未知`))}"><i style="width:${(st.q / 256) * 100}%;background:var(--O)"></i><i style="width:${(D / 256) * 100}%;background:var(--peer)"></i></div>`;
  }

  // ---------------- AST ----------------
  function treeSvg() {
    const res = resolve();
    const nodes = lay.nodes;
    const padL = 8 + LFW / 2; const padT = 12;
    const ansW = 66;
    const xOf = (n) => padL + (lay.maxD - n.depth) * COLW;
    const yOf = (n) => padT + n.row * ROWH + ROWH / 2;
    const width = padL + lay.maxD * COLW + OPW / 2 + 14 + ansW;
    const height = padT * 2 + lay.leaves * ROWH;
    const out = [];
    // edges (child right edge → parent left edge)
    for (const n of nodes) {
      if (n.kind !== 'op') continue;
      const px = xOf(n) - OPW / 2; const py = yOf(n);
      n.kids.forEach((kid, side) => {
        const k = nodes[kid];
        const kx = xOf(k) + (k.kind === 'op' ? OPW / 2 : LFW / 2); const ky = yOf(k);
        const mx = (kx + px) / 2;
        out.push(`<path class="e" data-p="${n.id}" data-k="${kid}" d="M${kx},${ky} C${mx},${ky} ${mx},${py + (side ? 3 : -3)} ${px},${py + (side ? 3 : -3)}" fill="none" stroke="#b6bdc8" stroke-width="1.2"/>`);
      });
    }
    // nodes
    for (const n of nodes) {
      const x = xOf(n); const y = yOf(n);
      if (n.kind === 'leaf') {
        out.push(`<g class="nd leaf" data-id="${n.id}"><rect class="bx" x="${x - LFW / 2}" y="${y - LFH / 2}" width="${LFW}" height="${LFH}" rx="4" fill="#f3f5f8" stroke="#cdd3dc" stroke-width="1"/><text x="${x}" y="${y + 3.6}" text-anchor="middle" font-size="10" font-weight="600" font-family="var(--mono)" fill="#10151c">${esc(sym(n.val))}</text><title>${esc(t(`leaf symbol ${sym(n.val)}`, `叶子符号 ${sym(n.val)}`))}</title></g>`);
        continue;
      }
      const r = res[n.id];
      const vcol = r.ok ? (r.cell.kind === 'q' ? '#1f5db8' : '#0f766e') : '#98a1ae';
      const vtxt = r.ok || st.reveal ? sym(n.val) : '?';
      const isRoot = n.id === 0;
      out.push(`<g class="nd op" data-id="${n.id}" tabindex="0" role="button" aria-label="${esc(`${opName(n.op)} → ${r.ok ? sym(n.val) : '?'}`)}">
        <rect class="bx" x="${x - OPW / 2}" y="${y - OPH / 2}" width="${OPW}" height="${OPH}" rx="${OPH / 2}" fill="#fff" stroke="${isRoot ? '#10151c' : '#9aa4b2'}" stroke-width="${isRoot ? 1.8 : 1.1}"/>
        <line x1="${x + 1}" y1="${y - OPH / 2 + 3}" x2="${x + 1}" y2="${y + OPH / 2 - 3}" stroke="#e4e7ec"/>
        <text x="${x - 11.5}" y="${y + 3.4}" text-anchor="middle" font-size="9.2" font-weight="700" font-family="var(--sans)" fill="#667080">${esc(opName(n.op))}</text>
        <text x="${x + 13.5}" y="${y + 3.6}" text-anchor="middle" font-size="10.2" font-weight="700" font-family="var(--mono)" fill="${vcol}" ${!r.ok && st.reveal ? 'font-style="italic" opacity="0.7"' : ''}>${esc(vtxt)}</text>
      </g>`);
    }
    // answer badge
    const rootN = nodes[0];
    const rx = xOf(rootN) + (rootN.kind === 'op' ? OPW / 2 : LFW / 2); const ry = yOf(rootN);
    const okRoot = res[0].ok;
    const ex = examples()[st.ex];
    const match = rootN.val === ex.y;
    out.push(`<path d="M${rx + 2},${ry} L${rx + 12},${ry}" stroke="#10151c" stroke-width="1.4"/><path d="M${rx + 9},${ry - 3.5} L${rx + 13},${ry} L${rx + 9},${ry + 3.5}" fill="none" stroke="#10151c" stroke-width="1.4"/>`);
    const bx = rx + 15;
    out.push(`<rect x="${bx}" y="${ry - 12}" width="${ansW - 6}" height="24" rx="6" fill="${okRoot ? '#10151c' : '#fff'}" stroke="#10151c" stroke-width="1.4" ${okRoot ? '' : 'stroke-dasharray="3 2"'}/><text x="${bx + (ansW - 6) / 2}" y="${ry + 4}" text-anchor="middle" font-size="11.5" font-weight="700" font-family="var(--mono)" fill="${okRoot ? '#fff' : '#667080'}">y=${esc(okRoot || st.reveal ? sym(rootN.val) : '?')}${okRoot && match ? ' ✓' : ''}</text>`);
    return `<svg class="fr-a2-tree" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="group" aria-label="${esc(t('Expression tree, leaves on the left flow into the root on the right', '表达式树：叶子在左，向右汇入根节点'))}">${out.join('')}</svg>`;
  }

  function infoHtml() {
    const res = resolve();
    const need = neededCells();
    const kn = need.filter((x) => known(x.op, x.r, x.c)).length;
    const readyAt = need.reduce((m, x) => { const k = P().info[x.op][x.r][x.c]; return Math.max(m, k ? k.q : 0); }, 0);
    const id = focusId();
    const n = lay.nodes[id];
    let eq = '';
    if (n && n.kind === 'op') {
      const [L, R] = n.kids.map((k) => lay.nodes[k]);
      const r = res[n.id];
      const lOk = res[L.id].ok; const rOk = res[R.id].ok;
      const sv = (node, ok) => (ok || st.reveal ? sym(node.val) : '?');
      const cls = r.ok ? (r.cell.kind === 'q' ? 'q' : 'd') : 'u';
      const cellInfo = P().info[n.op][L.val][R.val] || { q: '?' };
      const status = r.ok
        ? (r.cell.kind === 'q' ? t(`cell learned by direct query #${r.cell.q}`, `该格由第 ${r.cell.q} 次直接查询获得`) : t(`cell is a free Latin deduction (cascade of query #${r.cell.q})`, `该格为拉丁方免费推导（第 ${r.cell.q} 次查询的连锁）`))
        : !r.kidsOk ? t('operands not yet resolvable — the agent cannot even locate the cell', '操作数尚不可求 — 智能体还无法定位该格')
          : t(`cell unknown at q=${st.q}; becomes known at q=${cellInfo.q}`, `q=${st.q} 时该格未知；于 q=${cellInfo.q} 获得`);
      eq = `
        <div class="fr-a2-eq">${esc(opName(n.op))}<span class="o">(</span>${esc(sv(L, lOk))}<span class="o">, </span>${esc(sv(R, rOk))}<span class="o">) = </span><span class="${cls}">${esc(r.ok || st.reveal ? sym(n.val) : '?')}</span></div>
        <div class="fr-a2-meta">${t('table', '表')} <b>${esc(opName(n.op))}</b> · ${t('row', '行')} <b>${esc(sym(L.val))}</b> · ${t('col', '列')} <b>${esc(sym(R.val))}</b>${n.id === 0 ? ` · <b>${t('root', '根')}</b>` : ''}</div>
        <div class="fr-a2-meta">${status}</div>`;
    } else {
      eq = `<div class="fr-a2-meta">${t('Hover or click an operator node to locate its (op, row, col) cell.', '悬停或点击运算节点，定位其 (运算, 行, 列) 单元格。')}</div>`;
    }
    const ex = examples()[st.ex];
    const ok = res[0].ok;
    return `${eq}
      <div class="fr-a2-verdict">
        <span class="fr-a2-pill ${ok ? 'ok' : 'no'}">${ok ? t('✓ agent can evaluate', '✓ 智能体可求值') : t('✗ not yet evaluable', '✗ 暂不可求值')}</span>
        <span style="font:11.5px var(--mono);color:var(--muted)">${t('cells needed', '所需格')} <b style="color:var(--ink)">${kn}/${need.length}</b> · ${t('label', '标签')} y = <b style="color:var(--ink)">${esc(sym(ex.y))}</b></span>
        ${!ok && readyAt > st.q ? `<button type="button" class="fr-a2-link" data-act="jumpq" data-q="${readyAt}">${t(`jump to q=${readyAt}`, `跳至 q=${readyAt}`)}</button>` : ''}
      </div>`;
  }

  function applyTreeHighlight() {
    const svg = refs.tree && refs.tree.querySelector('svg');
    if (!svg) return;
    const fid = focusId();
    const inSub = new Set();
    const mark = (id) => { inSub.add(id); lay.nodes[id].kids.forEach(mark); };
    if (lay.nodes[fid]) mark(fid);
    svg.querySelectorAll('.nd').forEach((g) => {
      const id = +g.dataset.id;
      g.classList.toggle('foc', id === fid);
      g.classList.toggle('sub', id !== fid && inSub.has(id));
    });
    svg.querySelectorAll('path.e').forEach((p) => p.classList.toggle('sub', inSub.has(+p.dataset.p) && inSub.has(+p.dataset.k)));
  }

  // ---------------- Build / update ----------------
  const refs = {};
  function build() {
    const w = W();
    const exs = examples();
    if (st.ex >= exs.length) st.ex = 0;
    lay = layoutAst(exs[st.ex].ast, w.tables);
    if (!lay.nodes[st.sel] || lay.nodes[st.sel].kind !== 'op') st.sel = lay.nodes[0].kind === 'op' ? 0 : null;
    const ex = exs[st.ex];
    root.innerHTML = `
      <div class="wbar-dark">
        <div>
          <div class="wtitle">${t('Alien Algebra · Latin-square reconstruction', '外星代数 · 拉丁方还原')}</div>
          <div class="wsub">${t(`World ${st.w} · 8 nonce symbols · 4 hidden ops · ${P().total} active queries → 256 cells`, `世界 ${st.w} · 8 个无义符号 · 4 个隐藏运算 · ${P().total} 次主动查询 → 256 格`)}</div>
        </div>
        <div class="fr-a2-ctl">
          <span class="fr-a2-grp"><span class="fr-a2-glbl">${t('World', '世界')}</span><span class="wseg" role="group" aria-label="${t('World', '世界')}">
            ${worlds.map((_, i) => `<button type="button" class="wbtn" data-act="world" data-v="${i}" aria-pressed="${i === st.w}">${i}</button>`).join('')}
          </span></span>
          <button type="button" class="fr-a2-reveal" data-act="reveal" aria-pressed="${st.reveal}"><i></i>${t('Reveal Full Tables', '揭示完整运算表')}</button>
        </div>
      </div>
      <div class="fr-a2-body">
        <div class="fr-a2-left">
          <div data-r="prog"></div>
          <div class="fr-a2-tabs" data-r="tabs"></div>
          <div class="fr-a2-legend">
            <span><i style="background:#e6eaf0"></i>${t('unobserved', '未观测')}</span>
            <span><i style="background:var(--O)"></i>${t('directly queried', '直接查询')}</span>
            <span><i style="background:var(--peer)"></i>${t('free Latin deduction', '拉丁方免费推导')}</span>
            <span><i style="background:#fff;border:2px solid #10151c"></i>${t('newest query', '最新查询')}</span>
            <span><i style="background:#fff;border:1.5px dashed #667080"></i>${t('needed by expression', '表达式所需')}</span>
            <span><i style="background:#fff;border:2.5px solid var(--I)"></i>${t('inspected cell', '检视中')}</span>
          </div>
          <div class="fr-a2-note">${t('Every row and column of a Latin square is a permutation of the 8 symbols — once a line is pinned down, its remaining cells come for free.', '拉丁方的每行每列都是 8 个符号的置换——一旦某行或列被约束到唯一，剩余格即可免费推出。')}</div>
        </div>
        <div class="fr-a2-right">
          <div class="fr-a2-asth">
            <h4>${t('AST inspector', '语法树检视器')}</h4>
            <span class="wseg" role="group" aria-label="${t('Split', '数据划分')}">
              <button type="button" class="wbtn" data-act="split" data-v="train" aria-pressed="${st.split === 'train'}">${t('Train · depth 1–2', '训练 · 深度 1–2')}</button>
              <button type="button" class="wbtn" data-act="split" data-v="eval" aria-pressed="${st.split === 'eval'}">${t('OOD Eval · depth 4–5', 'OOD 评测 · 深度 4–5')}</button>
            </span>
          </div>
          <div class="fr-a2-asth">
            <span class="fr-a2-nav">
              <button type="button" class="wbtn-sm" data-act="ex" data-d="-1" aria-label="${t('Previous example', '上一个样例')}">‹</button>
              <span>${t('Ex', '样例')} ${st.ex + 1} / ${exs.length}</span>
              <button type="button" class="wbtn-sm" data-act="ex" data-d="1" aria-label="${t('Next example', '下一个样例')}">›</button>
            </span>
            <span class="fr-a2-dep ${ex.depth >= 3 ? 'ood' : ''}">${t('depth', '深度')} ${ex.depth} · ${lay.leaves} ${t('leaves', '叶')} · ${lay.nodes.length - lay.leaves} ${t('ops', '运算')}</span>
          </div>
          <div class="fr-a2-treebox" data-r="tree"></div>
          <div class="fr-a2-info" data-r="info" aria-live="polite"></div>
        </div>
      </div>
      <div class="wctrl">
        <button type="button" class="wbtn-sm primary" data-act="play" data-r="play"></button>
        <button type="button" class="wbtn-sm" data-act="step" data-d="-1" aria-label="${t('Previous query', '上一次查询')}">◀</button>
        <button type="button" class="wbtn-sm" data-act="step" data-d="1" aria-label="${t('Next query', '下一次查询')}">▶</button>
        <label style="flex:1 1 200px;min-width:0"><span>${t('Active query q', '主动查询 q')}</span><input type="range" data-r="slider" min="0" step="1" aria-label="${t('Active query index', '主动查询序号')}"></label>
        <span class="wseg" role="group" aria-label="${t('Playback speed', '播放速度')}">
          ${[1, 4].map((s) => `<button type="button" class="wbtn" data-act="speed" data-v="${s}" aria-pressed="${st.speed === s}">${s}×</button>`).join('')}
        </span>
        <span class="wstat teal" data-r="stat"></span>
      </div>
      ${benchStrip(ctx, spec)}`;
    for (const el of root.querySelectorAll('[data-r]')) refs[el.dataset.r] = el;
    refs.tree.innerHTML = treeSvg();
    updateAll();
  }

  function updateLeft() {
    refs.prog.innerHTML = progressHtml();
    refs.tabs.innerHTML = tablesHtml();
  }
  function updateAll() {
    if (!refs.tabs) return;
    updateLeft();
    refs.tree.innerHTML = treeSvg();
    applyTreeHighlight();
    refs.info.innerHTML = infoHtml();
    const p = P();
    refs.slider.max = String(p.total);
    refs.slider.value = String(st.q);
    refs.play.textContent = st.playing ? t('❚❚ Pause', '❚❚ 暂停') : st.q >= p.total ? t('↺ Replay', '↺ 重播') : t('▶ Play', '▶ 播放');
    refs.play.setAttribute('aria-pressed', String(st.playing));
    const D = p.cumD[st.q] || 0;
    refs.stat.innerHTML = `q <b>${st.q}</b>/${p.total} · <b>${st.q + D}</b>/256`;
  }
  // light refresh on hover: tables + info + highlight only (tree DOM kept stable under the pointer)
  function refreshFocus() {
    updateLeft();
    applyTreeHighlight();
    refs.info.innerHTML = infoHtml();
  }

  function onClick(ev) {
    const nd = ev.target.closest('.nd.op');
    if (nd && root.contains(nd)) { st.sel = +nd.dataset.id; st.hover = null; refreshFocus(); return; }
    const btn = ev.target.closest('[data-act]');
    if (!btn || !root.contains(btn)) return;
    const act = btn.dataset.act;
    if (act === 'world') { const v = +btn.dataset.v; if (v !== st.w) { stop(); st.w = v; st.q = Math.min(P().total, 60); st.ex = 0; st.sel = 0; build(); } }
    else if (act === 'reveal') { st.reveal = !st.reveal; updateAll(); btn.setAttribute('aria-pressed', String(st.reveal)); }
    else if (act === 'split') { const v = btn.dataset.v; if (v !== st.split) { st.split = v; st.ex = 0; st.sel = 0; st.hover = null; build(); } }
    else if (act === 'ex') { const n = examples().length; st.ex = (st.ex + (+btn.dataset.d) + n) % n; st.sel = 0; st.hover = null; build(); }
    else if (act === 'play') { if (st.playing) stop(); else play(); updateAll(); }
    else if (act === 'step') { stop(); setQ(st.q + (+btn.dataset.d)); }
    else if (act === 'speed') {
      st.speed = +btn.dataset.v;
      root.querySelectorAll('[data-act="speed"]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.v === st.speed)));
      if (st.playing) { stop(); play(); updateAll(); }
    } else if (act === 'jumpq') { stop(); setQ(+btn.dataset.q); }
  }
  function onOver(ev) {
    const nd = ev.target.closest('.nd.op');
    const id = nd && root.contains(nd) ? +nd.dataset.id : null;
    if (id === st.hover) return;
    st.hover = id;
    refreshFocus();
  }
  function onLeaveTree(ev) {
    if (refs.tree && refs.tree.contains(ev.relatedTarget)) return;
    if (st.hover == null) return;
    st.hover = null;
    refreshFocus();
  }
  function onInput(ev) {
    if (ev.target !== refs.slider) return;
    stop();
    setQ(+ev.target.value);
  }
  function onKey(ev) {
    const nd = ev.target.closest && ev.target.closest('.nd.op');
    if (nd && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); st.sel = +nd.dataset.id; refreshFocus(); return; }
    if (ev.target.tagName === 'INPUT') return;
    if (ev.key === 'ArrowRight') { ev.preventDefault(); stop(); setQ(st.q + 1); }
    else if (ev.key === 'ArrowLeft') { ev.preventDefault(); stop(); setQ(st.q - 1); }
  }
  function onFocusIn(ev) {
    const nd = ev.target.closest && ev.target.closest('.nd.op');
    if (nd && root.contains(nd)) { st.hover = +nd.dataset.id; refreshFocus(); }
  }
  function onFocusOut(ev) {
    const nd = ev.target.closest && ev.target.closest('.nd.op');
    if (nd && st.hover != null) { st.hover = null; refreshFocus(); }
  }
  root.addEventListener('click', onClick);
  root.addEventListener('mouseover', onOver);
  root.addEventListener('mouseout', onLeaveTree);
  root.addEventListener('input', onInput);
  root.addEventListener('keydown', onKey);
  root.addEventListener('focusin', onFocusIn);
  root.addEventListener('focusout', onFocusOut);
  const unLang = ctx.onLangChange(() => { if (!destroyed) build(); });

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    stop();
    if (typeof unLang === 'function') unLang();
    root.removeEventListener('click', onClick);
    root.removeEventListener('mouseover', onOver);
    root.removeEventListener('mouseout', onLeaveTree);
    root.removeEventListener('input', onInput);
    root.removeEventListener('keydown', onKey);
    root.removeEventListener('focusin', onFocusIn);
    root.removeEventListener('focusout', onFocusOut);
  }

  if (!worlds.length) {
    root.innerHTML = `<div class="demo-loading">${t('No A2 worlds in data.', '数据中没有 A2 世界。')}</div>`;
    return destroy;
  }
  build();
  return destroy;
}
