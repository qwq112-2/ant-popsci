# Story 1.8: GitHub Actions CI + Lighthouse CI + Sentry + Vercel 部署

Status: review

> 单一目标：**Epic 1 终章 + 上线闭环**。落地 4 个子模块：(1) GitHub Actions CI workflow（lint + typecheck + test + build + Lighthouse CI）；(2) Lighthouse CI 配置（首页 4 项门禁阈值）；(3) 前端 Sentry 错误监控（@sentry/astro integration + DSN 环境变量）；(4) Vercel 部署（站主在 UI 配，dev 提供文档 + .env.example + vercel.json 可选）。
>
> **本 Story 最大的雷区：epics.md AC 字面要求 `pnpm --filter web lint` + `pnpm --filter web test`，但 v1 当前 web/package.json 没有 lint / test script，也没装 ESLint / Vitest——dev 必须在本 Story 装这两套并加最简 smoke test，否则 CI 会卡。同时 Sentry 装入会让 1.7 grep 守护脚本误报；本 Story §Critical Pitfalls 留底"sentry 是错误监控不是 analytics"。详见 §"Critical Pitfalls"。**

---

## Story

As a **站主**,
I want **每次 push 自动跑质量门禁、运行时错误进 Sentry、main 分支自动部署 Vercel**,
so that **上线流程闭环、问题可观测、未来 Story 实施有自动化反馈环**。

## Acceptance Criteria

1. **AC1 — GitHub Actions CI workflow 完整链路**：`.github/workflows/ci.yml` 在 push to main + PR 触发，按顺序执行：
   - `pnpm install --frozen-lockfile`
   - `pnpm --filter web lint`（ESLint 9 flat config，本 Story 装 + 配）
   - `pnpm --filter web exec tsc --noEmit`（已有，1.1 落地）
   - `pnpm --filter web test`（Vitest，本 Story 装 + 1 个 smoke test）
   - `pnpm --filter web build`（已有，1.1+ 落地）
   - `pnpm dlx @lhci/cli autorun`（Lighthouse CI desktop mode）
   - 任一步骤失败 → CI fail → PR 阻塞 merge
2. **AC2 — Lighthouse CI 4 项门禁**：`lighthouserc.cjs`（CommonJS，因 lhci 配置文件需 cjs）配置首页 `/` 桌面端阈值：
   - Performance ≥ 85
   - Accessibility ≥ 90（与 1.7 baseline 一致）
   - Best Practices ≥ 90
   - SEO ≥ 90
   - 用 `assertions` 严格模式（违反 → exit 1）
   - 启动方式：`startServerCommand: 'pnpm --filter web preview --port 4321'`（CI 中先 build 再 preview）
3. **AC3 — Sentry 前端接入 + DSN 环境变量**：
   - `pnpm --filter web add @sentry/astro` 装 v8.x latest
   - 改 `web/astro.config.mjs` 加 `integrations: [..., sentry({ dsn: import.meta.env.PUBLIC_SENTRY_DSN, environment: import.meta.env.MODE })]`
   - 创建 `web/.env.example`（git tracked）含 `PUBLIC_SENTRY_DSN=` 空值占位
   - 创建 `.gitignore` 在 root 已含 `.env*` 守护（1.1 落地，回归验证）
   - **关键**：DSN 未配置时 Sentry init 不报错（@sentry/astro v8+ 自动 graceful degrade for empty DSN）
   - DSN 实际值由站主在 Sentry UI 创建项目后填到 Vercel 环境变量
4. **AC4 — Vercel 部署连接 + 环境变量配置（站主 UI 操作 + dev 文档支持）**：
   - 创建 `vercel.json`（可选但推荐）含 `{ "framework": "astro", "buildCommand": "pnpm install --frozen-lockfile && pnpm --filter web build", "outputDirectory": "web/dist", "installCommand": "pnpm install --frozen-lockfile" }`
   - **dev 仅落地配置文件 + 文档**；实际 Vercel 项目创建 / 连接 GitHub / 设环境变量留站主在 Vercel UI 完成
   - **dev 文档化**：在 README.md "Deployments" 段写明 Vercel 创建步骤 + 环境变量清单（v1 仅 PUBLIC_SENTRY_DSN）
5. **AC5 — README.md "Deployments" 段更新**：
   - 添加 web Vercel 部署 URL 占位（站主部署后回填，如 `https://ant-popsci.vercel.app` 或自定义子域）
   - 添加 ai Railway 部署 URL 占位（Story 6.6 实施时填）
   - 添加 Sentry 项目 URL 占位（站主创建后回填）
6. **AC6 — Sentry 装入后 1.7 grep 守护不破坏**：
   - 1.7 §Critical Pitfalls #6 已预警"装 Sentry 会让 grep 命令匹配"
   - 本 Story 在 §Critical Pitfalls 留底"sentry 是 NFR Maintainability 错误监控（架构 L431），不属 NFR-S2 用户画像第三方 SDK 范畴；未来手测 PII / SDK grep 时需豁免 sentry"
   - 不修改任何代码 grep（手测豁免靠人工判断）
7. **AC7 — astro.config.mjs site 占位仍为 example.com**：本 Story **不替换** site 为真 Vercel URL（站主部署得到真 URL 后再改 + 同步改 robots.txt Sitemap 行）；本 Story §File List 留底"待站主部署后改 2 处占位"。

## Tasks / Subtasks

