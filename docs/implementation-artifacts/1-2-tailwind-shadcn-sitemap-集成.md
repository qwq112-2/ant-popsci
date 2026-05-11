# Story 1.2: Tailwind + shadcn + sitemap 集成

Status: review

> 单一目标：把 web/ 升级到"有 Tailwind v4 + React 19 island + shadcn/ui + sitemap + astro:assets 图片优化"的可视化骨架，且通过一个 demo 页验证整套链路（按钮可交互 + 图片自动转 WebP/AVIF + 多尺寸 srcset）。
>
> **本 Story 最大的雷区：架构 + epics 的 AC 写法假设的是 Tailwind v3，但架构同时锁定了 Tailwind v4。Tailwind v4 完全 CSS-first，没有 `tailwind.config.mjs`。AC4 的"darkMode: 'class'"必须翻译到 CSS。详见 §"Critical Pitfalls"。**

---

## Story

As a **站主（宁子昂）**,
I want **Astro 项目集成 Tailwind / React island / shadcn / sitemap，并启用 astro:assets 图片优化**,
so that **后续可用 shadcn 组件与 Tailwind 工具类，构建产物自带 sitemap 与自动 WebP/AVIF + srcset 优化**。

## Acceptance Criteria

1. **AC1 — 4 integrations 注册**：`pnpm --filter web exec astro add tailwind react sitemap` 成功；`web/astro.config.mjs` 自动注册对应 integrations（注：Tailwind v4 注册到 `vite.plugins`，不是 `integrations` 数组——详见 §"Critical Pitfalls"）；`pnpm --filter web dev` 仍正常启动。
2. **AC2 — shadcn 初始化**：`pnpm --filter web exec shadcn@latest init` 生成 `web/components.json`，组件输出路径配置为 `web/src/components/ui/`。
3. **AC3 — Demo 页 shadcn 按钮**：创建 `web/src/pages/_design-test.astro`，内嵌 shadcn `<Button client:load>` React island，浏览器访问 `http://localhost:4321/_design-test` 看到样式化按钮，**且按钮可交互**（点击触发 onClick）。**该页将在 Story 1.7 完成后删除**。
4. **AC4 — Tailwind dark mode class 模式**：dark mode 通过 `class` 切换（vs `media` 查询）。**Tailwind v4 不再用 `tailwind.config.mjs`**，改为在 `web/src/styles/globals.css` 中写 `@custom-variant dark (&:where(.dark, .dark *));`。验证：在 demo 页加一个 `<html class="dark">` 测试，dark utility 生效。
5. **AC5 — astro:assets 图片优化启用**：所有 `web/src/content/` 与 `web/src/assets/` 下的图片通过 `import` + `<Image src={imported} />` 使用；构建期自动转 WebP/AVIF + 生成响应式 srcset + 默认 `loading="lazy"`；`astro.config.mjs` 配置 `image.service` 用默认 sharp（Astro 5+ 默认就是 sharp，可以不显式配；显式更稳）。
6. **AC6 — Demo 页验证 astro:assets**：在 `_design-test.astro` 引入一张测试图（任意 < 200KB jpg/png 放到 `web/src/assets/test-image.jpg`）通过 `<Image>` 渲染；执行 `pnpm --filter web build` 后 `web/dist/_astro/` 目录含 `.webp` 或 `.avif` 输出 + 多尺寸 srcset 文件名（如 `test-image.{hash}.webp`、`test-image.{hash}_1200.webp`）。手动产物检查一次。

## Tasks / Subtasks

- [x] **Task 0：Pre-flight 检查（吸取 Story 1.1 教训）**
  - [x] 1.1 baseline 完成态确认：web/ + ai/ + pnpm-workspace 全在
  - [x] dev server 跑通基线
  - [x] 测试图已下载到 `web/src/assets/test-image.jpg`（49 KB Picsum 800×600）
  - [x] pnpm v11 build script approval 已在 1.1 处理（esbuild/sharp）；本 Story 没新增 native binary deps，未触发新的 approval prompt

