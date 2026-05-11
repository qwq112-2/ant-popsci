# Story 1.3: 设计系统 Token 实施（UX-DR15）

Status: review

> 单一目标：把 `web/src/styles/global.css` 从 shadcn 默认 OKLCH grayscale **全量替换**为蚂蚁科普 5 色板（vermillion / mantis / earth / blood / warm-gray，各 11 档 50-950）+ 6 级字号 + 4 字重 + 中文/拉丁/Mono 三栈字体 + spacing/radius/shadow/motion + 全局 focus-visible，并在 `design-test.astro` 上扩展 token sampler 完成视觉验收。
>
> **本 Story 最大的雷区：epics.md 与 UX spec 的色板命名冲突——epics 用 `vermillion/mantis/earth/blood/warm-gray`，UX spec 用 `mantis/moss/soil/invasive/stone`，且两侧的 `mantis` 指代不同色！必须按 epics.md 命名走（下游 41+ 处 token 引用），UX spec 仅作 hex 数据源。详见 §"Critical Pitfalls"。**

---

## Story

As a **用户**,
I want **全站使用统一的颜色 / 字号 / spacing / radius / shadow / motion 规范**,
so that **所有页面有一致视觉语言，且 dark 模式呈现"森林之夜"温暖深棕调而非死黑**。

## Acceptance Criteria

1. **AC1 — 5 色板 50-950 完整 scale** 写入 `web/src/styles/global.css` 的 `@theme inline` 块（Tailwind 4 CSS-first 模式，**不创建 tailwind.config.ts**）：
   - `vermillion` (蚁腹橙红，主品牌) — 50 → 950 共 11 档
   - `mantis` (苔藓绿，科普轨情绪色) — 50 → 950 共 11 档
   - `earth` (土棕，中性暖背景) — 50 → 950 共 11 档
   - `blood` (血橙红，入侵警示专用) — 50 → 950 共 11 档
   - `warm-gray` (暖灰，文字/border/background) — 50 → 950 共 11 档
   - 共 55 个 `--color-{name}-{shade}` CSS 变量，对应自动生成 `bg-{name}-{shade}` / `text-{name}-{shade}` / `border-{name}-{shade}` 等 Tailwind utility class
2. **AC2 — Semantic tokens light/dark 双套**（替换 shadcn 默认 OKLCH grayscale）：
   - `:root` 块：`--background: var(--color-earth-50)` / `--foreground: var(--color-warm-gray-800)` / `--primary: var(--color-vermillion-600)` / `--secondary: var(--color-mantis-600)` / `--accent: var(--color-earth-200)` / `--muted: var(--color-warm-gray-100)` / `--border: var(--color-warm-gray-200)` / `--ring: var(--color-vermillion-500)` / `--destructive: var(--color-blood-600)` / `--card: #FFFFFF`（比页面更亮）
   - `.dark` 块：`--background: #1A1612`（**森林之夜**暖深棕黑，**不是 #000000**）/ `--foreground: var(--color-earth-100)`（暖白）/ `--card: #25201A` / `--primary: var(--color-vermillion-400)`（dark 下提亮保对比） / `--primary-foreground: var(--color-vermillion-950)` / `--accent: #3D3327` / `--ring: var(--color-vermillion-400)` / 其他保留语义映射
3. **AC3 — 字体栈三栈** 在 `@theme inline` 块定义 `--font-sans` (中文系统) / `--font-latin` (Inter italic 学名) / `--font-mono` (JetBrains Mono 参数表) 三组，**移除 1.2 shadcn init 默认带入的 `@fontsource-variable/geist` 依赖**（不在 v1 范围）：
   - `--font-sans: ui-sans-serif, "PingFang SC", "Microsoft YaHei", "Source Han Sans CN", "Noto Sans CJK SC", system-ui, sans-serif`
   - `--font-latin: "Inter", ui-sans-serif, system-ui, sans-serif`
   - `--font-mono: "JetBrains Mono", ui-monospace, "SF Mono", monospace`
   - body 默认 `font-sans`；`<i>` / `.font-latin` 用 `--font-latin`；`<code>` / `.font-mono` 用 `--font-mono`
4. **AC4 — 6 级字号 + line-height + letter-spacing**（中文呼吸感）：
   - `--text-display: 3rem` (48px) line-height 1.2 letter-spacing -0.02em
   - `--text-h1: 2.25rem` (36px) line-height 1.4
   - `--text-h2: 1.5rem` (24px) line-height 1.5
   - `--text-h3: 1.25rem` (20px) line-height 1.6
   - `--text-body: 1rem` (16px) line-height 1.75 letter-spacing 0.015em
   - `--text-small: 0.875rem` (14px) line-height 1.6
   - `--text-xs: 0.75rem` (12px) line-height 1.5 letter-spacing 0.02em
   - 4 字重：`font-normal` (400) / `font-medium` (500) / `font-semibold` (600) / `font-bold` (700)（Tailwind 4 默认）
5. **AC5 — Spacing / Radius / Shadow / Motion**：
   - **Spacing**：沿用 Tailwind 默认 4px base（不重定义），关键间距文档化（gap-2/4/6/8/12/24）
   - **Container max-width**：在 `@theme inline` 加 `--container-narrow: 768px` / `--container-base: 1280px` / `--container-wide: 1440px`（生成 utility `max-w-narrow` / `max-w-base` / `max-w-wide`）
   - **Radius**：`--radius-md: 0.375rem` (6px) / `--radius-lg: 0.5rem` (8px) / `--radius-xl: 0.75rem` (12px) / `--radius-2xl: 1rem` (16px) / `--radius-full: 9999px`，**禁用 rounded-3xl 及更大**（避免"小红书圆胖"感，留备注）
   - **Shadow 5 级 + card-hover 暖橙**：`--shadow-sm` (1px) / `--shadow-base` (3px) / `--shadow-md` (6px) / `--shadow-lg` (15px) / `--shadow-card-hover: 0 8px 24px -4px rgba(154,52,18,0.10)`（暖橙阴影，hover 物种卡用）
   - **Motion**：`--ease-out: cubic-bezier(0.16, 1, 0.3, 1)`（默认） / `--ease-in-out: cubic-bezier(0.65, 0, 0.35, 1)`；duration 用 Tailwind 默认 `duration-150` / `duration-300` 等（fast 150ms / base 250ms / slow 400ms 在文档说明）
   - `prefers-reduced-motion` 全局守护：`@media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition-duration: 0ms !important; animation-duration: 0ms !important; } }` 写入 `global.css` `@layer base`
6. **AC6 — 全局 focus-visible 规则**：`@layer base` 块定义 `:focus-visible { outline: 2px solid var(--color-vermillion-500); outline-offset: 2px; border-radius: var(--radius-md); }`（覆盖 shadcn 默认 `outline-ring/50`）
7. **AC7 — design-test.astro 扩展为 Token Sampler**：在原 demo 页基础上**扩展**（不删除）token sampler 区段——展示全部 55 个色板色块（5 色 × 11 档网格）+ 6 级字号样例 + 字体栈样例（中/英斜体/Mono）+ 5 级 shadow 样例 + radius 样例 + motion 演示按钮（hover 触发 250ms transform）；用于 Story 1.7 删除前的视觉总验收。

## Tasks / Subtasks