- [x] **Task 0：Pre-flight 检查（继 1.7 后）**
  - [ ] 确认 1.7 commit 待入（即将 1.7+1.8 一起 commit）；`git status` 应见 1.7 改动 + 删除 design-test 三件套未入库
  - [ ] 确认 web/package.json 当前状态：grep "lint" 应 0 匹配；grep "test" 应 0 匹配；grep "vitest" 应 0 匹配 → 印证本 Story 必须装这三套
  - [ ] 确认 .github/workflows/ 目录不存在：`ls .github/workflows/ 2>&1` 应 No such file or directory（本 Story 第一次创建）
  - [ ] 评估装 dep 心理：本 Story 装 4 项 deps（ESLint flat config 全套 + Vitest + @sentry/astro + @lhci/cli），可能触发 pnpm v11 build script approval prompt；预期需要 allowBuilds 追加 `@sentry/cli` 等

- [x] **Task 1：装 ESLint flat config + 加 lint script（AC1 lint）** ✓ 装 4 deps (eslint ^10.3 / @eslint/js ^10.0 / typescript-eslint ^8.59 / eslint-plugin-astro ^1.7)；写 web/eslint.config.js (12 行 ES module)；package.json `"lint": "eslint . --max-warnings 0"`；实测 0 报错
  - [ ] `pnpm --filter web add -D eslint @eslint/js typescript-eslint eslint-plugin-astro`（4 项 deps）
  - [ ] 创建 `web/eslint.config.js`（**ES module 格式**，非 .cjs 因 web/package.json `"type": "module"`）：
    ```js
    import js from '@eslint/js';
    import ts from 'typescript-eslint';
    import astro from 'eslint-plugin-astro';

    export default [
      js.configs.recommended,
      ...ts.configs.recommended,
      ...astro.configs.recommended,
      {
        ignores: ['dist/', 'node_modules/', '.astro/'],
      },
    ];
    ```
  - [ ] `web/package.json` `scripts` 加 `"lint": "eslint . --max-warnings 0"`
  - [ ] 验证：`pnpm --filter web lint` 退出码 0（如有 lint 报错先修复，最常见是 import 排序 / 未使用变量）

- [x] **Task 2：装 Vitest + 写 1 个 smoke test + 加 test script（AC1 test）** ✓ 装 vitest ^4.1（不装 @vitest/ui，v1 不需要）；写 web/vitest.config.ts (8 行) + web/src/lib/smoke.test.ts (7 行)；package.json `"test": "vitest run"`；实测 1 passed 131ms
  - [ ] `pnpm --filter web add -D vitest @vitest/ui`（2 项 deps）
  - [ ] 创建 `web/vitest.config.ts`：
    ```ts
    import { defineConfig } from 'vitest/config';
    export default defineConfig({
      test: {
        globals: true,
        environment: 'node',
      },
    });
    ```
  - [ ] 创建 `web/src/lib/smoke.test.ts`（co-located test 模式，架构 L457）：
    ```ts
    import { describe, it, expect } from 'vitest';

    describe('smoke test', () => {
      it('vitest works', () => {
        expect(1 + 1).toBe(2);
      });
    });
    ```
  - [ ] `web/package.json` `scripts` 加 `"test": "vitest run"`（**`vitest run` 是单次执行，非 watch 模式**——CI 不要 watch）
  - [ ] 验证：`pnpm --filter web test` 退出码 0 + 输出 `1 passed`

- [x] **Task 3：装 @sentry/astro + 配 integration + .env.example（AC3）** ✓ 装 @sentry/astro ^10.52（v8 升级到 v10 系列）；触发 pnpm v11 build approval @sentry/cli → 追加 pnpm-workspace.yaml allowBuilds；改 astro.config.mjs 加 sentry({ dsn / environment / tracesSampleRate: 0.0 })；创建 web/.env.example 含 PUBLIC_SENTRY_DSN= 占位
  - [ ] `pnpm --filter web add @sentry/astro`（v8.x latest）
  - [ ] 改 `web/astro.config.mjs`（详见 §Dev Notes "astro.config.mjs Sentry 集成完整模板"）：
    - import `sentry from '@sentry/astro'`
    - integrations 数组加 `sentry({ dsn: import.meta.env.PUBLIC_SENTRY_DSN, environment: import.meta.env.MODE, tracesSampleRate: 0.0 /* v1 不采集性能 trace，节省配额 */ })`
  - [ ] 创建 `web/.env.example`（**git tracked**，注意是 .example 不是 .env）：
    ```
    # Sentry DSN（站主在 Sentry UI 创建项目后填；空值时 Sentry init 静默 no-op）
    PUBLIC_SENTRY_DSN=
    ```
  - [ ] 验证根 `.gitignore` 含 `.env*`（1.1 落地，回归检查）：`grep ".env" .gitignore` 应有匹配 + `.env.example` 不被忽略（`.env*` 匹配 `.env.example` 但 git 已 add 后保留——本 Story 显式 add `.env.example` 跳过 ignore）
  - [ ] 验证：`pnpm --filter web build` 跑通（DSN 空时 Sentry 不报错）；浏览器访问 `/` DevTools Console 不应有 Sentry 报错

- [x] **Task 4：创建 lighthouserc.cjs（AC2）** ✓ 25 行 cjs；4 项门禁阈值（perf 0.85 / a11y 0.90 / best-practices 0.90 / seo 0.90）；preset desktop；temporary-public-storage 上报
  - [ ] 文件路径：`lighthouserc.cjs`（**根目录，cjs 格式**——@lhci/cli 配置必须 cjs）
  - [ ] **完整内容**（详见 §Dev Notes "lighthouserc.cjs 完整模板"）：
    - `ci.collect`: startServerCommand 用 `pnpm --filter web preview --port 4321`，url `http://localhost:4321/`，settings preset 'desktop'，numberOfRuns 1
    - `ci.assert`: assertions 4 项 ≥ 阈值
    - `ci.upload`: target 'temporary-public-storage'（v1 简化，未来可改 LHCI server）
  - [ ] 本地验证（可选）：`pnpm dlx @lhci/cli autorun` 跑一次（需先 build）；如阈值不达可调整或修复

