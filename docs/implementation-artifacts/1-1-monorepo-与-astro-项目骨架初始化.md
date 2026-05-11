# Story 1.1: Monorepo 与 Astro 项目骨架初始化

Status: review

> 单一目标：把仓库从"空壳 + 规划文档"升级为"`pnpm --filter web dev` 能跑出 Astro 欢迎页 + `ai/` 有 `pyproject.toml` 占位"的最小可运行骨架。任何超出此目标的工作（Tailwind / shadcn / FastAPI 依赖 / CI / Sentry）**不在本 Story 范围**，详见 §"Scope Discipline"。

---

## Story

As a **站主（宁子昂）**,
I want **一个可启动的 Astro 项目骨架与 monorepo 结构**,
so that **后续所有前端与 AI 服务工作有共享根目录与构建管道**。

## Acceptance Criteria

1. **AC1 — Web 子项目可启动**：在仓库根执行 `pnpm install && pnpm --filter web dev`，`web/` 子目录启动 Astro 开发服务器；浏览器访问 `http://localhost:4321` 看到 Astro 默认欢迎页。
2. **AC2 — Monorepo 与 ai 占位**：仓库根目录存在 `pnpm-workspace.yaml`，声明 `web` 为 workspace 包；`ai/` 子目录存在 `pyproject.toml` 占位（uv 初始化），暂无业务代码。
3. **AC3 — Astro 模板与 TypeScript strict**：`web/` 由 `npm create astro@latest --template minimal --typescript strict` 生成；`tsconfig.json` 启用 strict mode；执行 `pnpm --filter web exec tsc --noEmit` 退出码 0。
4. **AC4 — .gitignore 覆盖 5 项**：仓库根目录 `.gitignore` 覆盖 `node_modules` / `dist` / `.astro` / `.venv` / `__pycache__`（现有 .gitignore 已含 4 项，**缺 `.astro` 必须补**）。

## Tasks / Subtasks

- [x] **Task 0：Pre-flight 清理与守护**（防止后续 step 卡住）
  - [x] 检查根目录残留：`{output_folder}/` 残留确认（仍存在，已 .gitignore 豁免，未触动；参见 §Open Questions）
  - [x] 确认工具链：uv 0.11.13 ✓ / Node v24.14.1 ✓ / Python 3.13.12 ✓；**pnpm 缺失** → 用 corepack 启用 pnpm 11.0.9（用户选 corepack 方式）
  - [x] 确认 git 工作树干净：仅 `docs/` 待提交，符合预期

- [x] **Task 1：初始化 `web/` Astro 子项目（AC1, AC3）**
  - [x] **架构 L995 命令过时**（详见 §Completion Notes "重大发现"）：`create-astro@5.0.6` 已**移除 `--typescript` flag**；用了正确语法 `npm create astro@latest -- --template minimal --no-install --git --yes .`
  - [x] **副作用清理**：第一次执行误把 `--typescript` 当目录名生成 `web/--typescript/`，已 mv 全部文件回 `web/` 并 `rmdir`；嵌套 `web/--typescript/.git/` 已 `rm -rf`
  - [x] 校验 `web/package.json`：`"name": "web"`（已手工改，原 `--typescript`） / `"type": "module"` ✓ / dev/build/preview scripts ✓
  - [x] 校验 `web/tsconfig.json`：extends `astro/tsconfigs/strict` ✓（v5 minimal 默认就 strict，与 v4 `--typescript strict` 等效）
  - [x] 无 `package-lock.json` / `yarn.lock` 残留（用了 `--no-install`，root 跑 `pnpm install`）
  - [x] **未执行** `npx astro add tailwind react sitemap` —— Story 1.2 范围，已严守边界

- [x] **Task 2：根 `pnpm-workspace.yaml`（AC2）**
  - [x] 创建 `pnpm-workspace.yaml`，含 `packages: ["web"]`
  - [x] **副作用：pnpm v11 默认禁用 build scripts**——首次 `pnpm install` 报 `[ERR_PNPM_IGNORED_BUILDS] esbuild@0.27.7, sharp@0.34.5`，pnpm 自动写 `allowBuilds:` 占位段到 `pnpm-workspace.yaml`；改为 `esbuild: true / sharp: true`（详见 §Completion Notes），二次安装通过

