// FewRun · C2 Folded High-Dim Noisy Manifold — eigen-plane projection on a high-DPI canvas,
// quadratic / linear / MLP overlays, radial OOD shift strip, 64-channel sensor waveform.
// Zero dependencies. Scoped CSS prefix: .fr-c2-

const STYLE_ID = 'fr-style-c2';

const COL = {
  ink: '#1d272a', text: '#4a5356', muted: '#6b7275', faint: '#9aa19e', rule: '#e4e1d8', rule2: '#cfcbc0',
  O: '#7d3089', I: '#9a6400', peer: '#0f766e', err: '#c0392b', base: '#b6bdc8',
};
const CLS = [COL.O, COL.I];
const TRAIN_R = 2.5;
const SHELL = [2.6, 3.8];
const DOM = 4.15;

const CSS = `
.fr-c2-root { container-type: inline-size; }
.fr-c2-ctrls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }
.fr-c2-grp { display: inline-flex; align-items: center; gap: 7px; }
.fr-c2-glbl { font: 700 10px/1 var(--sans); letter-spacing: .08em; text-transform: uppercase; color: #8d97a5; }
.fr-c2-flipbtn.wbtn[aria-pressed="true"] { background: var(--err) !important; color: #fff !important; }
.fr-c2-body { display: grid; grid-template-columns: minmax(0, 1.18fr) minmax(0, 1fr); }
.fr-c2-plot { padding: 12px 14px 10px; min-width: 0; }
.fr-c2-side { padding: 14px 16px; border-left: 1px solid var(--rule); background: #ffffff; min-width: 0; display: flex; flex-direction: column; gap: 10px; }
.fr-c2-cwrap { position: relative; width: 100%; }
.fr-c2-cwrap canvas { display: block; width: 100%; cursor: crosshair; touch-action: manipulation; border-radius: 6px; }
.fr-c2-cwrap canvas:focus-visible { outline: 2px solid var(--O); outline-offset: 2px; }
.fr-c2-legend { display: flex; flex-wrap: wrap; gap: 4px 14px; margin-top: 6px; font: 11.5px/1.4 var(--sans); color: var(--muted); }
.fr-c2-legend span { display: inline-flex; align-items: center; gap: 5px; }
.fr-c2-legend svg { flex: none; }
.fr-c2-strip-h { display: flex; justify-content: space-between; gap: 8px; margin-top: 10px; font: 700 10.5px/1.2 var(--sans); letter-spacing: .05em; text-transform: uppercase; color: var(--muted); }
.fr-c2-strip-h span:last-child { text-transform: none; letter-spacing: 0; font-weight: 500; font-family: var(--mono); }
.fr-c2-strip svg { display: block; width: 100%; height: auto; }
.fr-c2-strip [data-sel] { cursor: pointer; }
.fr-c2-sh { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.fr-c2-st { font: 700 13px/1.3 var(--sans); color: var(--ink); }
.fr-c2-st .tag { display: inline-block; margin-left: 6px; font: 700 10px/1 var(--sans); letter-spacing: .06em; text-transform: uppercase; padding: 4px 6px; border-radius: 5px; vertical-align: 1px; }
.fr-c2-st .tag.train { background: var(--wash-o); color: var(--O); }
.fr-c2-st .tag.eval { background: var(--wash-i); color: var(--I); }
.fr-c2-nav { display: inline-flex; gap: 4px; }
.fr-c2-nav .wbtn-sm { min-height: 24px; padding: 3px 8px; font-variant-numeric: tabular-nums; }
.fr-c2-spark { border: 1px solid var(--rule); border-radius: 8px; background: #fff; padding: 6px 6px 2px; }
.fr-c2-spark svg { display: block; width: 100%; height: auto; }
.fr-c2-spark-cap { font: 11px/1.4 var(--sans); color: var(--muted); margin-top: 2px; padding: 0 2px 4px; }
.fr-c2-meta { display: grid; grid-template-columns: auto 1fr; gap: 5px 12px; margin: 0; font: 12.5px/1.35 var(--sans); }
.fr-c2-meta dt { color: var(--muted); }
.fr-c2-meta dd { margin: 0; color: var(--ink); font-family: var(--mono); font-size: 12px; font-variant-numeric: tabular-nums; display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; }
.fr-c2-dot { display: inline-block; width: 9px; height: 9px; border-radius: 50%; }
.fr-c2-chip { font: 700 10px/1 var(--sans); letter-spacing: .05em; text-transform: uppercase; padding: 3px 6px; border-radius: 4px; }
.fr-c2-chip.ok { background: var(--wash-p); color: var(--peer); }
.fr-c2-chip.bad { background: var(--wash-e); color: var(--err); }
.fr-c2-chip.flip { background: var(--err); color: #fff; }
.fr-c2-chip.in { background: var(--wash-o); color: var(--O); }
.fr-c2-chip.out { background: var(--wash-i); color: var(--I); }
.fr-c2-note { font: 12.5px/1.55 var(--sans); color: var(--text); border-left: 3px solid var(--I); padding: 6px 10px; background: var(--wash-i); border-radius: 0 6px 6px 0; margin-top: auto; }
.fr-c2-note b { color: var(--ink); }
@container (max-width: 720px) {
  .fr-c2-body { grid-template-columns: 1fr; }
  .fr-c2-side { border-left: 0; border-top: 1px solid var(--rule); }
}
`;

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
const pct = (x, d = 1) => `${(x * 100).toFixed(d)}%`;
const num = (x, d = 3) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(d);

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
  const hasFm = receipts.some((r) => r.solver_name.startsWith('qwen'));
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
    ${hasFm ? '' : `<span class="fr-bs-pill" style="color:var(--muted)">${t('no Qwen receipt yet', '暂无 Qwen 收据')}</span>`}
    <span style="margin-left:auto">${t('target', '目标')} ${target != null ? Number(target).toFixed(2) : '—'} · ${t('certified', '认证')} ${certs}/${receipts.length}</span>
  </div>`;
}

export function mountC2(container, data, ctx) {
  injectStyle();
  const t = ctx.t;
  const spec = data.spec || {};
  const worlds = data.worlds || [];
  const target = Number(spec.target_score ?? spec.target_threshold ?? 0.8);

  const state = { w: 0, overlay: 'bayes', split: 'both', flips: false, sel: { s: 'eval', i: 0 } };
  const cache = new Map();
  let canvas = null;
  let rafId = 0;
  let shadeCache = null;
  let geom = null;
  let ro = null;

  // ---------- per-world derived stats ----------
  function stats(wi) {
    if (cache.has(wi)) return cache.get(wi);
    const w = worlds[wi];
    const q = (p) => p.u * p.u * w.eig_pos + p.v * p.v * w.eig_neg;
    const all = [...w.train_points, ...w.eval_points];
    const agreePos = all.filter((p) => (q(p) > 0 ? 1 : 0) === p.clean).length / all.length;
    const posCls = agreePos >= 0.5 ? 1 : 0;
    const sliceAgree = Math.max(agreePos, 1 - agreePos);
    const ev = w.eval_points;
    const linOk = ev.filter((p) => p.lin_pred === p.y).length;
    const mlpOk = ev.filter((p) => p.mlp_pred === p.y).length;
    let M = 0.5;
    for (const p of all) for (const x of p.sensor64) M = Math.max(M, Math.abs(x));
    const n = w.train_points.length;
    const mean = new Array(64).fill(0);
    const sd = new Array(64).fill(0);
    for (const p of w.train_points) p.sensor64.forEach((x, k) => { mean[k] += x / n; });
    for (const p of w.train_points) p.sensor64.forEach((x, k) => { sd[k] += (x - mean[k]) ** 2 / Math.max(1, n - 1); });
    for (let k = 0; k < 64; k++) sd[k] = Math.sqrt(sd[k]);
    const s = {
      q, posCls, sliceAgree, linOk, mlpOk, nEval: ev.length, M: Math.ceil(M * 10) / 10, mean, sd,
      flipsTrain: w.train_points.filter((p) => p.flipped).length,
      flipsEval: ev.filter((p) => p.flipped).length,
    };
    cache.set(wi, s);
    return s;
  }

  const world = () => worlds[state.w];
  const ptsOf = (s) => (s === 'train' ? world().train_points : world().eval_points);
  const selPoint = () => ptsOf(state.sel.s)[state.sel.i];
  const splitVisible = (s) => state.split === 'both' || state.split === s;

  function visibleList() {
    const out = [];
    for (const s of ['train', 'eval']) if (splitVisible(s)) ptsOf(s).forEach((p, i) => out.push({ s, i, p }));
    return out;
  }

  function ensureSelVisible() {
    if (!splitVisible(state.sel.s)) state.sel = { s: state.split === 'train' ? 'train' : 'eval', i: 0 };
    if (!ptsOf(state.sel.s)[state.sel.i]) state.sel.i = 0;
  }

  // ---------- canvas ----------
  function computeGeom() {
    const wrap = canvas.parentElement;
    const W = Math.max(260, Math.round(wrap.clientWidth));
    const H = Math.round(Math.min(W * 0.94, 560));
    const pad = { l: 40, r: 12, t: 12, b: 38 };
    const unit = Math.min((W - pad.l - pad.r) / (2 * DOM), (H - pad.t - pad.b) / (2 * DOM));
    const cx = pad.l + (W - pad.l - pad.r) / 2;
    const cy = pad.t + (H - pad.t - pad.b) / 2;
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    return { W, H, pad, unit, cx, cy, dpr, X: (u) => cx + u * unit, Y: (v) => cy - v * unit };
  }

  function buildShade(g) {
    const w = world();
    const st = stats(state.w);
    const key = `${state.w}|${g.W}|${g.H}|${g.dpr}`;
    if (shadeCache && shadeCache.key === key) return shadeCache.cv;
    const cv = document.createElement('canvas');
    cv.width = Math.round(g.W * g.dpr);
    cv.height = Math.round(g.H * g.dpr);
    const c2 = cv.getContext('2d');
    const img = c2.createImageData(cv.width, cv.height);
    const d = img.data;
    const c0 = [31, 93, 184];
    const c1 = [200, 102, 26];
    const R2 = SHELL[1] ** 2;
    for (let py = 0; py < cv.height; py++) {
      const v = (g.cy - (py + 0.5) / g.dpr) / g.unit;
      for (let px = 0; px < cv.width; px++) {
        const u = ((px + 0.5) / g.dpr - g.cx) / g.unit;
        if (u * u + v * v > R2) continue;
        const qv = u * u * w.eig_pos + v * v * w.eig_neg;
        const cls = qv > 0 ? st.posCls : 1 - st.posCls;
        const c = cls ? c1 : c0;
        const o = (py * cv.width + px) * 4;
        d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 30;
      }
    }
    c2.putImageData(img, 0, 0);
    shadeCache = { key, cv };
    return cv;
  }

  function monoFont(px, weight = 500) {
    const fam = getComputedStyle(document.documentElement).getPropertyValue('--mono').trim() || 'ui-monospace, Menlo, monospace';
    return `${weight} ${px}px ${fam}`;
  }
  function sansFont(px, weight = 500) {
    const fam = getComputedStyle(document.documentElement).getPropertyValue('--sans').trim() || 'Helvetica, Arial, sans-serif';
    return `${weight} ${px}px ${fam}`;
  }

  function diamond(c, x, y, r) {
    c.beginPath();
    c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath();
  }

  function draw() {
    rafId = 0;
    if (!canvas || !canvas.isConnected) return;
    const g = computeGeom();
    geom = g;
    const bw = Math.round(g.W * g.dpr);
    const bh = Math.round(g.H * g.dpr);
    if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
    canvas.style.height = `${g.H}px`;
    const c = canvas.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, bw, bh);
    c.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
    const w = world();
    const st = stats(state.w);
    const ov = state.overlay;

    // plot frame
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, g.W, g.H);
    if (ov === 'bayes') {
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(buildShade(g), 0, 0);
      c.restore();
    }

    // grid + ticks
    c.lineWidth = 1;
    for (let k = -4; k <= 4; k++) {
      const x = Math.round(g.X(k)) + 0.5;
      const y = Math.round(g.Y(k)) + 0.5;
      c.strokeStyle = k === 0 ? 'rgba(16,21,28,0.28)' : 'rgba(16,21,28,0.06)';
      c.beginPath(); c.moveTo(x, g.Y(DOM)); c.lineTo(x, g.Y(-DOM)); c.stroke();
      c.beginPath(); c.moveTo(g.X(-DOM), y); c.lineTo(g.X(DOM), y); c.stroke();
    }
    c.fillStyle = COL.muted;
    c.font = monoFont(10);
    c.textAlign = 'center'; c.textBaseline = 'top';
    for (let k = -4; k <= 4; k++) c.fillText(k < 0 ? `−${-k}` : String(k), g.X(k), g.Y(-DOM) + 4);
    c.textAlign = 'right'; c.textBaseline = 'middle';
    for (let k = -4; k <= 4; k++) c.fillText(k < 0 ? `−${-k}` : String(k), g.X(-DOM) - 5, g.Y(k));
    c.fillStyle = COL.ink;
    c.font = sansFont(11, 600);
    c.textAlign = 'center'; c.textBaseline = 'bottom';
    c.fillText(`u  ·  ${t('top +eigvec', '最大正特征向量')}  (λ₊ = ${num(w.eig_pos)})`, g.X(0), g.H - 2);
    c.save();
    c.translate(11, g.Y(0)); c.rotate(-Math.PI / 2);
    c.textBaseline = 'middle';
    c.fillText(`v  ·  ${t('top −eigvec', '最大负特征向量')}  (λ₋ = ${num(w.eig_neg)})`, 0, 0);
    c.restore();

    // eval shell annulus + train ball
    c.beginPath();
    c.arc(g.cx, g.cy, SHELL[1] * g.unit, 0, Math.PI * 2);
    c.arc(g.cx, g.cy, SHELL[0] * g.unit, 0, Math.PI * 2, true);
    if (ov !== 'bayes') {
      c.fillStyle = 'rgba(201,138,23,0.055)';
      c.fill('evenodd');
    }
    c.setLineDash([3, 3]);
    c.lineWidth = 1;
    c.strokeStyle = 'rgba(201,138,23,0.65)';
    for (const r of SHELL) { c.beginPath(); c.arc(g.cx, g.cy, r * g.unit, 0, Math.PI * 2); c.stroke(); }
    c.setLineDash([5, 3]);
    c.lineWidth = 1.3;
    c.strokeStyle = 'rgba(125,48,137,0.8)';
    c.beginPath(); c.arc(g.cx, g.cy, TRAIN_R * g.unit, 0, Math.PI * 2); c.stroke();
    c.setLineDash([]);

    // quadratic contour u^2 λ+ + v^2 λ- = 0
    if (w.eig_pos * w.eig_neg < 0) {
      const k = Math.sqrt(Math.abs(w.eig_pos / w.eig_neg));
      const R = SHELL[1] + 0.2;
      c.lineWidth = ov === 'bayes' ? 1.8 : 1.1;
      c.strokeStyle = ov === 'bayes' ? COL.ink : 'rgba(16,21,28,0.35)';
      if (ov !== 'bayes') c.setLineDash([4, 4]);
      for (const s of [1, -1]) {
        const ang = Math.atan(k);
        const du = R * Math.cos(ang);
        const dv = R * Math.sin(ang) * s;
        c.beginPath(); c.moveTo(g.X(-du), g.Y(-dv)); c.lineTo(g.X(du), g.Y(dv)); c.stroke();
      }
      c.setLineDash([]);
      if (ov === 'bayes') {
        const ang = Math.atan(k);
        const lx = g.X(3.95 * Math.cos(ang));
        const ly = g.Y(3.95 * Math.sin(ang));
        c.font = monoFont(10.5, 600);
        c.fillStyle = COL.ink;
        c.textAlign = 'right'; c.textBaseline = 'bottom';
        c.fillText('u²λ₊ + v²λ₋ = 0', Math.min(lx, g.X(DOM) - 2), Math.max(ly - 3, g.Y(DOM) + 12));
      }
    }

    // ring annotations
    c.font = sansFont(10.5, 700);
    c.textBaseline = 'middle';
    const annot = (r, txt, color, angDeg) => {
      const a = (angDeg * Math.PI) / 180;
      const x = g.X(r * Math.cos(a));
      const y = g.Y(r * Math.sin(a));
      const tw = c.measureText(txt).width;
      c.fillStyle = 'rgba(255,255,255,0.92)';
      c.fillRect(x + 4, y - 8, tw + 8, 16);
      c.strokeStyle = color; c.lineWidth = 1;
      c.strokeRect(Math.round(x + 4) + 0.5, Math.round(y - 8) + 0.5, Math.round(tw + 8), 16);
      c.fillStyle = color;
      c.textAlign = 'left';
      c.fillText(txt, x + 8, y);
      c.beginPath(); c.arc(x, y, 2.2, 0, Math.PI * 2); c.fill();
    };
    annot(TRAIN_R, t('train ball ‖z‖ ≤ 2.5', '训练球 ‖z‖ ≤ 2.5'), COL.O, -112);
    annot(SHELL[1], t('OOD eval shell 2.6–3.8', 'OOD 评估壳 2.6–3.8'), COL.I, -128);

    // points
    const sel = state.sel;
    const showTrain = splitVisible('train');
    const showEval = splitVisible('eval');
    if (showTrain) {
      w.train_points.forEach((p) => {
        const x = g.X(p.u); const y = g.Y(p.v);
        c.beginPath(); c.arc(x, y, 3.6, 0, Math.PI * 2);
        c.fillStyle = CLS[p.y]; c.globalAlpha = 0.5; c.fill();
        c.globalAlpha = 1; c.lineWidth = 0.9; c.strokeStyle = CLS[p.y]; c.stroke();
      });
    }
    if (showEval) {
      w.eval_points.forEach((p) => {
        const x = g.X(p.u); const y = g.Y(p.v);
        diamond(c, x, y, 5.4);
        c.fillStyle = CLS[p.y]; c.fill();
        c.lineWidth = 1.1; c.strokeStyle = '#ffffff'; c.stroke();
      });
    }
    // error rings (linear / mlp)
    if ((ov === 'lin' || ov === 'mlp') && showEval) {
      const key = ov === 'lin' ? 'lin_pred' : 'mlp_pred';
      c.strokeStyle = COL.err; c.lineWidth = 1.6;
      w.eval_points.forEach((p) => {
        if (p[key] === p.y) return;
        const x = g.X(p.u); const y = g.Y(p.v);
        c.beginPath(); c.arc(x, y, 8.6, 0, Math.PI * 2); c.stroke();
        for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          c.beginPath();
          c.moveTo(x + dx * 4.6, y + dy * 4.6);
          c.lineTo(x + dx * 8.9, y + dy * 8.9);
          c.stroke();
        }
      });
    }
    // flipped label noise
    const sp = selPoint();
    const drawFlip = (p) => {
      const x = g.X(p.u); const y = g.Y(p.v);
      c.save();
      c.setLineDash([2, 2]); c.lineWidth = 1.5; c.strokeStyle = COL.err;
      c.beginPath(); c.arc(x, y, 11.5, 0, Math.PI * 2); c.stroke();
      c.restore();
    };
    for (const s of ['train', 'eval']) {
      if (!splitVisible(s)) continue;
      ptsOf(s).forEach((p) => { if (p.flipped && (state.flips || p === sp)) drawFlip(p); });
    }
    // selection
    if (sp && splitVisible(sel.s)) {
      const x = g.X(sp.u); const y = g.Y(sp.v);
      c.lineWidth = 2; c.strokeStyle = COL.ink;
      c.beginPath(); c.arc(x, y, 14, 0, Math.PI * 2); c.stroke();
      c.lineWidth = 1.2;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        c.beginPath(); c.moveTo(x + dx * 14, y + dy * 14); c.lineTo(x + dx * 20, y + dy * 20); c.stroke();
      }
    }
  }

  function schedule() {
    if (!rafId) rafId = requestAnimationFrame(draw);
  }

  function hit(ev) {
    if (!geom) return null;
    const r = canvas.getBoundingClientRect();
    const mx = ((ev.clientX - r.left) / r.width) * geom.W;
    const my = ((ev.clientY - r.top) / r.height) * geom.H;
    let best = null;
    let bd = 14 * 14;
    for (const it of visibleList()) {
      const dx = geom.X(it.p.u) - mx;
      const dy = geom.Y(it.p.v) - my;
      const d = dx * dx + dy * dy - (it.s === 'eval' ? 9 : 0);
      if (d < bd) { bd = d; best = it; }
    }
    return best;
  }

  function select(s, i) {
    if (state.sel.s === s && state.sel.i === i) return;
    state.sel = { s, i };
    renderSide();
    renderStrip();
    schedule();
  }

  // ---------- radial strip (‖z‖ 8-D) ----------
  function stripSvg() {
    const w = world();
    const W = 480; const H = 66; const l = 10; const r = 10;
    const lo = 0.5; const hi = 4.0;
    const X = (z) => l + ((z - lo) / (hi - lo)) * (W - l - r);
    const jit = (i, a, b) => a + (((i * 0.6180339887) % 1) * (b - a));
    const parts = [];
    parts.push(`<rect x="${X(lo)}" y="4" width="${X(TRAIN_R) - X(lo)}" height="46" fill="#f3e8f4"/>`);
    parts.push(`<rect x="${X(SHELL[0])}" y="4" width="${X(SHELL[1]) - X(SHELL[0])}" height="46" fill="#f8eedb"/>`);
    parts.push(`<line x1="${X(TRAIN_R)}" y1="2" x2="${X(TRAIN_R)}" y2="52" stroke="${COL.O}" stroke-dasharray="3 2"/>`);
    for (const z of SHELL) parts.push(`<line x1="${X(z)}" y1="2" x2="${X(z)}" y2="52" stroke="${COL.I}" stroke-dasharray="3 2"/>`);
    parts.push(`<line x1="${l}" y1="27" x2="${W - r}" y2="27" stroke="${COL.rule}"/>`);
    for (let z = 0.5; z <= 4.0001; z += 0.5) {
      parts.push(`<line x1="${X(z)}" y1="52" x2="${X(z)}" y2="55" stroke="${COL.rule2}"/><text x="${X(z)}" y="64" text-anchor="middle" font-size="9" fill="${COL.muted}" font-family="ui-monospace, Menlo, monospace">${z.toFixed(1)}</text>`);
    }
    const sel = state.sel;
    if (splitVisible('train')) {
      w.train_points.forEach((p, i) => {
        const on = sel.s === 'train' && sel.i === i;
        parts.push(`<circle data-sel="train:${i}" cx="${X(p.radius).toFixed(1)}" cy="${jit(i, 8, 24).toFixed(1)}" r="${on ? 4.2 : 2.6}" fill="${CLS[p.y]}" fill-opacity="${on ? 1 : 0.55}" ${on ? `stroke="${COL.ink}" stroke-width="1.6"` : ''}><title>train #${i + 1} · ‖z‖ = ${p.radius.toFixed(3)}</title></circle>`);
      });
    }
    if (splitVisible('eval')) {
      w.eval_points.forEach((p, i) => {
        const on = sel.s === 'eval' && sel.i === i;
        const x = X(p.radius); const y = jit(i + 7, 31, 47); const rr = on ? 5.2 : 3.6;
        parts.push(`<path data-sel="eval:${i}" d="M${x.toFixed(1)} ${(y - rr).toFixed(1)}L${(x + rr).toFixed(1)} ${y.toFixed(1)}L${x.toFixed(1)} ${(y + rr).toFixed(1)}L${(x - rr).toFixed(1)} ${y.toFixed(1)}Z" fill="${CLS[p.y]}" ${on ? `stroke="${COL.ink}" stroke-width="1.6"` : 'stroke="#fff" stroke-width=".6"'}><title>eval #${i + 1} · ‖z‖ = ${p.radius.toFixed(3)}</title></path>`);
      });
    }
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t('Latent norm of every point: train ball versus OOD eval shell', '每个点的潜变量范数：训练球与 OOD 评估壳'))}">${parts.join('')}</svg>`;
  }

  function renderStrip() {
    const el = container.querySelector('.fr-c2-strip');
    if (el) el.innerHTML = stripSvg();
  }

  // ---------- side panel ----------
  function sparkSvg(p) {
    const st = stats(state.w);
    const W = 340; const H = 132; const l = 34; const r = 4; const tp = 8; const b = 18;
    const M = st.M;
    const bw = (W - l - r) / 64;
    const Y = (x) => tp + ((M - x) / (2 * M)) * (H - tp - b);
    const parts = [];
    for (const yv of [-M, -M / 2, 0, M / 2, M]) {
      parts.push(`<line x1="${l}" x2="${W - r}" y1="${Y(yv).toFixed(1)}" y2="${Y(yv).toFixed(1)}" stroke="${yv === 0 ? COL.rule2 : COL.rule}" stroke-width="${yv === 0 ? 1 : 0.8}"/>`);
      parts.push(`<text x="${l - 4}" y="${(Y(yv) + 3).toFixed(1)}" text-anchor="end" font-size="8.5" fill="${COL.muted}" font-family="ui-monospace, Menlo, monospace">${yv === 0 ? '0' : (yv > 0 ? '+' : '−') + Math.abs(yv).toFixed(Math.abs(yv) < 1 ? 2 : 1)}</text>`);
    }
    let up = ''; let dn = '';
    for (let k = 0; k < 64; k++) {
      const x0 = l + k * bw; const x1 = x0 + bw;
      up += `${k ? 'L' : 'M'}${x0.toFixed(1)} ${Y(st.mean[k] + st.sd[k]).toFixed(1)}L${x1.toFixed(1)} ${Y(st.mean[k] + st.sd[k]).toFixed(1)}`;
      dn = `L${x1.toFixed(1)} ${Y(st.mean[k] - st.sd[k]).toFixed(1)}L${x0.toFixed(1)} ${Y(st.mean[k] - st.sd[k]).toFixed(1)}` + dn;
    }
    parts.push(`<path d="${up}${dn}Z" fill="${COL.base}" fill-opacity=".28"/>`);
    p.sensor64.forEach((x, k) => {
      const x0 = l + k * bw + 0.6;
      const y0 = Y(Math.max(0, x)); const y1 = Y(Math.min(0, x));
      parts.push(`<rect x="${x0.toFixed(2)}" y="${y0.toFixed(2)}" width="${(bw - 1.2).toFixed(2)}" height="${Math.max(0.8, y1 - y0).toFixed(2)}" fill="${COL.ink}" fill-opacity=".86"><title>ch ${k}: ${x.toFixed(2)}</title></rect>`);
    });
    let ml = '';
    for (let k = 0; k < 64; k++) ml += `${k ? 'L' : 'M'}${(l + (k + 0.5) * bw).toFixed(1)} ${Y(st.mean[k]).toFixed(1)}`;
    parts.push(`<path d="${ml}" fill="none" stroke="${COL.muted}" stroke-width=".9" stroke-dasharray="2 2"/>`);
    for (const k of [0, 16, 32, 48, 63]) parts.push(`<text x="${(l + (k + 0.5) * bw).toFixed(1)}" y="${H - 5}" text-anchor="middle" font-size="8.5" fill="${COL.muted}" font-family="ui-monospace, Menlo, monospace">${k}</text>`);
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t('64 sensor readings of the selected point', '所选点的 64 路传感器读数'))}">${parts.join('')}</svg>`;
  }

  function renderSide() {
    const el = container.querySelector('.fr-c2-side');
    if (!el) return;
    const p = selPoint();
    const st = stats(state.w);
    const isEval = state.sel.s === 'eval';
    const list = visibleList();
    const pos = list.findIndex((it) => it.s === state.sel.s && it.i === state.sel.i);
    const clsName = (y) => `<span class="fr-c2-dot" style="background:${CLS[y]}"></span>${y}`;
    const predRow = (key) => {
      if (!isEval) return `<span style="color:var(--faint)">— ${t('train point (no held-out pred.)', '训练点（无留出预测）')}</span>`;
      const ok = p[key] === p.y;
      return `${clsName(p[key])} <span class="fr-c2-chip ${ok ? 'ok' : 'bad'}">${ok ? t('correct', '正确') : t('wrong', '错误')}</span>`;
    };
    const qv = st.q(p);
    const sliceCls = qv > 0 ? st.posCls : 1 - st.posCls;
    const inBall = p.radius <= TRAIN_R;
    el.innerHTML = `
      <div class="fr-c2-sh">
        <span class="fr-c2-st">${isEval ? t('Eval', '评估') : t('Train', '训练')} #${state.sel.i + 1}<span class="tag ${state.sel.s}">${isEval ? t('OOD shell', 'OOD 壳') : t('train ball', '训练球')}</span></span>
        <span class="fr-c2-nav">
          <button type="button" class="wbtn-sm" data-act="prev" data-fkey="prev" aria-label="${t('Previous point', '上一个点')}">‹</button>
          <button type="button" class="wbtn-sm" data-act="next" data-fkey="next" aria-label="${t('Next point', '下一个点')}">›</button>
        </span>
      </div>
      <div class="fr-c2-spark">${sparkSvg(p)}
        <div class="fr-c2-spark-cap">${t('Bars: this point’s 64 raw channels. Grey band: train mean ± 1 sd per channel.', '柱：该点的 64 路原始通道。灰带：训练集逐通道均值 ± 1 标准差。')}</div>
      </div>
      <dl class="fr-c2-meta">
        <dt>${t('Split', '划分')}</dt><dd>${isEval ? t('eval (OOD)', '评估（OOD）') : t('train', '训练')} · ${pos + 1}/${list.length} ${t('visible', '可见')}</dd>
        <dt>${t('Radius ‖z‖ (8-D)', '半径 ‖z‖（8 维）')}</dt><dd>${p.radius.toFixed(3)} <span class="fr-c2-chip ${inBall ? 'in' : 'out'}">${inBall ? t('inside ball', '球内') : t('beyond ball', '球外')}</span></dd>
        <dt>(u, v)</dt><dd>(${num(p.u)}, ${num(p.v)})</dd>
        <dt>${t('True clean state', '真实无噪状态')}</dt><dd>${clsName(p.clean)}</dd>
        <dt>${t('Noisy label y', '含噪标签 y')}</dt><dd>${clsName(p.y)}${p.flipped ? ` <span class="fr-c2-chip flip">${t('8% noise flip', '8% 噪声翻转')}</span>` : ''}</dd>
        <dt>${t('Linear pred', '线性预测')}</dt><dd>${predRow('lin_pred')}</dd>
        <dt>${t('MLP (64,32) pred', 'MLP (64,32) 预测')}</dt><dd>${predRow('mlp_pred')}</dd>
        <dt>${t('2-D quad. slice', '2 维二次切片')}</dt><dd>${clsName(sliceCls)} <span class="fr-c2-chip ${sliceCls === p.clean ? 'ok' : 'bad'}">${sliceCls === p.clean ? t('= clean', '= 无噪') : t('≠ clean', '≠ 无噪')}</span></dd>
      </dl>
      <div class="fr-c2-note">${t('<b>64 anonymous floats, no words.</b> Nothing here maps to a token a language prior has seen; only the geometry of the 8-D fold carries the label.', '<b>64 个匿名浮点数，没有任何词。</b>这里没有语言先验见过的词元；只有 8 维折叠流形的几何承载标签。')}</div>`;
  }

  function ctrlStat() {
    const w = world();
    const st = stats(state.w);
    if (state.overlay === 'bayes') {
      return `${t('2-D slice u²λ₊ + v²λ₋ matches clean labels on', '二维切片 u²λ₊ + v²λ₋ 与无噪标签一致率')} <b>${pct(st.sliceAgree, 0)}</b> ${t('of plotted points — the full rule is 8-D + linear terms.', '（绘制点）——完整规则为 8 维 + 线性项。')}`;
    }
    const isLin = state.overlay === 'lin';
    const ok = isLin ? st.linOk : st.mlpOk;
    const rep = isLin ? w.lin_eval_acc : w.mlp_eval_acc;
    if (!splitVisible('eval')) return t('Predictions exist only for eval points — switch the filter to show ✗ rings.', '预测仅存在于评估点——切换筛选以显示 ✗ 环。');
    return `${isLin ? t('Linear', '线性') : 'MLP (64,32)'} ${t('eval acc', '评估准确率')} <b>${pct(rep)}</b> ${t('reported', '（报告值）')} · ${ok}/${st.nEval} ${t('plotted correct', '绘制点正确')} · <span style="color:var(--err)">${st.nEval - ok} ✗</span>`;
  }

  function legendHtml() {
    const sw = (inner) => `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">${inner}</svg>`;
    return `<div class="fr-c2-legend">
      <span>${sw(`<circle cx="8" cy="8" r="3.6" fill="${COL.O}" fill-opacity=".5" stroke="${COL.O}"/>`)}${t('train', '训练')} y=0</span>
      <span>${sw(`<circle cx="8" cy="8" r="3.6" fill="${COL.I}" fill-opacity=".5" stroke="${COL.I}"/>`)}${t('train', '训练')} y=1</span>
      <span>${sw(`<path d="M8 2.6L13.4 8L8 13.4L2.6 8Z" fill="${COL.O}"/>`)}${t('eval', '评估')} y=0</span>
      <span>${sw(`<path d="M8 2.6L13.4 8L8 13.4L2.6 8Z" fill="${COL.I}"/>`)}${t('eval', '评估')} y=1</span>
      <span>${sw(`<circle cx="8" cy="8" r="6" fill="none" stroke="${COL.err}" stroke-width="1.4"/><path d="M3 3L5 5M13 3L11 5M3 13L5 11M13 13L11 11" stroke="${COL.err}" stroke-width="1.4"/>`)}${t('model error', '模型错误')}</span>
      <span>${sw(`<circle cx="8" cy="8" r="6" fill="none" stroke="${COL.err}" stroke-width="1.4" stroke-dasharray="2 2"/>`)}${t('label flip', '标签翻转')}</span>
    </div>`;
  }

  function render() {
    const active = document.activeElement;
    const fkey = active && container.contains(active) ? active.getAttribute('data-fkey') : null;
    ensureSelVisible();
    const w = world();
    const st = stats(state.w);
    const seg = (act, items, cur) => items.map(([v, label]) => `<button type="button" class="wbtn" data-act="${act}" data-v="${v}" data-fkey="${act}-${v}" aria-pressed="${cur === v}">${label}</button>`).join('');
    container.innerHTML = `<div class="fr-c2-root">
      <div class="wbar-dark">
        <div>
          <div class="wtitle">${t('C2 · Folded High-Dim Noisy Manifold', 'C2 · 折叠高维含噪流形')}</div>
          <div class="wsub">${t('64-ch sensors on a folded 8-D manifold · label = sign of secret quadratic · 8% flips', '折叠 8 维流形上的 64 路传感器 · 标签 = 秘密二次型符号 · 8% 翻转')}</div>
        </div>
        <div class="fr-c2-ctrls">
          <span class="fr-c2-grp"><span class="fr-c2-glbl">${t('World', '世界')}</span><span class="wseg" role="group" aria-label="${t('World', '世界')}">${seg('world', worlds.map((_, i) => [String(i), String(i)]), String(state.w))}</span></span>
          <span class="fr-c2-grp"><span class="fr-c2-glbl">${t('Boundary', '边界')}</span><span class="wseg" role="group" aria-label="${t('Decision-boundary overlay', '决策边界叠加')}">${seg('overlay', [['bayes', t('Bayes Quadratic', '贝叶斯二次')], ['lin', t('Linear Baseline', '线性基线')], ['mlp', 'MLP (64,32)']], state.overlay)}</span></span>
          <span class="fr-c2-grp"><span class="fr-c2-glbl">${t('Points', '点集')}</span><span class="wseg" role="group" aria-label="${t('Point split filter', '点集筛选')}">${seg('split', [['both', t('Train Ball + Eval Shell', '训练球 + 评估壳')], ['train', t('Train Only', '仅训练')], ['eval', t('Eval Only', '仅评估')]], state.split)}</span></span>
          <span class="wseg"><button type="button" class="wbtn fr-c2-flipbtn" data-act="flips" data-fkey="flips" aria-pressed="${state.flips}">${t(`Flips (${st.flipsTrain + st.flipsEval})`, `翻转（${st.flipsTrain + st.flipsEval}）`)}</button></span>
        </div>
      </div>
      <div class="fr-c2-body">
        <div class="fr-c2-plot">
          <div class="fr-c2-cwrap"><canvas tabindex="0" data-fkey="canvas" role="img" aria-label="${esc(t(`World ${state.w}: ${w.train_points.length} train and ${w.eval_points.length} eval points projected onto the top eigen-plane. Hover or click to select; arrow keys step through points.`, `世界 ${state.w}：${w.train_points.length} 个训练点与 ${w.eval_points.length} 个评估点投影到主特征平面。悬停或点击选择；方向键逐点切换。`))}"></canvas></div>
          ${legendHtml()}
          <div class="fr-c2-strip-h"><span>${t('Radial OOD shift · ‖z‖ in 8-D', '径向 OOD 偏移 · 8 维 ‖z‖')}</span><span>${t('gap 2.5–2.6', '间隙 2.5–2.6')}</span></div>
          <div class="fr-c2-strip"></div>
        </div>
        <div class="fr-c2-side"></div>
      </div>
      <div class="wctrl">
        <span>${ctrlStat()}</span>
        <span class="wstat">${t('lin', '线性')} <b>${pct(w.lin_eval_acc)}</b> · MLP <b>${pct(w.mlp_eval_acc)}</b> · ${t('target', '目标')} ${target.toFixed(2)}</span>
      </div>
      ${benchStripHtml(ctx.receipts, t, spec)}
    </div>`;
    canvas = container.querySelector('canvas');
    canvas.addEventListener('pointermove', onPointer);
    canvas.addEventListener('pointerdown', onPointer);
    canvas.addEventListener('keydown', onCanvasKey);
    if (ro) { ro.disconnect(); ro.observe(canvas.parentElement); }
    renderStrip();
    renderSide();
    draw();
    if (fkey) container.querySelector(`[data-fkey="${fkey}"]`)?.focus();
  }

  function step(dir) {
    const list = visibleList();
    if (!list.length) return;
    let pos = list.findIndex((it) => it.s === state.sel.s && it.i === state.sel.i);
    pos = (pos + dir + list.length) % list.length;
    select(list[pos].s, list[pos].i);
  }

  function onPointer(ev) {
    const h = hit(ev);
    if (h) select(h.s, h.i);
  }
  function onCanvasKey(ev) {
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') { ev.preventDefault(); step(1); }
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') { ev.preventDefault(); step(-1); }
  }

  const onClick = (e) => {
    const s = e.target.closest('[data-sel]');
    if (s && container.contains(s)) {
      const [sp, si] = s.getAttribute('data-sel').split(':');
      select(sp, Number(si));
      return;
    }
    const el = e.target.closest('[data-act]');
    if (!el || !container.contains(el)) return;
    const a = el.getAttribute('data-act');
    const v = el.getAttribute('data-v');
    if (a === 'prev') { step(-1); return; }
    if (a === 'next') { step(1); return; }
    if (a === 'world') { const n = Number(v); if (n !== state.w) { state.w = n; state.sel = { s: state.split === 'train' ? 'train' : 'eval', i: 0 }; shadeCache = null; } }
    else if (a === 'overlay') state.overlay = v;
    else if (a === 'split') state.split = v;
    else if (a === 'flips') state.flips = !state.flips;
    else return;
    render();
  };
  const onOver = (e) => {
    const s = e.target.closest && e.target.closest('[data-sel]');
    if (s && container.contains(s)) {
      const [sp, si] = s.getAttribute('data-sel').split(':');
      select(sp, Number(si));
    }
  };
  const onResize = () => schedule();

  container.addEventListener('click', onClick);
  container.addEventListener('pointerover', onOver);
  window.addEventListener('resize', onResize);
  if (typeof ResizeObserver !== 'undefined') ro = new ResizeObserver(() => schedule());
  const unsub = ctx.onLangChange(() => render());
  render();

  return {
    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      if (ro) ro.disconnect();
      window.removeEventListener('resize', onResize);
      container.removeEventListener('click', onClick);
      container.removeEventListener('pointerover', onOver);
      if (typeof unsub === 'function') unsub();
      container.innerHTML = '';
      canvas = null;
    },
  };
}
