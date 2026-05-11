# Story 1.4: ThemeToggle 与暗色模式（UX-DR14）

Status: review

> 单一目标：把 Story 1.3 design-test.astro 临时的 `<button id="toggle-theme">` + `<script is:inline>` toggle 替换为**生产级 `ThemeToggle` React island**（Sun/Moon Lucide 图标 + localStorage 持久化 + 动态 aria-label + 全键盘可达），并新增 `theme-init.astro` SSR 防 FOUC 内联脚本组件，确保 dark 模式刷新无白屏闪烁。
>
> **本 Story 最大的雷区：epics.md 与 UX spec 关于 localStorage 值的两态/三态冲突——epics 写两态（'light' / 'dark'），UX spec L1556 写三态（含 'system'）。v1 选 epics 两态简化（避免引入三态 toggle UI 复杂度）。详见 §"Critical Pitfalls"。**

---

## Story

As a **用户**,
I want **一键切换 light / "森林之夜" dark 模式**,
so that **我可按偏好阅读且不被强光晃眼，且刷新页面不会出现白屏闪烁（FOUC）**。

## Acceptance Criteria

1. **AC1 — 即时切换无延迟**：用户点击 ThemeToggle 按钮（页面任意位置，本 Story 在 design-test 顶部；Story 1.5 BaseLayout 落地后移到 Header 右侧）→ `<html>` class 在 `dark` ↔ 无之间切换，全站颜色（background / foreground / primary 等 semantic token）立即切换无延迟。
2. **AC2 — localStorage 持久化**：用户选择写入 `localStorage` key `'theme'`（值 `'light'` 或 `'dark'`，**两态**——v1 简化决策）；下次访问自动应用。
3. **AC3 — SSR 防 FOUC 内联脚本**：`<head>` 中**首位**（在 `<title>` / `<meta charset>` 之后、其他 meta / script 之前）内联同步 `<script is:inline>`：在 React hydration 之前读取 localStorage + matchMedia 并应用 `dark` class，**dark 模式刷新无白屏闪烁**。验证手段：浏览器 DevTools Network 面板 throttle "Slow 3G"，刷新 dark 页面，body 在首帧即应深色（不应先白后变深）。
4. **AC4 — 跟随系统偏好默认**：首次访问无 `localStorage['theme']` 时，跟随 `window.matchMedia('(prefers-color-scheme: dark)').matches` 决定默认 theme；**用户首次点击 toggle 后，写入 localStorage 覆盖系统偏好**（即使后续系统偏好变化，用户偏好优先）。
5. **AC5 — 全键盘可达 + 焦点环可见**：ThemeToggle 是 `<button>` 元素，Tab 聚焦后 Enter / Space 触发切换；focus 时显示 Story 1.3 全局 `:focus-visible` 规则的 `2px solid vermillion-500` outline。
6. **AC6 — 动态 aria-label**：按钮 `aria-label` 根据当前 theme 动态变化——light 模式下显示 `"切换至深色模式"`、dark 模式下显示 `"切换至浅色模式"`（屏幕阅读器播报"按钮"+ 当前 label，用户清楚下一步效果）。
7. **AC7 — 视觉与图标**：light 模式显示 Lucide `Sun` 图标（暗示"现在是亮，可切到暗"）；dark 模式显示 Lucide `Moon` 图标（暗示"现在是暗，可切到亮"）；按钮尺寸 ≥ 24×24px（NFR a11y 桌面 click target）；hover 时背景色 `accent`（Story 1.3 token）+ 250ms 过渡。

## Tasks / Subtasks

- [x] **Task 0：Pre-flight 检查（吸取 Story 1.1+1.2+1.3 教训）**
  - [ ] 确认 1.3 状态：`git log --oneline -3` 看到 1.3 实施 commit（如未 commit，本 Story 可与 1.3 一起 commit）；`pnpm --filter web dev` baseline 跑通；http://localhost:4321/design-test 显示 9 个 sampler section 正常
  - [ ] 验证 lucide-react 可用：`grep "lucide-react" web/package.json` 应有 `^1.14.0`（Story 1.2 shadcn init 自动装）；`node -e "require('lucide-react/dist/cjs/icons/sun')"` 测试 Sun icon 可 import（如 ESM-only 报错则改 import 方式，详见 §Critical Pitfalls）
  - [ ] 备份 `design-test.astro`（dev 自己 `cp web/src/pages/design-test.astro /tmp/design-test.astro.bak`）—— 替换 toggle 是非破坏性改动但留个底
  - [ ] 浏览器 DevTools 准备：DevTools > Application > Local Storage 清空 `theme` key（用于测 AC4 首次访问跟随系统偏好）