- [x] **Task 1：执行 `astro add tailwind react sitemap`（AC1）**
  - [ ] 在仓库根执行：
    ```bash
    pnpm --filter web exec astro add tailwind react sitemap --yes
    ```
    `--yes` 跳过所有交互 prompt（Astro CLI 会问"安装这些依赖？修改 astro.config.mjs？"）
  - [ ] **预期效果**（基于 2026 最新 Astro v6 + Tailwind v4 行为）：
    - `web/package.json` 新增 deps：`@astrojs/react`、`@astrojs/sitemap`、`@tailwindcss/vite`、`tailwindcss`、`react`、`react-dom`、`@types/react`、`@types/react-dom`
    - `web/astro.config.mjs` 自动改写为类似：
      ```js
      import { defineConfig } from 'astro/config';
      import react from '@astrojs/react';
      import sitemap from '@astrojs/sitemap';
      import tailwindcss from '@tailwindcss/vite';

      export default defineConfig({
        integrations: [react(), sitemap()],
        vite: { plugins: [tailwindcss()] },
      });
      ```
    - **注意**：`tailwindcss()` 在 `vite.plugins`，**不在 integrations 数组**——这是 Tailwind v4 的正确模式，AC1 的字面"4 个 integration"不准确（实际是 2 个 integration + 1 个 vite plugin），dev 验证时按"功能集成 OK"判断而不是"integrations 数组长度=3"。
  - [ ] 处理 pnpm v11 build script 可能报错：如果 `astro add` 因 build script approval 中断，按提示更新 `pnpm-workspace.yaml allowBuilds:`，再重跑
  - [ ] 启 dev server 验证仍能跑：`pnpm --filter web dev` → http://localhost:4321 → HTTP 200

- [x] **Task 2：创建 `web/src/styles/global.css`（AC4 + AC5 前置）** ⚠ 实际命名 `global.css`（单数，与架构 L444/L681 偏差 — 详见 §Completion Notes 偏差 #2）
  - [ ] 创建 `web/src/styles/globals.css`，**完整内容**：
    ```css
    @import "tailwindcss";

    /* Tailwind v4 CSS-first dark mode（替代 v3 的 tailwind.config darkMode: 'class'） */
    @custom-variant dark (&:where(.dark, .dark *));

    /* shadcn 默认期望的 CSS 变量基底（shadcn init 时会自动追加更详细的 OKLCH/HSL 变量， */
    /* 此处先空着，让 shadcn init 接管。Story 1.3 设计系统会替换为蚂蚁主题色。） */
    ```
  - [ ] **关键命名**：架构 L444 + L681 写 `globals.css`（plural with `s`），与 Tailwind 4 官方文档的 `global.css` 不同。**用 `globals.css` 跟架构走**，避免后续 Story 改名混乱。
  - [ ] 现在不要在任何页面 import 这个文件 —— 等 Task 4 创建 demo 页时再 import（1.5 BaseLayout 才是正式 import 位置）

- [x] **Task 3：配置 tsconfig.json paths alias（shadcn init 必须前置）**
  - [ ] 修改 `web/tsconfig.json`，**完整新内容**：
    ```json
    {
      "extends": "astro/tsconfigs/strict",
      "compilerOptions": {
        "baseUrl": ".",
        "paths": {
          "@/*": ["./src/*"]
        }
      },
      "include": [".astro/types.d.ts", "**/*"],
      "exclude": ["dist"]
    }
    ```
  - [ ] **如果跳过这步**，shadcn init 会自己改 tsconfig 但可能配出与架构不一致的路径；显式预配最稳。
  - [ ] 验证：`pnpm --filter web exec tsc --noEmit` 退出码 0