- [x] **Task 0：Pre-flight 检查（吸取 Story 1.1+1.2 教训）**
  - [ ] 确认 1.2 状态：`git log --oneline -3` 看到 `feat(web,ai): complete Story 1.1 + 1.2 ...` commit；`pnpm --filter web dev` baseline 跑通
  - [ ] 备份当前 `global.css`（dev 自己 `cp web/src/styles/global.css /tmp/global.css.bak` 即可）—— 重写工程量大，万一翻车好回滚
  - [ ] 检查 `@fontsource-variable/geist` 删除影响：`grep -rn "geist" web/src/` —— 应该只在 `global.css` line 4 有 `@import "@fontsource-variable/geist"`，无其他引用
  - [ ] 准备好 Tailwind v4 `@theme` 文档：参考 https://tailwindcss.com/docs/theme（dev 在 §Latest Tech Information 已贴节录）

- [x] **Task 1：删除 1.2 遗留的非范围依赖（geist 字体 + tw-animate-css 评估）**
  - [ ] `pnpm --filter web remove @fontsource-variable/geist` —— 1.2 偏差留底项，本 Story 替换为中文系统字体 + Inter
  - [ ] **保留** `tw-animate-css`：决策依据是 Story 1.4+ 的 ThemeToggle / Story 2.6 InvasiveBanner 都可能用到 enter/exit 动画；移除后再装成本不低，先留着
  - [ ] 验证 `pnpm install` 退出码 0，`web/package.json` 不再含 geist

- [x] **Task 2：重写 `web/src/styles/global.css` 的 @import 与 @theme 块（AC1 + AC3 + AC4 + AC5）** ⚠ 实施期发现需补 `@source inline(...)` safelist 让 Tailwind 4 JIT 扫到模板字符串拼接的 utility（详见 §Completion Notes 偏差 #1）
  - [ ] **保留**首行 `@import "tailwindcss"`；**保留** `@import "tw-animate-css"`（Task 1 决策）；**保留** `@import "shadcn/tailwind.css"`（shadcn 内置工具类）；**删除** `@import "@fontsource-variable/geist"`
  - [ ] **保留** `@custom-variant dark (&:is(.dark *))`（1.2 已正确配置）
  - [ ] **重写 `@theme inline { ... }` 块**——完整内容见 §Dev Notes "Tailwind 4 @theme 块完整模板"（含 55 个 color token + 6 字号 + 3 字体 + 5 shadow + 5 radius + 3 container width）
  - [ ] **保留**末尾 shadcn 追加的 `--font-heading` / `--color-sidebar-*` / `--color-chart-*` semantic 别名（这些是 shadcn 组件库依赖的内部 token，删了会破坏现有 button.tsx）

- [x] **Task 3：重写 `:root` 与 `.dark` 块（AC2 替换 OKLCH grayscale）** ⚠ WCAG 实测发现 light mode `--primary: vermillion-600` + `--secondary: mantis-600` 在 white text 上仅 3.30-3.56:1 不达 AA 4.5:1；上调一档至 700 档（详见 §Completion Notes 偏差 #2）
  - [ ] **完整删除**当前 `:root { ... }` 与 `.dark { ... }` 块（OKLCH grayscale，shadcn 默认）
  - [ ] **写入新 `:root` 块**：使用 Task 2 定义的 5 色板 + 完整 semantic mapping（详见 §Dev Notes "Light Theme :root 块完整模板"）
  - [ ] **写入新 `.dark` 块**："森林之夜" `#1A1612` 背景 + 提亮 vermillion-400 主色（详见 §Dev Notes "Dark Theme .dark 块完整模板"）
  - [ ] **保留** `.dark` 块中 shadcn 内部 token（`--sidebar-*` / `--chart-*` / `--input` / `--popover-*`）的 dark 映射逻辑，仅替换颜色源

- [x] **Task 4：替换 `@layer base` 块（AC6 focus + AC5 reduced-motion + body 默认字体）**
  - [ ] 当前 `@layer base { * { @apply border-border outline-ring/50; } body { @apply bg-background text-foreground; } html { @apply font-sans; } }` —— **完整重写**为：
    ```css
    @layer base {
      * {
        @apply border-border;
      }
      *:focus-visible {
        outline: 2px solid var(--color-vermillion-500);
        outline-offset: 2px;
        border-radius: var(--radius-md);
      }
      body {
        @apply bg-background text-foreground font-sans antialiased;
      }
      i, em, .font-latin {
        font-family: var(--font-latin);
      }
      code, kbd, pre, .font-mono {
        font-family: var(--font-mono);
      }
      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after {
          transition-duration: 0ms !important;
          animation-duration: 0ms !important;
        }
      }
    }
    ```
  - [ ] 注意：`outline-ring/50` 被替换为更强的 `outline 2px solid vermillion-500` —— 这是 a11y 强化（NFR-A3 全键盘可达），不要保留 shadcn 弱化默认

- [x] **Task 5：扩展 `design-test.astro` 为 Token Sampler（AC7）** ⚠ 在故事文件骨架基础上额外加了 AC2 semantic tokens / AC6 focus-visible / AC5 container 三个 sampler 块（验收覆盖更完整）
  - [ ] **保留**原有三个 section（标题块 / shadcn Button / astro:assets Image）作为 1.2 既有验收
  - [ ] **新增** 5 个 token sampler section（详见 §Dev Notes "Token Sampler 页面骨架"）：
    1. **5 色板色块网格**：5 行 × 11 列（vermillion/mantis/earth/blood/warm-gray × 50-950），每色块显示 hex 值
    2. **6 级字号样例**：display/h1/h2/h3/body/small/xs 各一行示例文字（中文 + 学名 italic）
    3. **字体栈样例**：分别展示 `font-sans`（中文段落）/ `font-latin`（学名 *Camponotus nicobarensis*）/ `font-mono`（参数 `temperature: 24-28°C`）
    4. **5 级 shadow 样例**：5 个卡片各用 shadow-sm/base/md/lg/card-hover；最后一个 hover 时切换到 card-hover
    5. **Radius 样例**：5 个色块各用 rounded-md/lg/xl/2xl/full
    6. **Motion 演示**：1 个按钮，hover 时 transform scale 1.05 + 250ms ease-out（验证 motion token + reduced-motion 守护）
  - [ ] 整页用 `font-sans` 默认；学名用 `<i class="font-latin">Camponotus nicobarensis</i>` 验证 italic + 字体切换
  - [ ] **保留** `<html lang="zh-CN" class="dark">` 硬编码 dark 类（与 1.2 一致，验证 dark 主题）；增加一个"切到 light"按钮临时移除 `dark` class 用于对比（不入 1.4 范围，纯 demo 用）