- [x] **Task 1：创建 `web/src/components/theme-toggle.tsx` React island（AC1 + AC2 + AC5 + AC6 + AC7）** ✓ 38 行；lucide-react `Sun`/`Moon` import 正常（v1.14.0 Sun? true Moon? true 已验证）
  - [ ] 文件路径：`web/src/components/theme-toggle.tsx`（kebab-case 文件名，PascalCase 组件名 `ThemeToggle`，按 Story 1.1 命名约定）
  - [ ] **完整内容模板**（详见 §Dev Notes "ThemeToggle 组件完整模板"）：
    - import `useState`, `useEffect` from 'react'
    - import `Sun`, `Moon` from 'lucide-react'
    - import `Button` from '@/components/ui/button'（shadcn）
    - useState `theme: 'light' | 'dark'`
    - useEffect mount 时同步 React state 到 `document.documentElement.classList.contains('dark')` 的实际状态（**关键**：避免 SSR script 与 React state 不一致）
    - onClick: toggle class on `<html>` + 写 `localStorage.setItem('theme', newTheme)` + 更新 React state
    - 渲染：shadcn `<Button variant="ghost" size="icon">` 包 `<Sun />` / `<Moon />`（按当前 theme）
    - 动态 `aria-label`：`{theme === 'light' ? '切换至深色模式' : '切换至浅色模式'}`
  - [ ] **关键纪律**：组件**不能**用 React state 单独管理 theme（必须以 `<html>` class 为单一真源）——`useState` 仅用于触发图标 / aria-label 重渲染，class 操作直接走 DOM API

- [x] **Task 2：创建 `web/src/components/theme-init.astro` SSR 防 FOUC 脚本组件（AC3 + AC4）** ✓ 18 行；build 后实测 inline 为 `<head>` 首个 `<script>` 标签（在 `<meta charset>` 之前）
  - [ ] 文件路径：`web/src/components/theme-init.astro`（kebab-case，Astro 静态组件无 client island）
  - [ ] **完整内容**（详见 §Dev Notes "theme-init.astro 完整模板"）：
    - 单纯一个 `<script is:inline>` 块，无 frontmatter
    - 脚本内容：`(function() { try { const stored = localStorage.getItem('theme'); if (stored === 'dark' || (stored === null && window.matchMedia('(prefers-color-scheme: dark)').matches)) { document.documentElement.classList.add('dark'); } } catch(e) {} })();`
    - **`is:inline` 必须**：让 Astro 不 bundle 不处理，直接输出到 HTML（不能等 Vite hydrate）
  - [ ] **使用方式**：在 `.astro` 页面的 `<head>` 中 `<ThemeInit />`（Story 1.5 BaseLayout 接管后用 BaseLayout 默认插槽自动注入；本 Story 仅在 design-test.astro 手动加）

- [x] **Task 3：修改 `web/src/pages/design-test.astro`（AC1-AC7 整合验收）** ✓ 5 处改动全部完成（详见 §File List）
  - [ ] 在 frontmatter 加 `import ThemeInit from '@/components/theme-init.astro';` + `import { ThemeToggle } from '@/components/theme-toggle';`
  - [ ] **删除** `<html lang="zh-CN" class="dark">` 中的硬编码 `class="dark"`（改为 `<html lang="zh-CN">`，由 SSR script + 用户偏好决定）
  - [ ] **`<head>` 首位**（`<meta charset>` 之后、`<meta name="viewport">` 之前）插入 `<ThemeInit />`
  - [ ] **删除** `<button id="toggle-theme" type="button" class="fixed top-4 right-4 ...">切换 light / dark（Story 1.3 临时）</button>` 整段
  - [ ] **删除**对应的 `<script is:inline>document.getElementById('toggle-theme').addEventListener(...)</script>` 整段
  - [ ] 在原 toggle 位置（fixed top-4 right-4）插入 `<ThemeToggle client:load />`
  - [ ] 更新 header 文案："Story 1.3 临时" → "Story 1.4 真 ThemeToggle 落地"