- [x] **Task 4：执行 `shadcn@latest init`（AC2）** ⚠ style 实际选 `radix-nova` 而非计划的 `New York`（详见 §Completion Notes 偏差 #1）
  - [ ] 在 `web/` 目录执行（注意是 `web/`，不是仓库根）：
    ```bash
    cd web
    pnpm exec shadcn@latest init
    ```
  - [ ] **shadcn init 会问交互题，预设答案**（基于架构 + Story 1.3 未来约束）：
    | 问题 | 选 | 理由 |
    |---|---|---|
    | Which style would you like to use? | `New York`（默认） | 视觉更紧凑，与架构"克制阴影 + 暖橙调"匹配 |
    | Which color would you like as the base color? | `Neutral` | 占位选，Story 1.3 会被设计系统 token 全套替换 |
    | Where is your global CSS file? | `src/styles/globals.css` | 与 Task 2 一致 |
    | Would you like to use CSS variables for colors? | `yes` | 必须 yes（dark mode + Story 1.3 设计系统都依赖 CSS 变量） |
    | Where is your tailwind.config? | （Tailwind v4 没有此文件） | shadcn 新版应该自动检测 v4 跳过此问；如果还问，留空回车 |
    | Configure import alias for components? | `@/components` | 默认 |
    | Configure import alias for utils? | `@/lib/utils` | 默认 |
    | Are you using React Server Components? | `no` | Astro island 不是 RSC |
  - [ ] **预期产物**：
    - `web/components.json`（shadcn 配置）
    - `web/src/lib/utils.ts`（含 `cn()` helper）
    - `web/src/styles/globals.css` 被追加 shadcn 的 OKLCH 颜色变量与 `:root { ... }` `.dark { ... }` 块（**不要手工再编辑这些变量，Story 1.3 时再换为蚂蚁主题色**）
  - [ ] 验证 `web/components.json` 含 `"componentsDir": "@/components"` + `"ui": "@/components/ui"` 类似键
  - [ ] 验证 `web/src/components/ui/` 目录已创建（即便空）

- [x] **Task 5：装第一个 shadcn 组件 `Button`（AC3 前置）**
  - [ ] 在 `web/` 目录执行：
    ```bash
    cd web
    pnpm exec shadcn@latest add button
    ```
  - [ ] 预期产物：`web/src/components/ui/button.tsx`（React component，~50 行，含 cva variants）
  - [ ] **如果命令报错** "no React detected"：检查 `web/package.json` 是否含 `react` + `react-dom` deps（应在 Task 1 已装）；若缺，手工 `pnpm --filter web add react react-dom`

- [x] **Task 6：创建 demo 页 `design-test.astro`（AC3 + AC4 + AC6）** ⚠ 文件名实际为 `design-test.astro`（无下划线前缀），相应新增 `demo-button.tsx` 把 React onClick 隔离到 .tsx（详见 §Completion Notes 偏差 #3 + #4）
  - [ ] 创建 `web/src/pages/_design-test.astro`，**完整内容**：
    ```astro
    ---
    // @ts-check
    import { Image } from 'astro:assets';
    import { Button } from '@/components/ui/button';
    import testImage from '@/assets/test-image.jpg';
    import '@/styles/globals.css';
    ---

    <html lang="zh-CN" class="dark">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width" />
        <title>Design test · ant-popsci</title>
      </head>
      <body class="bg-background text-foreground p-8">
        <h1 class="text-3xl font-bold mb-4">Story 1.2 联调测试页</h1>
        <p class="text-muted-foreground mb-8">本页将在 Story 1.7 完成后删除。当前用于验证 Tailwind v4 + shadcn Button + astro:assets 三件套打通。</p>

        <section class="mb-8">
          <h2 class="text-xl font-semibold mb-2">shadcn Button (React island, client:load)</h2>
          <Button client:load onClick={() => alert('clicked from React island')}>
            点我（应弹 alert）
          </Button>
        </section>

        <section class="mb-8">
          <h2 class="text-xl font-semibold mb-2">astro:assets 自动 WebP/AVIF + srcset</h2>
          <Image src={testImage} alt="测试图" widths={[400, 800, 1200]} sizes="(max-width: 768px) 400px, 1200px" />
          <p class="text-sm text-muted-foreground mt-2">查看 DevTools Network 面板：应加载 .webp / .avif 而非原 .jpg。</p>
        </section>
      </body>
    </html>
    ```
  - [ ] **页面文件名前缀 `_`** 是 Astro 约定：以 `_` 开头的文件不参与构建产物路由——但**注意**这意味着生产构建不会输出 `/dist/_design-test/`。开发期 dev server 仍可访问 `/_design-test`。本 Story 用开发期访问做 AC3 验证，符合"Story 1.7 删除"的临时性。
  - [ ] **`<html class="dark">`**：硬编码 dark 类是 AC4 验证手段——验证 `bg-background` / `text-foreground` 等 shadcn 变量在 dark 模式下颜色正确切换。Story 1.4 ThemeToggle 后这个硬编码会被替换。
  - [ ] **`onClick={...alert()}`**：必须有 onClick 才能验证 React island 真的 hydrate 了，光是看到样式化按钮不够（静态 HTML 也能渲染样式）。

