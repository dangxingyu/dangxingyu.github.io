// FewRun Interactive Atlas — Main Application Controller & Verified Day-1 Leaderboard Explorer
import { mountA1 } from './demo_a1_othello.js';
import { mountA2 } from './demo_a2_algebra.js';
import { mountA3 } from './demo_a3_dsl.js';
import { mountB1 } from './demo_b1_alchemy.js';
import { mountB2 } from './demo_b2_causal.js';
import { mountB3 } from './demo_b3_diagnostic.js';
import { mountB4 } from './demo_b4_assembly.js';
import { mountC1 } from './demo_c1_judge.js';
import { mountC2 } from './demo_c2_manifold.js';
import { mountC3 } from './demo_c3_glyph.js';

const LANG_LISTENERS = new Set();

function getLang() {
  return document.documentElement.getAttribute('data-lang') === 'zh' ? 'zh' : 'en';
}

function setLang(lang) {
  const next = lang === 'zh' ? 'zh' : 'en';
  document.documentElement.setAttribute('data-lang', next);
  document.documentElement.setAttribute('lang', next === 'zh' ? 'zh-Hans' : 'en');
  const btnEn = document.getElementById('btn-lang-en');
  const btnZh = document.getElementById('btn-lang-zh');
  if (btnEn) btnEn.setAttribute('aria-pressed', String(next === 'en'));
  if (btnZh) btnZh.setAttribute('aria-pressed', String(next === 'zh'));
  for (const fn of LANG_LISTENERS) {
    try { fn(next); } catch (err) { console.error('[FewRun langchange]', err); }
  }
}

function makeCtx(receipts) {
  return {
    lang: getLang,
    t: (en, zh) => (getLang() === 'zh' ? zh : en),
    onLangChange: (cb) => {
      LANG_LISTENERS.add(cb);
      return () => LANG_LISTENERS.delete(cb);
    },
    receipts,
  };
}

// ---------- Scroll-Spy for Sticky Left TOC ----------
function setupTocScrollSpy() {
  const links = Array.from(document.querySelectorAll('.toc a[href^="#"]'));
  if (!links.length) return;
  const sections = links
    .map((a) => ({ a, el: document.querySelector(a.getAttribute('href')) }))
    .filter((x) => x.el);

  const setActive = (id) => {
    for (const { a, el } of sections) {
      a.classList.toggle('active', el.id === id);
    }
  };

  const obs = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible.length) setActive(visible[0].target.id);
    },
    { rootMargin: '-12% 0px -68% 0px', threshold: 0 }
  );
  for (const { el } of sections) obs.observe(el);
  if (sections[0]) setActive(sections[0].el.id);
}

// ---------- Interactive Day-1 Leaderboard & Learning Curves Explorer ----------
const SOLVER_STYLE = {
  qwen_hybrid_world_model: { color: '#7c3aed', labelEn: 'Qwen3 Hybrid WM', labelZh: 'Qwen3 混合世界模型', dash: '', chip: 'wm' },
  world_model_v2: { color: '#0369a1', labelEn: 'World Model v2', labelZh: '世界模型 v2', dash: '', chip: 'wm' },
  active_world_model: { color: '#1f5db8', labelEn: 'Active World Model', labelZh: '主动世界模型', dash: '4 2', chip: 'wm' },
  qwen_agentic_features: { color: '#c8661a', labelEn: 'Qwen3-4B Agentic', labelZh: 'Qwen3-4B 智能体', dash: '', chip: 'fm' },
  qwen_ttt_lora: { color: '#b45309', labelEn: 'Qwen3-4B TTT LoRA', labelZh: 'Qwen3-4B TTT LoRA', dash: '', chip: 'fm' },
  qwen_lora_sft: { color: '#d97706', labelEn: 'Qwen3-1.7B LoRA', labelZh: 'Qwen3-1.7B LoRA', dash: '5 3', chip: 'fm' },
  qwen_embed_ridge: { color: '#9a3412', labelEn: 'Qwen3-4B Embed', labelZh: 'Qwen3-4B 嵌入', dash: '2 2', chip: 'fm' },
  qwen_icl: { color: '#ea580c', labelEn: 'Qwen3-4B ICL', labelZh: 'Qwen3-4B ICL', dash: '6 2 2 2', chip: 'fm' },
  qwen_kshot_icl: { color: '#ea580c', labelEn: 'Qwen3-4B ICL', labelZh: 'Qwen3-4B ICL', dash: '6 2 2 2', chip: 'fm' },
  b1_matched_cpu_control: { color: '#0284c7', labelEn: 'B1 Matched CPU', labelZh: 'B1 等探查 CPU 对照', dash: '3 2', chip: 'wm' },
  pairwise_tfidf_c1: { color: '#0d9488', labelEn: 'Pairwise TF-IDF', labelZh: '对称差分 TF-IDF', dash: '4 2', chip: 'ml' },
  a3_active_prober: { color: '#4f46e5', labelEn: 'A3 Active Prober', labelZh: 'A3 主动探针', dash: '4 2', chip: 'wm' },
  classical_ml: { color: '#0f766e', labelEn: 'Classical ML', labelZh: '传统机器学习', dash: '', chip: 'ml' },
  random_floor: { color: '#98a1ae', labelEn: 'Random Floor', labelZh: '随机基线', dash: '3 3', chip: '' },
};