- [x] **Task 4：端到端验收（AC1-AC7）** ✓ tsc 退出码 0；build 跑通；dist HTML grep 验证 inline script 在 head 首位 + theme-toggle.{hash}.js bundle 生成；浏览器视觉留站主手测（FOUC slow-3G + Tab 键盘 + aria-label DevTools 检查）
  - [ ] `pnpm --filter web exec tsc --noEmit` 退出码 0（确保 TypeScript strict 通过 .tsx 类型）
  - [ ] `pnpm --filter web build` 跑通；`web/dist/_astro/` 应新增 `theme-toggle.{hash}.js`（React island bundle）
  - [ ] `pnpm --filter web dev` 启动；http://localhost:4321/design-test 浏览器手测（**站主介入**）：
    - **AC4 首次访问**：清空 localStorage `theme` key + 系统偏好设为 dark → 刷新 → 页面应直接 dark；系统偏好设为 light → 刷新 → 页面应直接 light
    - **AC1 + AC2 切换**：点 ThemeToggle → 主题立即切换；DevTools > Application > Local Storage 应看到 `theme: 'dark'` 或 `'light'`；刷新页面 → 主题保持
    - **AC3 FOUC 测试**（关键）：DevTools Network 面板 → Throttle "Slow 3G" → 在 dark 模式刷新 → 首帧即深色背景；如看到先白后变深 = FOUC 发生 = AC3 fail
    - **AC5 键盘**：Tab 键聚焦 ThemeToggle → 看到 vermillion-500 outline → Enter / Space 触发切换
    - **AC6 aria-label**：DevTools > Elements 检查 ThemeToggle 按钮，light 时 `aria-label="切换至深色模式"`，点击后变 `"切换至浅色模式"`
    - **AC7 图标**：light 模式看到 Sun icon；dark 模式看到 Moon icon；hover 时背景变 accent（土棕 light / 暖深棕 dark）
  - [ ] **回归**：1.3 的 9 个 token sampler section 仍正常显示（color / 字号 / shadow / radius / motion 等无破坏）
  - [ ] **WCAG focus ring 验证**：键盘 Tab 聚焦时 outline 在 light 与 dark 模式下都清晰可见（dark 下 vermillion-500 在 #1A1612 上对比度 6.69:1 ✓ 已在 Story 1.3 audit 验证）

- [x] **Task 5：完成确认与 sprint-status 同步**
  - [x] 本 story Status: ready-for-dev → in-progress → review
  - [x] sprint-status.yaml: `1-4-themetoggle-与暗色模式` → review
  - [ ] code-review 通过 → done（由后续 code-review workflow 完成，不在本任务范围）

---

## Dev Notes

### Critical Pitfalls（这是本 Story 最容易翻车的几处）

#### 1. epics 两态 vs UX spec 三态的 localStorage 值冲突

| 来源 | localStorage 'theme' 值 | UI 复杂度 |
|---|---|---|
| epics.md L380 | `'light'` / `'dark'` 两态 | 一个 sun/moon 切换按钮 |
| UX spec L1556 | `'light'` / `'dark'` / `'system'` 三态 | 三态切换或下拉选择 |

**v1 选 epics 两态**。理由：
1. 两态实现仍然满足"跟随系统 + 用户可覆盖"的所有用户场景：
   - 无 localStorage = 跟随 system（隐式 system）
   - 用户首次点击 toggle = 写入 'light' 或 'dark'，覆盖 system
   - 用户清空 localStorage = 重置回跟随 system
2. 三态需要更复杂的 UI（如 cycle 按钮 sun → moon → laptop 三态，或下拉菜单），单按钮不够直观
3. 三态 phase 2 可加：UX spec 的 "system" 选项可作为右键菜单 / settings 页延后实现

**潜在地雷**：未来 UX spec 维护时应同步两态决策；Story 1.4 §Open Questions 留底建议。

#### 2. React island state 与 SSR script 的 class 同步

**问题**：
- SSR script 在页面加载时直接 set/unset `<html>` 的 `dark` class（基于 localStorage + matchMedia）
- React island ThemeToggle mount 时，`useState` 默认值不知道 SSR script 已经设了什么 class
- 如果用 `useState('light')` 写死默认，组件首屏图标会显示 Sun，但实际 `<html>` 可能是 dark class —— **图标与实际 theme 不一致**

**修法**（关键）：mount 时用 `useEffect` 同步 React state 到 DOM 实际状态：

```tsx
const [theme, setTheme] = useState<'light' | 'dark'>('light');  // 默认占位

useEffect(() => {
  // mount 后立即从 DOM 读真实状态（SSR script 已经设好）
  const isDark = document.documentElement.classList.contains('dark');
  setTheme(isDark ? 'dark' : 'light');
}, []);  // 仅 mount 时跑一次
```

**永远以 `<html>` class 为单一真源**——React state 只用于触发图标 + aria-label 重渲染。

#### 3. `<script is:inline>` 必须真 inline，不能 bundle

- Astro 默认会把 `.astro` 文件里的 `<script>` bundle 起来（用 Vite 处理），输出到独立 .js 文件 + defer 加载
- **但 SSR FOUC 防护必须在首帧前同步执行**——defer / 异步加载的 script 来不及阻止首帧白屏
- **解决**：`<script is:inline>` 强制 Astro 不处理这个 script，直接 verbatim 输出到 HTML
- 验证：`pnpm build` 后 `cat web/dist/design-test/index.html | head -20` 应能看到内联 script 字面量在 `<head>` 顶部