- [x] **Task 3：初始化 `ai/` uv 占位（AC2）**
  - [x] `mkdir ai && cd ai && uv init --app .` → 生成 `pyproject.toml` + `.python-version` (3.13) + `main.py` stub + `README.md` (空)
  - [x] **未执行** `uv add fastapi ...` —— Story 6.1 范围，已严守边界
  - [x] 校验 `ai/pyproject.toml`：`name = "ai"` ✓ / `version = "0.1.0"` / `requires-python = ">=3.13"` / `dependencies = []`
  - [x] 删除 `ai/main.py` stub；`ai/` 现仅含 `.python-version` + `pyproject.toml` + `README.md`（空 0 字节）

- [x] **Task 4：补全 `.gitignore`（AC4）**
  - [x] 现有 .gitignore 4 模式已含（node_modules/dist/.venv/__pycache__），仅缺 `.astro`
  - [x] 在 `# Node` 段上方插入 `# Astro\n.astro/\n` —— 全 5 模式覆盖确认 ✓
  - [x] `{output_folder}/` 豁免行未触动

- [x] **Task 5：端到端验收（AC1, AC3）**
  - [x] `pnpm install` 通过（254 packages，含 esbuild + sharp postinstall）
  - [x] **AC3 隐含 fix**：第一次 `pnpm --filter web exec tsc --noEmit` 报 `Command "tsc" not found` —— Astro v6 minimal 不带 typescript binary，已 `pnpm --filter web add -D typescript` 装 `^6.0.3`，二次跑退出码 0 ✓
  - [x] AC1：dev server 启动 774 ms，`http://localhost:4321/` 返 HTTP 200 + 1060 字节 valid HTML（含 `<html lang="en">` + `<title>Astro</title>`）。**注：用 curl 做了 server 存活探测；浏览器视觉确认请站主 spot check**
  - [x] 版本号已记入 §File List 末尾（de facto pin）

- [x] **Task 6：根 README 占位段落**
  - [x] 新建 `README.md`，含 PRD 截取简介 + 本地开发命令 + 目录树缩略 + Deployments 空段（1.8 填）+ API 文档空段（6.5 填）+ 项目状态 + 法律声明

- [x] **Task 7：完成确认与 sprint-status 同步**
  - [x] sprint-status.yaml: `1-1-monorepo-与-astro-项目骨架初始化` ready-for-dev → in-progress → review
  - [x] 本 story 文件 Status: ready-for-dev → review
  - [ ] code-review 通过 → done（由后续 code-review workflow 完成，不在本任务范围）

---

## Dev Notes

### 关键架构约束（dev 必须遵守，源自 architecture.md）

- **Monorepo 顶层 = `web/` + `ai/` + `docs/` + `.github/workflows/` + `scripts/`**（架构 L587–L605 verbatim 见 §"References"）。**没有** `api/` 子目录（L219，原方案曾有，被砍）。
- **Astro v6 + TypeScript strict**（L114, L126, L464）。
- **Tailwind v4 + React 19**（用于 islands）—— 不是 1.1 范围，但请确认未来 Story 1.2 时不会被默认 React 18 覆盖；`npx astro add react` 应自动选最新版。
- **明确不引入**：Vue / Svelte（L154）、MDX（L154）、FastAPI starter generators（L199–L202）、任何 ORM / DB / Redis / Kafka / K8s（L342–L352）。
- **`astro.config.mjs` 不用 `.ts` 后缀**（L460–L465，避免引入额外 build step）。

### 命名与代码风格约定（从 1.1 起对所有后续 story 生效，源自 architecture.md L370–L582）

| 类别 | 约定 |
|---|---|
| TS 组件 / 类型 | PascalCase |
| TS pages / lib 文件 | kebab-case |
| TS 函数 / 变量 | camelCase |
| TS 常量 | SCREAMING_SNAKE_CASE |
| Python 模块 / 函数 | snake_case |
| Python 类 | PascalCase |
| API path | kebab-case 复数（如 `/species`） |
| **JSON 响应字段** | **snake_case 端到端**（前端不做 camelCase wrapping，L575 反模式） |
| 配置文件 | `astro.config.mjs` / `tsconfig.json` strict / `eslint.config.js` flat / `.prettierrc.json` |
| `.env` | git-ignored；`.env.example` 必须 commit |

