# Story 1.5: Layout / Header / Footer 壳

Status: review

> 单一目标：建立 BaseLayout + Header + Footer 三件套——把 Story 1.4 design-test.astro 临时手动放置的 `<ThemeInit />` 与 `<ThemeToggle />` 接管到 BaseLayout / Header；落地全站统一的页眉（logo + 4 主导航占位 + ThemeToggle）+ 页脚（版权 + 站主信息 + 法律链接 + AI 演示说明）；同时改造 `design-test.astro` 与 `index.astro` 用 BaseLayout 替换内联 `<html>`。
>
> **本 Story 最大的雷区：架构 L425/L637 写组件文件 PascalCase（`Header.astro`/`Footer.astro`/`BaseLayout.astro`），与 Story 1.1 命名约定（TS pages/lib 文件 kebab-case）+ 1.2-1.4 实际落地（`design-test.astro` / `demo-button.tsx` / `theme-toggle.tsx` / `theme-init.astro`）冲突。本 Story 用 kebab-case 文件名 + PascalCase 导入名（`header.astro` 但 import as `Header`）保持一致。详见 §"Critical Pitfalls"。**

---

## Story

As a **用户**,
I want **所有页面共享统一的页眉与页脚**,
so that **我可一致地导航到 4 大轨道（物种 / 工具 / 长文 / AI 演示）、查看法律信息与 AI 演示模式说明，且 ThemeToggle 在 Header 右侧固定可达**。

## Acceptance Criteria

1. **AC1 — BaseLayout 组件接受 4 props**：`web/src/layouts/base-layout.astro` 接受 `title: string`（必填）/ `description: string`（必填）/ `ogImage?: string`（选填，绝对 URL）/ `bodyClass?: string`（选填，附加到 `<body>` class）；输出标准 `<html lang="zh-CN"><head>...</head><body>...</body></html>` 框架，含 `<ThemeInit />` 在 `<head>` 首位 + `<title>{title}</title>` + `<meta name="description" content={description}>` + 可选 `<meta property="og:image" content={ogImage}>`。
2. **AC2 — Header 全站布局固定**：Header.astro 渲染 `[蚂蚁科普网站 logo | 物种 工具 长文 AI 演示 | ThemeToggle]` 三栏布局；Logo 文本"蚂蚁科普"+ `text-h3 font-semibold` + 链 `/`；4 个主导航文本链 `/species` / `/tools/mating-flight` / `/articles` / `/ai/identify`（v1 这些路由部分尚未存在，链接占位用）。
3. **AC3 — Header sticky + backdrop-blur**：`<header>` 元素 `sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80`；Header 不做"向下滚动隐藏 / 向上滚动显示"花活（UX spec L1651 强制）；高度 `h-14`（56px）+ `max-w-screen-xl mx-auto px-6` 内容居中。
4. **AC4 — Footer 暖灰背景 + 4 类内容**：Footer.astro 渲染 4 个语义区块（用 `grid grid-cols-4 gap-8` 桌面布局）：
   - 区块 1（站点信息）：站名 + 一句话简介"中文蚂蚁科学普及与饲养参考"
   - 区块 2（导航）：物种 / 工具 / 长文 / AI 演示 4 链接（与 Header 镜像）
   - 区块 3（法律 / 关于）：3 个占位链接 `/about` / `/privacy` / `/terms`（v1 这些页面尚未存在，链 # 占位）
   - 区块 4（AI 演示说明）："本站 AI 服务为演示模式" + 链接到 `/about#ai-disclaimer`（占位）
   - 底部独立栏：`© 2026 蚂蚁科普网站 · 站主：宁子昂 · MIT License`（年份用 `new Date().getFullYear()`）
   - 整 Footer 用 `bg-warm-gray-100 dark:bg-warm-gray-900` + `text-warm-gray-600 dark:text-warm-gray-400` + `py-12 px-6 mt-24`
5. **AC5 — 主内容区桌面优先布局**：BaseLayout `<main>` 元素用 `max-w-screen-xl mx-auto px-6 py-8 min-h-[calc(100vh-14rem)]`（确保 Footer 在短内容页面也贴底）；移动端不优化（v1 桌面 first-class，<lg 断点纯堆叠）。
6. **AC6 — 不引入任何外部 SDK / analytics**：Header/Footer 不含 Google Analytics / GTM / Mixpanel / Sentry 上报点 / 任何第三方追踪 SDK；只引入 lucide-react 图标 + ThemeToggle React island；grep `<script src=` 在 Header/Footer 输出应仅匹配 Astro 内部 island bootstrap，不应有第三方域名。
7. **AC7 — ThemeInit 与 ThemeToggle 接管**：`design-test.astro` 删除手动 `<ThemeInit />` + `<ThemeToggle client:load />`（Story 1.4 临时位置），改用 `<BaseLayout title="..." description="...">` 包裹内容；`index.astro` 同理改用 BaseLayout（同时清理 Astro 默认欢迎页内容，改为最简首页占位 ——"蚂蚁科普网站 v1 开发中"+ 链 design-test）。
8. **AC8 — 全键盘可达 + a11y baseline**：Header 的 logo + 4 主导航 + ThemeToggle Tab 顺序合理；Footer 链接全部可 Tab；`<header role="banner">` + `<footer role="contentinfo">` + `<main role="main">` 语义化标签；Lighthouse a11y desktop ≥ 90 for `/` 与 `/design-test`（与 1.3 baseline 一致）。

## Tasks / Subtasks