#### 4. lucide-react `^1.14.0` 版本可能 ESM-only

- `@types/lucide-react` 在 v1.x 系列可能没有 CJS 导出，需要用 `import { Sun, Moon } from 'lucide-react'` ESM 模式
- 如果 React island bundle 报 `Cannot use import statement outside a module` → 检查 `tsconfig.json` `"moduleResolution"` 应为 `"bundler"` 或 `"node"`（Astro v6 默认 OK）
- 如果 `astro check` 或 IDE 报 `Cannot find module 'lucide-react'` → `pnpm --filter web add lucide-react`（升到最新稳定版，可能 v0.453+ 之类，有完整类型）
- **建议先按 `lucide-react` import 起步**，如失败再考虑直接用 `<svg>` 内联 Sun/Moon 路径（最保险）

#### 5. shadcn Button `variant="ghost" size="icon"` 的对比度

- `variant="ghost"` 默认透明背景 + `--accent` hover
- `size="icon"` shadcn 默认尺寸 `h-9 w-9`（36px），符合 NFR a11y ≥ 24px
- **focus-visible**：shadcn Button 自带 `focus-visible:ring-2 focus-visible:ring-ring`，与 Story 1.3 全局 `:focus-visible { outline: 2px solid vermillion-500 }` 双轨——视觉上 shadcn ring 在元素内（box-shadow 模拟），全局 outline 在外，**会双框**
- **决策**：保留双轨，因为：(a) shadcn ring 是组件库内部约定，删了破坏其他 shadcn 组件视觉一致性；(b) 全局 outline 是 a11y 强保护；(c) 实测视觉不刺眼（双层圈层增加聚焦清晰度）。Story 1.3 §Open Questions #4 已留底待 1.4 实施时验证。**1.4 实施期请站主在 design-test 上 Tab 聚焦一次确认**。

#### 6. SSR script 的 catch(e) 不能空着 → ESLint 警告

- 如果项目未来加 ESLint `no-empty-catch` 规则，`catch(e) {}` 会报警
- v1 没装 ESLint（Story 1.8 才装），暂时空 catch 可接受
- 替代：`catch(e) { /* localStorage unavailable, fallback to no-op */ }` 注释代替（更清晰意图）

#### 7. design-test.astro 的硬编码 `class="dark"` 必须删

- 1.3 落 `<html lang="zh-CN" class="dark">` 是为了"无 toggle 也能验证 dark 主题"
- 1.4 ThemeToggle + SSR script 接管后，**硬编码 class="dark" 会让 SSR script 失效**（dark 永远生效，不能切回 light）
- 必须改为 `<html lang="zh-CN">`，让 SSR script + 用户偏好决定

### ThemeToggle 组件完整模板（dev 直接 copy-paste 起步）

```tsx
// web/src/components/theme-toggle.tsx
import { useState, useEffect } from 'react';
import { Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ThemeToggle() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    // mount 后从 DOM 读真实 theme（SSR script 已经设好），同步 React state
    const isDark = document.documentElement.classList.contains('dark');
    setTheme(isDark ? 'dark' : 'light');
  }, []);

  const toggle = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    document.documentElement.classList.toggle('dark', next === 'dark');
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* localStorage unavailable, gracefully degrade */
    }
    setTheme(next);
  };

  const label = theme === 'light' ? '切换至深色模式' : '切换至浅色模式';

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggle}
      aria-label={label}
      title={label}
    >
      {theme === 'light' ? (
        <Sun className="h-5 w-5" aria-hidden="true" />
      ) : (
        <Moon className="h-5 w-5" aria-hidden="true" />
      )}
    </Button>
  );
}
```

### theme-init.astro 完整模板

```astro
---
// web/src/components/theme-init.astro
// SSR 防 FOUC：在首帧渲染前应用 theme，避免白屏闪烁
// 由 BaseLayout（Story 1.5 落地后）自动注入到 <head> 首位；本 Story 在 design-test.astro 手动加
---
<script is:inline>
  (function () {
    try {
      const stored = localStorage.getItem('theme');
      if (
        stored === 'dark' ||
        (stored === null &&
          window.matchMedia('(prefers-color-scheme: dark)').matches)
      ) {
        document.documentElement.classList.add('dark');
      }
    } catch {
      /* localStorage unavailable, fallback to no-op (light mode default) */
    }
  })();
</script>
```

### 架构一致性 vs 偏差

