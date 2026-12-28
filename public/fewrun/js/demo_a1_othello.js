// FewRun · A1 Variant Othello — replay of oracle / random agents on a 6×6 board whose
// edge topology, capture axes and scoring objective are secretly mutated per world.
// Zero dependencies. Mount: mountA1(container, data, ctx) → returns destroy().

const STYLE_ID = 'fr-style-a1';
const N = 6;
const COLS = 'abcdef';
const CORNERS = [0, 5, 30, 35];
const XSQ = [7, 10, 25, 28];
const PLAY_MS = 950;

const CELL = 52;
const M = 46; // outer margin: coordinate labels + wrap ghost strip
const B = CELL * N;
const W = B + 2 * M;

const CSS = `
.fr-a1{container-type:inline-size;font-family:var(--sans);color:var(--ink)}
.fr-a1 .wbar-dark{align-items:flex-start}
.fr-a1-ctl{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center}
.fr-a1-glbl{font:700 10px/1 var(--sans);letter-spacing:.08em;text-transform:uppercase;color:#7f8a99;margin-right:2px}
.fr-a1-grp{display:inline-flex;align-items:center;gap:6px}
.fr-a1-reveal{display:inline-flex;align-items:center;gap:8px;font:600 12.5px/1 var(--sans);color:#e3e8ef;background:transparent;border:1px solid rgba(255,255,255,.28);border-radius:999px;padding:6px 12px 6px 8px;min-height:30px;cursor:pointer;transition:background .14s,border-color .14s}
.fr-a1-reveal:hover{border-color:#fff;color:#fff}
.fr-a1-reveal:focus-visible{outline:2px solid #fff;outline-offset:2px}
.fr-a1-reveal i{position:relative;width:26px;height:15px;border-radius:999px;background:rgba(255,255,255,.22);flex:none;transition:background .14s}
.fr-a1-reveal i::after{content:"";position:absolute;top:2px;left:2px;width:11px;height:11px;border-radius:50%;background:#fff;transition:transform .16s}
.fr-a1-reveal[aria-pressed="true"]{background:var(--I);border-color:var(--I);color:#fff}
.fr-a1-reveal[aria-pressed="true"] i{background:rgba(255,255,255,.35)}
.fr-a1-reveal[aria-pressed="true"] i::after{transform:translateX(11px)}
.fr-a1-body{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:0}
.fr-a1-left{padding:14px 16px 12px;border-right:1px solid var(--rule);min-width:0}
.fr-a1-side{padding:14px 16px 14px;display:flex;flex-direction:column;gap:12px;min-width:0;background:#ffffff}
.fr-a1-ribbon{display:flex;flex-wrap:wrap;gap:6px;min-height:28px;margin-bottom:8px}
.fr-a1-chip{display:inline-flex;align-items:center;gap:6px;padding:4px 9px;border-radius:7px;font:600 11.5px/1.25 var(--sans);background:var(--panel);border:1px solid var(--rule);color:var(--muted);font-variant-numeric:tabular-nums}
.fr-a1-chip.lock{border-style:dashed;color:var(--faint)}
.fr-a1-chip.lock b{color:var(--muted);font-family:var(--mono);font-weight:700}
.fr-a1-chip.teal{background:var(--wash-p);border-color:rgba(15,118,110,.3);color:var(--peer)}
.fr-a1-chip.ink{background:#fff;border-color:var(--rule-2);color:var(--ink)}
.fr-a1-chip.gold{background:#fbf4dc;border-color:#e2c766;color:#8a6a06}
.fr-a1-chip.err{background:var(--wash-e);border-color:rgba(192,57,43,.35);color:var(--err);letter-spacing:.04em}
.fr-a1-chip.cob{background:var(--wash-o);border-color:rgba(125,48,137,.3);color:var(--O)}
.fr-a1-chip svg{flex:none;display:block}
.fr-a1-chip code{font:700 11px/1 var(--mono);background:#fff;border:1px solid var(--rule);padding:1px 4px;border-radius:4px;color:var(--ink)}
.fr-a1-boardwrap{max-width:440px;margin:0 auto}
.fr-a1-board{display:block;width:100%;height:auto;user-select:none}
.fr-a1-board .cellhit{cursor:default}
.fr-a1-legend{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 12px;margin-top:6px;font:11.5px/1.3 var(--sans);color:var(--muted)}
.fr-a1-legend span{display:inline-flex;align-items:center;gap:5px}
.fr-a1-legend svg{display:block;flex:none}
.fr-a1-card{border:1px solid var(--rule);border-radius:10px;background:#fff;padding:10px 12px}
.fr-a1-h{font:700 10.5px/1.2 var(--sans);letter-spacing:.07em;text-transform:uppercase;color:var(--muted);margin:0 0 8px;display:flex;justify-content:space-between;align-items:center;gap:8px}
.fr-a1-h em{font-style:normal;font-family:var(--mono);letter-spacing:0;text-transform:none;color:var(--faint);font-weight:600}
.fr-a1-srow{display:grid;grid-template-columns:14px minmax(0,1fr) auto;gap:8px;align-items:center;font-size:12.5px;padding:2px 0}
.fr-a1-srow .dot{width:12px;height:12px;border-radius:50%}
.fr-a1-srow .num{font:700 20px/1.1 var(--mono);font-variant-numeric:tabular-nums}
.fr-a1-srow .who{color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fr-a1-srow .who small{color:var(--faint);font-size:11px}
.fr-a1-split{display:flex;height:7px;border-radius:4px;overflow:hidden;background:var(--rule);margin:7px 0 8px}
.fr-a1-split i{display:block;height:100%;transition:width .3s}
.fr-a1-obj{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding-top:8px;border-top:1px dashed var(--rule-2);font-size:12px;color:var(--muted)}
.fr-a1-obj b{font:700 15px/1 var(--mono);font-variant-numeric:tabular-nums}
.fr-a1-obj .pos{color:var(--O)} .fr-a1-obj .neg{color:var(--I)} .fr-a1-obj .zero{color:var(--muted)}
.fr-a1-objnote{font:11px/1.45 var(--mono);color:var(--faint);margin-top:4px;font-variant-numeric:tabular-nums}
.fr-a1-ply{display:grid;gap:5px;font-size:12.5px}
.fr-a1-ply div{display:flex;align-items:center;gap:7px}
.fr-a1-ply .mv{font:700 12px/1 var(--mono);color:var(--ink);background:var(--panel);border-radius:4px;padding:3px 5px}
.fr-a1-ply .fl{font:600 11.5px/1 var(--mono);color:var(--muted)}
.fr-a1-log{position:relative;max-height:172px;overflow-y:auto;border:1px solid var(--rule);border-radius:8px;scrollbar-width:thin;background:#fff}
.fr-a1-logrow{display:grid;grid-template-columns:30px minmax(0,1fr) minmax(0,1fr);gap:6px;align-items:center;width:100%;padding:4px 8px;border:0;border-bottom:1px solid var(--rule);background:transparent;font:12px/1.3 var(--mono);color:var(--text);text-align:left;cursor:pointer;font-variant-numeric:tabular-nums}
.fr-a1-logrow:last-child{border-bottom:0}
.fr-a1-logrow:hover{background:#f6f8fb}
.fr-a1-logrow:focus-visible{outline:2px solid var(--O);outline-offset:-2px}
.fr-a1-logrow.is-cur{background:var(--wash-o);box-shadow:inset 3px 0 0 var(--O)}
.fr-a1-logrow.is-fut{color:var(--faint)}
.fr-a1-logrow .tn{color:var(--faint);font-size:11px}
.fr-a1-logrow .a{color:var(--O);font-weight:700}
.fr-a1-logrow .o{color:var(--I);font-weight:700}
.fr-a1-logrow.is-fut .a,.fr-a1-logrow.is-fut .o{color:var(--faint);font-weight:500}
.fr-a1-logrow small{color:var(--faint);font-size:10.5px;margin-left:3px}
.fr-a1-out{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.fr-a1-ob{border:1px solid var(--rule);border-radius:8px;padding:7px 9px;font-size:11.5px;color:var(--muted);opacity:.62;transition:opacity .15s}
.fr-a1-ob.cur{opacity:1;border-color:var(--ink)}
.fr-a1-ob b{display:block;font:700 15px/1.2 var(--mono);margin-top:3px;letter-spacing:.03em}
.fr-a1-ob b.win{color:var(--O)} .fr-a1-ob b.draw{color:var(--muted)} .fr-a1-ob b.loss{color:var(--err)}
.fr-a1-ob span.pend{font:600 10.5px/1 var(--sans);color:var(--faint);text-transform:uppercase;letter-spacing:.05em}
.fr-a1 .wctrl input[type="range"]{flex:1 1 160px;min-width:120px;width:auto}
.fr-a1 .wctrl .wbtn-sm{min-width:34px}
.fr-a1 .wctrl label span{white-space:nowrap}
.fr-a1-kbd{font:11px var(--sans);color:var(--faint)}
@keyframes fr-a1-pulse{0%{transform:scale(.86);opacity:.95}100%{transform:scale(1.32);opacity:0}}
.fr-a1-pulse{transform-box:fill-box;transform-origin:center;animation:fr-a1-pulse 1.5s ease-out infinite}
@keyframes fr-a1-flip{0%{transform:scaleX(1)}50%{transform:scaleX(.06)}100%{transform:scaleX(1)}}
.fr-a1-flipin{transform-box:fill-box;transform-origin:center;animation:fr-a1-flip .46s ease-in-out}
@keyframes fr-a1-drop{0%{transform:scale(.35);opacity:0}70%{transform:scale(1.08);opacity:1}100%{transform:scale(1)}}
.fr-a1-drop{transform-box:fill-box;transform-origin:center;animation:fr-a1-drop .36s ease-out}
@media (prefers-reduced-motion:reduce){.fr-a1-pulse,.fr-a1-flipin,.fr-a1-drop{animation:none}}
@container (max-width:740px){
  .fr-a1-body{grid-template-columns:1fr}
  .fr-a1-left{border-right:0;border-bottom:1px solid var(--rule)}
  .fr-a1-kbd{display:none}
}
@container (max-width:420px){.fr-a1-out{grid-template-columns:1fr}}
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
const sqName = (i) => (i == null || i < 0 ? null : `${COLS[i % N]}${Math.floor(i / N) + 1}`);
const signed = (v) => (v > 0 ? `+${v}` : v < 0 ? `−${Math.abs(v)}` : '0');

// ---- Real-data rule normalisation (exported JSON uses the generator's own vocabulary) ----
function normRules(r = {}) {
  const sm = String(r.scoring_mode || 'standard').toLowerCase();
  const scoring = sm.startsWith('mis') ? 'misere' : sm.startsWith('corner') ? 'corners' : 'standard';
  const fa = String(r.flip_axes || 'all').toLowerCase();
  let axes = 'all8';
  if (fa.includes('even')) axes = 'alt'; // all 8 on even turns, orthogonal 4 on odd turns
  else if (fa.startsWith('ortho')) axes = 'ortho4';
  else if (fa.startsWith('diag')) axes = 'diag4';
  const sm2 = Array.isArray(r.symbol_map) ? r.symbol_map.map(String) : [];
  // Board tokens are [".", *symbol_map] indexed by cell value (1 → self, −1 → last → opponent).
  const glyphs = sm2.length >= 3 ? { self: sm2[1], opp: sm2[2] } : { self: sm2[0] ?? '?', opp: sm2[1] ?? '?' };
  return { scoring, axes, wrap: !!r.wrap_edges, glyphs, raw: r };
}
function axesAt(rules, ply) {
  if (rules.axes === 'alt') return Math.floor(ply / 2) % 2 === 0 ? 'all8' : 'ortho4';
  return rules.axes;
}

function counts(grid) {
  let a = 0; let o = 0;
  for (const row of grid) for (const v of row) { if (v === 1) a += 1; else if (v === -1) o += 1; }
  return { a, o, e: N * N - a - o };
}
function cellVal(grid, i) { return grid[Math.floor(i / N)][i % N]; }
function objective(rules, grid) {
  const { a, o } = counts(grid);
  const diff = a - o;
  if (rules.scoring === 'misere') return { margin: -diff, diff, cd: 0, xd: 0 };
  if (rules.scoring === 'corners') {
    let cd = 0; let xd = 0;
    for (const i of CORNERS) cd += cellVal(grid, i);
    for (const i of XSQ) xd += cellVal(grid, i);
    return { margin: diff + 3 * cd - 3 * xd, diff, cd, xd };
  }
  return { margin: diff, diff, cd: 0, xd: 0 };
}
function frameDiff(frames, t) {
  const cur = frames[t].grid;
  const prev = t > 0 ? frames[t - 1].grid : null;
  const toA = new Set(); const toO = new Set(); const placed = new Set();
  for (let i = 0; i < N * N; i += 1) {
    const v = cellVal(cur, i);
    if (!prev) continue;
    const p = cellVal(prev, i);
    if (p === -1 && v === 1) toA.add(i);
    else if (p === 1 && v === -1) toO.add(i);
    else if (p === 0 && v !== 0) placed.add(i);
  }
  if (!prev && frames[t].last_opp_action >= 0) placed.add(frames[t].last_opp_action);
  return { toA, toO, placed };
}
function outcome(score) {
  if (score == null) return null;
  if (score >= 0.75) return 'win';
  if (score <= 0.25) return 'loss';
  return 'draw';
}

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

// ---- Small inline SVG glyphs ----
function compassSvg(active, size = 30) {
  const c = size / 2; const R = size / 2 - 3;
  const dirs = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
  const lines = dirs.map(([dx, dy]) => {
    const diag = dx !== 0 && dy !== 0;
    const on = active === 'all8' || (active === 'ortho4' && !diag) || (active === 'diag4' && diag);
    const k = diag ? Math.SQRT1_2 : 1;
    const x2 = c + dx * k * R; const y2 = c + dy * k * R;
    return `<line x1="${c}" y1="${c}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="${on ? '#7d3089' : '#cfcbc0'}" stroke-width="${on ? 2 : 1.2}" ${on ? '' : 'stroke-dasharray="1.6 1.8"'} stroke-linecap="round"/>${on ? `<circle cx="${x2.toFixed(2)}" cy="${y2.toFixed(2)}" r="1.9" fill="#7d3089"/>` : ''}`;
  }).join('');
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">${lines}<circle cx="${c}" cy="${c}" r="2.6" fill="#1d272a"/></svg>`;
}
function discSvg(fill, stroke, size = 13) {
  const c = size / 2;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${c}" cy="${c}" r="${c - 1}" fill="${fill}" stroke="${stroke}" stroke-width="1"/></svg>`;
}