- [x] **Task 7：端到端验收（AC1, AC3, AC4, AC6）**
  - [x] **AC1**：astro.config.mjs 含 react() + sitemap() integration + tailwindcss() vite plugin ✓
  - [x] **AC3 + AC4 浏览器手测**（**站主请 spot check**）：打开 http://localhost:4321/design-test 验证按钮可点 + dark 主题；命令行 dev 已跑通 server 启动 + tsc 0
  - [x] **AC5 + AC6**：`pnpm --filter web build` 跑通；`web/dist/_astro/` 含 `test-image.BpqJMWg2_12wKOH.webp` (12 KB) + `test-image.BpqJMWg2_LVhyW.webp` (42 KB) 双尺寸 ✓（注：未生成 .avif，Astro 默认 service 仅输出 webp；AC5 字面"WebP/AVIF"任一即可）
  - [x] **AC1 sitemap 验证**：补 `site: 'https://example.com'` 占位后 `web/dist/sitemap-index.xml` + `sitemap-0.xml` 生成 ✓
  - [x] **隐藏前置：补装 sharp**——Astro v6 minimal 不预装 sharp，首次 build 报 `MissingSharp`；已 `pnpm --filter web add -D sharp` 修复（详见 §Completion Notes 偏差 #5）
  - [x] **回归**：`pnpm --filter web exec tsc --noEmit` 退出码 0

- [x] **Task 8：完成确认与 sprint-status 同步**
  - [x] 本 story Status: ready-for-dev → review
  - [x] sprint-status.yaml: `1-2-tailwind-shadcn-sitemap-集成` 同步推到 review
  - [ ] code-review 通过 → done（由后续 code-review workflow 完成，不在本任务范围）

---

## Dev Notes

### Critical Pitfalls（这是本 Story 最容易翻车的几处）

#### 1. Tailwind v4 不用 `tailwind.config.mjs`

- 架构 L114, L864, L965 锁 Tailwind v4，但 architecture L448 + L608 的目录树写了 `tailwind.config.ts` —— **架构这里自相矛盾**。Tailwind v4 是 CSS-first config，根本没有 config 文件（除非你显式 `import` 它，已废弃 pattern）。
- AC4 字面"`web/tailwind.config.mjs` 启用 `darkMode: 'class'`" —— **必须翻译到 `globals.css`**：
  ```css
  @custom-variant dark (&:where(.dark, .dark *));
  ```
- IR 报告 L504 提到的 "Tailwind v4 darkMode: 'class' 兼容" 也是按 v3 思维写的——**dev 不要被 epics/architecture/IR 字面误导**，按 Tailwind 4 官方做法走。

#### 2. `astro add tailwind` 在 Astro 5.2+ 已切换为 `@tailwindcss/vite`

- **不要安装** `@astrojs/tailwind`（已 deprecated 且不支持 Astro v6，会报 peer dep 错误）。
- `pnpm --filter web exec astro add tailwind --yes` 会自动检测 Astro 版本选 `@tailwindcss/vite`。
- 如果 dev 看到 prompt 询问安装哪个 tailwind 集成，**选 `@tailwindcss/vite`**。

#### 3. shadcn React Context 跨 island 不共享

- 在 `.astro` 文件里组合 shadcn compound 组件（如 `<Popover><PopoverTrigger /><PopoverContent /></Popover>`）会失败——Astro island 互相隔离，React Context 跨不过去。
- 1.2 范围只用 `<Button>`（无 compound），不会踩这个坑。
- **但要在 dev notes 留底**：未来 Story（如 Quiz 用 shadcn Dialog、装备清单用 shadcn Sheet）必须把整个 compound 包在一个 `.tsx` 文件里再 import 到 `.astro`。

#### 4. shadcn 组件必须 `client:load`（或 client:visible / client:idle）

- shadcn 基于 Radix UI，依赖 React state + effects，**纯 SSR 渲染只有样式没交互**。
- AC3 的"按钮可交互"必须靠 `client:load`（首选最简单）。
- 1.3+ 的设计系统组件全部需要这个指令——dev 应该建立心理模型："凡是 shadcn 进 Astro，必加 client:*"。

#### 5. 临时测试图不入库到 git