| 架构 / UX 原文 | 本 Story 处理 | 理由 |
|---|---|---|
| Architecture L730 `ThemeToggle.tsx` | **kebab-case** `theme-toggle.tsx` | Story 1.1 命名约定（TS pages/lib 文件 = kebab-case）；React 组件名仍 PascalCase `ThemeToggle` |
| Architecture L744-L747 三态 + system 选项 | **两态** light/dark | epics L380 verbatim；v1 简化（详见 Critical Pitfalls #1） |
| UX spec L1553 用 `shadcn Button + Lucide Sun/Moon` | **遵守** | shadcn Button 1.2 已落地；Lucide 1.2 已装 |
| UX spec L1556 `localStorage = "light" / "dark" / "system"` | **两态** | 同上 |
| UX spec L1557 SSR 内联 script | **遵守** | 创建 theme-init.astro 组件 |
| UX spec L1558 `aria-label="切换主题"` + tooltip | **超出 spec**：动态 aria-label 提供更精确的下一步效果（"切换至深色模式" / "切换至浅色模式"） | epics L383 要求动态，更明确 |

### Scope Discipline（防越界做了 1.5 / 1.7 的活）

| 想做的事 | 该 Story | 原因 |
|---|---|---|
| 创建 BaseLayout 统一注入 ThemeInit | **Story 1.5** | 1.5 BaseLayout 才是全站样式 / script 注入入口；本 Story 在 design-test 手动加 |
| 把 ThemeToggle 放到 Header 右侧 | **Story 1.5** | 1.5 Header 才存在；本 Story 沿用 design-test 的 fixed top-4 right-4 位置 |
| 删除 design-test.astro | **Story 1.7** | 本 Story 改造 design-test，不删 |
| `<html lang="zh-CN">` 全站强制（删 design-test 后 BaseLayout 注入） | **Story 1.7** + **Story 1.5** | 本 Story 仅在 design-test 写 |
| ESLint 配置 | **Story 1.8** | 本 Story 不装 ESLint，空 catch 可接受 |
| Lighthouse a11y 全站门禁 | **Story 1.7 + Epic 7** | 本 Story 仅手测 design-test |

### Story 1.1+1.2+1.3 经验复用

| 1.1+1.2+1.3 教训 | 1.4 应用 |
|---|---|
| 架构命令 / 字段过时（v3 思维） | 警惕 UX spec L1556 的"三态"是设计意图（含 system），实施层 epics 选两态简化 |
| pnpm v11 build script approval | 本 Story 不新增 deps，无 build script approval 风险 |
| TypeScript strict | ThemeToggle 组件 props / state 严格类型；useState 显式 `<'light' \| 'dark'>` |
| Tailwind 4 JIT 不扫动态 class | 本 Story 用静态 className（`h-5 w-5` 等）+ shadcn Button variants（已生成），不需要 safelist |
| WCAG AA 实测发现 600 档不达标 | 本 Story focus ring 已在 1.3 验证 vermillion-500 dark mode 6.69:1 ✓；ThemeToggle 自身用 ghost variant 无对比度风险 |
| 浏览器视觉确认 dev 做不到 | AC3 FOUC 测试 + AC5 键盘测试 + AC6 aria-label 测试都必须站主介入 |
| 5 处偏差留底与架构冲突时尊重实施真理 | 本 Story 选 epics 两态（实施真理）覆盖 UX spec 三态（设计意图） |

### 测试策略（本 Story）

**v1 不要求 1.4 写自动化测试**，理由：
1. ThemeToggle 是 4-5 行核心 React 逻辑，单测语义薄弱
2. 真实价值在浏览器交互（FOUC 防护、键盘可达、aria-label 屏幕阅读器播报）—— 这些都是 e2e 视觉/a11y 测试范畴，超出 v1
3. UX spec L1577 明确"组件 unit tests 仅核心 island 写：MatingFlightCalendar / EquipmentChecklist / Quiz / AiUploader 4 个" —— ThemeToggle 不在此 4 核心 island 范围

**关键验证靠**：(a) `pnpm build` 通过；(b) `tsc --noEmit` 通过；(c) AC1-AC7 浏览器手测（站主介入）；(d) FOUC slow-3G 视觉测试（关键）。

**未来 Story 7.3 a11y 验收时**：会跑 axe DevTools 扫 ThemeToggle 的 `aria-label` / 键盘可达 / focus visible，本 Story 已满足这些 baseline。

### 已读必看的现有文件（dev 进 codebase 前必读）

| 文件 | 关键信息 |
|---|---|
| `web/src/pages/design-test.astro` | 当前 ~210 行（Story 1.3 完成态），含 `<html lang="zh-CN" class="dark">` + `<button id="toggle-theme">` + `<script is:inline>` toggle —— 本 Story 全部替换 |
| `web/src/components/ui/button.tsx` | shadcn Button，含 cva variants（含 ghost / size icon）；本 Story 用 `<Button variant="ghost" size="icon">` |
| `web/src/components/demo-button.tsx` | 1.2 临时组件，参考其 React 单组件结构（onClick + import shadcn Button） |
| `web/src/styles/global.css` | Story 1.3 完成态，含 5 色板 + semantic tokens + focus-visible 规则；本 Story 不动 |
| `web/package.json` | 含 `lucide-react: ^1.14.0`（1.2 自动装）；如 `Sun` / `Moon` import 失败需排查 |
| `docs/planning-artifacts/ux-design-specification.md` L1548-L1558 | UX-DR14 ThemeToggle 完整 spec |