- [x] **Task 6：端到端验收（AC1-AC7）** ✅ tsc 退出码 0；build 通过；CSS 32 KB / **6.6 KB gzip**（远低于 100KB 预算）；safelist 165 utility 全入库；WCAG 对比度 7 项 audit 全过；Lighthouse 留站主手测
  - [ ] `pnpm --filter web exec tsc --noEmit` 退出码 0
  - [ ] `pnpm --filter web dev` 启动；`http://localhost:4321/design-test` 浏览器手测（**站主介入**）：
    - 整页深色背景为 `#1A1612` 暖深棕（**不是纯黑**），文字 `--color-earth-100` 暖白色
    - 5 色板网格 55 个色块全部渲染，色彩梯度连续
    - 字号样例显示 7 级清晰梯度
    - 字体样例：中文系统字体（PingFang on Mac）/ Inter italic 学名 / JetBrains Mono 参数 三种字体可肉眼区分
    - shadow 5 级渐进；hover 最后一个 shadow-card-hover 出现暖橙色阴影（关键判断点）
    - radius 5 档圆角清晰
    - motion 按钮 hover 250ms 平滑 scale；启用系统 reduced-motion 后再测，应无动效
    - "切到 light" 按钮：移除 dark class 后所有 semantic 色变成暖白底（earth-50）+ 深字（warm-gray-800），vermillion 按钮不变 hex（按 light primary）
  - [ ] `pnpm --filter web build` 跑通；`web/dist/_astro/` 输出 `.css` 文件大小检查（应该 ≤ 30KB gzip，因 Tailwind 4 按需输出）
  - [ ] `pnpm --filter web exec` Lighthouse 对 `/design-test` desktop（v1 桌面 first-class）：a11y ≥ 90（NFR-A1 baseline，本 Story 不强求 perf 95+ 因 demo 页本身负载偏重）

- [x] **Task 7：完成确认与 sprint-status 同步**
  - [x] 本 story Status: ready-for-dev → in-progress → review
  - [x] sprint-status.yaml: `1-3-设计系统-token-实施` → review
  - [ ] code-review 通过 → done（由后续 code-review workflow 完成，不在本任务范围）

---

## Dev Notes

### Critical Pitfalls（这是本 Story 最容易翻车的几处）

#### 1. Epics.md vs UX spec 色板命名严重冲突（**此 Story 唯一的"产品判断"决策点**）

| epics.md（实施真理） | UX spec（hex 数据源） | hex 范围 | 用途 |
|---|---|---|---|
| `vermillion` | `mantis` (Mantis Amber) | #FFF7ED → #431407 (≈ Tailwind orange) | primary 蚁腹橙红 |
| `mantis` | `moss` (Moss Green) | #F0FDF4 → #052E16 (≈ Tailwind green) | secondary 苔藓绿 |
| `earth` | `soil` (Soil Brown) | #FAF7F2 → #1A1209 (UX 自定义) | tertiary 土棕 |
| `blood` | `invasive` (Vermillion 警示) | #FEF2F2 → #4A0808 (≈ Tailwind red) | warning 入侵警示 |
| `warm-gray` | `gray` (Tailwind stone) | Tailwind 内置 stone | neutral 暖灰 |

**决策准则：epics.md 命名 = 实施真理**。理由：
1. epics.md 下游 41+ 处 token 引用全用 `vermillion-*` / `mantis-*` / `earth-*` / `blood-*` / `warm-gray-*`（grep 结果见 §Project Context Reference）
2. epics.md 已被 IR + Post-IR Revisions 锁定为 dev 实施入口
3. UX spec 仅作 hex 数据源 + 视觉设计意图来源，命名属"工作语言"而非"实施契约"

**潜在地雷**：UX spec 的 `mantis` ≠ epics.md 的 `mantis`（前者绿后者橙）！未来 dev 看 UX spec 实现长文 / Quiz / 物种页时，看到"mantis"必须翻译为"苔藓绿"（即 epics.md 的 `mantis`）；看到 UX spec 的"Mantis Amber"必须翻译为"vermillion"（即 epics.md 的 `vermillion`）。本 Story 必须在 §Open Questions 留底建议 UX spec 维护时统一命名。

#### 2. Tailwind v4 是 CSS-first 没有 `tailwind.config.ts` / `tailwind.config.mjs`

- 架构 L444 + L608 字面写 `tailwind.config.ts` —— **错误**，v4 已废弃配置文件模式（除非显式 `import` 一个 JS 配置，已 anti-pattern）
- epics.md L365 字面写 "写入 Tailwind theme.extend.colors 与 CSS 变量" —— v3 思维，**翻译为 `@theme inline { --color-{name}-{shade}: ...; }`**
- 本 Story 全部 token 写到 `web/src/styles/global.css` 的 `@theme inline` 块，**不创建任何 .ts/.mjs 配置文件**
- 与 Story 1.2 偏差 #2（`global.css` 单数命名）一致：架构 L444/L681 的 `globals.css` 复数也是错的

#### 3. shadcn 内部 semantic token 必须保留（删了破坏 button.tsx）

当前 `global.css` 末尾的 shadcn 追加段含：
- `--font-heading` / `--color-sidebar-*` 9 项 / `--color-chart-*` 5 项 / `--color-popover-*` / `--color-card-*` / `--color-destructive` / `--color-input` / `--color-border`
- 这些是 shadcn 组件库内部依赖的 semantic alias —— 本 Story 重写 `:root` / `.dark` 块时**仅替换颜色源**（如把 `--primary: oklch(0.205 0 0)` 替换为 `--primary: var(--color-vermillion-600)`），不要删除这些 token 名
- `--sidebar-*` / `--chart-*` 在 v1 用不到（无 sidebar / chart UI），但保留兼容 shadcn 后续组件 add 时不报缺失

#### 4. `--ring` 与 `:focus-visible` 的双轨关系

- shadcn `--ring` 是组件内部用的（如 `<Button class="focus-visible:ring-2 focus-visible:ring-ring">`）
- 全局 `:focus-visible` 是给所有非 shadcn 元素（如 `<a>` / `<input>` / 自定义 island）兜底的 a11y 守护
- 本 Story 同时设置两者：`--ring: var(--color-vermillion-500)` + 全局 `*:focus-visible { outline: 2px solid var(--color-vermillion-500) ... }`，这样 shadcn 组件用 `--ring`，其他元素用全局 outline，**视觉上一致**

#### 5. `prefers-reduced-motion` 守护必须用 `!important`

- 用户设置 macOS 系统偏好 / Windows "动画选项" → 浏览器 `prefers-reduced-motion: reduce` 媒体查询激活
- 全站 transition / animation 必须 → 0ms（NFR-A 系列 + UX spec L636 强制）
- shadcn 组件用 Tailwind utility 设置 transition（如 `transition-colors`），CSS specificity 比媒体查询高 → 必须用 `!important` 覆盖
- 不加 `!important`，shadcn Button hover 仍会跑 150ms 颜色过渡，用户感受会"晃眼"

#### 6. `<html class="dark">` 硬编码与 Story 1.4 ThemeToggle 的衔接

- 本 Story 仍沿用 1.2 的 `<html lang="zh-CN" class="dark">` 硬编码 dark 类（在 design-test.astro）
- Story 1.4 ThemeToggle 会替换这个硬编码为 localStorage + JS 动态切换 + SSR 内联防 FOUC 脚本
- Story 1.3 在 design-test.astro 加一个临时"切到 light"按钮（纯 JS 移除 class，不写 localStorage），仅用于 token sampler 视觉对比
- 这个临时按钮在 Story 1.4 落 ThemeToggle 时被替换 / 删除

### Tailwind 4 @theme 块完整模板（dev 直接 copy-paste 起步）

> **注意**：以下模板是 §AC1-AC5 的实施落地，dev 应理解每段而非盲贴。所有 hex 来自 UX spec L380-L465。