function solverMeta(name) {
  return SOLVER_STYLE[name] || { color: '#475569', labelEn: name, labelZh: name, dash: '', chip: '' };
}

function taskAnchor(taskId) {
  return `#task-${taskId.split('_')[0]}`;
}

function buildMiniCurveSvg(taskSpec, receipts) {
  const W = 390;
  const H = 152;
  const pad = { l: 36, r: 14, t: 14, b: 26 };
  const pw = W - pad.l - pad.r;
  const ph = H - pad.t - pad.b;

  const budgets = Array.from(new Set([
    ...(taskSpec.budgets || []),
    ...receipts.map((r) => r.budget),
  ])).sort((a, b) => a - b);
  if (!budgets.length) budgets.push(16, 64, 256, 1024);
  const minLog = Math.log10(Math.max(1, budgets[0]));
  const maxLog = Math.log10(Math.max(2, budgets[budgets.length - 1]));
  const span = Math.max(0.2, maxLog - minLog);

  const sx = (b) => pad.l + ((Math.log10(Math.max(1, b)) - minLog) / span) * pw;
  const sy = (s) => pad.t + (1 - Math.max(0, Math.min(1, s))) * ph;

  // Group receipts by solver_name (keep best score if multiple receipts at same budget)
  const bySolver = new Map();
  for (const r of receipts) {
    if (!bySolver.has(r.solver_name)) bySolver.set(r.solver_name, new Map());
    const m = bySolver.get(r.solver_name);
    const prev = m.get(r.budget);
    if (!prev || r.score > prev.score) m.set(r.budget, r);
  }

  const lines = [];
  // Horizontal grid + target + random floor
  for (const yv of [0, 0.5, 1.0]) {
    const y = sy(yv).toFixed(1);
    lines.push(`<line x1="${pad.l}" y1="${y}" x2="${W - pad.r}" y2="${y}" stroke="#e4e7ec" stroke-width="1"/>`);
    lines.push(`<text x="${pad.l - 6}" y="${(+y + 3.5).toFixed(1)}" text-anchor="end" fill="#667080" font-size="9.5" font-family="var(--mono)">${yv.toFixed(1)}</text>`);
  }
  const targetVal = Number(taskSpec.target_threshold ?? taskSpec.target_score ?? 0.8);
  const yTarget = sy(targetVal);
  const lblY = targetVal >= 0.82 ? yTarget + 10.5 : yTarget - 3.5;
  lines.push(`<line x1="${pad.l}" y1="${yTarget.toFixed(1)}" x2="${W - pad.r}" y2="${yTarget.toFixed(1)}" stroke="#1f5db8" stroke-opacity="0.45" stroke-dasharray="4 3" stroke-width="1.2"/>`);
  lines.push(`<text x="${W - pad.r - 2}" y="${lblY.toFixed(1)}" text-anchor="end" fill="#1f5db8" font-size="9" font-weight="600" font-family="var(--mono)" style="paint-order:stroke;stroke:#ffffff;stroke-width:3px;stroke-linejoin:round">target ${targetVal.toFixed(2)}</text>`);

  // X ticks
  for (const b of budgets) {
    const x = sx(b).toFixed(1);
    lines.push(`<line x1="${x}" y1="${H - pad.b}" x2="${x}" y2="${H - pad.b + 4}" stroke="#cdd3dc" stroke-width="1"/>`);
    lines.push(`<text x="${x}" y="${H - 8}" text-anchor="middle" fill="#667080" font-size="9.5" font-family="var(--mono)">${b}</text>`);
  }

  // Solver series
  const order = ['random_floor', 'classical_ml', 'qwen_embed_ridge', 'qwen_icl', 'qwen_kshot_icl', 'qwen_lora_sft', 'qwen_ttt_lora', 'qwen_agentic_features', 'active_world_model', 'world_model_v2', 'qwen_hybrid_world_model'];
  const solverNames = Array.from(bySolver.keys()).sort((a, b) => {
    const ia = order.indexOf(a);
    const ib = order.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  for (const sname of solverNames) {
    const meta = solverMeta(sname);
    const pts = Array.from(bySolver.get(sname).values()).sort((a, b) => a.budget - b.budget);
    if (pts.length >= 2) {
      const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${sx(p.budget).toFixed(1)},${sy(p.score).toFixed(1)}`).join(' ');
      lines.push(`<path d="${d}" fill="none" stroke="${meta.color}" stroke-width="${sname === 'active_world_model' || sname === 'qwen_agentic_features' ? 2.2 : 1.6}" ${meta.dash ? `stroke-dasharray="${meta.dash}"` : ''} stroke-linecap="round" stroke-linejoin="round"/>`);
    }
    for (const p of pts) {
      const cx = sx(p.budget).toFixed(1);
      const cy = sy(p.score).toFixed(1);
      const r = p.certified ? 4.3 : 3.0;
      const stroke = p.certified ? '#10151c' : '#ffffff';
      const title = `${sname} @ N=${p.budget}: ${p.score.toFixed(3)} ± ${p.std.toFixed(3)}${p.certified ? ' (CERTIFIED)' : ''}`;
      lines.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${meta.color}" stroke="${stroke}" stroke-width="${p.certified ? 1.5 : 1}"><title>${title}</title></circle>`);
    }
  }

  return `<svg viewBox="0 0 ${W} ${H}" width="100%" height="auto" role="img" aria-label="${taskSpec.name} learning curve">${lines.join('')}</svg>`;
}

function mountLeaderboard(container, lbData) {
  const tasks = Object.values(lbData.tasks);
  const receipts = lbData.receipts;

  let activeTab = 'curves'; // 'curves' | 'table'
  let trackFilter = 'ALL';  // 'ALL' | 'A' | 'B' | 'C'
  let sortKey = 'score';
  let sortDesc = true;

  function render() {
    const zh = getLang() === 'zh';
    const t = (en, zhStr) => (zh ? zhStr : en);

    const filteredTasks = trackFilter === 'ALL' ? tasks : tasks.filter((tk) => tk.track === trackFilter);
    const filteredReceipts = receipts
      .filter((r) => trackFilter === 'ALL' || r.track === trackFilter)
      .slice()
      .sort((a, b) => {
        const va = a[sortKey];
        const vb = b[sortKey];
        if (typeof va === 'string') return sortDesc ? vb.localeCompare(va) : va.localeCompare(vb);
        return sortDesc ? vb - va : va - vb;
      });

    const certifiedCount = receipts.filter((r) => r.certified).length;
    const solverKeysPresent = Array.from(new Set(receipts.map((r) => r.solver_name)));

    container.innerHTML = `
      <div class="wbar-dark">
        <div>
          <div class="wtitle">${t('Verified Day-1 Benchmark Explorer', 'Day-1 验证基准全景浏览器')}</div>
          <div class="wsub">${t(`${receipts.length} signed receipts · ${certifiedCount} certified Speedrun passes · 10 OOD worlds`, `${receipts.length} 份加密签名收据 · ${certifiedCount} 次认证通关 · 10 个 OOD 世界`)}</div>
        </div>
        <div class="wseg" role="group" aria-label="${t('Filter by track', '按赛道筛选')}">
          ${['ALL', 'A', 'B', 'C'].map((tr) => `
            <button type="button" class="wbtn" data-track="${tr}" aria-pressed="${trackFilter === tr}">
              ${tr === 'ALL' ? t('All 10 Tasks', '全部 10 题') : `${t('Track', '赛道')} ${tr}`}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="fr-tabs">
        <div role="tablist" aria-label="${t('Leaderboard views', '视图切换')}">
          <button type="button" role="tab" id="tab-curves" aria-controls="panel-curves" aria-selected="${activeTab === 'curves'}" tabindex="${activeTab === 'curves' ? '0' : '-1'}">
            ${t('Sample-Efficiency Curves (10 Tasks)', '样本效率学习曲线（10 题）')}
          </button>
          <button type="button" role="tab" id="tab-table" aria-controls="panel-table" aria-selected="${activeTab === 'table'}" tabindex="${activeTab === 'table' ? '0' : '-1'}">
            ${t(`Verified Receipts Table (${filteredReceipts.length})`, `完整签名收据表（${filteredReceipts.length} 条）`)}
          </button>
        </div>

        <div class="lb-legend">
          ${solverKeysPresent.map((sk) => {
            const m = solverMeta(sk);
            return `<span><i style="background:${m.color}"></i>${zh ? m.labelZh : m.labelEn}</span>`;
          }).join('')}
          <span style="margin-left:auto;color:var(--ink);font-weight:600">◉ ${t('Dark ring = Certified N*', '黑环点 = 认证通关 N*')}</span>
        </div>

        <div id="panel-curves" role="tabpanel" aria-labelledby="tab-curves" ${activeTab === 'curves' ? '' : 'hidden="until-found"'}>
          <div class="lb-grid">
            ${filteredTasks.map((tk) => {
              const rs = receipts.filter((r) => r.task_id === tk.task_id);
              const bestCert = rs.filter((r) => r.certified).sort((a, b) => a.budget - b.budget)[0];
              const badge = bestCert
                ? `<span style="color:var(--O);font-weight:700">N*=${bestCert.budget} (${bestCert.score.toFixed(2)})</span>`
                : `<span>${t('Open Frontier', '待破纪录')}</span>`;
              return `
                <div class="lb-card">
                  <div class="lb-card-head">
                    <a href="${taskAnchor(tk.task_id)}">${tk.task_id.split('_')[0].toUpperCase()} · ${tk.name}</a>
                    ${badge}
                  </div>
                  ${buildMiniCurveSvg(tk, rs)}
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div id="panel-table" role="tabpanel" aria-labelledby="tab-table" ${activeTab === 'table' ? '' : 'hidden="until-found"'}>
          <div class="table-scroll" role="region" tabindex="0" aria-label="${t('Verified receipts leaderboard table', '验证收据排行榜')}">
            <table class="data">
              <thead>
                <tr>
                  <th data-sort="task_id" style="cursor:pointer">${t('Task', '任务')}</th>
                  <th data-sort="solver_name" style="cursor:pointer">${t('Solver', '求解器')}</th>
                  <th class="col-hide-sm">${t('Paradigm / Model', '范式 / 模型')}</th>
                  <th class="r" data-sort="budget" style="cursor:pointer">${t('Budget N', '预算 N')}</th>
                  <th class="r" data-sort="score" style="cursor:pointer">${t('Mean Score', '平均分')}</th>
                  <th class="r col-hide-sm" data-sort="norm" style="cursor:pointer">${t('Norm', '归一化')}</th>
                  <th class="r">${t('Certified', '认证')}</th>
                </tr>
              </thead>
              <tbody>
                ${filteredReceipts.map((r) => {
                  const m = solverMeta(r.solver_name);
                  return `
                    <tr class="${r.certified ? 'hl' : ''}">
                      <td><a href="${taskAnchor(r.task_id)}"><b>${r.task_id.split('_')[0].toUpperCase()}</b></a> <span style="color:var(--muted);font-size:11.5px">${r.task_id.slice(3)}</span></td>
                      <td><span class="tag-chip ${m.chip}">${r.solver_name}</span></td>
                      <td class="col-hide-sm" style="color:var(--muted);font-size:12px">${r.paradigm_tag} · ${r.base_model}</td>
                      <td class="r">${r.budget}</td>
                      <td class="r"><b>${r.score.toFixed(3)}</b> <span style="color:var(--muted)">±${r.std.toFixed(2)}</span></td>
                      <td class="r col-hide-sm">${r.norm.toFixed(2)}</td>
                      <td class="r">${r.certified ? '<span class="cert-yes">PASS</span>' : '<span class="cert-no">—</span>'}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    // Wire track buttons
    container.querySelectorAll('[data-track]').forEach((btn) => {
      btn.addEventListener('click', () => {
        trackFilter = btn.dataset.track;
        render();
      });
    });

    // Wire accessible tabs (click + Left/Right/Home/End keyboard navigation)
    const tabButtons = Array.from(container.querySelectorAll('[role="tab"]'));
    tabButtons.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        activeTab = btn.id === 'tab-table' ? 'table' : 'curves';
        render();
      });
      btn.addEventListener('keydown', (e) => {
        let next = null;
        if (e.key === 'ArrowRight') next = (idx + 1) % tabButtons.length;
        else if (e.key === 'ArrowLeft') next = (idx - 1 + tabButtons.length) % tabButtons.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabButtons.length - 1;
        if (next !== null) {
          e.preventDefault();
          activeTab = tabButtons[next].id === 'tab-table' ? 'table' : 'curves';
          render();
          container.querySelectorAll('[role="tab"]')[next]?.focus();
        }
      });
    });

    // Wire sortable column headers
    container.querySelectorAll('th[data-sort]').forEach((th) => {
      th.addEventListener('click', () => {
        const key = th.dataset.sort;
        if (sortKey === key) sortDesc = !sortDesc;
        else { sortKey = key; sortDesc = key === 'score' || key === 'norm'; }
        render();
      });
    });
  }

  render();
  LANG_LISTENERS.add(render);
}