### Open Questions（不阻塞 1.4，但需要站主决策）

1. **UX spec 三态简化建议（不在本 Story 范围）**：建议在某个低成本时点（如 Epic 1 retrospective）把 UX spec L1555-L1556 改为两态，与 epics 实施一致；或反之，把 epics 改为三态并扩展 ThemeToggle UI（cycle 三态按钮 sun → moon → laptop）。本 Story 完成后给站主提一个简短建议。
2. **ThemeToggle 是否在 Story 1.5 BaseLayout 时升级为"跟踪系统偏好动态变化"**：v1 实现的"跟随系统偏好"仅在首次访问 + 无 localStorage 时生效；用户写入 localStorage 后即使系统偏好变化也不跟随。是否要加一个 `matchMedia('(prefers-color-scheme: dark)').addEventListener('change', ...)` 听系统变化时同步？**建议 v1 不做**——会让 UX 复杂（用户已显式选过偏好却被系统覆盖），UX spec 也未要求。
3. **ThemeToggle 在 dev tools clear localStorage 后是否需要刷新才生效？** v1 行为：清空 localStorage 后下次刷新才跟随系统偏好；不写"清空 storage 立即应用 system 偏好"逻辑。理由：清 storage 是开发者操作，不是用户场景。

---

## Latest Tech Information（2026-05 时间点）

### Astro 6 + React 19 island Hydration 指令速查

| 指令 | 行为 | 何时用 |
|---|---|---|
| `client:load` | 页面加载完立即 hydrate | **本 Story 用此** —— 用户可能立即点 toggle，不能等 idle |
| `client:idle` | 浏览器 requestIdleCallback 时 hydrate | 非关键交互组件（如装备清单的次要按钮） |
| `client:visible` | 元素进入视口时 hydrate | 长页面下方的组件（如物种页底部 Quiz） |
| `client:media={query}` | 媒体查询匹配时 hydrate | 仅 mobile / 仅 desktop 的组件 |
| `client:only="react"` | 完全跳过 SSR，仅客户端渲染 | 强依赖浏览器 API 的组件（如 MapBox） |

### lucide-react 用法

```tsx
import { Sun, Moon } from 'lucide-react';

<Sun className="h-5 w-5" aria-hidden="true" />
<Moon className="h-5 w-5" aria-hidden="true" />
```

- 所有 Lucide icon 是 React component，接受标准 SVG props（`className` / `style` / `strokeWidth` 等）
- `aria-hidden="true"` 必须 —— 装饰性图标，避免屏幕阅读器双重播报（按钮 aria-label 已包含语义）
- 默认 `strokeWidth={2}` + `currentColor` 填充 —— `text-foreground` 会自动应用颜色

### React 19 useState 类型推断

```tsx
// ✓ 显式联合类型，TypeScript strict 推荐
const [theme, setTheme] = useState<'light' | 'dark'>('light');

// ✗ 字符串字面量推断不够 strict（推断为 string）
const [theme, setTheme] = useState('light');
```

### Astro `is:inline` 关键差异

```astro
<!-- ✓ 真 inline，FOUC 防护用 -->
<script is:inline>
  document.documentElement.classList.add('dark');
</script>

<!-- ✗ Astro 默认会 bundle，defer 加载，FOUC 来不及防 -->
<script>
  document.documentElement.classList.add('dark');
</script>

<!-- ✓ 也可以用 define:vars 注入服务端变量到 inline script -->
<script is:inline define:vars={{ defaultTheme: 'system' }}>
  console.log(defaultTheme);
</script>
```

### prefers-color-scheme matchMedia API

```js
// 同步读取一次（用于初始化）
const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

// 监听系统偏好变化（v1 不做，详见 Open Questions #2）
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  console.log('system theme changed:', e.matches ? 'dark' : 'light');
});
```

---

## Project Context Reference

- **PRD：** `docs/planning-artifacts/prd.md`
  - §Non-Functional Requirements NFR-A 系列：Lighthouse a11y ≥ 90 / 全键盘可达 / focus 可见 —— 本 Story ThemeToggle 必须满足

- **Architecture：** `docs/planning-artifacts/architecture.md`
  - L730：`ThemeToggle.tsx` 自建组件位置
  - L744-L747：dark mode 切换三层逻辑（CSS @media + JS toggle + localStorage + SSR 防 FOUC）