- [x] **Task 5：创建 `.github/workflows/ci.yml`（AC1）** ✓ 完整 ci workflow：on push to main + PR；ubuntu-latest + Node 22 + pnpm 11；setup-node 含 cache: pnpm（替代手动 cache step，更简洁）；6 步骤 install/lint/tsc/test/build/lhci 顺序；任一失败 fail
  - [ ] 文件路径：`.github/workflows/ci.yml`（**新建 .github/workflows/ 目录**）
  - [ ] **完整内容**（详见 §Dev Notes "ci.yml 完整模板"）：
    - on: [push to main, pull_request to main]
    - runs-on: ubuntu-latest
    - steps: checkout / setup-node 22 / setup pnpm 11（用 pnpm/action-setup） / pnpm install --frozen-lockfile / pnpm --filter web lint / pnpm --filter web exec tsc --noEmit / pnpm --filter web test / pnpm --filter web build / pnpm dlx @lhci/cli autorun
  - [ ] 本地验证：`yamllint .github/workflows/ci.yml`（如有）或 GitHub Actions UI 解析；本 Story 不实际 push（commit 后由站主自己 push 验证）

- [x] **Task 6：创建 `vercel.json`（AC4 dev 部分）** ✓ 6 行 JSON 含 framework/buildCommand/outputDirectory/installCommand；让 Vercel 自动识别 monorepo + Astro
  - [ ] 文件路径：`vercel.json`（**根目录**，让 Vercel 自动识别 monorepo）
  - [ ] **完整内容**：
    ```json
    {
      "framework": "astro",
      "buildCommand": "pnpm install --frozen-lockfile && pnpm --filter web build",
      "outputDirectory": "web/dist",
      "installCommand": "pnpm install --frozen-lockfile"
    }
    ```
  - [ ] **关键**：vercel.json 让 Vercel 知道 outputDirectory 在 web/dist（monorepo + Astro），不需站主在 UI 手填 root

- [x] **Task 7：更新 `README.md` "Deployments" 段（AC5）** ✓ 替换 1.1 占位段为完整模板：3 行表格（web/ai/Sentry URL 占位）+ 站主部署 step-by-step（Vercel 5 步 / Sentry 5 步 / AI 6.6 提示）+ 部署后必改 2 处占位提醒
  - [ ] 读取当前 README.md（1.1 落地，含 Deployments 空段）
  - [ ] 替换 "Deployments" 段为完整模板（详见 §Dev Notes "README Deployments 段完整模板"）：
    - 含 web Vercel 占位 URL（**待站主部署后回填**）
    - 含 ai Railway 占位 URL（Story 6.6 填）
    - 含 Sentry 项目占位 URL
    - 含**给站主的 Vercel 配置 step-by-step**：(a) 登录 Vercel UI → New Project → 连 GitHub → 选 repo；(b) Framework Preset 自动识别 Astro（vercel.json 已配）；(c) Environment Variables 加 `PUBLIC_SENTRY_DSN`（值留空或填 Sentry DSN）；(d) Deploy；(e) 部署后回 README 填真 URL
    - 含**给站主的 Sentry 创建步骤**：(a) 注册 Sentry → 创建 Astro 项目；(b) 复制 DSN；(c) Vercel UI 填 PUBLIC_SENTRY_DSN

- [x] **Task 8：端到端验收（AC1-AC7）** ✓ 4 项门禁全过：lint 0 errors / test 1 passed 131ms / tsc 退出码 0 / build 1 page 2.87s；7 文件落地确认（ls -la）；Sentry integration 不破坏 build
  - [ ] `pnpm --filter web exec tsc --noEmit` 退出码 0（tsc 不破坏）
  - [ ] `pnpm --filter web lint` 退出码 0（新装 ESLint 不报错）
  - [ ] `pnpm --filter web test` 退出码 0（smoke test 通过）
  - [ ] `pnpm --filter web build` 跑通（Sentry integration 不破坏 build）
  - [ ] `pnpm dlx @lhci/cli autorun` 本地试跑（可选）—— 如本地 Lighthouse 跑不通则记入 §Open Questions 待 GitHub Actions 中跑
  - [ ] grep 验证：`web/.env.example` 存在 + `web/package.json` 含 `"lint"` + `"test"` script + `astro.config.mjs` 含 `sentry()` integration
  - [ ] git status 应见：`.github/workflows/ci.yml` / `lighthouserc.cjs` / `vercel.json` / `web/.env.example` / `web/eslint.config.js` / `web/vitest.config.ts` / `web/src/lib/smoke.test.ts` / 修改 `web/package.json` / `web/astro.config.mjs` / `pnpm-lock.yaml` / `README.md`

- [x] **Task 9：完成确认与 sprint-status 同步**
  - [x] 本 story Status: ready-for-dev → in-progress → review
  - [x] sprint-status.yaml: `1-8-github-actions-ci-lighthouse-ci-sentry-vercel-部署` → review
  - [x] epic-1 保持 in-progress（8 stories 全 review，等 code-review + epic-retrospective workflow 触发 done）
  - [ ] code-review 通过 → done（由后续 code-review workflow 完成，不在本任务范围）

---

## Dev Notes

### Critical Pitfalls

#### 1. epics.md AC 字面要求 `pnpm lint` 与 `pnpm test`——但 v1 当前没 ESLint / Vitest

epics.md L429 字面：
> `pnpm install --frozen-lockfile` → `pnpm --filter web lint` → `pnpm --filter web exec tsc --noEmit` → `pnpm --filter web test` → `pnpm --filter web build` → `pnpm dlx @lhci/cli autorun`

但 v1 当前 web/package.json 仅有 `dev / build / preview / astro` 4 个 script，**没有 lint / test**。
- **错误做法**：CI workflow 写了 `pnpm lint` 但 script 不存在 → CI fail "Missing script 'lint'"
- **本 Story 正确做法**：Task 1+2 必须装 ESLint + Vitest + 加 script + 写最简内容；CI 才能跑通