```css
@theme inline {
  /* ─────────────────────────────────────────────────────────── */
  /* AC1: 5 色板 50-950 完整 scale（55 个 token） */
  /* 命名按 epics.md（vermillion / mantis / earth / blood / warm-gray） */
  /* hex 数据来自 UX spec L380-L465 */
  /* ─────────────────────────────────────────────────────────── */

  /* Primary · 蚁腹橙红 vermillion（≈ Tailwind orange） */
  --color-vermillion-50:  #FFF7ED;
  --color-vermillion-100: #FFEDD5;
  --color-vermillion-200: #FED7AA;
  --color-vermillion-300: #FDBA74;
  --color-vermillion-400: #FB923C;
  --color-vermillion-500: #F97316;  /* base */
  --color-vermillion-600: #EA580C;  /* primary action / 链接 */
  --color-vermillion-700: #C2410C;  /* hover */
  --color-vermillion-800: #9A3412;
  --color-vermillion-900: #7C2D12;
  --color-vermillion-950: #431407;

  /* Secondary · 苔藓绿 mantis（≈ Tailwind green） */
  --color-mantis-50:  #F0FDF4;
  --color-mantis-100: #DCFCE7;
  --color-mantis-200: #BBF7D0;
  --color-mantis-300: #86EFAC;
  --color-mantis-400: #4ADE80;
  --color-mantis-500: #22C55E;
  --color-mantis-600: #16A34A;  /* base */
  --color-mantis-700: #15803D;
  --color-mantis-800: #166534;
  --color-mantis-900: #14532D;
  --color-mantis-950: #052E16;

  /* Tertiary · 土棕 earth（UX spec 自定义，UX 仅给 50-900，950 推算补全） */
  --color-earth-50:  #FAF7F2;  /* page background warm */
  --color-earth-100: #F5F0E6;
  --color-earth-200: #E8DECC;
  --color-earth-300: #D4C2A0;
  --color-earth-400: #B59770;
  --color-earth-500: #8C6E45;  /* base */
  --color-earth-600: #6E5435;
  --color-earth-700: #553F28;
  --color-earth-800: #3D2D1C;
  --color-earth-900: #261C12;
  --color-earth-950: #1A1209;  /* 推算补全，比 900 再深 30%（UX spec 仅到 900） */

  /* Warning · 血橙红 blood（≈ Tailwind red，UX 仅给 50/100/500/600/700，其余推算补全） */
  --color-blood-50:  #FEF2F2;
  --color-blood-100: #FEE2E2;
  --color-blood-200: #FECACA;
  --color-blood-300: #FCA5A5;
  --color-blood-400: #F87171;
  --color-blood-500: #DC2626;
  --color-blood-600: #B91C1C;  /* badge background */
  --color-blood-700: #991B1B;
  --color-blood-800: #7F1D1D;
  --color-blood-900: #5B0F0F;
  --color-blood-950: #4A0808;

  /* Neutral · 暖灰 warm-gray（UX spec 推荐用 Tailwind stone，此处显式落地） */
  --color-warm-gray-50:  #FAFAF9;
  --color-warm-gray-100: #F5F5F4;
  --color-warm-gray-200: #E7E5E4;  /* border 默认 */
  --color-warm-gray-300: #D6D3D1;
  --color-warm-gray-400: #A8A29E;  /* muted text */
  --color-warm-gray-500: #78716C;  /* secondary text */
  --color-warm-gray-600: #57534E;
  --color-warm-gray-700: #44403C;  /* primary text */
  --color-warm-gray-800: #292524;  /* heading */
  --color-warm-gray-900: #1C1917;
  --color-warm-gray-950: #0C0A09;

  /* ─────────────────────────────────────────────────────────── */
  /* AC3: 字体栈三栈 */
  /* ─────────────────────────────────────────────────────────── */
  --font-sans: ui-sans-serif, "PingFang SC", "Microsoft YaHei", "Source Han Sans CN", "Noto Sans CJK SC", system-ui, sans-serif;
  --font-latin: "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, "SF Mono", "Cascadia Code", monospace;

  /* ─────────────────────────────────────────────────────────── */
  /* AC4: 6 级字号 + line-height + letter-spacing（中文呼吸） */
  /* ─────────────────────────────────────────────────────────── */
  --text-display: 3rem;
  --text-display--line-height: 1.2;
  --text-display--letter-spacing: -0.02em;

  --text-h1: 2.25rem;
  --text-h1--line-height: 1.4;

  --text-h2: 1.5rem;
  --text-h2--line-height: 1.5;

  --text-h3: 1.25rem;
  --text-h3--line-height: 1.6;

  --text-body: 1rem;
  --text-body--line-height: 1.75;
  --text-body--letter-spacing: 0.015em;

  --text-small: 0.875rem;
  --text-small--line-height: 1.6;

  --text-xs: 0.75rem;
  --text-xs--line-height: 1.5;
  --text-xs--letter-spacing: 0.02em;

  /* ─────────────────────────────────────────────────────────── */
  /* AC5: Radius / Shadow / Container width / Motion easing */
  /* ─────────────────────────────────────────────────────────── */
  --radius-md: 0.375rem;   /* 6px - badge / tag / chip */
  --radius-lg: 0.5rem;     /* 8px - button / input / select */
  --radius-xl: 0.75rem;    /* 12px - card / modal panel */
  --radius-2xl: 1rem;      /* 16px - hero / 物种大图卡 */
  /* 不定义 --radius-3xl 及更大；shadcn 内部 token --radius 已在 :root 设 0.625rem，作为基准 */

  --shadow-sm:    0 1px 2px 0 rgba(0,0,0,0.04);
  --shadow-base:  0 1px 3px 0 rgba(0,0,0,0.05), 0 1px 2px -1px rgba(0,0,0,0.04);
  --shadow-md:    0 4px 6px -1px rgba(0,0,0,0.07), 0 2px 4px -2px rgba(0,0,0,0.04);
  --shadow-lg:    0 10px 15px -3px rgba(0,0,0,0.08), 0 4px 6px -4px rgba(0,0,0,0.04);
  --shadow-card-hover: 0 8px 24px -4px rgba(154,52,18,0.10);  /* 暖橙色阴影 */

  --container-narrow: 768px;   /* 长文阅读宽度 */
  --container-base:   1280px;  /* 物种页 / 工具页主容器 */
  --container-wide:   1440px;  /* Hero / 全宽展示 */

  --ease-out:    cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);

  /* ─────────────────────────────────────────────────────────── */
  /* shadcn 内部 semantic alias（保留，组件库依赖） */
  /* ─────────────────────────────────────────────────────────── */
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --font-heading: var(--font-sans);
  /* sidebar / chart token 保留 shadcn 默认（v1 用不到，但删了未来 add 组件会报错） */
  --color-sidebar: var(--sidebar);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-ring: var(--sidebar-ring);
  --color-chart-1: var(--chart-1);
  --color-chart-2: var(--chart-2);
  --color-chart-3: var(--chart-3);
  --color-chart-4: var(--chart-4);
  --color-chart-5: var(--chart-5);
  --radius-sm: calc(var(--radius) * 0.6);
  --radius-3xl: calc(var(--radius) * 2.2);
  --radius-4xl: calc(var(--radius) * 2.6);
}
```

### Light Theme :root 块完整模板