// ---------- Boot ----------
async function init() {
  document.getElementById('btn-lang-en')?.addEventListener('click', () => setLang('en'));
  document.getElementById('btn-lang-zh')?.addEventListener('click', () => setLang('zh'));
  setupTocScrollSpy();

  const dataUrl = (file) => new URL(`../data/${file}`, import.meta.url).href;
  const [lb, trackA, trackB, trackC] = await Promise.all([
    fetch(dataUrl('leaderboard.json')).then((r) => r.json()),
    fetch(dataUrl('track_a.json')).then((r) => r.json()),
    fetch(dataUrl('track_b.json')).then((r) => r.json()),
    fetch(dataUrl('track_c.json')).then((r) => r.json()),
  ]);

  const lbEl = document.getElementById('demo-leaderboard');
  if (lbEl) mountLeaderboard(lbEl, lb);

  const receiptsFor = (taskId) => lb.receipts.filter((r) => r.task_id === taskId);

  const mounts = [
    ['demo-a1', mountA1, trackA.a1],
    ['demo-a2', mountA2, trackA.a2],
    ['demo-a3', mountA3, trackA.a3],
    ['demo-b1', mountB1, trackB.b1],
    ['demo-b2', mountB2, trackB.b2],
    ['demo-b3', mountB3, trackB.b3],
    ['demo-b4', mountB4, trackB.b4],
    ['demo-c1', mountC1, trackC.c1],
    ['demo-c2', mountC2, trackC.c2],
    ['demo-c3', mountC3, trackC.c3],
  ];

  for (const [elId, fn, taskData] of mounts) {
    const el = document.getElementById(elId);
    if (!el) continue;
    try {
      fn(el, taskData, makeCtx(receiptsFor(taskData.spec.task_id)));
    } catch (err) {
      console.error(`[FewRun] Failed to mount ${elId}:`, err);
      el.innerHTML = `<div class="demo-loading" style="color:var(--err)">Mount error in ${elId}: ${String(err)}</div>`;
    }
  }
}

init().catch((err) => {
  console.error('[FewRun boot]', err);
});
