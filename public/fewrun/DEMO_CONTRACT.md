# FewRun Interactive Demo Contract

All 10 interactive task demos live in `site/js/` as zero-dependency native ES modules (vanilla JS + SVG + Canvas).

## 1. Export Signature

Each file exports a single mount function:
- `site/js/demo_a1_othello.js` -> `export function mountA1(container, data, ctx)`
- `site/js/demo_a2_algebra.js` -> `export function mountA2(container, data, ctx)`
- `site/js/demo_a3_dsl.js` -> `export function mountA3(container, data, ctx)`
- `site/js/demo_b1_alchemy.js` -> `export function mountB1(container, data, ctx)`
- `site/js/demo_b2_causal.js` -> `export function mountB2(container, data, ctx)`
- `site/js/demo_b3_diagnostic.js` -> `export function mountB3(container, data, ctx)`
- `site/js/demo_b4_assembly.js` -> `export function mountB4(container, data, ctx)`
- `site/js/demo_c1_judge.js` -> `export function mountC1(container, data, ctx)`
- `site/js/demo_c2_manifold.js` -> `export function mountC2(container, data, ctx)`
- `site/js/demo_c3_glyph.js` -> `export function mountC3(container, data, ctx)`

### `ctx` Object Provided by `site/js/app.js`
```js
{
  lang: () => 'en' | 'zh',
  t: (en, zh) => string,              // returns en or zh for current lang
  onLangChange: (cb) => unsubscribe,  // called whenever user toggles EN/ZH
  receipts: Array<{                   // verified Day-1 receipts for this task_id
    task_id, track, solver_name, solver_sha, paradigm_tag, category,
    base_model, compute_track, split, budget, samples_used,
    score, std, norm, certified, adapt_sec, num_worlds
  }>
}
```

## 2. Visual Design & CSS Tokens (Shared `site/styles.css`)

Use the editorial house theme inspired by `mujoco-in-qwen`:
- Surfaces: `--bg (#ffffff)`, `--panel (#f3f5f8)`, `--rule (#e4e7ec)`, `--rule-2 (#cdd3dc)`, `--ink (#10151c)`, `--text (#2e3540)`, `--muted (#667080)`, `--faint (#98a1ae)`
- Semantic colors:
  - `--O (#1f5db8)` + `--wash-o (#eef4fc)`: Cobalt — Oracle, Active World Model, Agent, Certified Pass
  - `--I (#c8661a)` + `--wash-i (#fbf1e7)`: Amber — Foundation Models (Qwen), Opponent, Highlighted Mutation / Intervention
  - `--peer (#0f766e)` + `--wash-p`: Teal — Free Deductions, Classical ML, Verified / On-path
  - `--err (#c0392b)` + `--wash-e`: Crimson — Confounded / Failure / Overflow / Fizzle / Flipped Noise
  - `--base (#b6bdc8)`: Cool Slate — Random Floor / Inactive / Decoy
- Fonts: `--read` (serif), `--sans` (UI), `--mono` (`JetBrains Mono`, always use `font-variant-numeric: tabular-nums` for numbers).
- Shared shell classes available in `site/styles.css`:
  - `.wbox` (outer `1.5px solid var(--ink)` rounded-14px frame)
  - `.wbar` / `.wbar-dark` (top control header with `.wtitle`, `.wsub`)
  - `.wseg` + `.wbtn[aria-pressed="true"]` (segmented toggle buttons)
  - `.wbtn-sm` / `.wbtn-sm.primary` (play/step/reveal action buttons)
  - `.wctrl` (bottom transport/slider bar with `.wstat` / `.wstat.err` monospace pill)
  - `.fr-bench-strip` (subtle bottom footer showing Day-1 verified receipts from `ctx.receipts`)
- Scoped styles: Inject a `<style id="fr-style-<id>">` once into `document.head`, prefixing ALL custom selectors with `.fr-<id>-` (e.g. `.fr-a1-`, `.fr-b2-`) so there are zero collisions across the 10 widgets.
- Clean responsive layout: Look razor-sharp at `880px` wide (figure breakout width) AND collapse cleanly below `720px` (no horizontal clipping or overlapping labels).

## 3. Exact JSON Schemas (`data` argument = `{ spec, worlds }`)

Every `data` has `data.spec` (`task_id`, `name`, `track`, `mode`, `target_score`, `random_floor`, `oracle_ceiling`, `budgets`, `budget_unit`, `eval_size`) and `data.worlds` (3 deterministic worlds: `world_index` 0, 1, 2).

### Track A (`site/data/track_a.json`)
- **A1 (`a1`)**:
  - `world.rules`: `{ scoring_mode: "normal"|"misere"|"corners_weighted", wrap_edges: bool, flip_axes: "all8"|"ortho4"|"diag4", symbol_map: [empty, agent, opp] }`
  - `world.games`: `{ oracle: Frame[], random: Frame[] }`
  - `Frame`: `{ ply, turn, grid: int[6][6] (1=agent, -1=opponent, 0=empty), legal_actions: int[] (r*6+c), action_taken: int|null, last_opp_action: int (-1=none/pass), done: bool, score: float|null }`
- **A2 (`a2`)**:
  - `world`: `{ world_index, symbols: string[8], ops: string[4], tables: int[4][8][8], total_queries_needed: int, propagation_trace: Step[], train_examples: Ex[], eval_examples: Ex[] }`
  - `Step`: `{ q: int (1-based query #), op: 0..3, r: 0..7, c: 0..7, v: 0..7, deduced: Array<[op, r, c, v]> }` (Latin-square free deductions triggered by query `q`!)
  - `Ex`: `{ ast: int | [op_idx, left_ast, right_ast], depth: int, y: 0..7 }`