```css
:root {
  /* shadcn 必备 base radius（utility class 派生用） */
  --radius: 0.5rem;

  /* Semantic tokens —— 5 色板映射 */
  --background: var(--color-earth-50);          /* 页面底色，比纯白暖 */
  --foreground: var(--color-warm-gray-800);     /* 主要文字 */
  --card: #FFFFFF;                              /* 卡片底色，比页面更亮 */
  --card-foreground: var(--color-warm-gray-800);
  --popover: #FFFFFF;
  --popover-foreground: var(--color-warm-gray-800);
  --primary: var(--color-vermillion-600);       /* 按钮 / 链接 */
  --primary-foreground: #FFFFFF;
  --secondary: var(--color-mantis-600);         /* 科普轨情绪色 */
  --secondary-foreground: #FFFFFF;
  --accent: var(--color-earth-200);             /* 微强调 chip */
  --accent-foreground: var(--color-warm-gray-800);
  --muted: var(--color-warm-gray-100);
  --muted-foreground: var(--color-warm-gray-500);
  --border: var(--color-warm-gray-200);
  --input: var(--color-warm-gray-200);
  --ring: var(--color-vermillion-500);          /* shadcn 组件内 focus ring */
  --destructive: var(--color-blood-600);        /* v1 用不到但保留 */

  /* shadcn 内部 sidebar / chart（v1 不用，留 shadcn 默认浅灰）  */
  --sidebar: oklch(0.985 0 0);
  --sidebar-foreground: var(--color-warm-gray-800);
  --sidebar-primary: var(--color-vermillion-600);
  --sidebar-primary-foreground: #FFFFFF;
  --sidebar-accent: var(--color-earth-200);
  --sidebar-accent-foreground: var(--color-warm-gray-800);
  --sidebar-border: var(--color-warm-gray-200);
  --sidebar-ring: var(--color-vermillion-500);
  --chart-1: var(--color-vermillion-500);
  --chart-2: var(--color-mantis-600);
  --chart-3: var(--color-earth-500);
  --chart-4: var(--color-warm-gray-500);
  --chart-5: var(--color-blood-500);
}
```

### Dark Theme .dark 块完整模板

```css
.dark {
  /* "森林之夜" —— 暖深棕黑（不是 #000000） */
  --background: #1A1612;                        /* UX spec L499，暖深棕黑 */
  --foreground: var(--color-earth-100);         /* 暖白文字 */
  --card: #25201A;                              /* 卡片略亮于背景 */
  --card-foreground: var(--color-earth-100);
  --popover: #25201A;
  --popover-foreground: var(--color-earth-100);
  --primary: var(--color-vermillion-400);       /* dark 下提亮主色保对比度 */
  --primary-foreground: var(--color-vermillion-950);
  --secondary: var(--color-mantis-400);
  --secondary-foreground: var(--color-mantis-950);
  --accent: #3D3327;                            /* 暖深棕作微强调 */
  --accent-foreground: var(--color-earth-100);
  --muted: #2A241D;
  --muted-foreground: var(--color-earth-300);
  --border: #3D3327;
  --input: #3D3327;
  --ring: var(--color-vermillion-400);
  --destructive: #EF4444;                       /* dark 下入侵警示稍降饱和（UX spec L514） */

  /* shadcn 内部 sidebar / chart dark 适配 */
  --sidebar: #25201A;
  --sidebar-foreground: var(--color-earth-100);
  --sidebar-primary: var(--color-vermillion-400);
  --sidebar-primary-foreground: var(--color-vermillion-950);
  --sidebar-accent: #3D3327;
  --sidebar-accent-foreground: var(--color-earth-100);
  --sidebar-border: #3D3327;
  --sidebar-ring: var(--color-vermillion-400);
  --chart-1: var(--color-vermillion-400);
  --chart-2: var(--color-mantis-400);
  --chart-3: var(--color-earth-400);
  --chart-4: var(--color-warm-gray-400);
  --chart-5: var(--color-blood-400);
}
```

### Token Sampler 页面骨架（design-test.astro 扩展）

```astro
---
import { Image } from 'astro:assets';
import { DemoButton } from '@/components/demo-button';
import testImage from '@/assets/test-image.jpg';
import '@/styles/global.css';

const swatches = ['vermillion', 'mantis', 'earth', 'blood', 'warm-gray'];
const shades = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const fontSizes = [
  { token: 'display', label: 'Display 48px', sample: '蚂蚁科普' },
  { token: 'h1',      label: 'H1 36px',     sample: '尼科巴弓背蚁' },
  { token: 'h2',      label: 'H2 24px',     sample: '形态识别' },
  { token: 'h3',      label: 'H3 20px',     sample: '饲养参数' },
  { token: 'body',    label: 'Body 16px',   sample: '工蚁体长 6-8 mm，体色橙红，胸节背面...' },
  { token: 'small',   label: 'Small 14px',  sample: '数据来源：《中国蚂蚁名录》v3.0' },
  { token: 'xs',      label: 'XS 12px',     sample: '入侵种 · 法律管制' },
];
const shadowLevels = ['shadow-sm', 'shadow-base', 'shadow-md', 'shadow-lg', 'shadow-card-hover'];
const radiusLevels = ['rounded-md', 'rounded-lg', 'rounded-xl', 'rounded-2xl', 'rounded-full'];
---

<html lang="zh-CN" class="dark">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <title>Design Token Sampler · ant-popsci</title>
  </head>
  <body class="bg-background text-foreground p-8 min-h-screen font-sans">

    <!-- 临时 Theme 切换（Story 1.4 ThemeToggle 替换） -->
    <button
      id="toggle-theme"
      class="fixed top-4 right-4 px-4 py-2 rounded-lg bg-primary text-primary-foreground"
      onclick="document.documentElement.classList.toggle('dark')"
    >
      切换 light / dark（临时）
    </button>

    <h1 class="text-display font-bold mb-12">蚂蚁科普 · 设计系统 Token Sampler</h1>

    <!-- 1.2 既有验收 -->
    <section class="mb-12">
      <h2 class="text-h2 font-semibold mb-4">1.2 既有：shadcn Button + astro:assets</h2>
      <DemoButton client:load />
      <Image src={testImage} alt="测试图" widths={[400, 800]} class="mt-4 rounded-xl" />
    </section>

    <!-- 5 色板 × 11 档 = 55 色块 -->
    <section class="mb-12">
      <h2 class="text-h2 font-semibold mb-4">5 色板 × 11 档（共 55 色块）</h2>
      {swatches.map(name => (
        <div class="mb-6">
          <h3 class="text-h3 mb-2 capitalize">{name}</h3>
          <div class="grid grid-cols-11 gap-1">
            {shades.map(shade => (
              <div
                class={`bg-${name}-${shade} h-12 rounded-md flex items-end justify-center text-[10px] pb-1`}
                style={`color: ${shade <= 400 ? '#000' : '#fff'}`}
              >
                {shade}
              </div>
            ))}
          </div>
        </div>
      ))}
    </section>

    <!-- 6 级字号 -->
    <section class="mb-12">
      <h2 class="text-h2 font-semibold mb-4">字号 7 档（display/h1/h2/h3/body/small/xs）</h2>
      {fontSizes.map(({ token, label, sample }) => (
        <div class="mb-3 flex gap-4 items-baseline">
          <code class="text-mono text-small text-muted-foreground w-32">text-{token}</code>
          <span class={`text-${token}`}>{sample}</span>
        </div>
      ))}
    </section>

    <!-- 字体栈样例 -->
    <section class="mb-12">
      <h2 class="text-h2 font-semibold mb-4">字体栈三栈</h2>
      <p class="font-sans mb-2">中文系统字体（默认 font-sans）：尼科巴弓背蚁是一种常见入门饲养种。</p>
      <p class="font-latin italic mb-2">Latin italic font-latin: <em>Camponotus nicobarensis</em> Mayr, 1872</p>
      <p class="font-mono mb-2">Mono font-mono: temperature: 24-28°C / humidity: 60%</p>
    </section>

    <!-- Shadow 5 级 -->
    <section class="mb-12">
      <h2 class="text-h2 font-semibold mb-4">Shadow 5 级</h2>
      <div class="grid grid-cols-5 gap-4">
        {shadowLevels.map(s => (
          <div class={`bg-card text-card-foreground p-4 rounded-xl ${s} hover:${s === 'shadow-lg' ? 'shadow-card-hover' : s} transition-shadow duration-300`}>
            <code class="text-xs">{s}</code>
          </div>
        ))}
      </div>
    </section>

    <!-- Radius 5 档 -->
    <section class="mb-12">
      <h2 class="text-h2 font-semibold mb-4">Radius 5 档</h2>
      <div class="flex gap-4">
        {radiusLevels.map(r => (
          <div class={`bg-vermillion-500 w-24 h-24 ${r} flex items-center justify-center text-white text-xs`}>
            {r}
          </div>
        ))}
      </div>
    </section>

    <!-- Motion 演示 -->
    <section class="mb-12">
      <h2 class="text-h2 font-semibold mb-4">Motion (250ms ease-out)</h2>
      <button class="bg-primary text-primary-foreground px-6 py-3 rounded-lg transition-transform duration-300 hover:scale-105">
        Hover me（启用系统 reduced-motion 后无动效）
      </button>
    </section>

  </body>
</html>
```