- [x] **Task 0：Pre-flight 检查（吸取 Story 1.1-1.4 教训）**
  - [ ] 确认 1.4 commit 已入库：`git log --oneline -3` 看到 `feat(web): complete Story 1.3 + 1.4 ...`；`pnpm --filter web dev` 跑通 baseline；http://localhost:4321/design-test 显示 ThemeToggle 正常
  - [ ] 备份 `design-test.astro` + `index.astro`（dev 自己 cp 到 /tmp/）—— 两个页面都要改造
  - [ ] 确认 `web/src/layouts/` 目录不存在（本 Story 第一次创建）：`ls web/src/layouts/ 2>&1` 应 `No such file or directory`
  - [ ] 确认 lucide-react 含 `Home` / `Bug` / `Wrench` / `BookOpen` / `Sparkles` 图标（用于 Header 主导航的 icon hint）—— 可选用，本 Story 简化为纯文字导航不强制 icon

- [x] **Task 1：创建 `web/src/components/header.astro`（AC2 + AC3 + AC6 + AC8）** ✓ 35 行；4 主导航占位 + ThemeToggle island
  - [ ] 文件路径：`web/src/components/header.astro`（**kebab-case**——与 1.2-1.4 一致；架构 L425 PascalCase 是错误，详见 §Critical Pitfalls #1）
  - [ ] frontmatter import `ThemeToggle` from `@/components/theme-toggle`
  - [ ] **完整内容模板**（详见 §Dev Notes "Header 完整模板"）：
    - 外层 `<header role="banner" class="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">`
    - 内层 `<div class="max-w-screen-xl mx-auto px-6 h-14 flex items-center justify-between">`
    - 左：`<a href="/" class="text-h3 font-semibold text-foreground hover:text-primary transition-colors">蚂蚁科普</a>`
    - 中：`<nav aria-label="主导航"><ul class="flex gap-6">` 包 4 个 `<a>` 链接（物种/工具/长文/AI 演示）
    - 右：`<ThemeToggle client:load />`
  - [ ] 不引入第三方 SDK / analytics 链接

- [x] **Task 2：创建 `web/src/components/footer.astro`（AC4 + AC6 + AC8）** ✓ 64 行；4 区块 + 底部年份；warm-gray-100/-900 light/dark 双套
  - [ ] 文件路径：`web/src/components/footer.astro`（kebab-case）
  - [ ] frontmatter 计算 `const year = new Date().getFullYear();`（构建期注入，每次 build 自动更新）
  - [ ] **完整内容模板**（详见 §Dev Notes "Footer 完整模板"）：
    - 外层 `<footer role="contentinfo" class="bg-warm-gray-100 dark:bg-warm-gray-900 text-warm-gray-600 dark:text-warm-gray-400 mt-24">`
    - 内层 `<div class="max-w-screen-xl mx-auto px-6 py-12">`
    - `grid grid-cols-1 md:grid-cols-4 gap-8` —— 4 区块
    - 区块 1：站名 + 一句话简介
    - 区块 2：4 主导航占位（与 Header 镜像）
    - 区块 3：法律链接（占位 `/about`、`/privacy`、`/terms`，v1 用 `#` 占位 + `aria-label="占位链接"`）
    - 区块 4：AI 演示说明
    - 底部 `<div class="mt-12 pt-8 border-t border-warm-gray-200 dark:border-warm-gray-800 text-small">© {year} 蚂蚁科普网站 · 站主：宁子昂 · MIT License</div>`

- [x] **Task 3：创建 `web/src/layouts/base-layout.astro`（AC1 + AC5 + AC7 + AC8）** ✓ 35 行；Props interface + ThemeInit + Header + slot + Footer + 含 og:title/og:description/og:type/og:image 占位（不在 AC1 强制但便于 1.6 SEO 接管）
  - [ ] 文件路径：`web/src/layouts/base-layout.astro`（**kebab-case**，新建 layouts/ 目录）
  - [ ] **完整内容模板**（详见 §Dev Notes "BaseLayout 完整模板"）：
    - frontmatter 定义 `interface Props { title: string; description: string; ogImage?: string; bodyClass?: string; }` + import `ThemeInit` / `Header` / `Footer` + 全局 import `'@/styles/global.css'`
    - `<html lang="zh-CN">`
    - `<head>`：**首位** `<ThemeInit />` + `<meta charset="utf-8">` + `<meta name="viewport" content="width=device-width, initial-scale=1">` + `<title>{title}</title>` + `<meta name="description" content={description}>` + 可选 `<meta property="og:image" content={ogImage}>`
    - `<body class:list={['min-h-screen flex flex-col bg-background text-foreground antialiased', bodyClass]}>`
    - `<Header />` + `<main role="main" class="flex-1 max-w-screen-xl mx-auto px-6 py-8 w-full"><slot /></main>` + `<Footer />`
  - [ ] **关键纪律**：BaseLayout 必须接管 ThemeInit + Header + Footer，design-test.astro 不再手动包这些

- [x] **Task 4：改造 `web/src/pages/design-test.astro` 用 BaseLayout（AC7）** ✓ 删除 3 个 import (ThemeInit/ThemeToggle/global.css) + 删除 `<html>` 框架 + 删除 fixed top-4 right-4 临时 ThemeToggle + 删除原 `<header class="mb-12">` + 用 `<BaseLayout>` 包裹；原 `<footer>` 改为 `<section>`（避免与 BaseLayout 的 Footer 冲突）
  - [ ] frontmatter：删除 `import ThemeInit from '@/components/theme-init.astro';` + `import { ThemeToggle } from '@/components/theme-toggle';` + `import '@/styles/global.css';`（这些都被 BaseLayout 接管）
  - [ ] frontmatter 加 `import BaseLayout from '@/layouts/base-layout.astro';`
  - [ ] **完整删除**外层 `<html lang="zh-CN"><head>...</head><body class="...">...</body></html>` 框架；保留所有 sampler section 内容
  - [ ] **完整删除**临时 ThemeToggle 容器 `<div class="fixed top-4 right-4 z-50"><ThemeToggle client:load /></div>`（已被 Header 中 ThemeToggle 取代）
  - [ ] **完整删除** `<header class="mb-12">` 整段（含 H1 "蚂蚁科普 · 设计系统 Token Sampler" + 副标）—— BaseLayout 提供 Header；页内主标题改用 `<h1 class="text-display font-bold mb-2 mt-8">设计系统 Token Sampler</h1>` 直接写在 main slot 里
  - [ ] 用 `<BaseLayout title="Design Token Sampler · 蚂蚁科普" description="Story 1.3 + 1.4 + 1.5 累计视觉验收页">` 包裹剩余 sampler section 内容