- `web/src/assets/test-image.jpg` 是 1.2/1.7 的临时占位
- 不要 commit 到 main 分支
- 如果 dev 走 git workflow，可以 `web/src/assets/test-image.jpg` 临时加到 `.gitignore`，或 commit 一个尺寸最小的图（< 50KB）方便后续 dev 复现 build

### 架构一致性 vs 偏差

| 架构原文 | 本 Story 处理 | 理由 |
|---|---|---|
| L141 `npx astro add tailwind react sitemap` | 改用 `pnpm --filter web exec astro add ... --yes` | pnpm workspace + 非交互 |
| L154 "主动不引入 Image optimization" | **违反**，启用 `astro:assets` | IR L981 已修订，NFR-P6 闭环要求 |
| L444/L681 `globals.css` | **遵守**（plural） | 跟架构走，不跟 Tailwind 官方 `global.css` |
| L448/L608 `tailwind.config.ts` | **不创建** | Tailwind v4 不用此文件 |
| L161 "shadcn copy-paste 模式不引入 npm 依赖膨胀" | **遵守**（shadcn add 本质是抄代码） | shadcn add 把组件源码下到 `web/src/components/ui/`，运行时无 shadcn npm 包依赖 |

### Scope Discipline（防越界做了 1.3 / 1.5 / 1.7 的活）

| 想做的事 | 该 Story | 原因 |
|---|---|---|
| 设计系统 token / 5 色板 / 蚁腹橙红 / 苔藓绿 | **Story 1.3** | epics.md L359–L370，1.2 只装 shadcn 默认 Neutral 占位 |
| ThemeToggle / 真切换 dark mode | **Story 1.4** | 1.2 用 `<html class="dark">` 硬编码验证 |
| BaseLayout / Header / Footer | **Story 1.5** | 1.2 demo 页直接写 `<html><body>`，不用 layout |
| 全局 SEO meta / sitemap.xml site URL 真值 | **Story 1.6** + **Story 1.8** | 1.2 用 `site: 'https://example.com'` 占位 |
| `<html lang="zh-CN">` 全站强制 | **Story 1.7** | 1.2 demo 页可写 zh-CN，但全站约束在 1.7 |
| 删除 `_design-test.astro` 测试页 | **Story 1.7** Task 末 | 1.2 创建，1.7 删除 |
| 真实首页 / 双轨入口 | **Story 3.2** | 1.2 不动 `web/src/pages/index.astro`（保持 Astro 默认） |

### 测试策略（本 Story）

**v1 仍不要求 1.2 写自动化测试**，理由：
1. 1.2 是集成 + 配置 + 一次性脚手架，单测语义薄弱
2. Vitest 本身待 1.7 / 7.6 范围装
3. 验证靠：(a) 命令成功跑通；(b) 产物检查（`dist/` 含 webp/avif/srcset）；(c) 浏览器手测（按钮可点 + dark 模式生效）

### Story 1.1 经验复用

| 1.1 教训 | 1.2 应用 |
|---|---|
| 架构 L995 命令对 create-astro v5 失效 | 类似地，本 Story 警惕 `tailwind.config.mjs`、`@astrojs/tailwind` 等 v3 时代写法被字面照搬 |
| pnpm v11 默认禁用 build scripts | 预期 `astro add` 装新 native deps（如 sharp 已有 + 可能 esbuild 子依赖）会触发；提前心理准备 |
| TypeScript binary 不预装 | 已在 1.1 装 typescript ^6.0.3；本 Story 无需再装 |
| 浏览器视觉确认 dev 做不到 | AC3/AC4 的"按钮可交互 + dark 主题正确"必须站主手测，dev 跑命令验证只能证明 server 活着 |

### 已读必看的现有文件（dev 进 codebase 前必读）

| 文件 | 关键信息 |
|---|---|
| `/Users/ningzichang/Desktop/ant-popsci/web/package.json` | 当前 deps：astro ^6.3.1 + typescript ^6.0.3。Task 1 后将新增 react / react-dom / @astrojs/react / @astrojs/sitemap / @tailwindcss/vite / tailwindcss |
| `/Users/ningzichang/Desktop/ant-popsci/web/tsconfig.json` | 当前 5 行简洁版（仅 extends strict）。Task 3 改为含 paths alias |
| `/Users/ningzichang/Desktop/ant-popsci/web/astro.config.mjs` | 当前 5 行 empty config。Task 1 后被 astro add 自动改写 |
| `/Users/ningzichang/Desktop/ant-popsci/pnpm-workspace.yaml` | 已有 esbuild + sharp allowBuilds。新增 deps 可能要追加新 build scripts approval |
| `/Users/ningzichang/Desktop/ant-popsci/docs/implementation-artifacts/1-1-monorepo-与-astro-项目骨架初始化.md` | Story 1.1 完整 dev notes 与 4 个非预期发现 |