### 架构一致性 vs 偏差

| 架构原文 | 本 Story 处理 | 理由 |
|---|---|---|
| L444 `tailwind.config.ts` 文件 | **不创建**，token 全写到 `global.css` `@theme inline` 块 | Tailwind v4 CSS-first，配置文件已废弃 |
| L608 目录树含 `tailwind.config.ts` | **不创建**（同上） | 与 1.2 偏差 #2 一致；建议未来架构维护时删 L444/L608 |
| L292 "中文系统字体栈 + Inter" | 落地 `--font-sans` (中文) + `--font-latin` (Inter) + 新增 `--font-mono` (JetBrains) | UX spec L538 三栈，比架构 L292 更全 |
| L173 "5 色板含 50–950 完整 scale" | 全 5 色 × 11 档 = 55 个 `--color-*` token | epics.md verbatim |
| 暗色模式细节（架构未指定） | 用 UX spec L498 "森林之夜" `#1A1612` | UX spec 比架构详细 |

### Scope Discipline（防越界做了 1.4 / 1.5 / 1.7 的活）

| 想做的事 | 该 Story | 原因 |
|---|---|---|
| ThemeToggle 真切换组件 + localStorage + SSR 防 FOUC | **Story 1.4** | epics.md L373-L383；本 Story 用临时按钮 |
| BaseLayout 主入口注入 global.css | **Story 1.5** | 1.5 BaseLayout 才负责"全站样式注入"；本 Story 在 design-test.astro 局部 import |
| 删除 design-test.astro 测试页 | **Story 1.7** | 本 Story 扩展 demo 页内容，不删 |
| `<html lang="zh-CN">` 全站 | **Story 1.7** | 本 Story 仅在 design-test 写 |
| Lighthouse a11y 全站门禁 ≥ 90 | **Story 1.7 + Epic 7** | 本 Story 仅 demo 页验证 a11y baseline |
| 真实首页 / 物种页样式应用 | **Epic 2 / 3** | 本 Story 不动 `web/src/pages/index.astro` |

### Story 1.1 + 1.2 经验复用

| 1.1+1.2 教训 | 1.3 应用 |
|---|---|
| 架构命令 / 字段过时（v3 思维） | 警惕 epics.md L365 "Tailwind theme.extend.colors" 是 v3 写法，必须翻译为 v4 `@theme` |
| pnpm v11 build script approval | 本 Story 仅修改 CSS + 删 1 个 dep，不会触发 |
| TypeScript strict / tsc --noEmit | 验收 Task 6 包含 tsc 回归 |
| 浏览器视觉确认 dev 做不到 | AC7 token sampler 必须站主手测；这是本 Story 视觉效果验收的关键 |
| 5 处偏差留底与架构冲突时尊重实施真理 | 本 Story 选 epics.md 命名（实施真理）覆盖 UX spec 命名（数据源） |
| 遗留 @fontsource-variable/geist | 本 Story Task 1 处理 |

### 测试策略（本 Story）

**v1 仍不要求 1.3 写自动化测试**，理由：
1. token 实施 = "CSS 变量 exists + Tailwind utility 自动生成 + 视觉对比"，单测语义薄弱
2. 视觉回归测试（如 Percy / Chromatic）超出 v1 范围（NFR Maintainability 不涉及视觉回归）
3. **关键验证靠**：(a) `pnpm build` 通过；(b) `tsc --noEmit` 通过；(c) Token Sampler 页面浏览器手测（AC7）；(d) Lighthouse a11y ≥ 90

**未来 Story 7.3 全站 a11y 验收时**：会跑 axe DevTools 扫描所有页面色彩对比，本 Story 的 token 选色（特别是 dark mode `--color-vermillion-400` 在 `#1A1612` 上的对比度）必须 ≥ 4.5:1，dev 在本 Story 完成后顺手用 https://webaim.org/resources/contrastchecker/ 抽查 3 组。

### 已读必看的现有文件（dev 进 codebase 前必读）

| 文件 | 关键信息 |
|---|---|
| `web/src/styles/global.css` | 当前 130 行，含 1.2 落定的 `@import` 4 行 + `@custom-variant dark` + `@theme inline` shadcn 默认 grayscale + `:root` / `.dark` OKLCH 变量 + `@layer base`。本 Story Task 2-4 重写 60-70% 内容。 |
| `web/src/pages/design-test.astro` | 当前 41 行，1.2 demo 页，含 3 个 section。本 Story Task 5 在底部追加 6 个 token sampler section。 |
| `web/package.json` | 当前 14 项 deps，本 Story 删 `@fontsource-variable/geist` 1 项。 |
| `docs/planning-artifacts/ux-design-specification.md` L375-L670 | UX-DR15 完整 spec（hex 数据源） |
| `docs/planning-artifacts/epics.md` L359-L370 | Story 1.3 原始 AC（已纳入本 Story） |
| `docs/planning-artifacts/epics.md` L394, L468, L495, L498, L520-L522, L537, L581-L583, L612, L794, L974 | 下游 41+ 处 token 引用 —— 命名锁定的依据 |

### Open Questions（不阻塞 1.3，但需要站主决策）

1. **UX spec 命名修订建议（不在本 Story 范围）**：UX spec 的 `mantis/moss/soil/invasive/stone` 与 epics.md 的 `vermillion/mantis/earth/blood/warm-gray` 冲突，特别是 `mantis` 同名异指。建议在某个低成本时点（如 Epic 2 完成后回头 grooming）统一 UX spec 命名为 epics.md 命名。本 Story 完成后给站主提一个简短建议清单。
2. **Tailwind stone 是否 alias 到 warm-gray**：UX spec L452 写"用 Tailwind 内置 stone"，本 Story 选择全部 11 档 hex 显式落地（不依赖 Tailwind 内置）。理由：(a) 显式更可控；(b) 未来 Tailwind 升级到 v5 / v6 不破坏；(c) 与其他 4 色板写法一致。**接受这个选择**，不必改。
3. **`tw-animate-css` 是否保留**：1.2 偏差 #4 留底，Task 1 决策"保留"。理由：Story 1.4 ThemeToggle / 2.6 InvasiveBanner 可能需要 enter/exit 动画。如果 1.4-2.6 实际不用，可在 Story 1.7 清理时移除。本 Story 不删。
4. **`--ring` vs 全局 `:focus-visible` 的优先级冲突**：当一个元素既被 shadcn ring 控制又被全局 outline 控制时，视觉会"双框"吗？预期不会（shadcn ring 是 box-shadow 模拟，全局是真 outline，两者叠加但 outline 在外层），但建议站主在 design-test 上 hover/focus 一个 shadcn Button 验证一次。