export function mountA1(container, data, ctx) {
  injectStyle();
  const t = ctx.t;
  const spec = data.spec || {};
  const worlds = Array.isArray(data.worlds) ? data.worlds : [];

  const st = { w: 0, agent: 'oracle', reveal: false, f: 0, playing: false, animFwd: false };
  let timer = null;
  let destroyed = false;

  const root = document.createElement('div');
  root.className = 'fr-a1';
  container.innerHTML = '';
  container.appendChild(root);

  const world = () => worlds[st.w];
  const rules = () => normRules(world().rules);
  const frames = () => world().games[st.agent] || [];

  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
    st.playing = false;
  }
  function play() {
    if (frames().length < 2) return;
    if (st.f >= frames().length - 1) st.f = 0;
    st.playing = true;
    timer = setInterval(() => {
      if (destroyed || !root.isConnected) { destroy(); return; }
      if (st.f >= frames().length - 1) { stop(); update(); return; }
      go(st.f + 1);
    }, PLAY_MS);
  }
  function go(f) {
    const n = frames().length;
    const nf = Math.max(0, Math.min(n - 1, f));
    st.animFwd = nf === st.f + 1;
    st.f = nf;
    update();
  }

  // ---------------- Board SVG ----------------
  function boardSvg() {
    const R = rules();
    const fr = frames();
    const fm = fr[st.f];
    const grid = fm.grid;
    const { toA, toO, placed } = frameDiff(fr, st.f);
    const nextAct = !fm.done && fr[st.f + 1] ? fr[st.f + 1].action_taken : null;
    const legal = fm.done ? [] : (fm.legal_actions || []);
    const anim = st.animFwd;
    const out = [];
    const cx = (i) => M + (i % N) * CELL + CELL / 2;
    const cy = (i) => M + Math.floor(i / N) * CELL + CELL / 2;

    out.push(`<defs><marker id="fr-a1-arw" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0.6 L7.4,4 L0,7.4 z" fill="#0f766e"/></marker></defs>`);

    // coordinate labels
    for (let c = 0; c < N; c += 1) out.push(`<text x="${M + c * CELL + CELL / 2}" y="11" text-anchor="middle" font-size="10.5" font-family="var(--mono)" fill="#9aa19e">${COLS[c]}</text>`);
    for (let r = 0; r < N; r += 1) out.push(`<text x="8" y="${M + r * CELL + CELL / 2 + 3.5}" text-anchor="middle" font-size="10.5" font-family="var(--mono)" fill="#9aa19e">${r + 1}</text>`);

    // toroidal wrap overlay: ghost strips mirror the opposite edge + exit/enter arrows
    if (st.reveal && R.wrap) {
      const g0 = M - 30; const g1 = M + B + 6; const gw = 24;
      const strip = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="rgba(15,118,110,0.06)" stroke="#0f766e" stroke-opacity="0.55" stroke-dasharray="3 3"/>`;
      out.push('<g class="fr-a1-rule">');
      out.push(strip(g0, M, gw, B), strip(g1, M, gw, B), strip(M, g0, B, gw), strip(M, g1, B, gw));
      const ghost = (x, y, v) => (v === 0
        ? `<circle cx="${x}" cy="${y}" r="3" fill="none" stroke="#9aa19e" stroke-opacity="0.6" stroke-width="0.8"/>`
        : `<circle cx="${x}" cy="${y}" r="7" fill="${v === 1 ? '#7d3089' : '#9a6400'}" fill-opacity="0.42"/>`);
      for (let k = 0; k < N; k += 1) {
        const mid = M + k * CELL + CELL / 2;
        out.push(ghost(g0 + gw / 2, mid, grid[k][N - 1])); // left strip shows column f
        out.push(ghost(g1 + gw / 2, mid, grid[k][0])); // right strip shows column a
        out.push(ghost(mid, g0 + gw / 2, grid[N - 1][k])); // top strip shows row 6
        out.push(ghost(mid, g1 + gw / 2, grid[0][k])); // bottom strip shows row 1
      }
      // arrows sit on grid seams (between ghost discs): exit right → enter left, exit bottom → enter top
      const seam = M + 3 * CELL;
      const arr = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#0f766e" stroke-width="1.6" stroke-dasharray="3.5 2.5" marker-end="url(#fr-a1-arw)"/>`;
      out.push(arr(M + B - 6, seam, g1 + gw + 2, seam), arr(g0 - 2, seam, M + 6, seam));
      out.push(arr(seam, M + B - 6, seam, g1 + gw + 2), arr(seam, g0 - 2, seam, M + 6));
      for (const s of [M + CELL, M + 5 * CELL]) {
        out.push(arr(M + B - 6, s, g1 + gw + 2, s), arr(g0 - 2, s, M + 6, s));
        out.push(arr(s, M + B - 6, s, g1 + gw + 2), arr(s, g0 - 2, s, M + 6));
      }
      out.push('</g>');
    }

    // board frame + cells
    const walled = st.reveal && !R.wrap;
    out.push(`<rect x="${M - 1}" y="${M - 1}" width="${B + 2}" height="${B + 2}" rx="6" fill="#eef1f5" stroke="${walled ? '#1d272a' : '#9aa4b2'}" stroke-width="${walled ? 3 : 1.2}"/>`);
    for (let i = 0; i < N * N; i += 1) {
      const x = M + (i % N) * CELL; const y = M + Math.floor(i / N) * CELL;
      let fill = (Math.floor(i / N) + (i % N)) % 2 === 0 ? '#f6f8fa' : '#eef1f5';
      if (toA.has(i)) fill = 'rgba(125,48,137,0.17)';
      else if (toO.has(i)) fill = 'rgba(201,138,23,0.19)';
      out.push(`<rect class="cellhit" x="${x + 1}" y="${y + 1}" width="${CELL - 2}" height="${CELL - 2}" rx="4" fill="${fill}"><title>${sqName(i)}</title></rect>`);
    }
    if (st.reveal && R.wrap) {
      out.push(`<rect x="${M - 1}" y="${M - 1}" width="${B + 2}" height="${B + 2}" rx="6" fill="none" stroke="#0f766e" stroke-width="1.6" stroke-dasharray="6 4" class="fr-a1-rule"/>`);
    }

    // corner-weighted badges (behind discs so the disc stays readable, badge peeks top-right)
    const badges = [];
    if (st.reveal && R.scoring === 'corners') {
      for (const i of CORNERS) {
        const x = M + (i % N) * CELL + CELL - 10; const y = M + Math.floor(i / N) * CELL + 10;
        badges.push(`<g class="fr-a1-rule"><circle cx="${x}" cy="${y}" r="9" fill="#d4a017" stroke="#fff" stroke-width="1.5"/><text x="${x}" y="${y + 3.2}" text-anchor="middle" font-size="9" font-weight="700" font-family="var(--mono)" fill="#fff">+3</text><title>${t('Corner: +3 bonus per disc', '角格：每子额外 +3')}</title></g>`);
      }
      for (const i of XSQ) {
        const x = M + (i % N) * CELL + CELL - 10; const y = M + Math.floor(i / N) * CELL + 10;
        badges.push(`<g class="fr-a1-rule"><rect x="${x - 9}" y="${y - 6.5}" width="18" height="13" rx="3" fill="#fff" stroke="#c0392b" stroke-width="1.1"/><text x="${x}" y="${y + 3.1}" text-anchor="middle" font-size="8.5" font-weight="700" font-family="var(--mono)" fill="#c0392b">−3</text><title>${t('X-square: −3 penalty per disc', 'X 格：每子 −3 惩罚')}</title></g>`);
      }
    }

    // legal-move rings
    for (const i of legal) {
      if (i === nextAct) {
        out.push(`<circle cx="${cx(i)}" cy="${cy(i)}" r="10.5" fill="#f3e8f4" stroke="#7d3089" stroke-width="1.7"/><circle cx="${cx(i)}" cy="${cy(i)}" r="3" fill="#7d3089"/>`);
      } else {
        out.push(`<circle cx="${cx(i)}" cy="${cy(i)}" r="8.5" fill="none" stroke="#7d3089" stroke-opacity="0.6" stroke-width="1.3" stroke-dasharray="2.4 2.2"/>`);
      }
    }

    // discs
    for (let i = 0; i < N * N; i += 1) {
      const v = cellVal(grid, i);
      if (!v) continue;
      const isA = v === 1;
      const fill = isA ? '#7d3089' : '#9a6400';
      const stroke = isA ? '#5e2268' : '#7a4f00';
      const flipped = toA.has(i) || toO.has(i);
      const cls = anim && placed.has(i) ? 'fr-a1-drop' : anim && flipped ? 'fr-a1-flipin' : '';
      out.push(`<g class="${cls}"><circle cx="${cx(i)}" cy="${cy(i)}" r="19" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/><ellipse cx="${cx(i) - 6}" cy="${cy(i) - 7}" rx="7" ry="4.2" fill="#fff" fill-opacity="0.16"/>${flipped ? `<circle cx="${cx(i)}" cy="${cy(i)}" r="12.5" fill="none" stroke="#fff" stroke-opacity="0.85" stroke-width="1.4" stroke-dasharray="2.6 2.2"/>` : ''}<title>${sqName(i)} · ${isA ? t('agent', '智能体') : t('opponent', '对手')}${flipped ? t(' · flipped this ply', ' · 本回合被翻转') : ''}</title></g>`);
    }
    out.push(...badges);

    // last-move pulses
    const pulse = (i, col) => `<circle cx="${cx(i)}" cy="${cy(i)}" r="22.5" fill="none" stroke="${col}" stroke-width="2.4"/><circle class="fr-a1-pulse" cx="${cx(i)}" cy="${cy(i)}" r="22.5" fill="none" stroke="${col}" stroke-width="3"/>`;
    if (fm.action_taken != null && fm.action_taken >= 0) out.push(pulse(fm.action_taken, '#1d272a'));
    if (fm.last_opp_action != null && fm.last_opp_action >= 0) out.push(pulse(fm.last_opp_action, '#9a6400'));

    // misère stamp on the board
    if (st.reveal && R.scoring === 'misere') {
      out.push(`<g class="fr-a1-rule" transform="translate(${M + B - 4},${M + B - 4})"><rect x="-92" y="-22" width="92" height="22" rx="4" fill="#fff" stroke="#c0392b" stroke-width="1.6"/><text x="-46" y="-7" text-anchor="middle" font-size="10.5" font-weight="800" letter-spacing="0.08em" font-family="var(--sans)" fill="#c0392b">FEWEST WINS</text></g>`);
    }

    const label = t(`6 by 6 board at ply ${fm.ply}: agent ${counts(grid).a} discs, opponent ${counts(grid).o} discs`, `6×6 棋盘第 ${fm.ply} 手：智能体 ${counts(grid).a} 子，对手 ${counts(grid).o} 子`);
    return `<svg class="fr-a1-board" viewBox="0 0 ${W} ${W}" role="img" aria-label="${esc(label)}">${out.join('')}</svg>`;
  }

  // ---------------- Rule ribbon ----------------
  function ribbon() {
    const R = rules();
    const fm = frames()[st.f];
    if (!st.reveal) {
      return `
        <span class="fr-a1-chip lock">${t('Edges', '边界')} <b>???</b></span>
        <span class="fr-a1-chip lock">${t('Capture axes', '翻转方向')} <b>???</b></span>
        <span class="fr-a1-chip lock">${t('Objective', '胜负目标')} <b>???</b></span>
        <span class="fr-a1-chip lock">${t('Glyphs', '棋子符号')} <b>?/?</b></span>`;
    }
    const edge = R.wrap
      ? `<span class="fr-a1-chip teal fr-a1-rule">⟲ ${t('Toroidal — edges wrap', '环面 — 边界回绕')}</span>`
      : `<span class="fr-a1-chip ink fr-a1-rule">▣ ${t('Walled edges', '有界棋盘')}</span>`;
    const now = axesAt(R, fm.ply);
    const axName = (a) => (a === 'all8' ? t('all 8', '八向') : a === 'ortho4' ? t('ortho 4', '正交四向') : t('diag 4', '斜向四向'));
    const axText = R.axes === 'alt'
      ? `${t(`Turn ${fm.turn}`, `第 ${fm.turn} 轮`)}: <b>${axName(now)}</b> <span style="opacity:.75">(${t('even turns 8 · odd turns 4', '偶数轮八向 · 奇数轮四向')})</span>`
      : `<b>${axName(now)}</b>`;
    const axes = `<span class="fr-a1-chip cob fr-a1-rule">${compassSvg(now, 22)}${axText}</span>`;
    const obj = R.scoring === 'misere'
      ? `<span class="fr-a1-chip err fr-a1-rule">${t('MISÈRE · FEWEST WINS', '反棋 · 少子胜')}</span>`
      : R.scoring === 'corners'
        ? `<span class="fr-a1-chip gold fr-a1-rule">★ ${t('Corner-weighted · corners +3, X-squares −3', '角格加权 · 角 +3，X 格 −3')}</span>`
        : `<span class="fr-a1-chip ink fr-a1-rule">${t('Standard · most discs wins', '常规 · 多子胜')}</span>`;
    const gl = `<span class="fr-a1-chip ink fr-a1-rule">${t('Glyphs', '符号')} <code>${esc(R.glyphs.self)}</code>${t('self', '己方')} <code>${esc(R.glyphs.opp)}</code>${t('opp', '对手')}</span>`;
    return edge + axes + obj + gl;
  }

  function legend() {
    const ring = (dash, fillc) => `<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5.5" fill="${fillc}" stroke="#7d3089" stroke-width="1.3" ${dash ? 'stroke-dasharray="2 1.8"' : ''}/></svg>`;
    const sq = (c) => `<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><rect x="1" y="1" width="12" height="12" rx="3" fill="${c}"/></svg>`;
    const pr = (c) => `<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5.5" fill="none" stroke="${c}" stroke-width="2"/></svg>`;
    return `
      <span>${discSvg('#7d3089', '#5e2268')}${t('Agent (+1)', '智能体 (+1)')}</span>
      <span>${discSvg('#9a6400', '#7a4f00')}${t('Opponent (−1)', '对手 (−1)')}</span>
      <span>${ring(true, 'none')}${t('legal', '合法落点')}</span>
      <span>${ring(false, '#f3e8f4')}${t('agent’s next pick', '下一步选择')}</span>
      <span>${pr('#1d272a')}${t('agent last', '智能体上一手')}</span>
      <span>${pr('#9a6400')}${t('opp last', '对手上一手')}</span>
      <span>${sq('rgba(125,48,137,0.22)')}${sq('rgba(201,138,23,0.25)')}${t('flipped this ply', '本手翻转')}</span>`;
  }

  // ---------------- Side panel ----------------
  function side() {
    const R = rules();
    const fr = frames();
    const fm = fr[st.f];
    const { a, o, e } = counts(fm.grid);
    const ob = objective(R, fm.grid);
    const agentName = st.agent === 'oracle' ? t('Oracle agent', 'Oracle 智能体') : t('Random agent', '随机智能体');

    let objHtml;
    if (!st.reveal) {
      objHtml = `<div class="fr-a1-obj"><span>${t('Objective margin', '目标分差')}</span><b class="zero">🔒 ${t('hidden', '隐藏')}</b></div>`;
    } else {
      const cls = ob.margin > 0 ? 'pos' : ob.margin < 0 ? 'neg' : 'zero';
      const state = ob.margin > 0 ? t('agent ahead', '智能体领先') : ob.margin < 0 ? t('opponent ahead', '对手领先') : t('level', '持平');
      let note = '';
      if (R.scoring === 'misere') note = `${t('misère: margin = −(discs diff)', '反棋：分差 = −(子数差)')} = −(${signed(ob.diff)})`;
      else if (R.scoring === 'corners') note = `${t('discs', '子数')} ${signed(ob.diff)} + 3×${t('corners', '角')} ${signed(ob.cd)} − 3×X ${signed(ob.xd)}`;
      else note = `${t('discs diff', '子数差')} ${signed(ob.diff)}`;
      objHtml = `<div class="fr-a1-obj fr-a1-rule"><span>${t('Objective margin', '目标分差')} · ${state}</span><b class="${cls}">${signed(ob.margin)}</b></div><div class="fr-a1-objnote">${note}</div>`;
    }

    const { toA, toO } = frameDiff(fr, st.f);
    const act = fm.action_taken;
    const opp = fm.last_opp_action;
    const plyHtml = `
      <div class="fr-a1-ply">
        <div>${discSvg('#7d3089', '#5e2268', 12)}<span>${t('Agent', '智能体')}</span>${act == null ? `<span class="fl">${t('— (opponent opened)', '—（对手先手）')}</span>` : act < 0 ? `<span class="mv">${t('pass', '弃权')}</span>` : `<span class="mv">${sqName(act)}</span><span class="fl">⟲ ${toA.size}</span>`}</div>
        <div>${discSvg('#9a6400', '#7a4f00', 12)}<span>${t('Opponent', '对手')}</span>${opp == null || opp < 0 ? `<span class="mv">${fm.done ? t('— game over', '— 终局') : t('pass', '弃权')}</span>` : `<span class="mv">${sqName(opp)}</span>${st.f === 0 ? `<span class="fl">${t('opening', '开局')}</span>` : `<span class="fl">⟲ ${toO.size}</span>`}`}</div>
        <div style="color:var(--muted);font-size:11.5px">${fm.done ? t('No legal moves remain.', '双方均无合法落点。') : t(`${(fm.legal_actions || []).length} legal replies for the agent`, `智能体有 ${(fm.legal_actions || []).length} 个合法落点`)}</div>
      </div>`;

    const rows = fr.map((f, i) => {
      const d = frameDiff(fr, i);
      const aTxt = i === 0 ? '<span style="color:var(--faint)">—</span>' : f.action_taken < 0 ? `<span class="a">pass</span>` : `<span class="a">${sqName(f.action_taken)}</span><small>+${d.toA.size}</small>`;
      const oTxt = f.last_opp_action < 0 ? `<span style="color:var(--faint)">${f.done ? '■' : 'pass'}</span>` : `<span class="o">${sqName(f.last_opp_action)}</span>${i === 0 ? '' : `<small>+${d.toO.size}</small>`}`;
      const cls = i === st.f ? 'is-cur' : i > st.f ? 'is-fut' : '';
      return `<button type="button" class="fr-a1-logrow ${cls}" data-act="jump" data-f="${i}" aria-current="${i === st.f ? 'step' : 'false'}"><span class="tn">${String(i).padStart(2, '0')}</span><span>${aTxt}</span><span>${oTxt}</span></button>`;
    }).join('');

    const res = (k) => {
      const g = world().games[k] || [];
      const last = g[g.length - 1];
      const oc = outcome(last ? last.score : null);
      const shown = k !== st.agent || (fm.done);
      const label = oc === 'win' ? t('WIN', '胜') : oc === 'loss' ? t('LOSS', '负') : oc === 'draw' ? t('DRAW', '和') : '—';
      const name = k === 'oracle' ? 'Oracle' : t('Random', '随机');
      return `<div class="fr-a1-ob ${k === st.agent ? 'cur' : ''}">${name} ${t('vs minimax-2', '对 minimax-2')}${shown ? `<b class="${oc || ''}">${label} · ${last && last.score != null ? last.score.toFixed(1) : '—'}</b>` : `<b class="draw">…</b><span class="pend">${t('replay in progress', '回放进行中')}</span>`}</div>`;
    };

    return `
      <div class="fr-a1-card">
        <div class="fr-a1-h">${t('Live scoreboard', '实时计分')}<em>${t('ply', '手')} ${fm.ply} · ${t('turn', '轮')} ${fm.turn}</em></div>
        <div class="fr-a1-srow"><span class="dot" style="background:var(--O)"></span><span class="who">${agentName} <small>+1</small></span><span class="num" style="color:var(--O)">${a}</span></div>
        <div class="fr-a1-srow"><span class="dot" style="background:var(--I)"></span><span class="who">${t('Opponent', '对手')} <small>${t('noisy depth-2 minimax', '带噪深度 2 极小极大')}</small></span><span class="num" style="color:var(--I)">${o}</span></div>
        <div class="fr-a1-split" aria-hidden="true"><i style="width:${(a / 36) * 100}%;background:var(--O)"></i><i style="width:${(e / 36) * 100}%;background:transparent"></i><i style="width:${(o / 36) * 100}%;background:var(--I)"></i></div>
        ${objHtml}
      </div>
      <div class="fr-a1-card">
        <div class="fr-a1-h">${t('This ply', '本手')}<em>${st.f + 1}/${fr.length}</em></div>
        ${plyHtml}
      </div>
      <div>
        <div class="fr-a1-h">${t('Move log', '着法记录')}<em>${t('agent · opponent · +flips', '智能体 · 对手 · +翻子')}</em></div>
        <div class="fr-a1-log" data-r="log">${rows}</div>
      </div>
      <div>
        <div class="fr-a1-h">${t('Final outcome · this world', '本世界终局')}</div>
        <div class="fr-a1-out">${res('oracle')}${res('random')}</div>
      </div>`;
  }

  // ---------------- Build / update ----------------
  const refs = {};
  function build() {
    const w = world();
    root.innerHTML = `
      <div class="wbar-dark">
        <div>
          <div class="wtitle">${t('Variant Othello · hidden-rule replay', '变体黑白棋 · 隐藏规则回放')}</div>
          <div class="wsub">${t(`World ${st.w} · dev seed #${w.world_index} · 6×6 vs noisy depth-2 minimax`, `世界 ${st.w} · dev 种子 #${w.world_index} · 6×6 对阵带噪深度 2 极小极大`)}</div>
        </div>
        <div class="fr-a1-ctl">
          <span class="fr-a1-grp"><span class="fr-a1-glbl">${t('World', '世界')}</span><span class="wseg" role="group" aria-label="${t('World', '世界')}">
            ${worlds.map((_, i) => `<button type="button" class="wbtn" data-act="world" data-v="${i}" aria-pressed="${i === st.w}">${i}</button>`).join('')}
          </span></span>
          <span class="fr-a1-grp"><span class="fr-a1-glbl">${t('Agent', '智能体')}</span><span class="wseg" role="group" aria-label="${t('Agent', '智能体')}">
            <button type="button" class="wbtn" data-act="agent" data-v="oracle" aria-pressed="${st.agent === 'oracle'}">Oracle</button>
            <button type="button" class="wbtn" data-act="agent" data-v="random" aria-pressed="${st.agent === 'random'}">${t('Random', '随机')}</button>
          </span></span>
          <button type="button" class="fr-a1-reveal" data-act="reveal" aria-pressed="${st.reveal}"><i></i>${t('Reveal Hidden Rules', '揭示隐藏规则')}</button>
        </div>
      </div>
      <div class="fr-a1-body">
        <div class="fr-a1-left">
          <div class="fr-a1-ribbon" data-r="ribbon"></div>
          <div class="fr-a1-boardwrap" data-r="board"></div>
          <div class="fr-a1-legend">${legend()}</div>
        </div>
        <aside class="fr-a1-side" data-r="side" aria-live="polite"></aside>
      </div>
      <div class="wctrl">
        <button type="button" class="wbtn-sm primary" data-act="play" data-r="play"></button>
        <button type="button" class="wbtn-sm" data-act="prev" aria-label="${t('Previous ply', '上一手')}">◀</button>
        <button type="button" class="wbtn-sm" data-act="next" aria-label="${t('Next ply', '下一手')}">▶</button>
        <label style="flex:1 1 200px;min-width:0"><span>${t('Ply', '手数')}</span><input type="range" data-r="slider" min="0" step="1" aria-label="${t('Scrub through plies', '拖动浏览各手')}"></label>
        <span class="fr-a1-kbd">← → ${t('keys', '键')}</span>
        <span class="wstat" data-r="stat"></span>
      </div>
      ${benchStrip(ctx, spec)}`;
    for (const el of root.querySelectorAll('[data-r]')) refs[el.dataset.r] = el;
    update();
  }

  function update() {
    if (!refs.board) return;
    const fr = frames();
    const fm = fr[st.f];
    refs.ribbon.innerHTML = ribbon();
    refs.board.innerHTML = boardSvg();
    refs.side.innerHTML = side();
    refs.slider.max = String(fr.length - 1);
    refs.slider.value = String(st.f);
    refs.play.textContent = st.playing ? t('❚❚ Pause', '❚❚ 暂停') : st.f >= fr.length - 1 ? t('↺ Replay', '↺ 重播') : t('▶ Play', '▶ 播放');
    refs.play.setAttribute('aria-pressed', String(st.playing));
    const { a, o } = counts(fm.grid);
    const oc = fm.done ? outcome(fm.score) : null;
    refs.stat.className = `wstat${oc === 'loss' ? ' err' : ''}`;
    refs.stat.innerHTML = `${t('ply', '手')} <b>${fm.ply}</b> · ${t('discs', '子')} <b>${a}</b>–${o}${oc ? ` · <b>${oc === 'win' ? t('WIN', '胜') : oc === 'loss' ? t('LOSS', '负') : t('DRAW', '和')}</b>` : ''}`;
    const log = refs.side.querySelector('[data-r="log"]');
    const cur = log && log.querySelector('.is-cur');
    if (cur) log.scrollTop = Math.max(0, cur.offsetTop - log.clientHeight / 2 + cur.offsetHeight / 2);
    st.animFwd = false;
  }

  function onClick(ev) {
    const btn = ev.target.closest('[data-act]');
    if (!btn || !root.contains(btn)) return;
    const act = btn.dataset.act;
    if (act === 'world') { const v = +btn.dataset.v; if (v !== st.w) { stop(); st.w = v; st.f = 0; build(); } }
    else if (act === 'agent') { const v = btn.dataset.v; if (v !== st.agent) { stop(); st.agent = v; st.f = 0; build(); } }
    else if (act === 'reveal') { st.reveal = !st.reveal; build(); }
    else if (act === 'play') { if (st.playing) stop(); else play(); update(); }
    else if (act === 'prev') { stop(); go(st.f - 1); }
    else if (act === 'next') { stop(); go(st.f + 1); }
    else if (act === 'jump') { stop(); go(+btn.dataset.f); }
  }
  function onInput(ev) {
    if (ev.target !== refs.slider) return;
    stop();
    go(+ev.target.value);
  }
  function onKey(ev) {
    const tag = ev.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (ev.key === 'ArrowRight') { ev.preventDefault(); stop(); go(st.f + 1); }
    else if (ev.key === 'ArrowLeft') { ev.preventDefault(); stop(); go(st.f - 1); }
  }
  root.addEventListener('click', onClick);
  root.addEventListener('input', onInput);
  root.addEventListener('keydown', onKey);
  const unLang = ctx.onLangChange(() => { if (!destroyed) build(); });

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    stop();
    if (typeof unLang === 'function') unLang();
    root.removeEventListener('click', onClick);
    root.removeEventListener('input', onInput);
    root.removeEventListener('keydown', onKey);
  }

  if (!worlds.length) {
    root.innerHTML = `<div class="demo-loading">${t('No A1 worlds in data.', '数据中没有 A1 世界。')}</div>`;
    return destroy;
  }
  build();
  return destroy;
}