### 反模式（从 1.1 起严禁，L573–L581）

- ❌ 不要在前端把 API snake_case 字段手动转 camelCase（破坏单一真源）
- ❌ Python 不要把 traceback 直接返给客户端（NFR-S5）
- ❌ async route 里不要用 sync I/O（FastAPI 反模式）
- ❌ Astro 静态组件里不要 `fetch()`（只能在 island 或 build 期）
- ❌ `console.log` / `print()` 不能进 commit（用结构化 logger）
- ❌ 新增依赖必须在 PR 描述里说明理由（避免无人审计的 supply chain 风险）

### 前置守护：Pre-flight 检查清单

| 检查项 | 命令 | 期望 |
|---|---|---|
| pnpm 已装 | `pnpm -v` | ≥ 8.x |
| uv 已装 | `uv --version` | ≥ 0.4.x |
| Node 已装 | `node -v` | ≥ 18.18 (Astro v6 最低) |
| Python 可用 | `python3 -V` | ≥ 3.11（uv 会自动管，无需手装） |
| 仓库根 = `/Users/ningzichang/Desktop/ant-popsci` | `pwd` | 路径一致 |
| 工作树状态干净 | `git status` | 仅 docs/ 与本 story 文件 |

### Scope Discipline（防止 dev 越界做了 1.2 / 1.8 / 6.1 的活）

| 想做的事 | 该 Story | 原因 |
|---|---|---|
| `npx astro add tailwind react sitemap` | **Story 1.2** | epics.md L348–L357 |
| `npx shadcn@latest init` | **Story 1.2** | epics.md L354 |
| 启用 `astro:assets` 图片优化 | **Story 1.2** | IR report L870–L875 增补到 1.2 |
| 设计系统 token / 5 色板 / 字号 | **Story 1.3** | epics.md L359–L370 |
| `uv add fastapi uvicorn ...` | **Story 6.1** | epics.md L827 |
| `app/main.py` / `app/core/` 目录树 | **Story 6.1** | epics.md L828 |
| `.github/workflows/ci.yml` | **Story 1.8** | epics.md L429 |
| Sentry init | **Story 1.8**（前端）/ **6.1**（后端） | epics.md L431, L831 |
| Vercel / Railway 部署 | **Story 1.8** / **6.6** | epics.md L432, L897 |

**判断准则：** 如果你在 1.1 实现某功能，需要在未来某 Story 重构掉，那就是越界。1.1 的产物在所有未来 Story 完成后**应该完全保留不动**。

### Project Structure Notes

**当前实际目录结构（验收前）：**
```
/Users/ningzichang/Desktop/ant-popsci/
├── _bmad/                          # BMad 工具链（已有）
├── .git/                           # 已 init
├── .gitignore                      # 已有 33 行，缺 .astro
├── .claude/                        # Claude Code skill 配置（已有）
├── docs/
│   ├── planning-artifacts/         # PRD/arch/UX/epics 已落盘
│   └── implementation-artifacts/   # 本 story 文件 + sprint-status.yaml
├── PROJECT_BRIEF.md                # 项目简报（已有）
├── skills/                         # BMad skill 输出（已有）
└── {output_folder}/                # ⚠ installer 残留 stray 目录，已被 gitignore 豁免
```

**1.1 完成后预期新增：**
```
├── pnpm-workspace.yaml             # 新增（Task 2）
├── README.md                       # 新增或追加（Task 6）
├── web/                            # 新增（Task 1）
│   ├── package.json
│   ├── tsconfig.json
│   ├── astro.config.mjs
│   ├── public/
│   └── src/
│       ├── pages/
│       │   └── index.astro
│       └── env.d.ts
└── ai/                             # 新增（Task 3）
    ├── pyproject.toml
    └── .python-version
```