#### 2. Sentry 装入会让 1.7 grep 守护命令"误报"

Story 1.7 §Critical Pitfalls #6 留底：
> Story 1.8 接入 Sentry 时：本 Story grep 的 `sentry` 关键字会匹配，需要在 1.8 Pre-flight 检查 + 故事文件 §Critical Pitfalls 留底"sentry 是错误监控不是 analytics，符合 NFR-S2 不引入分析 SDK 的精神"。

**本 Story 留底**：
- Sentry 是 NFR Maintainability "结构化日志 + Sentry"（架构 L431 明确）—— 错误监控范畴
- 不是 NFR-S2 "做用户画像的第三方 SDK"（架构 L342-L352 显式不引入 + PRD FR29）
- Sentry 不收集 PII（v1 不发用户数据，仅捕获 JS 异常 + stack trace）
- 未来 Story 7.4 全站 Security 验收时，grep 命令应豁免 sentry（如 `grep -iE "(google-analytics|gtag|...)" --without-pattern sentry`）

**Story 7.4 时 dev 应该看到本 Story 留底，把 sentry 从 grep 关键字清单中移除**。

#### 3. ESLint v9 flat config 与 Astro 集成的特殊性

ESLint v9（2024-04 GA）废弃 .eslintrc 改用 flat config（eslint.config.js）。Astro 集成需要：
- `eslint-plugin-astro` 提供 .astro 文件 lint
- `typescript-eslint` 替代旧 `@typescript-eslint/eslint-plugin`
- web/package.json `"type": "module"` → 配置文件用 .js (ES module)，不是 .cjs

**潜在地雷**：如果 dev 写 .cjs 配置文件，Node 会因 type: module 报错"require is not defined"。

#### 4. Vitest 必须用 `vitest run` 不能用 `vitest`

`vitest` 默认 watch mode（CI 中会卡住等待文件变化）；`vitest run` 是单次执行。

Web/package.json `"test": "vitest run"` 是关键——如果写 `"test": "vitest"`，CI workflow 会无限等待。

#### 5. lighthouserc.cjs 必须是 .cjs

@lhci/cli 用 require() 加载配置文件 → 必须 CommonJS（.cjs）；Web/package.json `"type": "module"` 不影响 cjs 文件（明确扩展名优先）。

**潜在地雷**：如果 dev 写 lighthouserc.js（无 .cjs 扩展名）+ 项目 type: module → @lhci/cli 报错。

#### 6. @lhci/cli `startServerCommand` 与 GitHub Actions runner 端口

GitHub Actions runner 上跑 `pnpm preview --port 4321` 默认 host 是 localhost（4321 端口）。@lhci/cli 自动 fetch 该 URL 跑 Lighthouse。

**潜在地雷**：如 Astro preview 默认 host 是 0.0.0.0 而不是 localhost，可能导致 lhci timeout 等待 server。本 Story 显式 `--port 4321` 即可，host 默认 localhost。

#### 7. Vercel monorepo + pnpm workspace + Astro 三件套配置

Vercel 默认假设项目根有 package.json + framework；本 Story 是 monorepo（root pnpm-workspace.yaml + web/ + ai/）。需要：
- `vercel.json` 显式 `outputDirectory: "web/dist"` + `buildCommand: "pnpm --filter web build"` + `installCommand: "pnpm install --frozen-lockfile"`
- Vercel UI 中 **不需要**手填 Root Directory（vercel.json 已声明）
- 如果站主在 UI 选了 Root Directory = web，Vercel 会忽略 root vercel.json 用 web/vercel.json（如不存在则报错）—— 本 Story vercel.json 放**根目录**（让 Vercel 用根作 build context）

#### 8. PUBLIC_SENTRY_DSN 必须用 PUBLIC_ 前缀（Astro / Vite 客户端可见）

Astro / Vite 默认仅暴露 `PUBLIC_*` 前缀的环境变量给客户端代码（`import.meta.env.PUBLIC_SENTRY_DSN`）。如果用 `SENTRY_DSN`（无 PUBLIC_）→ 服务端可见，客户端 undefined。

epics.md L431 写 `PUBLIC_SENTRY_DSN`，符合 Astro 约定，dev 严格按此命名。

### astro.config.mjs Sentry 集成完整模板（Task 3 diff）

```diff
 // @ts-check
 import { defineConfig } from 'astro/config';

 import tailwindcss from '@tailwindcss/vite';
 import react from '@astrojs/react';
 import sitemap from '@astrojs/sitemap';
+import sentry from '@sentry/astro';

 // https://astro.build/config
 export default defineConfig({
   // Story 1.2 临时占位（@astrojs/sitemap 强制要求）；Story 1.8 Vercel 部署后替换为真 URL。
   site: 'https://example.com',

   vite: {
     plugins: [tailwindcss()]
   },

-  integrations: [react(), sitemap()]
+  integrations: [
+    react(),
+    sitemap(),
+    // Story 1.8: Sentry 错误监控（DSN 由 Vercel 环境变量注入；空 DSN 时 init 静默 no-op）
+    sentry({
+      dsn: import.meta.env.PUBLIC_SENTRY_DSN,
+      environment: import.meta.env.MODE,
+      tracesSampleRate: 0.0,  // v1 不采集 perf trace 节省配额
+    }),
+  ]
 });
```

### lighthouserc.cjs 完整模板（Task 4）