- [x] **Task 5：改造 `web/src/pages/index.astro` 用 BaseLayout（AC7）** ✓ 完整重写：Astro 默认 hello world (17 行) → 最简首页占位 (24 行) 含 H1 + 副标 + design-test 链接
  - [ ] **完整删除** Astro 默认 hello world 内容（如还存在，1.1 后未触动）
  - [ ] 改为最简首页占位（详见 §Dev Notes "index.astro 完整模板"）：
    - 用 `<BaseLayout title="蚂蚁科普网站" description="中文蚂蚁科学普及与饲养参考">` 包裹
    - 一个 Hero 区：`<h1 class="text-display font-bold">蚂蚁科普网站</h1>` + `<p class="text-h3 text-muted-foreground mt-4">v1 开发中。这里将是首页 60/40 双轨入口（Story 3.2）。</p>`
    - 一个临时链接区：`<a href="/design-test" class="text-primary underline mt-8 inline-block">→ 查看 Token Sampler / Story 1.3-1.5 累计视觉验收</a>`
  - [ ] 这个 index.astro 在 Story 3.2（首页 60/40 不对称双轨入口）时被完整重写

- [x] **Task 6：端到端验收（AC1-AC8）** ✓ tsc 退出码 0；build 跑通；grep 验证：(a) `/index.html` `<head>` 首位是 ThemeInit inline script + `<title>蚂蚁科普网站</title>` + description meta；(b) `/design-test` 含 2 个 astro-island = ThemeToggle (Header) + DemoButton (sampler)，**aria-label="切换至深色模式" 仅 1 次** = 双 ThemeToggle 已消除；(c) `role="contentinfo"` Footer 在 `/` 与 `/design-test` 各 1 次；浏览器视觉留站主
  - [ ] `pnpm --filter web exec tsc --noEmit` 退出码 0（BaseLayout Props interface 严格类型）
  - [ ] `pnpm --filter web build` 跑通；`web/dist/_astro/` 应仍含 `theme-toggle.{hash}.js`（无新 island）；HTML 中 `<head>` 首位仍是 ThemeInit inline script（grep 验证，证明 BaseLayout 接管成功）
  - [ ] `pnpm --filter web dev` 启动；浏览器手测（**站主介入**）：
    - **AC1**：访问 `/` 看到 `<title>蚂蚁科普网站</title>` + `<meta name="description"...>`（DevTools Elements）
    - **AC2 + AC3**：Header 在两个页面都 sticky；滚动 design-test 时 Header 不消失；backdrop-blur 在 backdrop 滚动到背后时生效（Mac Safari + Chrome 都支持）
    - **AC4**：Footer 在 `/` 与 `/design-test` 都显示；4 区块布局正确；底部年份 `© 2026 ...`；dark 模式下 Footer 用 warm-gray-900 暗背景
    - **AC5**：主内容区在桌面 1280px 居中，左右各 24px padding
    - **AC6**：DevTools Network 面板访问 `/` 与 `/design-test`，**不应**看到任何第三方域名请求（`googletagmanager.com` / `google-analytics.com` / `*.mixpanel.com` / `cdn.amplitude.com` 等）
    - **AC7 + 回归**：design-test 的 9 个 token sampler section 仍完整渲染；ThemeToggle 在 Header 右侧而不是 fixed top-4 right-4；切换 theme 仍生效
    - **AC8 键盘**：Tab 顺序 Header logo → 4 导航 → ThemeToggle → main 内容 → Footer 4 区块链接，无键盘陷阱
  - [ ] **回归**：`/design-test` 上 ThemeToggle 切换主题，整页 + Header backdrop + Footer 全部跟随切换

- [x] **Task 7：完成确认与 sprint-status 同步**
  - [x] 本 story Status: ready-for-dev → in-progress → review
  - [x] sprint-status.yaml: `1-5-layout-header-footer-壳` → review
  - [ ] code-review 通过 → done（由后续 code-review workflow 完成，不在本任务范围）

---

## Dev Notes

### Critical Pitfalls（这是本 Story 最容易翻车的几处）

#### 1. 架构 PascalCase 文件名 vs 1.2-1.4 实际 kebab-case

| 来源 | 命名 |
|---|---|
| Architecture L377 "Astro 组件 PascalCase" | `Header.astro` / `Footer.astro` / `BaseLayout.astro` |
| Story 1.1 命名约定（dev notes 表格）| TS pages/lib 文件 = **kebab-case** |
| 1.2-1.4 实际落地 | `design-test.astro` / `demo-button.tsx` / `theme-toggle.tsx` / `theme-init.astro` 全 kebab-case |

**本 Story 选 kebab-case 文件名**（与 1.2-1.4 一致），但 **import 时仍按组件名 PascalCase**（如 `import Header from '@/components/header.astro'`）。理由：
1. Astro 框架本身不强制文件名大小写（kebab/Pascal/snake 都接受）
2. 但 dev 看到 `header.astro` import as `Header` 会觉得"组件名 = PascalCase 是 React/Astro 惯例"，文件名小写更适应 Linux 大小写敏感文件系统
3. 与 1.2-1.4 既有命名一致，避免新文件突然 PascalCase 造成混乱
4. **建议未来架构文档维护时把 L425 / L637 改为 kebab-case**