**与统一项目结构的对齐 / 偏差：**
- ✅ 顶层 `web/` + `ai/` 与 architecture.md L587–L605 完全一致。
- ⚠ 架构 L587–L605 还列了 `.editorconfig` —— 不在 AC4 范围，可在 1.5 / 1.8 时补，本 Story 不强制。
- ⚠ 架构 L587–L605 还列了 `.github/workflows/ci.yml` 与 `deploy.yml` —— 是 Story 1.8 的产物，本 Story **不创建** `.github/workflows/` 目录（保持空骨架原则）。
- ⚠ 架构 L587–L605 还列了 `scripts/` 顶层目录 —— 注释为"可选"，本 Story **不创建**。

### 测试策略（本 Story）

**v1 不要求 1.1 写自动化测试**——理由：
1. 1.1 全部是脚手架命令的串联，本质是 "config exists + dev server starts"，单测语义薄弱。
2. 架构 L457–L458 指定 Vitest，但 Vitest 安装是 Story 1.2 / 1.7 的范围（待 React island 引入后才有意义）。
3. **Lighthouse / 单测覆盖率 ≥ 70% 等门禁是 Epic 7 集中验收**（epics.md L1014），不在 1.1。

**1.1 的"验收测试"= AC1 + AC3 的两条命令成功执行：**
- `pnpm --filter web dev` 输出 `Local: http://localhost:4321/` 且浏览器看到欢迎页 → AC1 ✓
- `pnpm --filter web exec tsc --noEmit` 退出码 0 → AC3 ✓

### 已读必看的现有文件（dev 进 codebase 前必读）

| 文件 | 关键信息 |
|---|---|
| `/Users/ningzichang/Desktop/ant-popsci/.gitignore` | 已有 33 行，**Task 4 仅追加**，不要重写。第 32 行 `{output_folder}/` 是有意豁免，不要删。 |
| `/Users/ningzichang/Desktop/ant-popsci/PROJECT_BRIEF.md` | 项目背景；Task 6 的 README 简介可从这里截取。 |
| `/Users/ningzichang/Desktop/ant-popsci/docs/planning-artifacts/architecture.md` L988–L1009 | **First Implementation Priority** 段，verbatim 给出了 monorepo init 的命令序列。本 Story 是该段前两步（mkdir + web init + ai init），后续步骤（ shadcn / FastAPI 依赖 / CI/CD）属于其他 Story。 |
| `/Users/ningzichang/Desktop/ant-popsci/docs/implementation-artifacts/sprint-status.yaml` | 本 story 当前状态 = `backlog`（dev 开始时手工或由 workflow 推到 `in-progress`）。 |

### Open Questions（不阻塞 1.1，但需要站主决策）

1. **`{output_folder}/` 残留目录怎么处理？** 这是 BMad installer 把模板字面 `{output_folder}` 当成路径创建的副产物。两个选项：
   - (a) 现状保留 + .gitignore 豁免（已是当前状态，零成本）
   - (b) `rm -rf {output_folder}/` 并删除 .gitignore 第 32 行（更干净，但要确认 BMad installer 不会重新创建）
   
   建议 dev 完成 1.1 后向站主报这个问题，由站主决定是否在 1.5 / 1.8 顺手清理。

2. **是否要在 1.1 落 `.editorconfig` 与 `.nvmrc`？** 架构 L587 列了 `.editorconfig` 但没规范内容；Volta / `.nvmrc` 没要求但能稳定团队。建议 dev 不主动加（待站主明确节奏），保持 1.1 最小。

3. **Astro `--git` 与已有根 git repo 的冲突如何处理？** 实测看是否 astro 智能跳过；如果在 `web/` 嵌套了 `.git/`，dev 必须手工删除。

---

## Latest Tech Information（2026-05 时间点）

> 架构未硬性 pin 版本，本节给 dev 选最新稳定版的指引。安装命令均为 macOS / Linux 通用。

