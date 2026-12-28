// FewRun · A3 Mutant Stack DSL — step debugger for a mod-32 stack VM whose opcode semantics,
// 4-bit S-box and overflow offset are secretly re-drawn per world.
// Zero dependencies. Mount: mountA3(container, data, ctx) → returns destroy().

const STYLE_ID = 'fr-style-a3';
const PLAY_MS = 1150;
const SLOTS = 4;
const BINARY = new Set(['ADD_MOD', 'SUB_MOD', 'MUL_ODD', 'XOR', 'SHIFT_ADD', 'COND_FLIP', 'MIX_AB', 'SWAP']);
const TEMPL = { ADD_MOD: 'a + b', SUB_MOD: 'a − b', MUL_ODD: 'a · (b | 1)', XOR: 'a ⊕ b', SHIFT_ADD: '2·a + b', DUP: 'dup(b)', SWAP: 'swap(a, b)' };

const CSS = `
.fr-a3{container-type:inline-size;font-family:var(--sans);color:var(--ink)}
.fr-a3 .wbar-dark{align-items:flex-start}
.fr-a3-ctl{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;justify-content:flex-end}
.fr-a3-glbl{font:700 10px/1 var(--sans);letter-spacing:.08em;text-transform:uppercase;color:#7f8a99;margin-right:2px}
.fr-a3-grp{display:inline-flex;align-items:center;gap:6px}
.fr-a3-reveal{display:inline-flex;align-items:center;gap:8px;font:600 12.5px/1 var(--sans);color:#e3e8ef;background:transparent;border:1px solid rgba(255,255,255,.28);border-radius:999px;padding:6px 12px 6px 8px;min-height:30px;cursor:pointer;transition:background .14s,border-color .14s}
.fr-a3-reveal:hover{border-color:#fff;color:#fff}
.fr-a3-reveal:focus-visible{outline:2px solid #fff;outline-offset:2px}
.fr-a3-reveal i{position:relative;width:26px;height:15px;border-radius:999px;background:rgba(255,255,255,.22);flex:none}
.fr-a3-reveal i::after{content:"";position:absolute;top:2px;left:2px;width:11px;height:11px;border-radius:50%;background:#fff;transition:transform .16s}
.fr-a3-reveal[aria-pressed="true"]{background:var(--I);border-color:var(--I);color:#fff}
.fr-a3-reveal[aria-pressed="true"] i::after{transform:translateX(11px)}
.fr-a3-sum{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;padding:9px 16px;background:#faf9f5;border-bottom:1px solid var(--rule);font:12px/1.4 var(--mono);color:var(--muted);font-variant-numeric:tabular-nums}
.fr-a3-sum b{color:var(--ink)}
.fr-a3-sum .ovc{color:var(--err);font-weight:700}
.fr-a3-body{display:grid;grid-template-columns:164px minmax(0,1fr) minmax(0,284px)}
.fr-a3-tape{padding:12px 10px 12px 14px;border-right:1px solid var(--rule);min-width:0}
.fr-a3-mid{padding:12px 16px;border-right:1px solid var(--rule);min-width:0;display:flex;flex-direction:column;gap:10px}
.fr-a3-spec{padding:12px 14px;min-width:0;background:#ffffff}
.fr-a3-h{font:700 10.5px/1.2 var(--sans);letter-spacing:.07em;text-transform:uppercase;color:var(--muted);margin:0 0 8px;display:flex;justify-content:space-between;align-items:center;gap:6px}
.fr-a3-h em{font-style:normal;font:600 10.5px/1 var(--mono);letter-spacing:0;text-transform:none;color:var(--faint)}
.fr-a3-ins{display:grid;grid-template-columns:14px 18px minmax(0,1fr) auto;gap:6px;align-items:center;width:100%;padding:5px 7px;margin:0 0 3px;border:1px solid transparent;border-radius:7px;background:transparent;font:12px/1.25 var(--mono);color:var(--text);cursor:pointer;text-align:left;font-variant-numeric:tabular-nums}
.fr-a3-ins:hover{background:#f3f6fa}
.fr-a3-ins:focus-visible{outline:2px solid var(--O);outline-offset:1px}
.fr-a3-ins .cur{color:var(--O);font-size:10px}
.fr-a3-ins .n{color:var(--faint);font-size:10.5px}
.fr-a3-ins .op{font-weight:700;color:var(--ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fr-a3-ins .op small{display:block;font:600 9.5px/1.2 var(--mono);color:var(--muted);margin-top:1px}
.fr-a3-ins .ov{font:700 10px/1 var(--mono);color:#fff;background:var(--err);border-radius:4px;padding:2px 4px}
.fr-a3-ins.on{background:var(--wash-o);border-color:rgba(125,48,137,.35)}
.fr-a3-ins.on .op{color:var(--O)}
.fr-a3-ins.fut{opacity:.5}
.fr-a3-ins.init .op{color:var(--muted)}
.fr-a3-ovf{display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:9px;background:var(--err);color:#fff;font:700 12.5px/1.35 var(--mono);font-variant-numeric:tabular-nums;animation:fr-a3-flash .9s ease-out}
.fr-a3-ovf .tag{flex:none;font:800 10.5px/1 var(--sans);letter-spacing:.09em;padding:4px 7px;border-radius:5px;background:rgba(255,255,255,.18)}
.fr-a3-ovf small{display:block;font:600 11px/1.3 var(--mono);opacity:.85}
.fr-a3-ok{display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:9px;border:1px dashed var(--rule-2);color:var(--muted);font:600 12px/1.35 var(--mono)}
@keyframes fr-a3-flash{0%{box-shadow:0 0 0 0 rgba(192,57,43,.75);transform:scale(1.02)}25%{background:#e0493a}100%{box-shadow:0 0 0 12px rgba(192,57,43,0);transform:scale(1)}}
.fr-a3-vm{display:grid;grid-template-columns:minmax(70px,92px) minmax(0,1fr) minmax(70px,92px);gap:12px;align-items:end}
.fr-a3-alu{border:1px solid var(--rule);border-radius:9px;background:#faf9f5;padding:8px 12px;display:grid;gap:3px}
.fr-a3-alu .lbl{font:700 9.5px/1.2 var(--sans);letter-spacing:.07em;text-transform:uppercase;color:var(--muted)}
.fr-a3 .wctrl label span{white-space:nowrap}
.fr-a3-tapehint{font:11px/1.4 var(--sans);color:var(--faint);margin-top:6px}
.fr-a3-res{font:700 20px/1 var(--mono);font-variant-numeric:tabular-nums;color:var(--O)}
.fr-a3-res.bad{color:var(--err)}
.fr-a3-col{display:flex;flex-direction:column;align-items:stretch;gap:5px}
.fr-a3-colh{font:700 10px/1 var(--sans);letter-spacing:.07em;text-transform:uppercase;color:var(--muted);text-align:center}
.fr-a3-slots{display:flex;flex-direction:column-reverse;gap:4px;padding:5px;border:1.5px solid var(--ink);border-top:0;border-radius:0 0 9px 9px;background:#faf9f5;min-height:${SLOTS * 46 + 10}px}
.fr-a3-slot{position:relative;height:42px;border-radius:7px;border:1px solid var(--rule-2);background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-variant-numeric:tabular-nums}
.fr-a3-slot b{font:700 17px/1 var(--mono);color:var(--ink)}
.fr-a3-slot small{font:500 9.5px/1 var(--mono);color:var(--faint);margin-top:3px;letter-spacing:.06em}
.fr-a3-slot.empty{border-style:dashed;background:transparent}
.fr-a3-slot.use{border:2px solid var(--I);background:var(--wash-i)}
.fr-a3-slot.res{border:2px solid var(--O);background:var(--wash-o)}
.fr-a3-slot.res b{color:var(--O)}
.fr-a3-slot.res.bad{border-color:var(--err);background:var(--wash-e)}
.fr-a3-slot.res.bad b{color:var(--err)}
.fr-a3-slot .lab{position:absolute;left:-1px;top:-1px;font:800 9.5px/1 var(--mono);padding:2px 4px;border-radius:6px 0 5px 0;background:var(--I);color:#fff}
.fr-a3-slot.res .lab{background:var(--O)}
.fr-a3-slot.res.bad .lab{background:var(--err)}
.fr-a3-slot .top{position:absolute;right:4px;top:3px;font:700 8.5px/1 var(--sans);letter-spacing:.06em;color:var(--faint);text-transform:uppercase}
@keyframes fr-a3-push{0%{transform:translateY(-14px);opacity:0}100%{transform:none;opacity:1}}
.fr-a3-slot.anim{animation:fr-a3-push .38s cubic-bezier(.2,.8,.3,1.2)}
.fr-a3-xf{align-self:center;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0}
.fr-a3-opc{font:800 18px/1 var(--mono);letter-spacing:.04em;color:var(--ink);padding:7px 12px;border:1.5px solid var(--ink);border-radius:8px;background:#fff}
.fr-a3-kind{white-space:nowrap;font:700 10.5px/1 var(--mono);color:var(--I);background:var(--wash-i);padding:3px 7px;border-radius:5px}
.fr-a3-kind.hid{color:var(--faint);background:var(--panel)}
.fr-a3-arrow{width:100%;height:14px;display:block}
.fr-a3-eq{font:600 12px/1.5 var(--mono);color:var(--text);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.fr-a3-eq b{color:var(--ink)}
.fr-a3-eq .bad{color:var(--err);font-weight:700}
.fr-a3-eq .good{color:var(--O);font-weight:700}
.fr-a3-eq .q{color:var(--faint);letter-spacing:.1em}
.fr-a3-help{font:12px/1.5 var(--read);color:var(--muted)}
.fr-a3-spectab{width:100%;border-collapse:collapse;font:11.5px/1.3 var(--mono);font-variant-numeric:tabular-nums}
.fr-a3-spectab td{padding:4px 5px;border-bottom:1px solid var(--rule);vertical-align:middle}
.fr-a3-spectab td.i{color:var(--faint);width:14px}
.fr-a3-spectab td.oc{font-weight:700;color:var(--ink);white-space:nowrap}
.fr-a3-spectab td.k{color:var(--I);font-size:10.5px;white-space:nowrap}
.fr-a3-spectab td.f{color:var(--text)}
.fr-a3-spectab td.u{text-align:right;color:var(--faint);font-size:10px;white-space:nowrap}
.fr-a3-spectab tr.on td{background:var(--wash-o)}
.fr-a3-spectab tr.on td.i{box-shadow:inset 3px 0 0 var(--O)}
.fr-a3-spectab tr.on td.oc{color:var(--O)}
.fr-a3-lockwrap{position:relative}
.fr-a3-redact{filter:blur(3.2px);user-select:none;pointer-events:none;opacity:.75}
.fr-a3-bar{display:inline-block;height:9px;border-radius:3px;background:#c3cad5;vertical-align:middle}
.fr-a3-lock{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:10px}
.fr-a3-lock div{max-width:240px;text-align:center;background:rgba(255,255,255,.94);border:1px solid var(--rule-2);border-radius:10px;padding:12px 14px;font:12px/1.5 var(--sans);color:var(--muted);box-shadow:0 4px 18px rgba(16,21,28,.08)}
.fr-a3-lock b{display:block;color:var(--ink);font-size:13px;margin-bottom:3px}
.fr-a3-chips{display:flex;flex-wrap:wrap;gap:5px;margin:10px 0 8px}
.fr-a3-chip{font:700 10.5px/1 var(--mono);padding:4px 7px;border-radius:5px;background:var(--panel);border:1px solid var(--rule);color:var(--ink)}
.fr-a3-chip.err{background:var(--wash-e);border-color:rgba(192,57,43,.3);color:var(--err)}
.fr-a3-sbox{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:3px}
.fr-a3-sb{border:1px solid var(--rule);border-radius:5px;background:#fff;text-align:center;padding:3px 0 4px;font-variant-numeric:tabular-nums}
.fr-a3-sb span{display:block;font:600 8.5px/1.1 var(--mono);color:var(--faint)}
.fr-a3-sb b{display:block;font:700 12px/1.2 var(--mono);color:var(--ink)}
.fr-a3-sb.on{background:var(--O);border-color:var(--O)}
.fr-a3-sb.on span,.fr-a3-sb.on b{color:#fff}
.fr-a3-sbnote{font:11px/1.45 var(--mono);color:var(--muted);margin-top:6px;min-height:16px}
.fr-a3-sbnote b{color:var(--O)}
.fr-a3 .wctrl input[type="range"]{flex:1 1 160px;min-width:110px;width:auto}
.fr-a3 .wstat.done b{color:var(--peer)}
@media (prefers-reduced-motion:reduce){.fr-a3-ovf,.fr-a3-slot.anim{animation:none}}
@container (max-width:820px){
  .fr-a3-body{grid-template-columns:160px minmax(0,1fr)}
  .fr-a3-spec{grid-column:1 / -1;border-top:1px solid var(--rule)}
  .fr-a3-mid{border-right:0}
}
@container (max-width:560px){
  .fr-a3-body{grid-template-columns:1fr}
  .fr-a3-tape{border-right:0;border-bottom:1px solid var(--rule);display:block}
  .fr-a3-tapelist{display:flex;flex-wrap:wrap;gap:4px}
  .fr-a3-ins{width:auto;grid-template-columns:auto auto auto;margin:0}
  .fr-a3-ins .cur{display:none}
  .fr-a3-vm{grid-template-columns:minmax(64px,1fr) minmax(0,1.4fr) minmax(64px,1fr);gap:8px}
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
const mod = (x, m) => ((x % m) + m) % m;
const bin5 = (v) => (v >= 0 && v < 32 ? v.toString(2).padStart(5, '0') : '');
const neg = (v) => (v < 0 ? `−${Math.abs(v)}` : String(v));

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

export function mountA3(container, data, ctx) {
  injectStyle();
  const t = ctx.t;
  const spec = data.spec || {};
  const worlds = Array.isArray(data.worlds) ? data.worlds : [];

  const st = { w: 0, split: 'train', ex: 0, step: 0, reveal: false, playing: false, animFwd: false };
  let timer = null;
  let destroyed = false;

  const root = document.createElement('div');
  root.className = 'fr-a3';
  container.innerHTML = '';
  container.appendChild(root);

  const W = () => worlds[st.w];
  const M = () => W().modulus || 32;
  const progs = (split = st.split) => (split === 'train' ? W().train_programs : W().eval_programs) || [];
  const prog = () => progs()[st.ex];
  const trace = () => prog().trace || [];
  const lenRange = (split) => {
    const ls = progs(split).map((p) => p.ops.length);
    if (!ls.length) return '–';
    const lo = Math.min(...ls); const hi = Math.max(...ls);
    return lo === hi ? `${lo}` : `${lo}–${hi}`;
  };

  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
    st.playing = false;
  }
  function play() {
    if (st.step >= trace().length - 1) st.step = 0;
    st.playing = true;
    timer = setInterval(() => {
      if (destroyed || !root.isConnected) { destroy(); return; }
      if (st.step >= trace().length - 1) { stop(); update(); return; }
      go(st.step + 1);
    }, PLAY_MS);
  }
  function go(s) {
    const n = trace().length;
    const ns = Math.max(0, Math.min(n - 1, s));
    st.animFwd = ns === st.step + 1;
    st.step = ns;
    update();
  }

  // Derive operand roles + the human-readable transform for one trace step
  function analyse(step) {
    const before = step.stack_before || [];
    const after = step.stack || [];
    const kind = step.op_kind;
    const binary = BINARY.has(kind) || before.length - after.length === 1;
    const b = before.length ? before[before.length - 1] : null;
    const a = binary ? (before.length >= 2 ? before[before.length - 2] : 0) : null;
    const used = binary ? Math.min(2, before.length) : before.length ? 1 : 0;
    const pushed = kind === 'DUP' ? 2 : kind === 'SWAP' ? 2 : 1;
    const top = after.length ? after[after.length - 1] : null;
    return { before, after, kind, binary, a, b, used, pushed, top };
  }

  // ---------------- Panels ----------------
  function tapeHtml() {
    const tr = trace();
    const opIdx = new Map((W().opcodes || []).map((o) => [o.idx, o]));
    return tr.map((s, i) => {
      const on = i === st.step;
      const fut = i > st.step;
      if (i === 0) {
        return `<button type="button" class="fr-a3-ins init ${on ? 'on' : ''}" data-act="jump" data-s="0" aria-current="${on ? 'step' : 'false'}"><span class="cur">${on ? '▶' : ''}</span><span class="n">0</span><span class="op">INIT<small>[${s.stack.join(' ')}]</small></span><span></span></button>`;
      }
      const o = opIdx.get(s.op_idx);
      const kind = st.reveal ? (s.op_kind || (o && o.kind) || '') : '';
      const ov = s.overflow && !fut ? `<span class="ov" title="${esc(t('overflow fired', '触发溢出'))}">⚠</span>` : '<span></span>';
      return `<button type="button" class="fr-a3-ins ${on ? 'on' : ''} ${fut ? 'fut' : ''}" data-act="jump" data-s="${i}" aria-current="${on ? 'step' : 'false'}"><span class="cur">${on ? '▶' : ''}</span><span class="n">${i}</span><span class="op">${esc(s.opcode)}${kind ? `<small>${esc(kind)}</small>` : `<small>${t('op', '指令')} #${s.op_idx}</small>`}</span>${ov}</button>`;
    }).join('');
  }

  function slotsHtml(stack, roles, anim) {
    const n = Math.max(SLOTS, stack.length);
    const out = [];
    for (let i = 0; i < n; i += 1) {
      if (i >= stack.length) { out.push('<div class="fr-a3-slot empty" aria-hidden="true"></div>'); continue; }
      const v = stack[i];
      const role = roles[i];
      const isTop = i === stack.length - 1;
      const cls = role ? (role.cls || '') : '';
      out.push(`<div class="fr-a3-slot ${cls} ${role && role.anim && anim ? 'anim' : ''}">${role && role.lab ? `<span class="lab">${role.lab}</span>` : ''}${isTop ? `<span class="top">${t('top', '栈顶')}</span>` : ''}<b>${v}</b><small>${bin5(v)}</small></div>`);
    }
    return `<div class="fr-a3-slots">${out.join('')}</div>`;
  }

  function vmHtml() {
    const tr = trace();
    const s = tr[st.step];
    const off = W().overflow_offset;
    const m = M();
    if (st.step === 0) {
      return `
        <div class="fr-a3-ok">● ${t('Program loaded — initial stack, top on the right/top. Step ▶ to execute.', '程序已载入 —— 初始栈（右/上为栈顶）。点击 ▶ 单步执行。')}</div>
        <div class="fr-a3-vm">
          <div class="fr-a3-col"><div class="fr-a3-colh">${t('before', '执行前')}</div>${slotsHtml([], [], false)}</div>
          <div class="fr-a3-xf"><span class="fr-a3-opc">INIT</span><span class="fr-a3-kind hid">init_stack</span></div>
          <div class="fr-a3-col"><div class="fr-a3-colh">${t('stack', '栈')}</div>${slotsHtml(s.stack, [], false)}</div>
        </div>
        <div class="fr-a3-help">${t(`Values live in ℤ/${m}. Every intermediate result that leaves [0, ${m - 1}] silently triggers the world's secret overflow rule.`, `所有值位于 ℤ/${m}。任何越出 [0, ${m - 1}] 的中间结果都会悄然触发该世界的秘密溢出规则。`)}</div>`;
    }
    const A = analyse(s);
    const bRoles = {};
    const nb = A.before.length;
    if (nb >= 1) bRoles[nb - 1] = { cls: 'use', lab: 'b' };
    if (A.binary && nb >= 2) bRoles[nb - 2] = { cls: 'use', lab: 'a' };
    const aRoles = {};
    const na = A.after.length;
    const bad = !!s.overflow;
    for (let k = 0; k < A.pushed && na - 1 - k >= 0; k += 1) aRoles[na - 1 - k] = { cls: `res${bad && k === 0 ? ' bad' : ''}`, lab: k === 0 ? 'r' : '', anim: true };

    // equation line
    let eq;
    const raw = s.raw;
    if (!st.reveal) {
      eq = `<div class="fr-a3-eq">f<sub>${esc(s.opcode)}</sub>(${A.binary ? `a = ${A.a}, b = ${A.b}` : `b = ${A.b}`}) = <span class="q">???</span> → ${t('observed', '观测到')} <b class="${bad ? 'bad' : 'good'}">${A.top}</b></div>
            <div class="fr-a3-eq" style="color:var(--muted)">${t('Semantics, constants and the overflow rule are hidden — toggle Reveal to see the real formula.', '语义、常数与溢出规则均被隐藏 —— 打开「揭示」查看真实公式。')}</div>`;
    } else {
      const expr = TEMPL[A.kind] || s.formula || A.kind;
      const sub = expr.replace(/\b([ab])\b/g, (mm) => (mm === 'a' ? String(A.a) : String(A.b)));
      let detail = '';
      if (A.kind === 'SUBSTITUTE' && A.b != null) {
        detail = `<div class="fr-a3-eq" style="color:var(--muted)">(${A.b} & 16) | S[${A.b & 15}] = ${A.b & 16} | ${W().sbox_low4[A.b & 15]}</div>`;
      } else if (A.kind === 'COND_FLIP' && A.a != null) {
        detail = `<div class="fr-a3-eq" style="color:var(--muted)">a = ${A.a} ${A.a & 1 ? t('is odd → flip', '为奇数 → 翻转') : t('is even → keep b', '为偶数 → 保留 b')}</div>`;
      }
      const tail = raw == null
        ? `→ <b class="good">${A.top}</b>`
        : bad
          ? `= <b class="bad">${neg(raw)}</b> ∉ [0, ${m - 1}]`
          : `= <b class="good">${raw}</b>`;
      eq = `<div class="fr-a3-eq"><b>${esc(expr)}</b> <span style="color:var(--faint)">⟶</span> ${esc(sub)} ${tail}</div>${detail}`;
      if (bad && raw != null) eq += `<div class="fr-a3-eq">→ (${neg(raw)} + ${off}) mod ${m} = <b class="bad">${mod(raw + off, m)}</b></div>`;
    }

    const banner = bad
      ? (st.reveal && raw != null
        ? `<div class="fr-a3-ovf" role="status"><span class="tag">OVERFLOW</span><span>${t(`step ${st.step}: raw ${neg(raw)} ∉ [0, ${m - 1}] → (${neg(raw)} + ${off}) mod ${m} = ${mod(raw + off, m)}`, `第 ${st.step} 步：原值 ${neg(raw)} ∉ [0, ${m - 1}] → (${neg(raw)} + ${off}) mod ${m} = ${mod(raw + off, m)}`)}<small>${t(`naive raw mod ${m} would give ${mod(raw, m)} — off by +${off}`, `朴素 mod ${m} 会得到 ${mod(raw, m)} —— 偏差 +${off}`)}</small></span></div>`
        : `<div class="fr-a3-ovf" role="status"><span class="tag">OVERFLOW</span><span>${t(`step ${st.step}: ??? wrap anomaly`, `第 ${st.step} 步：??? 回绕异常`)}<small>${t('the result does not follow plain modular arithmetic', '结果不符合普通模运算')}</small></span></div>`)
      : `<div class="fr-a3-ok">✓ ${t(`step ${st.step}: result stays inside [0, ${m - 1}] — no overflow`, `第 ${st.step} 步：结果位于 [0, ${m - 1}] 内 —— 无溢出`)}</div>`;

    const arrow = `<svg class="fr-a3-arrow" viewBox="0 0 100 14" preserveAspectRatio="none" aria-hidden="true"><line x1="2" y1="7" x2="94" y2="7" stroke="${bad ? '#c0392b' : '#1d272a'}" stroke-width="1.6" vector-effect="non-scaling-stroke"/><path d="M90,2 L98,7 L90,12" fill="none" stroke="${bad ? '#c0392b' : '#1d272a'}" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>`;
    return `
      ${banner}
      <div class="fr-a3-vm">
        <div class="fr-a3-col"><div class="fr-a3-colh">${t('before', '执行前')}</div>${slotsHtml(A.before, bRoles, false)}</div>
        <div class="fr-a3-xf">
          <span class="fr-a3-opc">${esc(s.opcode)}</span>
          <span class="fr-a3-kind ${st.reveal ? '' : 'hid'}">${st.reveal ? esc(A.kind) : t(A.binary ? 'binary · f = ?' : 'unary · f = ?', A.binary ? '二元 · f = ?' : '一元 · f = ?')}</span>
          ${arrow}
          <span class="fr-a3-res ${bad ? 'bad' : ''}">${A.top}</span>
        </div>
        <div class="fr-a3-col"><div class="fr-a3-colh">${t('after', '执行后')}</div>${slotsHtml(A.after, aRoles, st.animFwd)}</div>
      </div>
      <div class="fr-a3-alu"><span class="lbl">${t('ALU readout', '运算单元读数')}</span>${eq}</div>`;
  }

  function specHtml() {
    const w = W();
    const s = trace()[st.step];
    const ops = w.opcodes || [];
    const useCount = new Map();
    for (const i of prog().ops) useCount.set(i, (useCount.get(i) || 0) + 1);
    if (!st.reveal) {
      const rows = ops.map((o) => `<tr><td class="i">${o.idx}</td><td class="oc">${esc(o.opcode)}</td><td><span class="fr-a3-bar" style="width:${46 + ((o.idx * 13) % 30)}px"></span></td><td><span class="fr-a3-bar" style="width:${38 + ((o.idx * 29) % 44)}px"></span></td></tr>`).join('');
      const sb = Array.from({ length: 16 }, (_, i) => `<div class="fr-a3-sb"><span>${i}</span><b>?</b></div>`).join('');
      return `
        <div class="fr-a3-h">${t('Secret machine spec', '秘密机器规格')}<em>🔒</em></div>
        <div class="fr-a3-lockwrap">
          <div class="fr-a3-redact" aria-hidden="true">
            <table class="fr-a3-spectab"><tbody>${rows}</tbody></table>
            <div class="fr-a3-chips"><span class="fr-a3-chip">mod ??</span><span class="fr-a3-chip">offset ??</span></div>
            <div class="fr-a3-sbox">${sb}</div>
          </div>
          <div class="fr-a3-lock"><div><b>${t('Hidden from the agent', '对智能体隐藏')}</b>${t('8 opcode semantics, a 16-entry low-4 S-box and the overflow offset are redrawn per world. Only 2–3-instruction probes are allowed during adaptation.', '8 条指令语义、16 项低 4 位 S-box 与溢出偏移量在每个世界都会重新抽取。适配阶段仅允许 2–3 条指令的探测程序。')}</div></div>
        </div>`;
    }
    const cur = s && s.op_idx != null ? s.op_idx : -1;
    const rows = ops.map((o) => `<tr class="${o.idx === cur ? 'on' : ''}"><td class="i">${o.idx}</td><td class="oc">${esc(o.opcode)}</td><td class="k">${esc(o.kind)}</td><td class="f">${esc(TEMPL[o.kind] || o.formula)}</td><td class="u">${useCount.get(o.idx) ? `×${useCount.get(o.idx)}` : ''}</td></tr>`).join('');
    const isSub = s && s.op_kind === 'SUBSTITUTE' && s.stack_before && s.stack_before.length;
    const bTop = isSub ? s.stack_before[s.stack_before.length - 1] : null;
    const li = isSub ? bTop & 15 : -1;
    const sbox = w.sbox_low4 || [];
    const sb = sbox.map((v, i) => `<div class="fr-a3-sb ${i === li ? 'on' : ''}" title="S[${i}] = ${v}"><span>${i}</span><b>${v}</b></div>`).join('');
    const note = isSub
      ? `b = ${bTop} → ${t('low 4 bits', '低 4 位')} ${li} → <b>S[${li}] = ${sbox[li]}</b>, ${t('keep bit 4', '保留第 4 位')} (${bTop & 16}) → ${(bTop & 16) | sbox[li]}`
      : t('S-box lookup lights up whenever a SUBSTITUTE opcode executes.', '执行 SUBSTITUTE 指令时，此处高亮查表位置。');
    return `
      <div class="fr-a3-h">${t('Secret machine spec', '秘密机器规格')}<em>${t('revealed', '已揭示')}</em></div>
      <table class="fr-a3-spectab"><tbody>${rows}</tbody></table>
      <div class="fr-a3-chips"><span class="fr-a3-chip">mod ${M()}</span><span class="fr-a3-chip err">${t('overflow offset', '溢出偏移')} +${w.overflow_offset}</span><span class="fr-a3-chip">${t('x ∉ [0,31] → (x + off) mod 32', 'x ∉ [0,31] → (x + off) mod 32')}</span></div>
      <div class="fr-a3-h" style="margin-top:4px">${t('Low-4 S-box · S[x] for x = b & 15', '低 4 位 S-box · S[x]，x = b & 15')}</div>
      <div class="fr-a3-sbox">${sb}</div>
      <div class="fr-a3-sbnote">${note}</div>`;
  }

  function summaryHtml() {
    const p = prog();
    const tr = trace();
    const nOv = tr.filter((s) => s.overflow).length;
    const seenOv = tr.slice(0, st.step + 1).filter((s) => s.overflow).length;
    return `
      <span>${t('init', '初始栈')} <b>[${p.init_stack.join(', ')}]</b></span>
      <span>${p.ops.length} ${t('instructions', '条指令')}</span>
      <span>${t('target', '目标')} y = <b>${p.y}</b></span>
      <span>${t('overflows', '溢出')} <span class="ovc">${seenOv}</span>${st.reveal ? ` / ${nOv}` : ' / ?'}</span>
      <span style="margin-left:auto">${st.split === 'train' ? t('adaptation probe', '适配探测') : t('OOD evaluation program', 'OOD 评测程序')}</span>`;
  }

  // ---------------- Build / update ----------------
  const refs = {};
  function build() {
    const exs = progs();
    if (st.ex >= exs.length) st.ex = 0;
    root.innerHTML = `
      <div class="wbar-dark">
        <div>
          <div class="wtitle">${t('Mutant Stack DSL · mod-32 VM debugger', '变异栈 DSL · 模 32 虚拟机调试器')}</div>
          <div class="wsub">${t(`World ${st.w} · 8 nonce opcodes · secret S-box + overflow offset`, `世界 ${st.w} · 8 个无义指令 · 秘密 S-box 与溢出偏移`)}</div>
        </div>
        <div class="fr-a3-ctl">
          <span class="fr-a3-grp"><span class="fr-a3-glbl">${t('World', '世界')}</span><span class="wseg" role="group" aria-label="${t('World', '世界')}">
            ${worlds.map((_, i) => `<button type="button" class="wbtn" data-act="world" data-v="${i}" aria-pressed="${i === st.w}">${i}</button>`).join('')}
          </span></span>
          <span class="fr-a3-grp"><span class="fr-a3-glbl">${t('Split', '划分')}</span><span class="wseg" role="group" aria-label="${t('Split', '划分')}">
            <button type="button" class="wbtn" data-act="split" data-v="train" aria-pressed="${st.split === 'train'}">${t(`Adapt · len ${lenRange('train')}`, `适配 · 长 ${lenRange('train')}`)}</button>
            <button type="button" class="wbtn" data-act="split" data-v="eval" aria-pressed="${st.split === 'eval'}">${t(`OOD Eval · len ${lenRange('eval')}`, `OOD 评测 · 长 ${lenRange('eval')}`)}</button>
          </span></span>
          <span class="fr-a3-grp"><span class="fr-a3-glbl">${t('Example', '样例')}</span><span class="wseg" role="group" aria-label="${t('Example', '样例')}">
            ${exs.map((_, i) => `<button type="button" class="wbtn" data-act="ex" data-v="${i}" aria-pressed="${i === st.ex}">${t('Ex', '例')} ${i + 1}</button>`).join('')}
          </span></span>
          <button type="button" class="fr-a3-reveal" data-act="reveal" aria-pressed="${st.reveal}"><i></i>${t('Reveal Hidden Opcodes & S-Box', '揭示隐藏指令与 S-box')}</button>
        </div>
      </div>
      <div class="fr-a3-sum" data-r="sum"></div>
      <div class="fr-a3-body">
        <div class="fr-a3-tape">
          <div class="fr-a3-h">${t('Program tape', '程序带')}</div>
          <div class="fr-a3-tapelist" data-r="tape"></div>
          <div class="fr-a3-tapehint">${t('Click any instruction to jump.', '点击任一指令跳转。')}</div>
        </div>
        <div class="fr-a3-mid" data-r="vm" aria-live="polite"></div>
        <div class="fr-a3-spec" data-r="spec"></div>
      </div>
      <div class="wctrl">
        <button type="button" class="wbtn-sm primary" data-act="play" data-r="play"></button>
        <button type="button" class="wbtn-sm" data-act="prev" aria-label="${t('Previous step', '上一步')}">◀</button>
        <button type="button" class="wbtn-sm" data-act="next" aria-label="${t('Next step', '下一步')}">▶</button>
        <label style="flex:1 1 180px;min-width:0"><span>${t('Step', '步')}</span><input type="range" data-r="slider" min="0" step="1" aria-label="${t('Execution step', '执行步')}"></label>
        <span class="wstat" data-r="stat"></span>
      </div>
      ${benchStrip(ctx, spec)}`;
    for (const el of root.querySelectorAll('[data-r]')) refs[el.dataset.r] = el;
    update();
  }

  function update() {
    if (!refs.vm) return;
    const tr = trace();
    const s = tr[st.step];
    refs.sum.innerHTML = summaryHtml();
    refs.tape.innerHTML = tapeHtml();
    refs.vm.innerHTML = vmHtml();
    refs.spec.innerHTML = specHtml();
    refs.slider.max = String(tr.length - 1);
    refs.slider.value = String(st.step);
    refs.play.textContent = st.playing ? t('❚❚ Pause', '❚❚ 暂停') : st.step >= tr.length - 1 ? t('↺ Replay', '↺ 重播') : t('▶ Play', '▶ 播放');
    refs.play.setAttribute('aria-pressed', String(st.playing));
    const top = s.stack.length ? s.stack[s.stack.length - 1] : '—';
    const end = st.step === tr.length - 1;
    const y = prog().y;
    refs.stat.className = `wstat${end ? (top === y ? ' done' : ' err') : s.overflow ? ' err' : ''}`;
    refs.stat.innerHTML = `${t('step', '步')} ${st.step}/${tr.length - 1} · ${t('top', '栈顶')} <b>${top}</b> · y = ${end ? `<b>${y}</b>${top === y ? ' ✓' : ' ✗'}` : `<span style="color:var(--faint)">${y}</span>`}`;
    st.animFwd = false;
  }

  function onClick(ev) {
    const btn = ev.target.closest('[data-act]');
    if (!btn || !root.contains(btn)) return;
    const act = btn.dataset.act;
    if (act === 'world') { const v = +btn.dataset.v; if (v !== st.w) { stop(); st.w = v; st.ex = 0; st.step = 0; build(); } }
    else if (act === 'split') { const v = btn.dataset.v; if (v !== st.split) { stop(); st.split = v; st.ex = 0; st.step = 0; build(); } }
    else if (act === 'ex') { const v = +btn.dataset.v; if (v !== st.ex) { stop(); st.ex = v; st.step = 0; build(); } }
    else if (act === 'reveal') { st.reveal = !st.reveal; btn.setAttribute('aria-pressed', String(st.reveal)); update(); }
    else if (act === 'play') { if (st.playing) stop(); else play(); update(); }
    else if (act === 'prev') { stop(); go(st.step - 1); }
    else if (act === 'next') { stop(); go(st.step + 1); }
    else if (act === 'jump') { stop(); go(+btn.dataset.s); }
  }
  function onInput(ev) {
    if (ev.target !== refs.slider) return;
    stop();
    go(+ev.target.value);
  }
  function onKey(ev) {
    if (ev.target.tagName === 'INPUT') return;
    if (ev.key === 'ArrowRight') { ev.preventDefault(); stop(); go(st.step + 1); }
    else if (ev.key === 'ArrowLeft') { ev.preventDefault(); stop(); go(st.step - 1); }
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
    root.innerHTML = `<div class="demo-loading">${t('No A3 worlds in data.', '数据中没有 A3 世界。')}</div>`;
    return destroy;
  }
  build();
  return destroy;
}