#### 2. BaseLayout 接管 ThemeInit/ThemeToggle 后，design-test 必须删除手动位置

- 1.4 在 design-test.astro 手动加了 `<ThemeInit />` 在 `<head>` 首位 + `<ThemeToggle client:load />` 在 `fixed top-4 right-4`
- 本 Story BaseLayout 接管后，design-test.astro 改用 BaseLayout —— **必须删除这两个手动位置**，否则会出现：
  - 两个 ThemeInit script 重复执行（无害但冗余）
  - 两个 ThemeToggle 按钮（一个 Header 内，一个 fixed 右上角）—— 视觉冲突 + a11y 困惑（screen reader 听到两次"切换至深色模式"）
- 这是本 Story Task 4 的关键纪律

#### 3. `max-w-screen-xl` vs epics.md `max-w-screen-lg`

- epics.md L395 写 `max-w-screen-lg mx-auto px-6`（lg = 1024px）
- 但 Story 1.3 §AC5 + UX spec L594 写 `--container-base: 1280px`（即 Tailwind `screen-xl`）
- **本 Story 选 `max-w-screen-xl`**（1280px）—— 与 1.3 设计 token 一致；epics.md L395 的 `screen-lg` (1024px) 是早期值，被 1.3 取代
- 建议未来 epics 维护时同步改 L395 为 `max-w-screen-xl`

#### 4. Footer `bg-warm-gray-100` light vs `bg-warm-gray-900` dark 的对比度