| 工具 | 推荐版本 | 安装命令 | 备注 |
|---|---|---|---|
| Node.js | LTS（22.x 或更高） | `nvm install --lts` 或从 nodejs.org | Astro v6 要求 `>= 18.18`；建议 22 LTS |
| pnpm | 最新 stable（9.x+） | `npm i -g pnpm` 或 `corepack enable && corepack prepare pnpm@latest --activate` | 推荐 corepack（Node 18+ 内置，避免 global pollution） |
| Python | 3.12+（uv 自动管） | 不用手装，`uv` 会按 `.python-version` 拉取 | 架构无强 pin |
| uv | 最新 stable（0.4.x+） | `curl -LsSf https://astral.sh/uv/install.sh \| sh` 或 `brew install uv` | Python 包管理器与 venv 一体化 |
| Astro | v6（最新 stable） | `npm create astro@latest` 自动取 | 架构 L114, L126 锁 v6 |
| TypeScript | 5.x（Astro 自动安装） | 不用手装 | strict mode 必须 |

**版本兼容性提醒：**
- Astro v6 引入 `astro:assets` v2 + Tailwind 4 支持；本 Story 不启用 assets，但 dev 应留意 1.2 启用时与 v6 的 release notes 对齐。
- pnpm 9+ 默认严格 dependency tree（`auto-install-peers=true`），与 Astro 生态兼容良好；如遇 peer dep 警告，记录到 1.1 完成笔记便于 1.2 时排查。

---

## Project Context Reference

- **PRD：** `docs/planning-artifacts/prd.md`
  - §Executive Summary（Task 6 README 引用源）
  - §Project Classification（"Web App + 内嵌 API Backend；AI 推理服务作独立 service 边界"）
- **Architecture：** `docs/planning-artifacts/architecture.md`
  - L114, L126：Astro v6 选型理由
  - L208–L219：monorepo 边界决策（"只有 web/ + ai/，无 api/"）
  - L342–L352：明确不引入清单（Redis / Kafka / K8s / DB / ORM / Auth ...）
  - L370–L582：命名 / 配置 / 测试 / 反模式约定
  - L587–L605：完整目录树
  - L988–L1009：**First Implementation Priority** verbatim 命令序列（本 Story 命令源头）
- **Epics：** `docs/planning-artifacts/epics.md`
  - L335–L344：Story 1.1 原始 AC（已纳入本 Story §Acceptance Criteria）
  - L320–L329：Epic 间依赖图（1 → 2 → 3/4/5/6 并行 → 7）
- **IR Report：** `docs/planning-artifacts/implementation-readiness-report-2026-05-11.md`
  - L939：架构 L988–L1009 应作为 launch checklist，而非拆出 Story 0
  - L870–L875：`astro:assets` 增补到 Story 1.2（提醒：不要在 1.1 提前做）

---

## Dev Agent Record

### Agent Model Used

claude-opus-4-7

### Debug Log References

- **Issue 1：架构 L995 命令过时（重要）。** `npm create astro@latest -- --template minimal --typescript strict --install --git --yes .` 在 create-astro v5.0.6 触发解析错误：`--typescript` 被当成正实参（项目目录名），导致生成了字面 `web/--typescript/` 子目录。`--help` 显示 v5 已无 `--typescript` flag——v5 minimal 模板默认就 strict（tsconfig 自动 extends `astro/tsconfigs/strict`），不需要也不接受这个 flag。
  - **修正命令**：`npm create astro@latest -- --template minimal --no-install --git --yes .`
  - **副作用清理**：mv `web/--typescript/{*,.[!.]*}` 到 `web/`、rmdir 空 stub、rm -rf `web/--typescript/.git`（嵌套 git）
  - **建议给架构改一行**：把 architecture.md L988–L1009 的 init 命令更新为 v5 语法（不写也行，因 1.1 已是 one-shot；但如果未来重建会再踩同坑）
- **Issue 2：pnpm v11 默认禁用 build scripts。** 第一次 `pnpm install` 报 `[ERR_PNPM_IGNORED_BUILDS] esbuild@0.27.7, sharp@0.34.5`，pnpm 自动把占位段写入 `pnpm-workspace.yaml`：
  ```yaml
  allowBuilds:
    esbuild: set this to true or false
    sharp: set this to true or false
  ```
  改为 `true / true`（esbuild = Astro/Vite 编译核心；sharp = Story 1.2 启用 `astro:assets` 时图像处理依赖），二次安装通过。**这是 pnpm 11 的新供应链安全机制**，未来加 native binary deps 都要走这一步。