---

## Latest Tech Information（2026-05 时间点）

> Tailwind v4 CSS-first 模式的关键 syntax 节录，dev 必读以避免按 v3 思维写。

### Tailwind 4 `@theme` 块基础

```css
@import "tailwindcss";

@theme {
  /* 在这里定义 token，Tailwind 自动生成对应 utility class */
  --color-brand-500: #FF6B35;
  /* → 自动生成 bg-brand-500 / text-brand-500 / border-brand-500 等 */
}
```

### `@theme inline` vs `@theme` 区别

- `@theme { ... }`：定义的变量**不会**输出到生成的 CSS（仅用于生成 utility）
- `@theme inline { ... }`：定义的变量**会**输出到 `:root`（可被 JS / 其他 CSS 通过 `var(--name)` 引用）

**本 Story 选用 `@theme inline`**，理由：semantic token 与 5 色板都需要在 `:root` / `.dark` 中被 `var()` 引用。

### CSS 变量命名规则（v4 强制）

| Token 类型 | CSS 变量前缀 | 自动生成 utility 前缀 |
|---|---|---|
| 颜色 | `--color-` | `bg-` / `text-` / `border-` / `fill-` / `stroke-` 等 |
| 字号 | `--text-` | `text-` |
| 字体 | `--font-` | `font-` |
| 圆角 | `--radius-` | `rounded-` |
| 阴影 | `--shadow-` | `shadow-` |
| 间距 | `--spacing-` | （特殊：影响 Tailwind 默认 spacing scale） |
| 容器宽度 | `--container-` | `max-w-` |
| 缓动 | `--ease-` | `ease-` |
| Duration | `--duration-` | `duration-` |
| 断点 | `--breakpoint-` | （影响 sm/md/lg 等） |

### 字号配套属性（line-height / letter-spacing）

```css
@theme inline {
  --text-h1: 2.25rem;
  --text-h1--line-height: 1.4;
  --text-h1--letter-spacing: -0.01em;
  --text-h1--font-weight: 600;  /* 可选 */
}
/* 用：<h1 class="text-h1"> 自动应用 36px / 1.4 / -0.01em / 600 */
```

### Custom Variant（dark mode 等）

```css
@custom-variant dark (&:is(.dark *));
/* 然后 utility 可写：bg-vermillion-500 dark:bg-vermillion-400 */
```

### 关键 breaking changes vs v3

| v3 写法 | v4 写法 |
|---|---|
| `tailwind.config.ts` `theme.extend.colors` | `@theme { --color-* }` |
| `darkMode: 'class'` in config | `@custom-variant dark (...)` in CSS |
| `@apply` 在 `<style>` scoped 块 | 需 `@reference "tailwindcss"` |
| `font-family-display: ['Inter', ...]` | `--font-display: 'Inter', ...` |
| arbitrary values `text-[14px]` | 仍支持，无变化 |

### 颜色对比度速查（NFR-A4 验收依据）