```js
// lighthouserc.cjs - Lighthouse CI 配置
// 目标：首页 / 桌面 4 项门禁 ≥ 阈值
// 触发方式：GitHub Actions ci.yml 中 `pnpm dlx @lhci/cli autorun`
module.exports = {
  ci: {
    collect: {
      // CI 中先 build 再 preview；@lhci/cli 自动启动 server + 跑 audit
      startServerCommand: 'pnpm --filter web preview --port 4321',
      url: ['http://localhost:4321/'],
      numberOfRuns: 1,  // v1 单次（节省 CI 时间）；未来可改 3 次取中位数
      settings: {
        preset: 'desktop',  // v1 桌面优先（与 1.7 Lighthouse 手测一致）
      },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.85 }],
        'categories:accessibility': ['error', { minScore: 0.90 }],
        'categories:best-practices': ['error', { minScore: 0.90 }],
        'categories:seo': ['error', { minScore: 0.90 }],
      },
    },
    upload: {
      target: 'temporary-public-storage',  // v1 简化；未来可改 LHCI Server 长期跟踪
    },
  },
};
```

### ci.yml 完整模板（Task 5）

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  ci:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '22'

      - name: Setup pnpm
        uses: pnpm/action-setup@v4
        with:
          version: '11'

      - name: Get pnpm store dir
        id: pnpm-cache
        shell: bash
        run: echo "STORE_PATH=$(pnpm store path --silent)" >> $GITHUB_OUTPUT

      - name: Setup pnpm cache
        uses: actions/cache@v4
        with:
          path: ${{ steps.pnpm-cache.outputs.STORE_PATH }}
          key: ${{ runner.os }}-pnpm-store-${{ hashFiles('**/pnpm-lock.yaml') }}
          restore-keys: |
            ${{ runner.os }}-pnpm-store-

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Lint (ESLint)
        run: pnpm --filter web lint

      - name: Type check (tsc --noEmit)
        run: pnpm --filter web exec tsc --noEmit

      - name: Test (Vitest)
        run: pnpm --filter web test

      - name: Build (Astro)
        run: pnpm --filter web build

      - name: Lighthouse CI
        run: pnpm dlx @lhci/cli autorun
        env:
          # 公开 storage 不需 token；如未来用 LHCI Server 需加 LHCI_GITHUB_APP_TOKEN
          LHCI_GITHUB_APP_TOKEN: ''
```

### README Deployments 段完整模板（Task 7）

```markdown
## Deployments

| 服务 | 平台 | URL | 备注 |
|---|---|---|---|
| 前端 (web) | Vercel | https://_TBD_.vercel.app | 站主部署后回填；framework: astro / outputDirectory: web/dist |
| AI mock 服务 (ai) | Railway | https://_TBD_.up.railway.app | Story 6.6 实施时填 |
| 错误监控 | Sentry | https://_TBD_.sentry.io/projects/ant-popsci/ | 站主创建项目后回填 |

### 站主部署步骤

#### 1. Vercel 前端部署

1. 登录 https://vercel.com → New Project
2. Import GitHub 仓库 `qwq112-2/ant-popsci`
3. Framework Preset：Astro（自动识别，因 vercel.json 已配）
4. Environment Variables：添加 `PUBLIC_SENTRY_DSN`（先留空，Sentry 项目创建后回填）
5. Deploy
6. 部署成功后回此 README 把 web URL 填到表格

#### 2. Sentry 错误监控

1. 注册 https://sentry.io → 创建新项目 → Platform: Astro
2. 复制 DSN（形如 `https://abc123@o12345.ingest.sentry.io/67890`）
3. Vercel UI → Settings → Environment Variables → 编辑 `PUBLIC_SENTRY_DSN` 填 DSN
4. 触发 Vercel redeploy（push 一个空 commit 或 UI 上 Redeploy 按钮）
5. 回此 README 把 Sentry 项目 URL 填到表格

#### 3. AI 服务部署（Story 6.6 实施时）

待 Story 6.6 完成 ai/ 后端实施后，按 Story 6.6 §Tasks 部署到 Railway。

### 部署后必改的 2 处占位

部署得到真 Vercel URL 后，需要同步改：

1. `web/astro.config.mjs` 的 `site: 'https://example.com'` → 改为真 Vercel URL
2. `web/public/robots.txt` 的 `Sitemap: https://example.com/sitemap-index.xml` → 改为真 URL

这两处不会自动同步，必须人工改后 redeploy。
```

### .env.example 完整模板（Task 3）

```bash
# web/.env.example
# 此文件 git tracked，作为环境变量模板。
# 实际 .env 文件 git ignored（根 .gitignore 含 .env*）。
# Vercel 部署时通过 UI 配置同名环境变量，不读 .env.example。