- **Issue 3：Astro v6 minimal 不预装 TypeScript binary。** 跑 `pnpm --filter web exec tsc --noEmit` 报 `Command "tsc" not found`。AC3 要求字面 `tsc --noEmit` 能跑，故 `pnpm --filter web add -D typescript`（装到 `^6.0.3`）。Astro 自身的 `astro check` 需另装 `@astrojs/check`，不在 1.1 范围。
- **Issue 4：浏览器视觉确认未做。** 命令行环境无法打开浏览器；用 curl 做了 server 存活探测（HTTP 200 + valid HTML），但 Astro 欢迎页的视觉渲染请站主自己 `pnpm --filter web dev` 后打开 http://localhost:4321/ 看一眼。

### Completion Notes List

✅ **6 项 AC 全通过**：
- AC1：dev server 启动 774 ms，HTTP 200，1060 字节 HTML
- AC2：pnpm-workspace.yaml ✓ / ai/pyproject.toml ✓
- AC3：tsc --noEmit 退出码 0
- AC4：5 模式全覆盖（node_modules/dist/.astro/.venv/__pycache__）

🔧 **De facto 工具链版本（首个 Story 落盘的事实 pin，未来 story 应保持向上兼容）**：
| 工具 | 版本 |
|---|---|
| Node | v24.14.1 |
| pnpm | 11.0.9（corepack 启用） |
| Astro | ^6.3.1 |
| TypeScript | ^6.0.3 |
| uv | 0.11.13 (Homebrew) |
| Python | 3.13.12（uv pin: 3.13） |

⚠️ **遗留问题（不阻塞 review，建议下一 story 之前清理）**：
1. **`{output_folder}/` 残留目录** 仍在 repo 根（已 .gitignore 豁免）。建议站主决定 (a) 保留 / (b) 在 1.5 或 1.8 顺手 `rm -rf {output_folder}/` + 删 .gitignore 第 32 行。
2. **架构 L995 命令需修订为 v5 语法**。建议在做 Story 1.2 前提个微 PR 改架构这一行，避免未来 dev 复刻 init 时再踩。
3. **浏览器视觉确认** 站主请 spot check（`pnpm --filter web dev` → 打开 http://localhost:4321/）。

### File List

**新增：**
- `pnpm-workspace.yaml` — 含 `packages: ["web"]` + `allowBuilds: { esbuild: true, sharp: true }`
- `pnpm-lock.yaml` — pnpm 11 lockfile (~250 KB)
- `README.md` — 项目入口文档
- `web/` 全套（由 `npm create astro@latest` 生成 + 后续微调）：
  - `web/package.json`（name 改为 `web`，加 typescript devDep）
  - `web/tsconfig.json`（extends `astro/tsconfigs/strict`）
  - `web/astro.config.mjs`（默认 `defineConfig({})`）
  - `web/src/pages/index.astro`（默认 hello world）
  - `web/public/favicon.svg`
  - `web/.gitignore`（Astro 默认）
  - `web/.vscode/`（Astro 默认）
  - `web/README.md`（Astro 默认，与根 README 不同）
  - `web/node_modules/`（gitignore 不入库）
- `ai/`：
  - `ai/pyproject.toml`（`[project] name="ai" version="0.1.0" requires-python=">=3.13"`）
  - `ai/.python-version`（`3.13`）
  - `ai/README.md`（uv init 生成的空文件）

**修改：**
- `.gitignore` — 在 `# Node` 段上方插入 `# Astro\n.astro/\n`

**删除（中间产物，最终未入库）：**
- `web/--typescript/`（误生成的字面目录，已清空）
- `web/.git/`（误嵌套的子 git 仓库，已 rm -rf）
- `ai/main.py`（uv init 默认 stub，按 Task 3 移除以保持 ai/ "无业务代码"）

### Change Log

| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 1.1 实施完成：monorepo + Astro v6 骨架 + ai uv 占位 + 根 .gitignore / README / pnpm workspace 全套；4 AC 全过 | Claude Opus 4.7 (dev-story workflow) |