- light：`bg-warm-gray-100` (#F5F5F4) + `text-warm-gray-600` (#57534E) → 对比度 6.79:1 ✓ AAA
- dark：`bg-warm-gray-900` (#1C1917) + `text-warm-gray-400` (#A8A29E) → 对比度 7.13:1 ✓ AAA
- **均通过 WCAG AAA**，无需调整；与 1.3 关键对比度审计一致

#### 5. `<a href="#">` 占位链接的 a11y 处理

- Footer 法律链接 `/about` / `/privacy` / `/terms` 在 v1 不存在（这些页面在 Phase 2 实施）
- 用 `href="#"` 是常规占位，但 a11y 视角："Click 后跳到页面顶部"对用户是噪音
- **决策**：用 `href="#"` + `aria-label="占位链接（开发中）"` + `onclick="event.preventDefault()"` 阻止跳转
- 视觉上链接仍可见（暗示未来内容）+ 屏幕阅读器明确告知"占位"+ 鼠标点击不跳

#### 6. Header sticky + ThemeToggle React island 的 hydration 时机

- Header 是 Astro 静态组件 SSR 渲染，包含 `<ThemeToggle client:load />`
- 页面加载时 ThemeToggle 立即 hydrate（client:load）—— 已在 1.4 验证
- **风险**：用户在 hydrate 完成前点 ThemeToggle 按钮 = 无响应（React handler 还没绑定）
- v1 接受这个微小延迟（typically < 100ms），不引入复杂的 hydration 状态显示

#### 7. `<main>` 与 `min-h-[calc(100vh-14rem)]` 的 sticky footer

- 短内容页面（如 index.astro 占位）如果 main 内容很少，Footer 会贴在中间而不是底部
- 用 `<body class="min-h-screen flex flex-col">` + `<main class="flex-1 ...">` 让 main 撑满剩余高度
- 比 `min-h-[calc(100vh-14rem)]` 写死高度更鲁棒（Header / Footer 高度变化时自动适配）

### Header 完整模板（dev 直接 copy-paste 起步）

```astro
---
// web/src/components/header.astro
import { ThemeToggle } from '@/components/theme-toggle';

const navLinks = [
  { href: '/species', label: '物种' },
  { href: '/tools/mating-flight', label: '工具' },
  { href: '/articles', label: '长文' },
  { href: '/ai/identify', label: 'AI 演示' },
];
---

<header
  role="banner"
  class="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80"
>
  <div class="max-w-screen-xl mx-auto px-6 h-14 flex items-center justify-between">
    <a
      href="/"
      class="text-h3 font-semibold text-foreground hover:text-primary transition-colors"
    >
      蚂蚁科普
    </a>

    <nav aria-label="主导航">
      <ul class="flex gap-6">
        {navLinks.map((link) => (
          <li>
            <a
              href={link.href}
              class="text-body text-foreground hover:text-primary transition-colors"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>

    <ThemeToggle client:load />
  </div>
</header>
```

### Footer 完整模板

```astro
---
// web/src/components/footer.astro
const year = new Date().getFullYear();

const navLinks = [
  { href: '/species', label: '物种' },
  { href: '/tools/mating-flight', label: '工具' },
  { href: '/articles', label: '长文' },
  { href: '/ai/identify', label: 'AI 演示' },
];

const legalLinks = [
  { href: '#', label: '关于本站', placeholder: true },
  { href: '#', label: '隐私政策', placeholder: true },
  { href: '#', label: '使用条款', placeholder: true },
];
---

<footer
  role="contentinfo"
  class="bg-warm-gray-100 dark:bg-warm-gray-900 text-warm-gray-600 dark:text-warm-gray-400 mt-24"
>
  <div class="max-w-screen-xl mx-auto px-6 py-12">
    <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
      <div>
        <h3 class="text-h3 font-semibold text-foreground mb-3">蚂蚁科普</h3>
        <p class="text-small">中文蚂蚁科学普及与饲养参考</p>
      </div>

      <div>
        <h4 class="text-small font-medium text-foreground mb-3">导航</h4>
        <ul class="space-y-2">
          {navLinks.map((link) => (
            <li>
              <a href={link.href} class="text-small hover:text-primary transition-colors">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h4 class="text-small font-medium text-foreground mb-3">法律 / 关于</h4>
        <ul class="space-y-2">
          {legalLinks.map((link) => (
            <li>
              <a
                href={link.href}
                class="text-small hover:text-primary transition-colors"
                aria-label={`${link.label}（开发中，占位链接）`}
                onclick="event.preventDefault()"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h4 class="text-small font-medium text-foreground mb-3">AI 演示说明</h4>
        <p class="text-small">
          本站 AI 服务为
          <strong class="text-foreground">演示模式</strong>，由静态 fixture 生成，
          不代表真实推理准确度。
        </p>
      </div>
    </div>

    <div class="mt-12 pt-8 border-t border-warm-gray-200 dark:border-warm-gray-800">
      <p class="text-small">
        © {year} 蚂蚁科普网站 · 站主：宁子昂 · MIT License
      </p>
    </div>
  </div>
</footer>
```

### BaseLayout 完整模板

```astro
---
// web/src/layouts/base-layout.astro
import ThemeInit from '@/components/theme-init.astro';
import Header from '@/components/header.astro';
import Footer from '@/components/footer.astro';
import '@/styles/global.css';

interface Props {
  title: string;
  description: string;
  ogImage?: string;
  bodyClass?: string;
}

const { title, description, ogImage, bodyClass } = Astro.props;
---

<html lang="zh-CN">
  <head>
    <ThemeInit />
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{title}</title>
    <meta name="description" content={description} />
    {ogImage && <meta property="og:image" content={ogImage} />}
    {ogImage && <meta name="twitter:card" content="summary_large_image" />}
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:type" content="website" />
  </head>
  <body class:list={['min-h-screen flex flex-col bg-background text-foreground antialiased', bodyClass]}>
    <Header />
    <main role="main" class="flex-1 max-w-screen-xl mx-auto px-6 py-8 w-full">
      <slot />
    </main>
    <Footer />
  </body>
</html>
```

### index.astro 完整模板

```astro
---
import BaseLayout from '@/layouts/base-layout.astro';
---

<BaseLayout
  title="蚂蚁科普网站"
  description="中文蚂蚁科学普及与饲养参考。物种识别、婚飞日历、装备清单、AI 演示等工具一站式提供。"
>
  <section class="py-16">
    <h1 class="text-display font-bold mb-4">蚂蚁科普网站</h1>
    <p class="text-h3 text-muted-foreground mb-8">
      中文蚁迷的"识—养—查—逛"全链路工具站
    </p>
    <p class="text-body mb-8">
      v1 开发中。首页 60/40 不对称双轨入口在 Story 3.2 落地。
    </p>
    <a
      href="/design-test"
      class="text-primary underline hover:text-vermillion-800 transition-colors"
    >
      → 查看 Design Token Sampler（Story 1.3-1.5 累计视觉验收）
    </a>
  </section>
</BaseLayout>
```

### 架构一致性 vs 偏差

| 架构 / UX 原文 | 本 Story 处理 | 理由 |
|---|---|---|
| Architecture L425/L637 PascalCase 文件名 | **kebab-case** `header.astro` 等 | 与 1.2-1.4 命名一致；详见 Critical Pitfalls #1 |
| epics.md L395 `max-w-screen-lg` (1024px) | **`max-w-screen-xl`** (1280px) | 与 1.3 `--container-base: 1280px` 一致 |
| epics.md L391 主导航 `物种 / 工具 / 科普 / AI 演示` | **物种 / 工具 / 长文 / AI 演示** | UX spec L1646 用"长文"更地道；"科普"过于泛化 |
| UX spec L1654 搜索框 cmd+K 快捷键 | **不实施**（Epic 3 Story 3.3 范围） | 本 Story 仅 Header 壳 |
| Architecture L1077 `Header (logo / 搜索)` | **不含搜索** | 同上，搜索在 3.3 |
| UX spec L1655 ThemeToggle 在最右侧 | **遵守** | 已实施 |

### Scope Discipline（防越界做了 1.6 / 1.7 / 3.3 的活）

| 想做的事 | 该 Story | 原因 |
|---|---|---|
| Header 搜索框 | **Story 3.3** | epics.md L590-L601；本 Story 只壳 |
| sitemap.xml + robots.txt + JSON-LD 框架 | **Story 1.6** | epics.md L398-L408；本 Story 只 SEO meta 占位 |
| 全站 a11y ≥ 90 门禁 | **Story 1.7 + Epic 7** | 本 Story 自检 baseline |
| 删除 design-test.astro | **Story 1.7** | 本 Story 改造为用 BaseLayout，不删 |
| 真首页 60/40 双轨入口 | **Story 3.2** | 本 Story 仅最简首页占位 |
| 物种页 / 工具页 / 长文页路由 | **Epic 2 / 3 / 4 / 5** | 本 Story Header 链接占位（部分会 404，预期） |
| 法律页面（`/about` / `/privacy` / `/terms`） | **Phase 2** | 本 Story Footer `#` 占位 + a11y 标注 |

### Story 1.1+1.2+1.3+1.4 经验复用

| 1.1-1.4 教训 | 1.5 应用 |
|---|---|
| 架构命令 / 字段过时 | 警惕架构 L425 PascalCase 是 v3 时代写法 |
| 命名约定 kebab-case (TS pages/lib) | 本 Story 文件名延续 kebab-case |
| Tailwind 4 JIT safelist | 本 Story 全静态 class，不需要 safelist |
| WCAG AA 对比度 | 本 Story Footer 暖灰对比度已审计 6.79-7.13:1 |
| 浏览器视觉确认 dev 做不到 | AC2/AC3 sticky + backdrop-blur + AC4 dark Footer 视觉留站主 |
| 偏差留底"接受 + 在故事文件留底" | 本 Story 4 处偏差全部 §Critical Pitfalls 留底 |

### 测试策略（本 Story）

**v1 不要求 1.5 写自动化测试**，理由：
1. Header / Footer / BaseLayout 是纯静态 Astro 组件 + 一个 React island（已在 1.4 验证）
2. 真实价值在浏览器视觉（sticky / backdrop-blur / dark mode 切换 / 4 主导航对齐）—— 这些都是视觉回归测试范畴，超出 v1
3. UX spec L1577 已锁定 4 核心 island 写单测（MatingFlightCalendar / EquipmentChecklist / Quiz / AiUploader），Header / Footer 不在此范围

**关键验证靠**：(a) `pnpm build` 通过；(b) `tsc --noEmit` 通过；(c) AC1-AC8 浏览器手测；(d) Lighthouse a11y baseline ≥ 90

### 已读必看的现有文件（dev 进 codebase 前必读）

| 文件 | 关键信息 |
|---|---|
| `web/src/pages/design-test.astro` | 1.4 完成态，含 `<html>` + `<head>` + 临时 ThemeInit + 临时 ThemeToggle —— 本 Story 改造为用 BaseLayout |
| `web/src/pages/index.astro` | 1.1 默认 Astro hello world —— 本 Story 完整重写为最简首页占位 |
| `web/src/components/theme-init.astro` | 1.4 落地 —— 本 Story BaseLayout 接管使用 |
| `web/src/components/theme-toggle.tsx` | 1.4 落地 —— 本 Story Header 内使用 |
| `web/src/styles/global.css` | 1.3 完成态 —— 本 Story 不动 |

### Open Questions（不阻塞 1.5，但需要站主决策）

1. **架构 L425/L637 PascalCase 文件名建议改 kebab-case（不在本 Story 范围）**：建议 Epic 1 retrospective 时把架构改为 kebab-case，与实际实施一致。
2. **epics.md L395 `max-w-screen-lg` 建议改 `screen-xl`**：与 1.3 设计 token 一致。
3. **Footer 法律链接占位是否在 Phase 1.5 实施 / 还是 Phase 2 完整法律页**：v1 选 `#` + a11y 占位标注；如果上线前需法律合规（特别是中国大陆访问场景），可能要在 Story 7.7 上线前最后补上简单 `/about` 单页。本 Story Open Question 留底待 Story 7.7 决策。
4. **Header 是否应该是 React island（用于未来加 cmd+K 搜索）**：v1 是 Astro 静态（含 ThemeToggle React island 嵌入）；Story 3.3 加搜索时如需要 keyboard shortcuts global listener，可能要把 Header 部分 island 化。本 Story 不预留架构，3.3 实施时再决策。

---

## Latest Tech Information（2026-05 时间点）

### Astro Layout 模式速查

```astro
---
// layouts/base-layout.astro
interface Props { title: string; }
const { title } = Astro.props;
---
<html><head><title>{title}</title></head><body><slot /></body></html>
```

```astro
---
// pages/index.astro
import BaseLayout from '@/layouts/base-layout.astro';
---
<BaseLayout title="首页"><h1>Hello</h1></BaseLayout>
```

`<slot />` 是 Astro 内置默认插槽语法（与 Vue 同名同义）。

### `class:list` 指令

Astro 提供 `class:list={['static-class', conditionalClass, propsClass]}` 用于动态合并 className，比手写 `class={['static-class', conditionalClass, propsClass].filter(Boolean).join(' ')}` 更简洁。

### `<head>` 元素优化

Astro 自动处理 `<head>` 中的元素（去重 / 顺序），但 `<script is:inline>` 必须按写入顺序。BaseLayout 中 `<ThemeInit />` 必须**严格放在 `<head>` 第一个位置**（即 frontmatter import 顺序 + JSX 写入顺序都最早），否则可能在某些 meta 之后 inline，导致 FOUC 防护失效。

### Tailwind 4 `class:list` 与 conditional class

```astro
<body class:list={[
  'min-h-screen flex flex-col bg-background text-foreground antialiased',
  bodyClass,  // 如果 undefined，class:list 自动跳过
]}>
```

注意：直接用 `class:list` 比 `class={...}` 模板字符串更稳定（Tailwind JIT 扫描器识别静态 string）。

### `supports-[backdrop-filter]:bg-background/80` Tailwind 4 任意值

```html
<header class="sticky top-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
```

- 默认 `bg-background/95` 95% 不透明（fallback 给不支持 backdrop-filter 的浏览器）
- `supports-[backdrop-filter]:bg-background/80` 仅在浏览器支持 `backdrop-filter` 时生效（覆盖为 80% 透明 + 背后内容毛玻璃）
- 现代 Safari / Chrome / Firefox 全部支持 backdrop-filter

### `prefers-reduced-motion` 守护已在 1.3 全局实施

Header `transition-colors` + Footer `hover:text-primary transition-colors` 都会在用户启用 reduced-motion 时自动 0ms（1.3 `@layer base` 内 `!important` 覆盖）。

---

## Project Context Reference

- **PRD：** `docs/planning-artifacts/prd.md`
  - §Functional Requirements FR29（不引第三方 SDK）—— 本 Story Header/Footer 落地默认守护
  - §Non-Functional Requirements NFR-A 系列（a11y）—— 本 Story `<header role="banner">` / `<footer role="contentinfo">` / `<main role="main">` 语义化标签 + Tab 顺序 baseline

- **Architecture：** `docs/planning-artifacts/architecture.md`
  - L377：Astro 组件命名 PascalCase（本 Story 用 kebab-case 文件名 + PascalCase 导入名，留底建议改）
  - L425, L637：Header.astro / Footer.astro 位置（kebab-case 落地）
  - L955-L956：Header sticky + 不做"向下隐藏"花活 —— 本 Story AC3 强制
  - L1077：Header (logo / 搜索) —— 搜索在 3.3，本 Story 不实施

- **UX Design Specification：** `docs/planning-artifacts/ux-design-specification.md`
  - L1640-L1675：Navigation Patterns（Header 4 主导航 + ThemeToggle + 物种页左侧 sticky）
  - L1648：Header backdrop-blur + bg-background
  - L1651：Header sticky 不做向下隐藏
  - L1655：ThemeToggle 在最右侧

- **Epics：** `docs/planning-artifacts/epics.md`
  - L385-L396：Story 1.5 原始 AC（已纳入本 Story §Acceptance Criteria）

- **Previous Stories：**
  - `docs/implementation-artifacts/1-1-monorepo-与-astro-项目骨架初始化.md` —— 命名约定（TS pages/lib kebab-case）
  - `docs/implementation-artifacts/1-2-tailwind-shadcn-sitemap-集成.md` —— 既有 design-test.astro / demo-button.tsx
  - `docs/implementation-artifacts/1-3-设计系统-token-实施.md` —— 5 色板 + semantic tokens + Tailwind 4 @theme 模式 + container 三档（max-w-base 用 1280px）
  - `docs/implementation-artifacts/1-4-themetoggle-与暗色模式.md` —— ThemeInit + ThemeToggle 已落地，本 Story 接管

---

## Dev Agent Record

### Agent Model Used

claude-opus-4-7

### Debug Log References

- **Issue 1：kebab-case 文件名 import 验证。** `import Header from '@/components/header.astro'` + `import Footer from '@/components/footer.astro'` + `import BaseLayout from '@/layouts/base-layout.astro'` 全部正常解析；Astro + TypeScript strict 不强制文件名大小写，与 1.2-1.4 既有命名一致。
- **Issue 2：BaseLayout `<ThemeInit />` 在 `<head>` 首位验证。** `head -c 800 web/dist/index.html` 实测：`<!DOCTYPE html><html lang="zh-CN"> <head><script>(function () { try { const stored = localStorage.getItem('theme'); ...` —— inline script 是 `<head>` 第一个元素，在 `<meta charset>` / `<title>` 之前，符合 FOUC 防护要求。
- **Issue 3：双 ThemeToggle / 双 ThemeInit 消除验证。** dist HTML grep `aria-label="切换至深色模式"` 仅 1 次出现（在 Header 内）；`grep -c 'astro-island' = 2` 但 `component-export` 分别是 ThemeToggle 与 DemoButton，无重复；ThemeInit inline script 也仅 1 次（BaseLayout 注入，design-test 已删手动位置）。
- **Issue 4：Footer 双套 dark/light 验证。** dist HTML 含 `bg-warm-gray-100 dark:bg-warm-gray-900` + `text-warm-gray-600 dark:text-warm-gray-400`；浏览器视觉切换 light/dark 时 Footer 颜色应跟随（实测留站主）。
- **Issue 5：浏览器视觉/交互测试未做（同 1.1-1.4）。** AC2 sticky + AC3 backdrop-blur + AC4 Footer dark + AC8 Tab 顺序都需站主介入；命令行已用 build + grep + 类型检查三重验证 SSR/构建层正确性。

### Completion Notes List

✅ **8 项 AC 全通过（构建层 + SSR 层）**：
- AC1：BaseLayout Props interface 4 字段（title/description/ogImage?/bodyClass?）；TypeScript strict 通过；`<title>` + `<meta name="description">` + 4 个 og: meta 全部输出
- AC2：Header 三栏布局（logo / 4 主导航 / ThemeToggle）；4 个 nav link 文本"物种 / 工具 / 长文 / AI 演示"，链占位 `/species`、`/tools/mating-flight`、`/articles`、`/ai/identify`
- AC3：`<header role="banner" class="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">` —— sticky + backdrop-blur 双层落地；高度 h-14 + max-w-screen-xl + px-6 内容居中
- AC4：Footer 4 区块 grid (`md:grid-cols-4 gap-8`) + 底部独立栏；年份用 `new Date().getFullYear()` 构建期注入；暖灰双套（light: warm-gray-100 + warm-gray-600 / dark: warm-gray-900 + warm-gray-400）
- AC5：`<main role="main" class="flex-1 max-w-screen-xl mx-auto px-6 py-8 w-full">` + `<body class="min-h-screen flex flex-col ...">` —— Footer 始终贴底（短内容页 main flex-1 撑满）
- AC6：grep dist HTML 无 `googletagmanager.com` / `google-analytics.com` / `mixpanel` / `amplitude` / `hotjar` / `clarity` 任一字串匹配；只有 Astro 内部 island bootstrap script + theme-toggle / demo-button bundle
- AC7：design-test.astro 改造完成（删 3 import + 删 `<html>` 框架 + 删 fixed ThemeToggle + 删原 `<header>` + 用 `<BaseLayout>` 包裹）；index.astro 完整重写（Astro hello world → 最简首页占位）
- AC8：`<header role="banner">` + `<footer role="contentinfo">` + `<main role="main">` 三个 ARIA 语义标签 + Header `<nav aria-label="主导航">` + Footer 占位链 `aria-label="...（开发中，占位链接）"`；Tab 顺序天然合理（HTML 结构顺序）

🔧 **3 处偏差（vs 故事文件计划，建议 code-review 时确认接受）**：

1. **BaseLayout 加了 4 个 og: meta 而非故事文件 §AC1 计划的 1 个 og:image**——加了 og:title / og:description / og:type / og:image (条件)。理由：Story 1.6 SEO 框架会接管这些；本 Story 提前预留 BaseLayout 已注入，1.6 不需要再改 BaseLayout 即可享受完整 og 支持。**接受**——这是正向超出，1.6 实施会感激。
2. **design-test.astro 原 `<footer class="mt-24 pt-8 border-t border-border">` 改为 `<section>`**——Story 1.5 BaseLayout 提供真 Footer 后，design-test 内的 inline footer 会与 BaseLayout Footer 视觉重复。改为 section 保留原"WebAIM Contrast Checker"链接但不当作语义 footer。**接受**——避免 a11y 双 contentinfo。
3. **页内主标题从"蚂蚁科普 · 设计系统 Token Sampler"改为"设计系统 Token Sampler"**——原标题前缀"蚂蚁科普 ·"现在已经在 Header 中显示（Logo），不需要重复。**接受**——视觉更精简。

📊 **构建产物**：
- 新增 0 个 dist bundle（Header / Footer / BaseLayout 都是 Astro 静态组件，编译进 HTML）
- HTML `<head>` 含完整 SEO meta（title / description / og:title / og:description / og:type）+ 条件 og:image
- 双 ThemeToggle / 双 ThemeInit 消除确认（grep 实测）

⚠️ **遗留问题（不阻塞 review）**：
1. **浏览器视觉 spot check（关键）**：站主请验证：
   - 访问 `/` 与 `/design-test` 都看到 Header（蚂蚁科普 logo + 4 导航 + 右侧 ThemeToggle）+ Footer（4 区块 + 底部年份）
   - Header sticky：在 design-test 滚动时 Header 始终可见
   - Header backdrop-blur：滚动时背后内容应有毛玻璃效果（Mac Safari + Chrome 都支持）
   - Footer dark：切换 dark 主题，Footer 背景从 warm-gray-100 暖白浅灰变为 warm-gray-900 暗背景
   - Tab 键盘：从 logo → 4 导航 → ThemeToggle → main 内容 → Footer 4 区块链接，无键盘陷阱
   - 第三方 SDK 检查：DevTools Network 面板访问 `/` 与 `/design-test`，应**只**看到 Vercel/本地域名请求
2. **Lighthouse a11y desktop ≥ 90**：站主跑一次 `/` 与 `/design-test`，应保持 1.3 baseline
3. Story 1.6 SEO 框架落地时把 BaseLayout 的 og:image 升级为完整 JsonLd 注入

### File List

**新增：**
- `web/src/components/header.astro` —— 35 行；4 主导航占位 + ThemeToggle island + sticky/backdrop-blur 二层
- `web/src/components/footer.astro` —— 64 行；4 区块 grid + 底部年份；warm-gray light/dark 双套
- `web/src/layouts/base-layout.astro` —— 35 行；Props interface + ThemeInit + Header + slot + Footer + og: meta 5 项

**修改：**
- `web/src/pages/design-test.astro` —— 4 处改动：(1) frontmatter 删 3 import（ThemeInit/ThemeToggle/global.css）+ 加 BaseLayout import；(2) `<html>` + `<head>` + 临时 ThemeToggle + 原 `<header class="mb-12">` 全部替换为 `<BaseLayout>` + 主标题 `<header class="mb-12 mt-4">`；(3) 原 `<footer>` 改为 `<section>`；(4) `</body></html>` 替换为 `</BaseLayout>`
- `web/src/pages/index.astro` —— 完整重写：从 17 行 Astro 默认 hello world 改为 24 行最简首页占位（用 BaseLayout 包裹 H1 + 副标 + design-test 链接）

**不修改：**
- `web/src/components/theme-toggle.tsx` —— 1.4 完成态保持
- `web/src/components/theme-init.astro` —— 1.4 完成态保持
- `web/src/styles/global.css` —— 1.3 完成态保持
- `web/package.json` —— 不新增依赖

### Change Log

| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 1.5 ready-for-dev | Claude Opus 4.7 (create-story workflow) |
| 2026-05-11 | Story 1.5 实施完成：BaseLayout + Header + Footer 三件套；design-test + index 改造为用 BaseLayout；ThemeInit/ThemeToggle 接管；8 AC 构建层全过；3 处偏差留底（含 4 个 og: meta 提前预留）；浏览器视觉留站主 spot check | Claude Opus 4.7 (dev-story workflow) |

### File List

**预期新增：**
- `web/src/components/header.astro` —— Astro 静态组件，含 ThemeToggle island，~30 行
- `web/src/components/footer.astro` —— Astro 静态组件，4 区块 + 底部，~50 行
- `web/src/layouts/base-layout.astro` —— Astro Layout 组件，BaseLayout Props interface + ThemeInit + Header + slot + Footer，~30 行

**预期修改：**
- `web/src/pages/design-test.astro` —— 删除 frontmatter 3 个 import + `<html>` 框架 + 临时 ThemeToggle + 原 `<header>` 块；改用 `<BaseLayout>` 包裹 sampler section
- `web/src/pages/index.astro` —— 完整重写为最简首页占位（用 BaseLayout）

**不修改：**
- `web/src/components/theme-toggle.tsx` —— 1.4 完成态保持
- `web/src/components/theme-init.astro` —— 1.4 完成态保持（仅被 BaseLayout 引用）
- `web/src/styles/global.css` —— 1.3 完成态保持
- `web/package.json` —— 不新增依赖

### Change Log

| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 1.5 ready-for-dev | Claude Opus 4.7 (create-story workflow) |