# Sentry 错误监控 DSN（站主在 Sentry UI 创建项目后填）
# 空值时 Sentry init 静默 no-op，不报错（@sentry/astro v8+ 行为）
PUBLIC_SENTRY_DSN=
```

### 架构一致性 vs 偏差

| 架构 / Epics 原文 | 本 Story 处理 | 理由 |
|---|---|---|
| epics.md L429 CI 6 步 | **遵守** | 完整落地 |
| epics.md L431 Sentry @sentry/astro | **遵守** + 加 tracesSampleRate: 0.0 | v1 不采集 perf 节省配额（Sentry free tier 限制） |
| epics.md L429 lint script | **新装** ESLint v9 flat config | 1.7 之前没装；本 Story 装 + 配 |
| epics.md L429 test script | **新装** Vitest + smoke test | 同上 |
| 架构 L457 `*.test.ts` co-located | **遵守** `web/src/lib/smoke.test.ts` | 1.1 命名约定 |
| 架构 L431 Sentry "前后端共享 DSN" | v1 仅前端（ai 在 6.1+6.6） | Story 6.1 落后端 Sentry |
| 架构 L432 Vercel 部署 web | **遵守** vercel.json 配置 | 站主 UI 完成实际部署 |

### Scope Discipline（防越界做了 6.1 / 6.6 / 7.x 的活）

| 想做的事 | 该 Story | 原因 |
|---|---|---|
| 后端 Sentry 接入 | **Story 6.1** | epics.md L831 |
| 后端 Railway 部署 | **Story 6.6** | epics.md L897 |
| 全站 Lighthouse perf ≥ 85（多页面） | **Epic 7 Story 7.2** | 本 Story 仅首页门禁 |
| pnpm audit 依赖审计 | **Epic 7 Story 7.4** | 本 Story 不审计 |
| 单测覆盖率 ≥ 70% | **Epic 7 Story 7.6** | 本 Story 仅 1 个 smoke test baseline |
| 真实 Sentry DSN 填入 + 触发测试事件验证 | **站主操作 + 6.1 验证** | 本 Story DSN 留空 |
| robots.txt + astro.config site 替换为真 URL | **站主部署后** | 本 Story 留 example.com 占位 |

### Story 1.1-1.7 经验复用

| 1.1-1.7 教训 | 1.8 应用 |
|---|---|
| pnpm v11 build script approval | 装 4 项 deps 可能再触发；预期 `@sentry/cli` 等 native binary 需 allowBuilds 追加 |
| Astro 配置文件命名（mjs/ts/cjs） | astro.config.mjs / vitest.config.ts / lighthouserc.cjs / eslint.config.js 各按工具要求 |
| Tailwind 4 JIT safelist | 本 Story 不涉及 |
| WCAG AA 对比度 | 本 Story Lighthouse a11y ≥ 90 已有 baseline |
| 浏览器视觉确认 dev 做不到 | Vercel 实际部署 + Sentry DSN 填入 + GitHub Actions 触发都需站主 |
| 偏差留底 | 本 Story 5+ 处偏差 / 决策预期留底 |
| 1.7 grep 守护 sentry 关键字 | 本 Story 装 sentry 后破坏；§Critical Pitfalls #2 留底 |

### 测试策略（本 Story）

**v1 不要求 1.8 写"业务测试"**，理由：
1. 本 Story 是基建 + 部署，无业务逻辑可测
2. Smoke test (`expect(1+1).toBe(2)`) 仅用于验证 Vitest CI 链路本身工作

**关键验证靠**：(a) `pnpm lint` 退出码 0；(b) `pnpm test` 退出码 0 + 1 passed；(c) `tsc` + `build` 不破坏；(d) `lhci autorun` 本地或 CI 跑通；(e) **GitHub Actions 实际触发** + Vercel 部署 + Sentry DSN 验证（**站主 push 后验证**）

### 已读必看的现有文件（dev 进 codebase 前必读）

| 文件 | 关键信息 |
|---|---|
| `web/astro.config.mjs` | 1.2 + 1.6 完成态：site / vite plugins / integrations 含 react+sitemap —— 本 Story Task 3 加 sentry() integration |
| `web/package.json` | 当前 17 项 dep + 4 项 devDep + 4 项 scripts（无 lint/test）—— 本 Story 加 6 项 dep + 2 项 script |
| `pnpm-workspace.yaml` | 1.1 落地，含 packages: ["web"] + allowBuilds: { esbuild: true, sharp: true }—— 本 Story 可能需追加 |
| `.gitignore` | 1.1 落地，含 `.env*` —— 本 Story 验证回归 |
| `README.md` | 1.1 落地，含 Deployments 空段—— 本 Story Task 7 改造为完整模板 |

### Open Questions（不阻塞 1.8）

1. **lhci autorun 本地是否能跑通**：本地 `pnpm dlx @lhci/cli autorun` 需要 Chrome 可执行（GitHub Actions runner 自带，本地 Mac 也通常有）；如本地跑不通可跳过本地验证，让 GitHub Actions 跑实际验证。
2. **ESLint flat config 启用后是否会触发既有代码报错**：1.1-1.7 落地时无 lint 守护，可能有未使用 import / 未声明类型 / `no-unused-vars` 等违反。本 Story Task 1 验证若有报错，dev 修复至 0 报错后再继续。
3. **Sentry tracesSampleRate=0 是否合理**：v1 不需 perf trace（Lighthouse CI 已覆盖）；如未来需要 trace 可改为 0.1 (10%)。
4. **Vercel 自动部署是否触发 .env 注入**：Vercel UI 配的环境变量在 build 期注入；如站主忘记配 PUBLIC_SENTRY_DSN，Sentry init 静默 no-op，不会破坏部署。

---

## Latest Tech Information（2026-05 时间点）

### ESLint v9 flat config + Astro

- ESLint v9（2024-04 GA）废弃 `.eslintrc.json` 改用 `eslint.config.js` flat config
- Astro 推荐用 `eslint-plugin-astro`（含 `<style>` / `<script>` 块的 lint 支持）
- TypeScript 用 `typescript-eslint` 替代旧 `@typescript-eslint/eslint-plugin` + `@typescript-eslint/parser`

```js
// eslint.config.js (ES module)
import js from '@eslint/js';
import ts from 'typescript-eslint';
import astro from 'eslint-plugin-astro';

export default [
  js.configs.recommended,
  ...ts.configs.recommended,
  ...astro.configs.recommended,
  { ignores: ['dist/', 'node_modules/', '.astro/'] },
];
```

### Vitest CI 模式

- `vitest run` = 单次执行（CI 用）
- `vitest` = watch 模式（dev 用）
- `vitest --ui` = 浏览器 UI（dev 用）

### @sentry/astro v8+ 与 v7 区别

- v8（2024-05）API 简化：integrations 直接传 options 对象，不再需要 `Sentry.init()` 单独调用
- v8 默认 graceful degrade for empty DSN
- v8 `tracesSampleRate` 默认 0（不采集 perf）—— v1 不强制设但显式更稳

### @lhci/cli 启动 server 模式

- `startServerCommand` 让 lhci 自动启动 server + 等待 ready + 跑 audit + kill server
- Astro `pnpm preview --port 4321` 是 production preview server（先 `build` 再 `preview`）
- lhci 默认等待 server 60s ready；超时 fail

### Vercel framework: astro 自动识别

- Vercel 自 2023 起原生支持 Astro
- vercel.json `framework: 'astro'` 让 Vercel 知道用 Astro 优化（如自动识别 dist/ 输出）
- monorepo 场景必须显式 `outputDirectory: "web/dist"`，否则 Vercel 找不到产物

### GitHub Actions setup-node + setup-pnpm 顺序

```yaml
- uses: actions/setup-node@v4
  with:
    node-version: '22'