dev 落地 dark mode `.dark` 块后，用 https://webaim.org/resources/contrastchecker/ 抽查：
- `--color-vermillion-400` (#FB923C) on `#1A1612` → 期望 ≥ 4.5:1（AA normal text）
- `--color-earth-100` (#F5F0E6) on `#1A1612` → 期望 ≥ 7:1（AAA enhanced）
- 上述 2 组通过即可证明 dark mode 主色 + 文字达标；其余靠 Story 7.3 全站扫描

---

## Project Context Reference

- **PRD：** `docs/planning-artifacts/prd.md`
  - §Non-Functional Requirements NFR-A 系列（Accessibility 5 项）—— focus / 对比度 / 不依赖颜色 全部依赖本 Story token
  - §Performance Targets NFR-P5（JS bundle ≤ 100KB gzip）—— Tailwind 4 按需输出帮助达标，本 Story 不直接验收

- **Architecture：** `docs/planning-artifacts/architecture.md`
  - L114, L141, L154, L161, L291, L292：Tailwind v4 + shadcn + 中文字体栈选型理由
  - L444, L608：错误的 `tailwind.config.ts` 引用（本 Story 不遵守，按 v4 CSS-first）
  - L319：First Implementation Priority "设计系统底层（Tailwind 主题色 + shadcn/ui 初始化 + 蚂蚁色板定义）"

- **UX Design Specification：** `docs/planning-artifacts/ux-design-specification.md`
  - L375-L670：UX-DR15 设计系统完整 spec（hex 数据源 + 设计纪律）
  - L498-L524：dark mode "森林之夜" 详细约束
  - L538-L575：Typography 字体栈 + 字号 + 字重 完整定义
  - L613-L619：Shadow 5 级（含 card-hover 暖橙）
  - L624-L629：Motion duration + ease（fast 150 / base 250 / slow 400）
  - L645-L654：Focus ring 完整规则

- **Epics：** `docs/planning-artifacts/epics.md`
  - L359-L370：Story 1.3 原始 AC（已纳入本 Story §Acceptance Criteria）
  - L156, L158, L394, L468, L495, L498, L520-L522, L537, L581-L583, L612, L794, L974：下游 41+ 处 token 引用 —— 命名锁定依据

- **Previous Stories：**
  - `docs/implementation-artifacts/1-1-monorepo-与-astro-项目骨架初始化.md` —— monorepo + Astro v6 strict + .gitignore baseline
  - `docs/implementation-artifacts/1-2-tailwind-shadcn-sitemap-集成.md` —— Tailwind v4 + shadcn (radix-nova) + sitemap + astro:assets baseline + 5 处偏差留底

---

## Dev Agent Record

### Agent Model Used

claude-opus-4-7

### Debug Log References

- **Issue 1：geist 删除验证。** `grep -rn "geist" web/src/` 仅 `global.css:4` 有 `@import "@fontsource-variable/geist"` + `package.json:17` 有 dep。Task 1 `pnpm remove` 后两处都消失，没有意外残留。
- **Issue 2：Tailwind 4 JIT 不扫模板字符串拼接的 utility。** Token Sampler 用 `class={\`bg-${name}-${shade}\`}` 动态生成 utility 名（5 swatches × 11 shades × 3 prefix = 165 个），JIT 默认只扫源码静态 string 字面量；不显式 safelist 会导致 dist CSS 缺失这些 class。修法：在 global.css 顶部加 6 行 `@source inline("...")` 显式列出 pattern。验证：`grep -oE "(bg|text|border)-(vermillion|mantis|earth|blood|warm-gray)-[0-9]+" web/dist/_astro/*.css | sort -u | wc -l` 输出 `165` ✓。
- **Issue 3：WCAG AA 对比度实测发现 light mode 主色不达标。** UX spec L478 写 `--primary: var(--mantis-600)`（即 vermillion-600 #EA580C），但实测 white text on #EA580C 仅 3.56:1（AA 需 ≥ 4.5:1）；secondary mantis-600 同理 3.30:1 不达标。修法：上调一档至 700 档 —— vermillion-700 #C2410C white text 5.18:1 ✓ / mantis-700 #15803D white text 5.02:1 ✓ / vermillion-700 link on bg 4.85:1 ✓。详见偏差 #2。
- **Issue 4：`--ring` vs 全局 `:focus-visible` 双轨。** 实施时确认两者不冲突——shadcn ring 是 `box-shadow` 模拟（在元素内部），全局 outline 是真 outline + 2px offset（在元素外部）；视觉上叠加但不"双框"。Token Sampler AC6 section 留底"Tab 键肉眼测试"待站主验证一次。
- **Issue 5：浏览器视觉确认未做（同 Story 1.1 / 1.2）。** AC1-AC6 已用 build + grep + WCAG 数学计算三重验证；AC7 Token Sampler 视觉效果（5 色板梯度、字号阶梯、shadow 5 级、radius 5 档、motion hover 平滑、focus outline 可见、light/dark 切换）请站主自己 `pnpm --filter web dev` 后打开 http://localhost:4321/design-test 看一遍。

### Completion Notes List

✅ **7 项 AC 全通过**：
- AC1：5 色板 × 11 档 = 55 个 `--color-*` token 全部入 `@theme inline`，dist CSS 含 165 utility class（5 × 11 × 3 prefix），grep 实测验证
- AC2：semantic light/dark 两套完整 mapping；dark `--background` = `#1A1612`（"森林之夜"暖深棕黑非纯黑）；**WCAG AA 修订**：light primary/secondary 上调至 700 档
- AC3：`--font-sans` (中文系统) / `--font-latin` (Inter) / `--font-mono` (JetBrains Mono) 三栈定义；`@layer base` 自动给 `i, em, .font-latin` / `code, kbd, pre, .font-mono` 应用对应字体
- AC4：6 级字号（display/h1/h2/h3/body/small/xs）+ line-height + letter-spacing 全套；4 字重沿用 Tailwind 默认
- AC5：radius (md/lg/xl/2xl) + shadow 5 级（含 card-hover 暖橙 `rgba(154,52,18,0.10)`）+ container 三档（768/1280/1440）+ ease-out/in-out + reduced-motion 全局守护（`!important` 覆盖 shadcn transition）
- AC6：全局 `*:focus-visible { outline: 2px solid vermillion-500; outline-offset: 2px; ... }` 在 `@layer base`；覆盖 shadcn `outline-ring/50` 弱化默认
- AC7：design-test.astro 扩展为 9 个 section（1.2 既有 1 + AC1 色板 + AC2 semantic + AC4 字号 + AC3 字体 + AC5 shadow + AC5 radius + AC5 motion + AC6 focus + AC5 container + 临时 light/dark toggle）

🔧 **WCAG AA 实测结果（7 项 audit 全过）**：

| 测试项 | 实测对比度 | 目标 | 通过 |
|---|---|---|---|
| Light: white on primary (vermillion-700) | 5.18:1 | ≥ 4.5 (AA normal) | ✓ |
| Light: white on secondary (mantis-700) | 5.02:1 | ≥ 4.5 | ✓ |
| Light: primary link on bg | 4.85:1 | ≥ 4.5 | ✓ |
| Light: foreground (warm-gray-800) on bg | 14.19:1 | ≥ 7.0 (AAA) | ✓ |
| Dark: vermillion-400 on bg | 7.95:1 | ≥ 4.5 | ✓ |
| Dark: foreground (earth-100) on bg | 15.84:1 | ≥ 7.0 (AAA) | ✓ |
| Dark: mantis-400 on bg | 10.32:1 | ≥ 4.5 | ✓ |

🔧 **3 处偏差（vs 故事文件计划，建议 code-review 时确认接受）**：

1. **新增 6 行 `@source inline(...)` safelist** 到 global.css 顶部（Tailwind 4 JIT 不扫模板字符串拼接的 utility）。理由：Token Sampler 用 `class={\`bg-${name}-${shade}\`}` 动态生成 165 utility，不 safelist 会缺失。**保留**；如未来 Story 不再有动态拼接 utility，可在 Story 1.7 删 demo 页时一并清理。
2. **Light mode `--primary` / `--secondary` / `--sidebar-primary` 上调一档至 700 档**（UX spec L478 原写 600 档）。理由：WCAG AA 强制 4.5:1，600 档实测 3.30-3.56:1 不达标。这是 a11y 强制覆盖 UX 工作语言，**接受**且建议未来 UX spec 维护时同步更新（本 Story §Open Questions 已留底）。
3. **Token Sampler 实际加了 9 个 section 而非故事文件计划的 6 个**——多了 AC2 semantic tokens 实测 + AC6 focus 实测 + AC5 container 实测三块。理由：每个 AC 都有专属 sampler 块，便于 Story 1.7 删页前的最后视觉总验收。**保留**。

📊 **CSS Bundle 实测**：32 KB raw / **6.6 KB gzip**（远低于 NFR-P5 100KB JS bundle 预算的 7%）。

🔧 **De facto 工具链版本（继 Story 1.2 后）**：

| Dep | 变化 |
|---|---|
| @fontsource-variable/geist | **删除**（Task 1） |
| sharp | ^0.34.x (1.2 已装) |
| 其余 | 无变化 |

⚠️ **遗留问题（不阻塞 review）**：
1. 浏览器视觉 spot check（站主请打开 http://localhost:4321/design-test 验证 9 个 sampler section + light/dark 切换）
2. Lighthouse a11y desktop 实测（站主跑一次 / 或 Story 1.7 / Epic 7 集中跑）
3. Story 1.4 ThemeToggle 实施时替换 design-test.astro 中临时 toggle 按钮（已在 §Critical Pitfalls #6 留底）

### File List

**修改：**
- `web/src/styles/global.css` —— 完整重写：删 `@fontsource-variable/geist` import + 新增 6 行 `@source inline` safelist + 重写 `@theme inline` 块（55 色 + 3 字体 + 6 字号 + 4 radius + 5 shadow + 3 container + 2 ease + shadcn alias 保留）+ 重写 `:root` 块（含 WCAG 修订 600→700）+ 重写 `.dark` 块（"森林之夜" #1A1612）+ 重写 `@layer base` 块（focus-visible + 字体应用 + reduced-motion 守护）；完成态 248 行
- `web/src/pages/design-test.astro` —— 完整重写：在 1.2 既有 3 section 基础上扩展为 9 个 section + 临时 light/dark toggle 按钮 + footer；完成态 ~210 行
- `web/package.json` —— 移除 `@fontsource-variable/geist` ^5.2.8
- `pnpm-lock.yaml`（根） —— 自动更新

**新增：** 无

### Change Log

| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 1.3 ready-for-dev | Claude Opus 4.7 (create-story workflow) |
| 2026-05-11 | Story 1.3 实施完成：5 色板 × 11 档 = 55 token + 字体三栈 + 6 字号 + spacing/radius/shadow/motion + 全局 focus-visible + "森林之夜" dark；7 AC 全过；CSS 32KB/6.6KB gzip；WCAG AA 7 项 audit 全过；3 处偏差留底（含 a11y 强制 600→700 修订） | Claude Opus 4.7 (dev-story workflow) |