- **A3 (`a3`)**:
  - `world`: `{ world_index, modulus: 32, overflow_offset: int, sbox_low4: int[16], opcodes: Op[], train_programs: Prog[], eval_programs: Prog[] }`
  - `Op`: `{ idx, opcode, kind, formula }`
  - `Prog`: `{ init_stack: int[], ops: int[], y: int, trace: TraceStep[] }`
  - `TraceStep`: `{ step, op_idx, opcode, op_kind, formula, stack_before?: int[], stack: int[], raw: int|null, overflow: bool }`

### Track B (`site/data/track_b.json`)
- **B1 (`b1`)**:
  - `world`: `{ world_index, item_names: string[16], station_names: string[2], heldout_tier2: int (6..9), heldout_tier3: int (14..15), recipes: Recipe[], episodes: { oracle: Frame[], random: Frame[] } }`
  - `Recipe`: `{ product: int (6..15), i: int, j: int, mode: 0|1 }` (items 0..5 = Tier 0 base, 6..9 = Tier 1, 10..13 = Tier 2, 14..15 = Tier 3)
  - `Frame`: `{ step, target: int, inventory: Array<{item, name, count}>, action_triple: [i, j, mode]|null, result: string, produced: int|null, done: bool, score: float|null }`
  - Note: Check `recipes` matching `(i, j, mode)` (unordered `{i,j}`) or `result` string (`-> Name` vs fizzle) to determine whether a craft succeeded or destructively fizzled!
- **B2 (`b2`)**:
  - `world`: `{ world_index, nodes: Node[12], eval_cases: Case[] }`
  - `Node`: `{ id: 0..11, name: string, topo_pos: 0..11, is_root: bool, root_p: float|null, parents: int[], fn: "ROOT"|"AND"|"OR"|"XOR", in_pol: int[], out_pol: int }` (note: node id `11` is always target `Y`)
  - `Case`: `{ do: Record<str_id, 0|1>, target: 0|1, p_y1_do: float, p_y1_obs: float, obs_pred: 0|1, confounded: bool, do_marginals: float[12], obs_marginals: float[12] }`
- **B3 (`b3`)**:
  - `world`: `{ world_index, disease_names: string[16], test_names: string[20], node_tests: int[15] (heap-indexed binary tree: root=0, left=2i+1, right=2i+2; leaves 0..15 correspond to heap indices 15..30), leaf_diseases: int[16], decoy_tests: int[5], episodes: Ep[] }`
  - `Ep`: `{ episode_idx, true_disease: int, frames: Frame[] }`
  - `Frame`: `{ step, action: int|null, action_type: "start"|"test"|"diagnose", result: 0|1|null, on_active_path: bool|null, posterior: float[16], done: bool, score: float|null }`
- **B4 (`b4`)**:
  - `world`: `{ world_index, symbol_names: string[12], base_bits: int[12], classes: int[12] (0..2), interact_matrix: int[3][3], adapt_episode: Ep, eval_oracle: Ep, eval_single_symbol: Ep }`
  - `Ep`: `{ eval_mode: bool, agent: string, steps: Step[], num_correct: int, episode_score: float }`
  - `Step`: `{ symbol, prev_symbol (-1 at t=0), symbol_class, prev_class (-1 at t=0), base_bit, interact_flip, required, action, correct }`

### Track C (`site/data/track_c.json`)
- **C1 (`c1`)**:
  - `world`: `{ world_index, active_attrs: string[8], weights: float[8], eval_only_terms: string[], pairs: Pair[] }`
  - `Pair`: `{ domain_context, option_a, option_b, label: 0|1 (0 = Option A preferred, 1 = Option B preferred), bayes_clean_label: 0|1, levels_a: int[8] (-3..3), levels_b: int[8], linear_contrib_a_minus_b: float[8], quad_diff_a_minus_b: float, u_a: float, u_b: float }`
- **C2 (`c2`)**:
  - `world`: `{ world_index, eig_pos: float, eig_neg: float, lin_eval_acc: float, mlp_eval_acc: float, train_points: Pt[], eval_points: EvalPt[] }`
  - `Pt`: `{ u: float, v: float, radius: float, y: 0|1, clean: 0|1, flipped: bool, sensor64: float[64] }`
  - `EvalPt`: same as `Pt` + `{ lin_pred: 0|1, mlp_pred: 0|1 }`
- **C3 (`c3`)**:
  - `world`: `{ world_index, prototypes: int[8][10][10], values: int[8], op_names: { ADD: string, SUB: string }, holdout_matrix: int[8][8] (1=held-out eval pair, 0=train pair), eval_examples: Ex[] }`
  - `Ex`: `{ glyph_a: float[12][12], glyph_b: float[12][12], op_name: string, op_true: "ADD"|"SUB", g1: 0..7, g2: 0..7, v1: 0..7, v2: 0..7, y: 0..7 }`

## 4. Non-Negotiable Quality Bar
1. Every interactive control must actually work and cleanly manage timers (cancel `setInterval`/`requestAnimationFrame` when switching worlds, pausing, or re-rendering).
2. Always include a **World 0 / 1 / 2** switcher and a **"Reveal Secret Rule"** toggle (default: off or clearly framed so the viewer can feel the agent's fog-of-war first, OR clearly switch between "Agent View" and "Oracle / Secret Rule View").
3. Include a concise real-data benchmark footer (`.fr-bench-strip`) derived live from `ctx.receipts`, comparing the top verified solvers on that task (e.g., `active_world_model`, `classical_ml`, `qwen_*`, `random_floor`).
4. Full EN / 中文 bilingual support via `ctx.t(en, zh)` and `ctx.onLangChange(...)` preserving user interaction state on language switch.
5. Zero external imports, zero console warnings/errors, crisp SVG/Canvas rendering (handle `devicePixelRatio` on Canvas!).