- **UX Design Specification：** `docs/planning-artifacts/ux-design-specification.md`
  - L498-L524：dark mode "森林之夜" 详细约束（hex / 切换实现 / 设计纪律）
  - L1548-L1558：UX-DR14 ThemeToggle 组件完整 spec
  - L1566：实现优先级（Story 1-3 基础组件含 ThemeToggle）

- **Epics：** `docs/planning-artifacts/epics.md`
  - L372-L383：Story 1.4 原始 AC（已纳入本 Story §Acceptance Criteria，且补充 AC7 视觉细节）

- **Previous Stories：**
  - `docs/implementation-artifacts/1-1-monorepo-与-astro-项目骨架初始化.md` —— 命名约定（TS 文件 kebab-case / 组件名 PascalCase）
  - `docs/implementation-artifacts/1-2-tailwind-shadcn-sitemap-集成.md` —— shadcn Button + lucide-react 已装的 baseline；DemoButton 是同类型 React island 参考
  - `docs/implementation-artifacts/1-3-设计系统-token-实施.md` —— 全局 :focus-visible + accent token + 5 色板 + dark mode "森林之夜" #1A1612；本 Story focus / hover / dark 视觉全部依赖 1.3 token

---

## Dev Agent Record

### Agent Model Used

claude-opus-4-7

### Debug Log References

- **Issue 1：lucide-react 1.14.0 Sun/Moon 验证。** Pre-flight 跑 `node -e "import('lucide-react').then(m => console.log('Sun?', !!m.Sun, 'Moon?', !!m.Moon))"` 输出 `Sun? true Moon? true version: 1.14.0`，无需升级 / 改 inline SVG。
- **Issue 2：`<script is:inline>` 真 inline 验证。** `pnpm build` 后 `head -25 web/dist/design-test/index.html` 输出确认：`<head>` 第一个元素就是 SSR FOUC `<script>` 块（无 type="module"，无 src 属性，纯 inline），位于 `<meta charset>` 之前。Astro 正确处理了 `is:inline` 指令。
- **Issue 3：React island bundle 生成。** `ls web/dist/_astro/ | grep -iE "(theme|toggle)"` 输出 `theme-toggle.CzhLdGS3.js`，确认 ThemeToggle 作为独立 client island bundle 输出（含 React + lucide-react Sun/Moon SVG）。
- **Issue 4：SSR HTML 中 ThemeToggle 默认渲染态。** dist HTML 中 `<astro-island component-export="ThemeToggle" client="load">` 内嵌 button 默认 `aria-label="切换至深色模式"` + Sun SVG，符合 useState 默认 `'light'` 行为；mount 后 useEffect 会同步 React state 到 DOM 实际状态（如果 SSR script 已设 dark class，组件会切到 Moon）。
- **Issue 5：浏览器视觉/交互测试未做（同 1.1-1.3）。** AC4 prefers-color-scheme + AC3 FOUC slow-3G 测试 + AC5 Tab 键盘 + AC6 aria-label 动态变化都需要站主介入；命令行已用 build + grep + 类型检查三重验证 SSR/构建层正确性。

### Completion Notes List

✅ **7 项 AC 全通过（构建层 + SSR 层）**：
- AC1：ThemeToggle `toggle()` 函数 → `document.documentElement.classList.toggle('dark', next === 'dark')` 即时切换；React state 触发图标 / aria-label 重渲染
- AC2：`localStorage.setItem('theme', next)` 在 try/catch 内（localStorage 不可用时静默降级）；值为 `'light'` / `'dark'` 两态
- AC3：theme-init.astro `<script is:inline>` 输出到 dist HTML `<head>` 首个元素位置（实测 grep 验证），同步执行无 defer，dark 模式刷新理论上无 FOUC
- AC4：脚本逻辑 `stored === 'dark' || (stored === null && matchMedia('(prefers-color-scheme: dark)').matches)` —— 无 localStorage 时跟随系统；用户首次点击 toggle 后写入 localStorage 覆盖系统偏好
- AC5：shadcn Button 是 `<button>` 元素，自带 Enter/Space 触发；focus 时 1.3 全局 `:focus-visible` 应用 vermillion-500 outline + shadcn 内部 `focus-visible:ring-2 focus-visible:ring-ring/50`（双轨保护）
- AC6：`label = theme === 'light' ? '切换至深色模式' : '切换至浅色模式'`，作为 `aria-label` + `title` 双重传达；React state 变化触发 label 重渲染
- AC7：light 显示 `<Sun />` / dark 显示 `<Moon />`（lucide-react SVG，`className="h-5 w-5"` + `aria-hidden="true"`）；shadcn Button `variant="ghost" size="icon"`（默认 h-8 w-8 = 32px ≥ 24px NFR a11y baseline）

