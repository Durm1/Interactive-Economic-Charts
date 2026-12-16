# CIE 9708 AS · Interactive Economic Charts

[![CI](https://github.com/Durm1/Interactive-Economic-Charts/actions/workflows/ci.yml/badge.svg)](https://github.com/Durm1/Interactive-Economic-Charts/actions/workflows/ci.yml)
[![Deploy to GitHub Pages](https://github.com/Durm1/Interactive-Economic-Charts/actions/workflows/pages.yml/badge.svg)](https://durm1.github.io/Interactive-Economic-Charts/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

An interactive economics diagram workbench built specifically for the **Cambridge International AS Level Economics (9708, 2026–2028 syllabus)**. Instead of static textbook figures, every diagram is backed by an exact mathematical model: adjust elasticities, shifts, taxes, price controls, macroeconomic shocks, and trade policies in real time while reading live numerical readouts and bilingual English/Chinese commentary.

**[Live Demo](https://durm1.github.io/Interactive-Economic-Charts/)** · **[中文简介](#中文简介)** · **[All 16 Interactive Labs](#syllabus-coverage-16-interactive-labs)**

---

## Preview

| Diagram Index | Indirect Taxes & Subsidy (`3.2.1 · 3.2.2`) |
| :---: | :---: |
| ![Diagram Index](docs/screenshots/home.png) | ![Indirect Taxes and Subsidy](docs/screenshots/tax.png) |

| Aggregate Demand & Aggregate Supply (`4.3 · 4.6`) |
| :---: |
| ![AD/AS Diagram](docs/screenshots/adas.png) |

---

## Highlights

- **Active-Recall Mode (`Hide the result`)** — Draw the shifted curves first while hiding the new equilibrium labels, shaded welfare areas, and numeric readings so students predict the outcome before revealing the solution.
- **URL-Synced Shareable Scenarios** — Every parameter change updates the query string (e.g., `?lab=tax&instrument=advalorem&rate=20&ped=0.5&pes=1.5`), making any custom exam scenario bookmarkable and shareable with zero backend.
- **Exam-Accurate CIE 9708 Notation** — Uses Cambridge syllabus conventions (`P`, `P1`, `Pc`, `Pp`, `Q`, `Q1`, `Qd`, `Qs`, `Qe`, `LRAS`, `SRAS`, `AD`, `Yf`, `Pw`, `Pd`), hollow vs. filled equilibrium markers, and per-lab **Examiner Pitfall** reminders.
- **Bilingual English & Chinese Takeaways** — Live English explanations paired with concise Chinese summaries that adapt dynamically to the exact equilibrium, incidence, surplus, and welfare numbers.
- **Deterministic SVG Label Placement** — Weighted candidate-position collision avoidance keeps curve labels, equilibrium tags, axis quantities, and callouts readable across slider sweeps without iterative physics jitter.
- **Verified Economic Models** — Core supply/demand, elasticity, tax/subsidy incidence, deadweight loss, AD/AS, and trade equations are verified both in CLI automated tests (`vitest`) and in runtime sanity checks.

---

## 中文简介

这是一个面向 **剑桥国际 AS 经济学（CIE 9708，2026–2028 考纲）** 的交互式经济图表学习台。全站为纯静态 Web 应用，内置 **16 个交互式经济模型实验**，覆盖微观、宏观与国际经济全部核心考纲图形：

- **先预测，再揭晓（`Hide the result`）**：先画出移动后的曲线，隐藏新均衡点、面积与读数，便于课堂提问与考前主动回忆练习。
- **网址同步场景**：所有滑块参数与预设状态都会同步到 URL 查询参数，刷新不丢失，可直接复制链接分享给同学或老师。
- **贴合考纲标注与中英双语解读**：严格遵循 CIE 9708 考试符号与易错点提示（Examiner pitfall），并提供实时联动的中英双语说明。

---

## Syllabus Coverage (16 Interactive Labs)

| Section | Code | Interactive Lab | 中文名称 | Key Concepts & Controls |
| :--- | :--- | :--- | :--- | :--- |
| **1 Basic economic ideas** | `1.5` | Production possibility curve | 生产可能性曲线 | Increasing vs. constant opportunity cost, inside/outside points, economic growth shifts |
| **2 The price system** | `2.1 · 2.4` | Demand, supply and equilibrium | 需求、供给与均衡 | PED/PES slopes, demand & supply shifts, movements along curves, disequilibrium excess demand/supply |
| | `2.2 · 2.3` | Elasticity | 弹性 | Linear & hyperbolic PED, total expenditure box, arc PED calculator, PES intercepts, YED & XED linked markets |
| | `2.5` | Consumer and producer surplus | 消费者剩余与生产者剩余 | Dynamic CS/PS geometry (including supply crossing the Q-axis) and surplus transfers |
| **3 Micro intervention** | `3.2.1 · 3.2.2` | Indirect taxes and subsidy | 间接税与补贴 | Specific vs. ad valorem taxes, subsidies, tax incidence by elasticity, fiscal revenue/cost, deadweight loss |
| | `3.2.4 · 3.3.4` | Maximum and minimum prices | 最高限价与最低限价 | Binding vs. non-binding ceilings/floors, minimum wage unemployment, shortages & surpluses |
| | `3.2.5` | Buffer stock scheme | 缓冲库存 | Harvest shocks, price band floor/ceiling, agency buying/selling, stock exhaustion limits |
| | `3.1.2 · 3.2.6` | Merit and demerit goods | 优值品与劣值品 | Imperfect information gap between perceived and actual demand, under- and over-consumption |
| | `3.3.2` | Lorenz curve | 洛伦兹曲线 | Line of equality, redistribution shifts, illustrative Gini coefficient |
| **4 The macroeconomy** | `4.2` | Circular flow of income | 收入循环流量 | Closed vs. open economy, injections (`I + G + X`) vs. leakages (`S + T + M`) |
| | `4.3 · 4.6` | Aggregate demand and aggregate supply | 总需求与总供给 | Classical vertical LRAS & three-section Keynesian AS, demand-pull & cost-push inflation, output gap |
| **5 Macro policy** | `5.2 · 5.3 · 5.4` | Fiscal, monetary and supply-side policy | 财政、货币与供给政策 | Expansionary/contractionary AD shifts vs. productive-capacity LRAS shifts |
| **6 International** | `6.1` | Comparative advantage | 比较优势 | Dual-country PPC & Trading Possibility Curve (TPC), opportunity cost comparison, terms of trade bounds |
| | `6.2` | Tariffs, quotas and export subsidies | 关税、配额与出口补贴 | Small-economy world price `Pw`, domestic price `Pd`, tariff revenue, quota rent, DWL triangles |
| | `6.1.3 · 6.3` | Current account and terms of trade | 经常账户与贸易条件 | Goods, services, primary & secondary income balances, Terms of Trade index calculator |
| | `6.4 · 6.5` | Floating exchange rates | 浮动汇率 | Linked FX market & domestic AD/AS diagram, appreciation/depreciation effects, deficit-reduction policies |

---

## Quick Start

Requires **Node.js 18+** (Node 20 recommended).

```bash
# Install dependencies
npm ci

# Start local development server (http://localhost:5173)
npm run dev

# Type-check & run automated unit + smoke tests
npx tsc --noEmit
npm test

# Build static production bundle into dist/
npm run build

# Preview the built site locally
npm run preview
```

---

## Architecture

```text
src/
├── models/        # Pure TypeScript economic solvers (curve, market, adas, trade, ppc, lorenz, checks)
├── figures/       # Translates market model results into declarative diagram geometry
├── diagrams/      # SVG chart renderers + deterministic label/tick collision avoidance (labels.ts)
├── labs/          # 16 syllabus lab definitions (presets, controls, bilingual commentary, registry)
├── __tests__/     # Vitest CLI suite covering model invariants, all 16 labs + presets, slider limits & label layout
├── App.tsx        # Main workbench shell, URL state sync, active-recall mode, and error recovery
├── Home.tsx       # Responsive scaled-preview diagram index
└── sliderLimits.ts# Validation and application of persisted slider bounds (src/slider-limits.json)
```

### Deployment

The app builds to a pure static bundle in `dist/` with `base: process.env.VITE_BASE_PATH || "./"`, so the exact same output runs cleanly on both **GitHub Pages subpaths** (`/Interactive-Economic-Charts/`) and **root domains** (Cloudflare Pages, Vercel, Netlify):

- **GitHub Pages**: Automated via [`.github/workflows/pages.yml`](.github/workflows/pages.yml) on push to `main`.
- **Cloudflare Pages / Vercel / Netlify**: Set install command `npm ci`, build command `npm run build`, and output directory `dist`.
- **Dev-only Slider Limits Editor**: The local **Limits** editor (`PUT /api/slider-limits`) is automatically excluded from production builds; saved bounds from `src/slider-limits.json` are bundled at build time.

Additional design notes and deployment documentation are archived in [`docs/`](docs/).

---

## License

Released under the [MIT License](LICENSE) © 2026 Tommy Chen.