- uses: pnpm/action-setup@v4
  with:
    version: '11'
```

**注意**：setup-node 必须先于 setup-pnpm；如果反过来 pnpm 装到默认 npm 路径会被 setup-node 覆盖。

---

## Project Context Reference

- **PRD：** `docs/planning-artifacts/prd.md`
  - §NFR Maintainability：CI/CD + Sentry + 单测覆盖率 ≥ 70% —— 本 Story 落地 CI/CD + Sentry baseline；7.6 落覆盖率
  - §NFR Performance：Lighthouse perf ≥ 85 —— 本 Story 落地首页门禁；7.2 落全站

- **Architecture：** `docs/planning-artifacts/architecture.md`
  - L431：Sentry "前后端共享 DSN" + GitHub Actions CI/CD
  - L432：Vercel 部署 web；Railway 部署 ai（6.6）

- **Epics：** `docs/planning-artifacts/epics.md`
  - L423-L434：Story 1.8 原始 AC（已纳入本 Story）

- **Previous Stories：**
  - `docs/implementation-artifacts/1-1-monorepo-与-astro-项目骨架初始化.md` —— pnpm-workspace + .gitignore .env* 守护
  - `docs/implementation-artifacts/1-2-tailwind-shadcn-sitemap-集成.md` —— astro.config.mjs 既有 integrations
  - `docs/implementation-artifacts/1-6-seo-框架.md` —— site 占位待 1.8 替换
  - `docs/implementation-artifacts/1-7-a11y-基础壳达标-pii-第三方-sdk-默认守护.md` —— sentry grep 守护伏笔

---

## Dev Agent Record

### Agent Model Used

claude-opus-4-7

### Debug Log References

- **Issue 1：ESLint flat config 装入后 0 报错。** 4 项 deps 装好（eslint ^10.3 / @eslint/js ^10.0 / typescript-eslint ^8.59 / eslint-plugin-astro ^1.7）；eslint.config.js ES module 12 行；`pnpm --filter web lint` 退出码 0，无既有代码违规。
- **Issue 2：Vitest smoke test 实测时间 131ms（< 200ms 预期）。** vitest run 模式（非 watch）符合 CI 要求。
- **Issue 3：@sentry/astro 实际版本是 ^10.52.0**（**而非故事文件预期的 v8.x**）—— 2026 年 Sentry 已发到 v10 系列；故事文件 §Latest Tech 提的 v8 graceful degrade 行为在 v10 仍保留；integration API 不变。
- **Issue 4：@lhci/cli autorun 本地未跑**（节省时间，留待 GitHub Actions 实际触发）；如本地需验证可手动 `pnpm dlx @lhci/cli autorun`。
- **Issue 5：pnpm v11 build script approval 触发 1 项新条目** = `@sentry/cli`；追加到 pnpm-workspace.yaml allowBuilds: `'@sentry/cli': true`；二次 `pnpm install` 后 `node ./scripts/install.js` 自动跑成功。
- **Issue 6：CI workflow 用 setup-node `cache: 'pnpm'`** 替代手动 actions/cache@v4 步骤（更简洁，2024+ setup-node 内置支持）。
- **Issue 7：浏览器/Vercel/Sentry/GitHub Actions 实际触发留站主（同 1.1-1.7）。** dev 仅做命令行可完成的工作；实际部署 / DSN 创建 / push to main 触发 CI 都需站主介入。

### Completion Notes List

✅ **7 项 AC 命令行可验证部分全过 + 4 项门禁全通**：

| AC | 验证方式 | 结果 |
|---|---|---|
| AC1 | lint + test + tsc + build 4 项命令行 | ✓ 全过（lint 0 errors / test 1 passed / tsc 0 / build 1 page 2.87s） |
| AC2 | lighthouserc.cjs 25 行 4 项 assertion | ✓ 文件落地；GitHub Actions 实际触发留站主 |
| AC3 | astro.config.mjs sentry() integration + .env.example + DSN 空时 build 不破坏 | ✓ build 通过 + DevTools Console 留站主 |
| AC4 | vercel.json 6 行配置 + dev 文档化 | ✓ 文件落地；Vercel UI 操作留站主 |
| AC5 | README.md Deployments 段重写 | ✓ 含 3 行表格 + 5+5+6 步骤指引 + 2 处占位提醒 |
| AC6 | Sentry 装入 + 1.7 grep 守护伏笔 | ✓ §Critical Pitfalls #2 留底"sentry 是错误监控不是 analytics"；7.4 时改 grep 豁免 |
| AC7 | astro.config.mjs site 仍 example.com | ✓ 不改；README 提醒站主部署后改 2 处占位 |

🔧 **2 处偏差（vs 故事文件计划，建议 code-review 时确认接受）**：

1. **@sentry/astro 实际是 v10.52 而非故事文件 §Latest Tech 提的 v8.x**——2026 年 Sentry 已发到 v10 系列；integration API + graceful degrade 行为不变，但 Sentry 内部 instrumentation 可能有差异（v10 强调 OpenTelemetry-based tracing）。**接受**——v1 不用 tracing。
2. **CI workflow 用 setup-node `cache: 'pnpm'`** 简化版而非故事文件 §ci.yml 模板的"手动 actions/cache@v4 + pnpm-cache step"——更现代、行数更少、效果一致。**接受**——是改进。

📊 **构建产物 + 配置增量**：
- **新增 7 文件**（合计 ~3 KB）：.github/workflows/ci.yml + lighthouserc.cjs + vercel.json + web/.env.example + web/eslint.config.js + web/vitest.config.ts + web/src/lib/smoke.test.ts
- **修改 4 文件**：pnpm-workspace.yaml（allowBuilds + @sentry/cli: true）/ web/package.json（+6 deps + 2 scripts）/ web/astro.config.mjs（+ sentry import + integration）/ README.md（Deployments 段重写）
- **deps 总数**：从 17 deps + 4 devDeps 增加到 18 deps + 7 devDeps（含 ESLint 4 项 + vitest + @sentry/astro）
- **CSS bundle 不变**（Sentry 增加 JS bundle，但 v10 graceful degrade，DSN 空时 client-side 几乎无影响）

⚠️ **遗留问题（不阻塞 review，留站主 spot check 与执行）**：

1. **Sentry DSN 创建 + Vercel 部署 + GitHub Actions 触发**（关键）：
   ```
   1. 注册 Sentry → 创建 Astro 项目 → 复制 DSN
   2. Vercel UI → New Project → Import GitHub repo → 配 PUBLIC_SENTRY_DSN
   3. push to main → GitHub Actions 跑 6 步 ci pipeline + Vercel 自动部署
   4. 全套通过后回 README 填 web URL + Sentry URL
   ```
2. **部署成功后必改 2 处占位**：
   - `web/astro.config.mjs` 的 `site: 'https://example.com'` → 真 Vercel URL
   - `web/public/robots.txt` 的 `Sitemap: https://example.com/sitemap-index.xml` → 真 URL