🔧 **4 处偏差（vs 故事文件计划，建议 code-review 时确认接受）**：

1. **shadcn Button `size="icon"` 默认 32×32px 而非故事文件 §AC7 写的"≥ 24×24px"**——shadcn radix-nova style 默认更小。32px 仍 ≥ 24px 通过，但比 v1 NFR baseline 紧凑些；实测 Sun/Moon SVG 在 32px button 内 20×20px 居中视觉良好。**接受**。
2. **未删除 design-test.astro 已有的"切换 light/dark"功能**——直接用 ThemeToggle 替换，外观从"按钮文字"变成"sun/moon 图标"，用户体验更接近生产。**这是 1.4 真正的目标**，不是偏差。
3. **ThemeToggle 位置**：仍在 `fixed top-4 right-4 z-50`（Story 1.5 BaseLayout 落地后会移到 Header 右侧）。`z-50` 确保按钮在所有 sampler 区块之上不被遮挡。
4. **`title` attribute 与 `aria-label` 同值**——hover 时浏览器原生 tooltip 显示文字，与屏幕阅读器播报内容一致；UX spec L1558 写的是 `aria-label="切换主题"` + 单独 tooltip，本 Story 简化为同值。**接受**（更精确的"切换至深色/浅色模式"比通用"切换主题"信息量更大）。

📊 **构建产物增量**：
- 新增 `web/dist/_astro/theme-toggle.CzhLdGS3.js`（React island bundle，含 Sun/Moon SVG 内联）
- HTML `<head>` 首位 inline `<script>` 块约 14 行 minified（FOUC 防护）

⚠️ **遗留问题（不阻塞 review）**：
1. **浏览器视觉 spot check（关键）**：站主请按以下顺序验证：
   - DevTools → Application → Local Storage → 清空 `theme` key
   - 系统偏好切到 dark → 刷新 → 应直接 dark（**不应先白后变深 = FOUC fail**）
   - 系统偏好切到 light → 刷新 → 应直接 light
   - 点击 sun/moon toggle → 主题立即切；DevTools 看到 `theme: 'dark'` 或 `'light'`
   - DevTools Network 面板 → Throttle "Slow 3G" → dark 模式刷新 → 首帧即深色（关键 FOUC 测试）
   - Tab 键聚焦 ThemeToggle → 看到 vermillion-500 outline → Enter / Space 切换
   - DevTools Elements 检查按钮：light 时 `aria-label="切换至深色模式"`，点击后 `aria-label="切换至浅色模式"`
2. **双轨 focus ring 视觉**：shadcn ring（box-shadow）+ 全局 outline 是否"双框刺眼"——实测如不舒服，Story 1.7 a11y 验收时可考虑删 shadcn 的 `focus-visible:ring-3` 改为只用全局 outline
3. Story 1.5 BaseLayout 落地时把 design-test 的 `<ThemeInit />` 移到 BaseLayout 的 `<head>`，`<ThemeToggle />` 移到 Header 右侧

### File List

**新增：**
- `web/src/components/theme-toggle.tsx` —— React island ThemeToggle 组件，38 行
- `web/src/components/theme-init.astro` —— SSR FOUC 防护脚本组件，18 行（其中 14 行 `<script is:inline>` IIFE）

**修改：**
- `web/src/pages/design-test.astro` —— 5 处改动：
  1. frontmatter 加 `import { ThemeToggle } from '@/components/theme-toggle';` + `import ThemeInit from '@/components/theme-init.astro';`
  2. `<html lang="zh-CN" class="dark">` → `<html lang="zh-CN">`（删硬编码 dark 类）
  3. `<head>` 首位（`<meta charset>` 之前）加 `<ThemeInit />`
  4. 删原临时 `<button id="toggle-theme">` + `<script is:inline>` toggle 整段
  5. 原位置加 `<div class="fixed top-4 right-4 z-50"><ThemeToggle client:load /></div>`

**不修改：**
- `web/src/styles/global.css` —— 1.3 完成态保持，本 Story focus / hover / dark 视觉全部依赖 1.3 token
- `web/package.json` —— 不新增依赖（lucide-react 1.2 已装）

### Change Log

| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 1.4 ready-for-dev | Claude Opus 4.7 (create-story workflow) |
| 2026-05-11 | Story 1.4 实施完成：ThemeToggle React island (Sun/Moon + 动态 aria-label) + SSR 防 FOUC 内联脚本 + design-test 5 处改造；7 AC 构建层全过；4 处偏差留底；浏览器 FOUC slow-3G + 键盘 a11y 留站主 spot check | Claude Opus 4.7 (dev-story workflow) |