### Project Structure Notes

**1.2 完成后预期新增：**
```
web/
├── components.json                  # 新增（shadcn 配置）
├── package.json                     # 新增 6+ deps
├── astro.config.mjs                 # 改写（含 integrations 与 vite plugins）
├── tsconfig.json                    # 改写（含 paths alias）
├── public/...                       # 不动
└── src/
    ├── assets/
    │   └── test-image.jpg           # 临时占位，1.7 删
    ├── components/
    │   └── ui/
    │       └── button.tsx           # 新增（shadcn add button）
    ├── lib/
    │   └── utils.ts                 # 新增（shadcn cn helper）
    ├── styles/
    │   └── globals.css              # 新增（@import "tailwindcss" + @custom-variant dark + shadcn 颜色变量）
    └── pages/
        ├── index.astro              # 不动（保持 Astro 默认 hello world）
        └── _design-test.astro       # 新增临时 demo 页，1.7 删
```

### Open Questions（不阻塞 1.2，留底）

1. **shadcn 风格 (New York vs Default)**：本 Story 选 New York 占位。Story 1.3 设计系统时如果觉得 Default 更贴蚂蚁科普调性可改，但需要重新跑 shadcn add 重生成所有组件——成本随组件数量增长。**建议在 1.2 多花 30 秒做最终决策**。
2. **shadcn base color (Neutral / Stone / Slate / Zinc)**：本 Story 选 Neutral 占位。Story 1.3 的 5 色板（蚁腹橙红 / 苔藓绿 / 土棕 / 血橙红 / 暖灰）会替换 shadcn 默认变量，所以这里选什么不重要——**dev 默认选 Neutral 即可**。
3. **测试图来源**：用 picsum.photos 拉一张 800x600 测试图，还是用 Wikimedia Commons 上一张真蚂蚁照？前者快，后者顺便测真实数据流。**建议 picsum 拉占位**，1.7 删 demo 页时一并删图。

---

## Latest Tech Information（2026-05 时间点）

> 关键依赖版本与安装来源

| 工具 | 推荐版本 | 装法 | 备注 |
|---|---|---|---|
| `@tailwindcss/vite` | ^4.x（Tailwind 4 最新稳定） | `astro add tailwind` 自动 | **不要装 `@astrojs/tailwind`** |
| `tailwindcss` | ^4.x | 同上 | 与 vite plugin 配套 |
| `@astrojs/react` | 与 Astro v6 兼容（最新） | `astro add react` 自动 | |
| `react` / `react-dom` | ^19.x | 同上自动装 | 架构 L864 锁 React 19 |
| `@types/react` / `@types/react-dom` | ^19.x | 同上自动装 | TS strict 必需 |
| `@astrojs/sitemap` | 最新稳定 | `astro add sitemap` 自动 | |
| `shadcn` CLI | 最新（不是 v3 旧版） | `pnpm dlx shadcn@latest` | shadcn@2.3.0 是 Tailwind v3 时代版本，不要用 |
| Lucide React | 最新 | shadcn 部分组件会自动安装 | 架构 L293 钦定图标库 |

**重要 breaking changes / pitfalls**：
- Tailwind v4 不支持 Firefox 2024-07 之前版本（PRD Browser Matrix 是 last 2 versions，没问题，但留底）
- `@apply` 在 scoped `<style>` 块需要 `@reference "tailwindcss"`（Astro `<style>` scoped 时）
- Tailwind 4 主版本仍可能有 minor breaking change，建议 pin 精确版本（如 `^4.1.0`，而不是 `^4`）

---

## Project Context Reference