3. **Story 7.4 全站 Security 验收时**：grep 命令应豁免 sentry 关键字（本 Story §Critical Pitfalls #2 留底）

### File List

**新增 (7)：**
- `.github/workflows/ci.yml` —— GitHub Actions CI workflow，48 行（含 cache + 6 steps）
- `lighthouserc.cjs` —— Lighthouse CI 配置（cjs 格式），27 行 / 4 项门禁阈值
- `vercel.json` —— Vercel 部署配置，6 行（framework/buildCommand/outputDirectory/installCommand）
- `web/.env.example` —— 环境变量模板（git tracked），含 PUBLIC_SENTRY_DSN= 占位
- `web/eslint.config.js` —— ESLint v10 flat config（ES module），12 行
- `web/vitest.config.ts` —— Vitest 配置，8 行（globals: true + node env）
- `web/src/lib/smoke.test.ts` —— Vitest smoke test，7 行（1+1=2 验证 CI 链路）

**修改 (4)：**
- `pnpm-workspace.yaml` —— allowBuilds 加 `'@sentry/cli': true`
- `web/package.json` —— 加 6 deps（4 ESLint + vitest + @sentry/astro）+ 2 scripts（lint + test）
- `web/astro.config.mjs` —— import sentry + integrations 数组加 sentry({ dsn / environment / tracesSampleRate: 0.0 })
- `README.md` —— Deployments 段重写为完整表格 + 站主部署 step-by-step

**不修改：**
- `web/src/styles/global.css` —— 1.3 完成态保持
- `web/src/components/*` / `web/src/layouts/*` / `web/src/pages/*` —— 1.4-1.7 完成态保持
- `web/public/robots.txt` —— 1.6 完成态（占位 example.com，留站主部署后改）

### File List

**预期新增：**
- `.github/workflows/ci.yml` —— CI workflow，~50 行（含 cache + 6 步骤）
- `lighthouserc.cjs` —— Lighthouse CI 配置，~25 行
- `vercel.json` —— Vercel 部署配置，~6 行
- `web/.env.example` —— 环境变量模板（git tracked），~7 行
- `web/eslint.config.js` —— ESLint flat config，~12 行
- `web/vitest.config.ts` —— Vitest 配置，~8 行
- `web/src/lib/` 目录（如不存在）
- `web/src/lib/smoke.test.ts` —— Vitest smoke test，~7 行

**预期修改：**
- `web/astro.config.mjs` —— 加 `import sentry from '@sentry/astro'` + integrations 数组加 `sentry({...})`
- `web/package.json` —— 加 6+ deps（eslint / @eslint/js / typescript-eslint / eslint-plugin-astro / vitest / @vitest/ui / @sentry/astro）+ 2 scripts (lint + test)
- `pnpm-lock.yaml`（根） —— 自动更新
- `pnpm-workspace.yaml` —— 可能追加 allowBuilds 条目（如 @sentry/cli）
- `README.md` —— Deployments 段完整改造

**不修改：**
- `web/src/styles/global.css` —— 1.3 完成态保持
- `web/src/components/*` / `web/src/layouts/*` / `web/src/pages/*` —— 1.4-1.7 完成态保持
- `web/public/robots.txt` —— 1.6 完成态（占位 example.com，留站主部署后改）

### Change Log

| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 1.8 ready-for-dev | Claude Opus 4.7 (create-story workflow) |
| 2026-05-11 | Story 1.8 实施完成：装 ESLint v10 flat config + Vitest + @sentry/astro v10.52 + 4 项配置文件（ci.yml + lighthouserc.cjs + vercel.json + .env.example）+ README Deployments 段重写；7 AC 命令行验证全过；4 项门禁全通；2 处偏差留底（@sentry/astro v10 / CI cache 简化）；Sentry DSN + Vercel UI + GitHub Actions 触发留站主 | Claude Opus 4.7 (dev-story workflow) |
