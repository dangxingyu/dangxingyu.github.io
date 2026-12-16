// FewRun · C3 Noisy Compositional Glyph Machine — noisy 12×12 equation stage, 8 secret
// stroke prototypes with hidden Z_8 values, and the 8×8 unordered-pair holdout matrix.
// Zero dependencies. Scoped CSS prefix: .fr-c3-

const STYLE_ID = 'fr-style-c3';

const COL = {
  ink: '#10151c', muted: '#667080', faint: '#98a1ae', rule: '#e4e7ec', rule2: '#cdd3dc',
  O: '#1f5db8', I: '#c8661a', peer: '#0f766e', err: '#c0392b',
};

const CSS = `
.fr-c3-root { container-type: inline-size; }
.fr-c3-ctrls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }
.fr-c3-grp { display: inline-flex; align-items: center; gap: 7px; }
.fr-c3-glbl { font: 700 10px/1 var(--sans); letter-spacing: .08em; text-transform: uppercase; color: #8d97a5; }
.fr-c3-reveal.wbtn[aria-pressed="true"] { background: var(--I) !important; color: #fff !important; }
.fr-c3-top { display: grid; grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr); }
.fr-c3-bot { display: grid; grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr); border-top: 1px solid var(--rule); }
.fr-c3-pane { padding: 14px 16px 16px; min-width: 0; }
.fr-c3-pane + .fr-c3-pane { border-left: 1px solid var(--rule); }
.fr-c3-ph { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
.fr-c3-pt { font: 700 12.5px/1.3 var(--sans); color: var(--ink); }
.fr-c3-ps { font: 11.5px/1.35 var(--sans); color: var(--muted); }
.fr-c3-stage { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 12px 10px; padding: 16px 8px 12px; background: #fafbfc; border: 1px solid var(--rule); border-radius: 10px; }
.fr-c3-gl { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.fr-c3-gl canvas { display: block; border: 1.5px solid var(--ink); border-radius: 3px; image-rendering: pixelated; background: #fff; }
.fr-c3-root.rev .fr-c3-gl.g1 canvas { border-color: var(--O); box-shadow: 0 0 0 3px rgba(31,93,184,.18); }
.fr-c3-root.rev .fr-c3-gl.g2 canvas { border-color: var(--I); box-shadow: 0 0 0 3px rgba(200,102,26,.18); }
.fr-c3-gcap { font: 600 10.5px/1.3 var(--mono); color: var(--muted); text-align: center; font-variant-numeric: tabular-nums; }
.fr-c3-gcap b { color: var(--ink); }
.fr-c3-gcap .o { color: var(--O); } .fr-c3-gcap .i { color: var(--I); }
.fr-c3-op { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.fr-c3-opb { font: 800 17px/1 var(--mono); letter-spacing: .08em; color: #fff; background: var(--ink); padding: 9px 12px; border-radius: 8px; }
.fr-c3-opr { font: 700 10.5px/1.2 var(--sans); letter-spacing: .05em; color: var(--I); text-transform: uppercase; min-height: 13px; }
.fr-c3-eq { font: 600 24px/1 var(--mono); color: var(--ink); }
.fr-c3-ans { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.fr-c3-ansb { width: 64px; height: 64px; display: grid; place-items: center; border: 2px dashed var(--rule-2); border-radius: 10px; font: 700 30px/1 var(--mono); color: var(--faint); background: #fff; font-variant-numeric: tabular-nums; }
.fr-c3-root.rev .fr-c3-ansb { border: 2px solid var(--peer); color: var(--peer); background: var(--wash-p); }
.fr-c3-formula { margin-top: 12px; font: 600 13px/1.5 var(--mono); color: var(--ink); text-align: center; font-variant-numeric: tabular-nums; min-height: 20px; }
.fr-c3-formula .o { color: var(--O); } .fr-c3-formula .i { color: var(--I); } .fr-c3-formula .p { color: var(--peer); }
.fr-c3-formula.fog { color: var(--muted); font-family: var(--sans); font-weight: 500; font-size: 12.5px; }
.fr-c3-gal { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.fr-c3-pc { border: 1.5px solid var(--rule); border-radius: 8px; padding: 6px 6px 5px; display: flex; flex-direction: column; align-items: center; gap: 5px; background: #fff; transition: border-color .15s, box-shadow .15s; }
.fr-c3-pc canvas { display: block; image-rendering: pixelated; border-radius: 2px; }
.fr-c3-pc.g1 { border-color: var(--O); box-shadow: 0 0 0 2px rgba(31,93,184,.16); }
.fr-c3-pc.g2 { border-color: var(--I); box-shadow: 0 0 0 2px rgba(200,102,26,.16); }
.fr-c3-pc.g1.g2 { border-color: var(--ink); }
.fr-c3-pl { display: flex; justify-content: space-between; width: 100%; font: 600 10.5px/1 var(--mono); color: var(--muted); font-variant-numeric: tabular-nums; }
.fr-c3-pv { padding: 2px 5px; border-radius: 4px; background: var(--panel); color: var(--faint); }
.fr-c3-root.rev .fr-c3-pv { background: var(--wash-p); color: var(--peer); }
.fr-c3-pc.g1 .fr-c3-pv { background: var(--O) !important; color: #fff !important; }
.fr-c3-pc.g2 .fr-c3-pv { background: var(--I) !important; color: #fff !important; }
.fr-c3-mx svg { display: block; width: 100%; max-width: 420px; height: auto; margin: 0 auto; }
.fr-c3-mx [data-ex] { cursor: pointer; }
.fr-c3-mkey { display: flex; flex-wrap: wrap; gap: 4px 14px; justify-content: center; margin-top: 8px; font: 11.5px/1.4 var(--sans); color: var(--muted); }
.fr-c3-mkey span { display: inline-flex; align-items: center; gap: 5px; }
.fr-c3-mkey i { display: inline-block; width: 13px; height: 13px; border-radius: 3px; }
.fr-c3-kv { display: grid; grid-template-columns: 1fr auto; gap: 6px 12px; font: 12.5px/1.35 var(--sans); margin: 0 0 12px; }
.fr-c3-kv dt { color: var(--muted); }
.fr-c3-kv dd { margin: 0; text-align: right; font: 600 12.5px/1.35 var(--mono); color: var(--ink); font-variant-numeric: tabular-nums; }
.fr-c3-kv dd.ok { color: var(--peer); }
.fr-c3-big { font: 700 30px/1 var(--mono); color: var(--peer); font-variant-numeric: tabular-nums; }
.fr-c3-bigl { font: 600 11px/1.3 var(--sans); color: var(--muted); text-transform: uppercase; letter-spacing: .05em; margin-top: 4px; }
.fr-c3-proof { border: 1px solid rgba(15,118,110,.3); background: var(--wash-p); border-radius: 10px; padding: 12px 14px; margin-bottom: 12px; }
.fr-c3-act { font: 12.5px/1.55 var(--sans); color: var(--text); }
.fr-c3-act b { color: var(--ink); }
.fr-c3-act .o { color: var(--O); font-weight: 700; } .fr-c3-act .e { color: var(--err); font-weight: 700; }
.fr-c3-why { font: 12px/1.55 var(--sans); color: var(--muted); margin-top: 10px; }
@container (max-width: 720px) {
  .fr-c3-top, .fr-c3-bot { grid-template-columns: 1fr; }
  .fr-c3-pane + .fr-c3-pane { border-left: 0; border-top: 1px solid var(--rule); }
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
const mod8 = (x) => ((x % 8) + 8) % 8;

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

// Crisp pixel-grid renderer: integer device-pixel cell edges, optional hairline grid.
function drawMatrix(canvas, M, cellCss, opts = {}) {
  const n = M.length;
  const m = M[0].length;
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  const cssW = m * cellCss;
  const cssH = n * cellCss;
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  const bw = Math.round(cssW * dpr);
  const bh = Math.round(cssH * dpr);
  if (canvas.width !== bw) canvas.width = bw;
  if (canvas.height !== bh) canvas.height = bh;
  const c = canvas.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, bw, bh);
  const ink = opts.ink || [16, 21, 28];
  const ex = (j) => Math.round((j * bw) / m);
  const ey = (i) => Math.round((i * bh) / n);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < m; j++) {
      const v = Math.max(0, Math.min(1, Number(M[i][j]) || 0));
      if (v <= 0) continue;
      const r = Math.round(255 + (ink[0] - 255) * v);
      const g = Math.round(255 + (ink[1] - 255) * v);
      const b = Math.round(255 + (ink[2] - 255) * v);
      c.fillStyle = `rgb(${r},${g},${b})`;
      c.fillRect(ex(j), ey(i), ex(j + 1) - ex(j), ey(i + 1) - ey(i));
    }
  }
  if (opts.grid) {
    c.fillStyle = opts.gridColor || 'rgba(16,21,28,0.08)';
    const lw = Math.max(1, Math.round(dpr * 0.5));
    for (let j = 1; j < m; j++) c.fillRect(ex(j), 0, lw, bh);
    for (let i = 1; i < n; i++) c.fillRect(0, ey(i), bw, lw);
  }
}

export function mountC3(container, data, ctx) {
  injectStyle();
  const t = ctx.t;
  const spec = data.spec || {};
  const worlds = data.worlds || [];
  const floor = Number(spec.random_floor ?? 0.125);

  const state = { w: 0, e: 0, reveal: false };

  const world = () => worlds[state.w];
  const ex = () => world().eval_examples[state.e];
  const opSym = (op) => (op === 'ADD' ? '+' : '−');
  const apply = (op, a, b) => mod8(op === 'ADD' ? a + b : a - b);

  function matrixStats(H) {
    let held = 0; let unordered = 0; let leak = 0; let diagHeld = 0;
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        if (!H[i][j]) continue;
        held++;
        if (i === j) diagHeld++;
        if (i < j) unordered++;
        if (!H[j][i]) leak++;
      }
    }
    return { held, train: 64 - held, unordered, leak, diagHeld };
  }

  function stageHtml(w, e) {
    const v = w.values;
    const cap = (which, g, cls) => (state.reveal
      ? `<b>glyph_${which}</b> ≈ <span class="${cls}">P${g}</span> · v = <span class="${cls}">${v[g]}</span>`
      : `<b>glyph_${which}</b> · 12×12 · ${t('noisy', '含噪')}`);
    const opName = esc(e.op_name);
    const formula = state.reveal
      ? `<span class="o">P${e.g1}</span> ${opName} <span class="i">P${e.g2}</span> = (<span class="o">${e.v1}</span> ${opSym(e.op_true)} <span class="i">${e.v2}</span>) mod 8 = <span class="p">${e.y}</span>`
      : t(`Agent view: two noisy bitmaps and the nonce word “${opName}”. Which prototypes? Which operation?`, `智能体视角：两张含噪位图与生造词“${opName}”。是哪两个原型？哪种运算？`);
    return `<div class="fr-c3-ph"><span class="fr-c3-pt">${t('Live noisy equation', '实时含噪算式')}</span><span class="fr-c3-ps">${t('Gaussian ink noise + translation jitter', '高斯墨迹噪声 + 平移抖动')}</span></div>
      <div class="fr-c3-stage">
        <div class="fr-c3-gl g1"><canvas data-g="a" role="img" aria-label="glyph_a 12×12"></canvas><div class="fr-c3-gcap">${cap('a', e.g1, 'o')}</div></div>
        <div class="fr-c3-op"><div class="fr-c3-opb">${opName}</div><div class="fr-c3-opr">${state.reveal ? `= ${e.op_true} (${opSym(e.op_true)})` : '&nbsp;'}</div></div>
        <div class="fr-c3-gl g2"><canvas data-g="b" role="img" aria-label="glyph_b 12×12"></canvas><div class="fr-c3-gcap">${cap('b', e.g2, 'i')}</div></div>
        <div class="fr-c3-eq">=</div>
        <div class="fr-c3-ans"><div class="fr-c3-ansb" aria-label="${t('answer', '答案')}">${state.reveal ? e.y : '?'}</div><div class="fr-c3-gcap">y (mod 8)</div></div>
      </div>
      <div class="fr-c3-formula ${state.reveal ? '' : 'fog'}">${formula}</div>`;
  }

  function galleryHtml(w, e) {
    const cards = w.prototypes.map((_, k) => {
      const c1 = state.reveal && k === e.g1 ? 'g1' : '';
      const c2 = state.reveal && k === e.g2 ? 'g2' : '';
      return `<div class="fr-c3-pc ${c1} ${c2}">
        <canvas data-p="${k}" role="img" aria-label="${t('Prototype', '原型')} P${k}"></canvas>
        <div class="fr-c3-pl"><span>P${k}</span><span class="fr-c3-pv">v=${state.reveal ? w.values[k] : '?'}</span></div>
      </div>`;
    }).join('');
    const ops = state.reveal
      ? `${esc(w.op_names.ADD)} = ADD · ${esc(w.op_names.SUB)} = SUB`
      : `${esc(w.op_names.ADD)} · ${esc(w.op_names.SUB)} = ?`;
    return `<div class="fr-c3-ph"><span class="fr-c3-pt">${t('8 secret stroke prototypes · 10×10', '8 个秘密笔画原型 · 10×10')}</span><span class="fr-c3-ps">${ops}</span></div>
      <div class="fr-c3-gal">${cards}</div>
      <div class="fr-c3-why">${state.reveal
        ? t(`Values form a fresh bijection onto Z₈ in every world. Cobalt = left glyph P${e.g1}, amber = right glyph P${e.g2}.`, `每个世界的数值都是到 Z₈ 的全新双射。钴蓝 = 左字形 P${e.g1}，琥珀 = 右字形 P${e.g2}。`)
        : t('Each prototype secretly denotes one value in Z₈. The agent must infer the bijection from labelled sums alone.', '每个原型秘密对应 Z₈ 中的一个值。智能体只能从带标签的运算结果推断这一双射。')}</div>`;
  }

  function matrixSvg(w, e) {
    const H = w.holdout_matrix;
    const cs = 34; const L = 46; const T = 40;
    const W = L + 8 * cs + 6;
    const Ht = T + 8 * cs + 6;
    const parts = [];
    parts.push(`<text x="${L + 4 * cs}" y="11" text-anchor="middle" font-size="10" font-weight="700" fill="${COL.muted}" font-family="Helvetica, Arial, sans-serif" letter-spacing=".06em">g2 · ${esc(t('RIGHT GLYPH', '右字形'))} →</text>`);
    parts.push(`<text transform="translate(11 ${T + 4 * cs}) rotate(-90)" text-anchor="middle" font-size="10" font-weight="700" fill="${COL.muted}" font-family="Helvetica, Arial, sans-serif" letter-spacing=".06em">g1 · ${esc(t('LEFT GLYPH', '左字形'))} →</text>`);
    for (let k = 0; k < 8; k++) {
      const lab = state.reveal ? `P${k}·${w.values[k]}` : `P${k}`;
      const colOn = state.reveal && k === e.g2;
      const rowOn = state.reveal && k === e.g1;
      parts.push(`<text x="${L + k * cs + cs / 2}" y="${T - 8}" text-anchor="middle" font-size="10" font-weight="${colOn ? 800 : 600}" fill="${colOn ? COL.I : COL.muted}" font-family="ui-monospace, Menlo, monospace">${lab}</text>`);
      parts.push(`<text x="${L - 6}" y="${T + k * cs + cs / 2 + 3.5}" text-anchor="end" font-size="10" font-weight="${rowOn ? 800 : 600}" fill="${rowOn ? COL.O : COL.muted}" font-family="ui-monospace, Menlo, monospace">${lab}</text>`);
    }
    const exAt = new Map();
    w.eval_examples.forEach((x, i) => { const k = `${x.g1},${x.g2}`; if (!exAt.has(k)) exAt.set(k, i); });
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        const x = L + j * cs; const y = T + i * cs;
        const held = !!H[i][j];
        const exI = exAt.get(`${i},${j}`);
        const attrs = exI != null ? `data-ex="${exI}"` : '';
        const tip = `(P${i}, P${j}) · ${held ? t('held-out eval pair', '留出评估对') : t('train pair', '训练对')}${exI != null ? ` · ${t('Ex', '例')} ${exI + 1}` : ''}`;
        parts.push(`<g ${attrs}><title>${esc(tip)}</title><rect x="${x + 1}" y="${y + 1}" width="${cs - 2}" height="${cs - 2}" rx="3" fill="${held ? '#fbf1e7' : 'rgba(15,118,110,0.10)'}" stroke="${held ? 'rgba(200,102,26,0.55)' : 'rgba(15,118,110,0.18)'}" stroke-width="1"/>`);
        if (state.reveal) {
          const r = apply(e.op_true, w.values[i], w.values[j]);
          parts.push(`<text x="${x + cs / 2}" y="${y + cs / 2 + 4}" text-anchor="middle" font-size="11.5" font-weight="${held ? 700 : 500}" fill="${held ? COL.I : 'rgba(15,118,110,0.75)'}" font-family="ui-monospace, Menlo, monospace">${r}</text>`);
        } else if (held) {
          parts.push(`<text x="${x + cs / 2}" y="${y + cs / 2 + 3.5}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${COL.I}" font-family="ui-monospace, Menlo, monospace">E</text>`);
        }
        if (exI != null) parts.push(`<circle cx="${x + cs - 7}" cy="${y + 7}" r="2.6" fill="${COL.ink}"/>`);
        parts.push('</g>');
      }
    }
    // mirror (g2, g1) — crimson dashed; active (g1, g2) — cobalt solid
    const mx = L + e.g1 * cs; const my = T + e.g2 * cs;
    parts.push(`<rect x="${mx + 1.5}" y="${my + 1.5}" width="${cs - 3}" height="${cs - 3}" rx="3" fill="none" stroke="${COL.err}" stroke-width="2.4" stroke-dasharray="4 2.5" pointer-events="none"/>`);
    const ax = L + e.g2 * cs; const ay = T + e.g1 * cs;
    parts.push(`<rect x="${ax + 1.5}" y="${ay + 1.5}" width="${cs - 3}" height="${cs - 3}" rx="3" fill="none" stroke="${COL.O}" stroke-width="3" pointer-events="none"/>`);
    // diagonal guide
    parts.push(`<line x1="${L}" y1="${T}" x2="${L + 8 * cs}" y2="${T + 8 * cs}" stroke="${COL.ink}" stroke-opacity=".12" stroke-dasharray="2 3" pointer-events="none"/>`);
    return `<svg viewBox="0 0 ${W} ${Ht}" role="img" aria-label="${esc(t('8 by 8 holdout matrix of ordered glyph pairs', '有序字形对的 8×8 留出矩阵'))}">${parts.join('')}</svg>`;
  }

  function proofHtml(w, e) {
    const H = w.holdout_matrix;
    const s = matrixStats(H);
    const leakPct = s.held ? (s.leak / s.held) * 100 : 0;
    const actHeld = !!H[e.g1][e.g2];
    const mirHeld = !!H[e.g2][e.g1];
    const rs = (ctx.receipts || []).filter((r) => r.solver_name !== 'random_floor');
    const bestR = rs.sort((a, b) => b.score - a.score)[0];
    let day1 = '';
    if (bestR) {
      const lab = SOLVER_LABEL[bestR.solver_name] || [bestR.solver_name, bestR.solver_name];
      day1 = bestR.score < floor
        ? t(`Day-1: best non-random solver (${esc(lab[0])}, ${bestR.score.toFixed(3)}) is still below the ${floor.toFixed(3)} chance floor — no shortcut survives the holdout.`, `Day-1：最佳非随机求解器（${esc(lab[1])}，${bestR.score.toFixed(3)}）仍低于 ${floor.toFixed(3)} 的随机下限——留出设计下不存在捷径。`)
        : t(`Day-1: best non-random solver ${esc(lab[0])} reaches ${bestR.score.toFixed(3)} (chance ${floor.toFixed(3)}).`, `Day-1：最佳非随机求解器 ${esc(lab[1])} 达到 ${bestR.score.toFixed(3)}（随机 ${floor.toFixed(3)}）。`);
    }
    return `<div class="fr-c3-ph"><span class="fr-c3-pt">${t('Reverse-pair leakage audit', '反向对泄漏审计')}</span><span class="fr-c3-ps">${t('computed live from holdout_matrix', '由 holdout_matrix 实时计算')}</span></div>
      <div class="fr-c3-proof">
        <div class="fr-c3-big">${leakPct.toFixed(1)}%</div>
        <div class="fr-c3-bigl">${t(`held-out pairs whose mirror is in train (${s.leak}/${s.held})`, `镜像在训练集中的留出对（${s.leak}/${s.held}）`)}</div>
      </div>
      <dl class="fr-c3-kv">
        <dt>${t('Train ordered pairs', '训练有序对')}</dt><dd>${s.train}</dd>
        <dt>${t('Held-out ordered pairs', '留出有序对')}</dt><dd>${s.held}</dd>
        <dt>${t('… as unordered pairs {i, j}', '… 折合无序对 {i, j}')}</dt><dd>${s.unordered}</dd>
        <dt>${t('Held-out diagonal cells', '留出对角格')}</dt><dd>${s.diagHeld}</dd>
        <dt>${t('Matrix symmetric', '矩阵对称')}</dt><dd class="${s.leak === 0 ? 'ok' : ''}">${s.leak === 0 ? t('yes', '是') : t('no', '否')}</dd>
      </dl>
      <div class="fr-c3-act">${t('Active', '当前')} <span class="o">(P${e.g1}, P${e.g2})</span>: ${actHeld ? t('held out', '已留出') : t('train', '训练')} · ${t('mirror', '镜像')} <span class="e">(P${e.g2}, P${e.g1})</span>: ${mirHeld ? t('held out', '已留出') : t('<b>in train — leak!</b>', '<b>在训练集中——泄漏！</b>')}. ${t('Because ADD commutes, seeing either order would let a memoriser answer the other; both are withheld.', '由于加法可交换，见过任一顺序都能让记忆者答出另一顺序；因此两者同时留出。')}</div>
      ${day1 ? `<div class="fr-c3-why">${day1}</div>` : ''}`;
  }

  function paint() {
    const w = world();
    const e = ex();
    const ga = container.querySelector('canvas[data-g="a"]');
    const gb = container.querySelector('canvas[data-g="b"]');
    const stageW = container.querySelector('.fr-c3-stage')?.clientWidth || 480;
    const cell = Math.max(7, Math.min(11, Math.floor((stageW - 200) / 26)));
    if (ga) drawMatrix(ga, e.glyph_a, cell, { grid: true });
    if (gb) drawMatrix(gb, e.glyph_b, cell, { grid: true });
    const galW = container.querySelector('.fr-c3-gal')?.clientWidth || 340;
    const pcell = Math.max(5, Math.min(8, Math.floor((galW / 4 - 18) / 10)));
    container.querySelectorAll('canvas[data-p]').forEach((cv) => {
      const k = Number(cv.getAttribute('data-p'));
      const ink = state.reveal && k === e.g1 ? [31, 93, 184] : state.reveal && k === e.g2 ? [200, 102, 26] : [16, 21, 28];
      drawMatrix(cv, w.prototypes[k], pcell, { grid: true, gridColor: 'rgba(16,21,28,0.06)', ink });
    });
  }

  function render() {
    const active = document.activeElement;
    const fkey = active && container.contains(active) ? active.getAttribute('data-fkey') : null;
    const w = world();
    const e = ex();
    const seg = (act, n, cur, lab) => Array.from({ length: n }, (_, i) => `<button type="button" class="wbtn" data-act="${act}" data-v="${i}" data-fkey="${act}-${i}" aria-pressed="${cur === i}">${lab(i)}</button>`).join('');
    const stat = state.reveal
      ? `${esc(w.op_names.ADD)} = ADD, ${esc(w.op_names.SUB)} = SUB · ${t('values', '数值')} [${w.values.join(', ')}] · ${t('example', '样例')} ${state.e + 1}: <b>y = ${e.y}</b>`
      : t(`Agent view: 8 unseen shapes, 2 nonce operators, ${w.eval_examples.length} held-out eval examples`, `智能体视角：8 个未知形状、2 个生造运算符、${w.eval_examples.length} 个留出评估样例`);
    container.innerHTML = `<div class="fr-c3-root ${state.reveal ? 'rev' : ''}">
      <div class="wbar-dark">
        <div>
          <div class="wtitle">${t('C3 · Noisy Compositional Glyph Machine', 'C3 · 含噪组合字形机')}</div>
          <div class="wsub">${t('Two noisy 12×12 glyphs ∘ nonce operator → y ∈ Z₈ · 16 of 64 ordered pairs held out', '两张 12×12 含噪字形 ∘ 生造运算符 → y ∈ Z₈ · 64 个有序对中留出 16 个')}</div>
        </div>
        <div class="fr-c3-ctrls">
          <span class="fr-c3-grp"><span class="fr-c3-glbl">${t('World', '世界')}</span><span class="wseg" role="group" aria-label="${t('World', '世界')}">${seg('world', worlds.length, state.w, (i) => String(i))}</span></span>
          <span class="fr-c3-grp"><span class="fr-c3-glbl">${t('Eval', '评估')}</span><span class="wseg" role="group" aria-label="${t('Eval example', '评估样例')}">${seg('ex', w.eval_examples.length, state.e, (i) => `${t('Ex', '例')} ${i + 1}`)}</span></span>
          <span class="wseg"><button type="button" class="wbtn fr-c3-reveal" data-act="reveal" data-fkey="rv" aria-pressed="${state.reveal}">${state.reveal ? '◉ ' : '○ '}${t('Reveal Secret Prototypes & Z₈ Values', '揭示秘密原型与 Z₈ 数值')}</button></span>
        </div>
      </div>
      <div class="fr-c3-top">
        <div class="fr-c3-pane">${stageHtml(w, e)}</div>
        <div class="fr-c3-pane">${galleryHtml(w, e)}</div>
      </div>
      <div class="fr-c3-bot">
        <div class="fr-c3-pane fr-c3-mx">
          <div class="fr-c3-ph"><span class="fr-c3-pt">${t('8×8 holdout matrix · ordered (g1, g2)', '8×8 留出矩阵 · 有序 (g1, g2)')}</span><span class="fr-c3-ps">${state.reveal ? t(`cells show (v₁ ${opSym(e.op_true)} v₂) mod 8`, `格内为 (v₁ ${opSym(e.op_true)} v₂) mod 8`) : t('click ● to jump to an example', '点击 ● 跳转到样例')}</span></div>
          ${matrixSvg(w, e)}
          <div class="fr-c3-mkey">
            <span><i style="background:rgba(15,118,110,0.10);border:1px solid rgba(15,118,110,0.25)"></i>${t('train pair', '训练对')}</span>
            <span><i style="background:#fbf1e7;border:1px solid rgba(200,102,26,0.55)"></i>${t('held-out eval pair', '留出评估对')}</span>
            <span><i style="border:2.5px solid ${COL.O}"></i>${t('active (g1, g2)', '当前 (g1, g2)')}</span>
            <span><i style="border:2px dashed ${COL.err}"></i>${t('mirror (g2, g1)', '镜像 (g2, g1)')}</span>
          </div>
        </div>
        <div class="fr-c3-pane">${proofHtml(w, e)}</div>
      </div>
      <div class="wctrl"><span>${stat}</span><span class="wstat">${t('chance', '随机')} <b>${floor.toFixed(3)}</b> · ${t('target', '目标')} <b>${Number(spec.target_score ?? spec.target_threshold ?? 0.85).toFixed(2)}</b></span></div>
      ${benchStripHtml(ctx.receipts, t, spec)}
    </div>`;
    paint();
    if (fkey) container.querySelector(`[data-fkey="${fkey}"]`)?.focus();
  }

  const onClick = (ev) => {
    const cell = ev.target.closest('[data-ex]');
    if (cell && container.contains(cell)) {
      const i = Number(cell.getAttribute('data-ex'));
      if (i !== state.e) { state.e = i; render(); }
      return;
    }
    const el = ev.target.closest('[data-act]');
    if (!el || !container.contains(el)) return;
    const a = el.getAttribute('data-act');
    const v = Number(el.getAttribute('data-v'));
    if (a === 'world') { if (v !== state.w) { state.w = v; state.e = 0; } }
    else if (a === 'ex') state.e = v;
    else if (a === 'reveal') state.reveal = !state.reveal;
    else return;
    render();
  };

  let rafId = 0;
  const onResize = () => {
    if (rafId) return;
    rafId = requestAnimationFrame(() => { rafId = 0; if (container.isConnected) paint(); });
  };
  let ro = null;
  if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(onResize); ro.observe(container); }
  window.addEventListener('resize', onResize);
  container.addEventListener('click', onClick);
  const unsub = ctx.onLangChange(() => render());
  render();

  return {
    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      if (ro) ro.disconnect();
      window.removeEventListener('resize', onResize);
      container.removeEventListener('click', onClick);
      if (typeof unsub === 'function') unsub();
      container.innerHTML = '';
    },
  };
}