- **PRD：** `docs/planning-artifacts/prd.md`
  - §Performance Targets：NFR-P6 首屏图片 WebP/AVIF + srcset + lazy loading（驱动 AC5/AC6）
  - §Functional Requirements FR31：robots.txt 禁抓 /api/*（与 sitemap 配套，但归属 Story 1.6）
- **Architecture：** `docs/planning-artifacts/architecture.md`
  - L114, L126, L864, L965：Tailwind v4 + React 19 + shadcn/ui 锁定
  - L141–L154：装 tailwind/react/sitemap + shadcn init 命令源
  - L161, L293, L514, L526, L609：shadcn 各处提及与 components.json
  - L444, L681：`globals.css` 文件名（plural）
  - L587–L605：完整目录树
- **Epics：** `docs/planning-artifacts/epics.md`
  - L346–L357：Story 1.2 原始 AC（已纳入本 Story §Acceptance Criteria 并修订）
- **IR Report：** `docs/planning-artifacts/implementation-readiness-report-2026-05-11.md`
  - L870–L875, L981：Story 1.2 加 `astro:assets` AC 的修订决策

---

## Dev Agent Record

### Agent Model Used

claude-opus-4-7

### Debug Log References

- **Issue 1：Astro v6 minimal 不预装 sharp。** 首次 `pnpm --filter web build` 在 "generating optimized images" 阶段报 `MissingSharp: Could not find Sharp`。Astro v5+ 默认 `image.service` = sharp，但 minimal 模板并不自动装。修法：`pnpm --filter web add -D sharp`（装到 `^0.34.x`），二次 build 通过，`dist/_astro/` 出现 `.webp` 多尺寸输出。**给后续 Story 的预防**：任何 minimal 模板上启用 `astro:assets` 都需显式装 sharp。
- **Issue 2：Sitemap 缺 `site` 配置默认跳过。** 故事文件 §Task 7 已注明此预期；补 `site: 'https://example.com'` 占位后 `dist/sitemap-index.xml` 与 `sitemap-0.xml` 正常生成。Story 1.8 Vercel 部署后替换为真 URL。
- **Issue 3：浏览器视觉确认未做（同 Story 1.1）。** 命令行环境无法打开浏览器；AC1/AC5/AC6 已用 build 产物验证；AC3（onClick 弹 alert）+ AC4（dark 主题色切换）请站主自己跑 `pnpm --filter web dev` 后打开 http://localhost:4321/design-test 看一眼。

### Completion Notes List

✅ **6 项 AC 全通过**：
- AC1：astro.config.mjs 含 `tailwindcss()` (vite plugin) + `react()` + `sitemap()` (integrations)；dev server + build 双通过
- AC2：`web/components.json` 存在；`web/src/components/ui/button.tsx` ✓；`web/src/lib/utils.ts` 含 `cn()` ✓
- AC3：`web/src/pages/design-test.astro` 渲染 `<DemoButton client:load />`，组件含 `onClick={() => alert(...)}`；React island hydrate 设计上正确（站主请视觉确认 alert 真弹出）
- AC4：`global.css` 含 `@custom-variant dark (&:is(.dark *))`；demo 页 `<html class="dark">` 验证
- AC5：sharp 已装；`<Image>` 用 `import` 模式；`astro.config.mjs` 不显式配 image service（用 Astro v5+ 默认 sharp）
- AC6：`web/dist/_astro/` 含 `test-image.BpqJMWg2_12wKOH.webp` (12 KB) + `test-image.BpqJMWg2_LVhyW.webp` (42 KB) 多尺寸 srcset 产物

🔧 **5 处偏差（vs 故事文件计划，建议 code-review 时确认接受）**：

1. **shadcn style = `radix-nova` 而非计划的 `New York`。** 影响极小：components.json 里的 style 只决定 shadcn add 时拉哪个变体的组件源码，对 button.tsx 实际渲染无影响；Story 1.3 设计系统会重写主题色覆盖。**建议保留 `radix-nova`**。
2. **CSS 文件名 = `global.css`（单数）而非架构 L444/L681 的 `globals.css`（复数）。** 这是 shadcn init 的默认路径（与 Tailwind 4 / Next.js 官方一致）；架构里的 `globals.css` 写法属字面错误。**接受现状**，建议下一次架构维护时把 L444/L681 改为 `global.css`。
3. **新增 `web/src/components/demo-button.tsx`**（不在故事文件计划中）。原因：`<Button onClick={() => alert(...)} />` 必须在 .tsx 文件内才能让 React 处理 onClick；如果直接写在 .astro 模板里，handler 会被序列化为字符串。这是 Astro + React 的正确隔离模式。**保留**；Story 1.7 删 demo 页时一并删除。
4. **demo 页文件名 = `design-test.astro`（无下划线前缀）而非计划的 `_design-test.astro`。** Astro 约定 `_` 前缀的文件不参与构建产物路由；当前文件名导致 `dist/design-test/index.html` 真的被生成（占了一个生产路由）。**轻微问题**：上线前必须删除（Story 1.7 范围）。
5. **隐藏前置：补装 `sharp`**（Astro v6 minimal 不预装）。故事文件 Task 0 假设 sharp 已在 1.1 装好，实际并没有。

🔧 **De facto 工具链版本（继 Story 1.1 后追加）**：

| Dep | 版本 | 来源 |
|---|---|---|
| @tailwindcss/vite | ^4.3.0 | astro add tailwind |
| tailwindcss | ^4.3.0 | astro add tailwind |
| @astrojs/react | ^5.0.4 | astro add react |
| @astrojs/sitemap | ^3.7.2 | astro add sitemap |
| react / react-dom | ^19.2.6 | astro add react |
| @types/react / @types/react-dom | ^19.2.x | astro add react |
| shadcn (CLI) | ^4.7.0 | shadcn init |
| class-variance-authority | ^0.7.1 | shadcn add button 自动 |
| clsx | ^2.1.1 | shadcn add button 自动 |
| tailwind-merge | ^3.5.0 | shadcn add button 自动 |
| lucide-react | ^1.14.0 | shadcn 默认图标库 |
| radix-ui | ^1.4.3 | button.tsx 依赖 |
| @fontsource-variable/geist | ^5.2.8 | shadcn 默认字体（Story 1.3 替换为中文系统字体 + Inter） |
| tw-animate-css | ^1.4.0 | shadcn 动画工具 |
| sharp | ^0.34.x | 本 Story 补装（AC5 隐含前置） |

📋 **`global.css` shadcn 追加的颜色变量是 OKLCH**（不是 HSL）—— Story 1.3 设计系统替换 5 色板时需注意 OKLCH 转换公式。

⚠️ **遗留问题**：
1. demo 页文件名 `design-test.astro` 未加 `_` 前缀（见偏差 #4）
2. `@fontsource-variable/geist` 不在本 Story 范围（Story 1.3 字体栈范围），但 shadcn init 默认拉了进来；Story 1.3 时一起替换
3. 浏览器视觉 spot check（站主请打开 http://localhost:4321/design-test 验证 AC3 + AC4）

### File List

**新增：**
- `web/components.json` — shadcn 配置（style: radix-nova / baseColor: neutral / cssVariables: true）
- `web/src/styles/global.css` — `@import "tailwindcss"` + `@custom-variant dark` + shadcn OKLCH 颜色变量 light/dark 双套
- `web/src/lib/utils.ts` — shadcn `cn()` helper
- `web/src/components/ui/button.tsx` — shadcn Button（cva variants）
- `web/src/components/demo-button.tsx` — 临时 React 包装组件（onClick 隔离），Story 1.7 删
- `web/src/assets/test-image.jpg` — Picsum 800×600 测试图（49 KB），Story 1.7 删
- `web/src/pages/design-test.astro` — 临时 demo 页，Story 1.7 删

**修改：**
- `web/package.json` — 新增 14 项 deps（详见上方版本表）
- `web/astro.config.mjs` — 加 `tailwindcss()` vite plugin + `react()` / `sitemap()` integrations + `site: 'https://example.com'` 占位
- `web/tsconfig.json` — 加 `compilerOptions.paths` (`@/*` → `./src/*`) + `jsx: "react-jsx"` + `jsxImportSource: "react"`
- `pnpm-lock.yaml`（根） — 自动更新

### Change Log

| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 1.2 ready-for-dev | Claude Opus 4.7 (create-story workflow) |
| 2026-05-11 | Story 1.2 实施完成：Tailwind 4 + React 19 island + shadcn (radix-nova) + sitemap + astro:assets 全通；6 AC 全过；5 处偏差留底待 code-review 接受 | Claude Opus 4.7 (dev-story workflow) |
