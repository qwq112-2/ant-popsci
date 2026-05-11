---
stepsCompleted:
  - step-01-init
  - step-02-context
  - step-03-starter
  - step-04-decisions
  - step-05-patterns
  - step-06-structure
  - step-07-validation
  - step-08-complete
status: complete
completedAt: 2026-05-11
inputDocuments:
  - docs/planning-artifacts/prd.md
  - docs/planning-artifacts/implementation-readiness-report-2026-05-11.md
  - PROJECT_BRIEF.md
workflowType: architecture
project_name: 蚂蚁科普网站
user_name: 宁子昂
date: 2026-05-11
suspendedDecisions:
  - 站长内容生产形式（Markdown + 静态构建 vs 简易 CMS）—— 影响 FR35–38 实现
  - AI service 部署边界（与主后端同实例 vs 独立 service）
  - 限流计数后端（Redis vs 内存）
  - 后端基础可用性 SLA 具体值（PRD 仅定 NFR-R2 ≤ 24h 人工修复最低门槛）
keyConstraints:
  - 教学价值落地，但不引入 K8s / Kafka / Service Mesh 等过度技术（NFR-M6 三条线）
  - AI 模块 v1 全 mock 但 schema/错误码/超时/限流契约必须真
  - 不做用户系统、商城、UGC、多语言、原生 App
  - 用户价值优先；教学价值并存但产品体验取舍时不让步
prdHints:
  frontend: Astro / Next.js（PRD 倾向 Astro，partial hydration 匹配 island 模式）
  backend: FastAPI（Python，匹配站主背景）
  deployment: Vercel / Railway 起步，不上 K8s
  aiService: 必须独立 service 边界
---

# Architecture Decision Document

**Project:** 蚂蚁科普网站
**Author:** 宁子昂
**Architect:** Winston (System Architect)
**Date:** 2026-05-11

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

## Project Context Analysis

### Requirements Overview

**Functional Requirements：**

PRD 共 41 个 FR，分布在 9 个能力域：物种内容呈现（7）、饲养工具（5）、科普互动（4）、导航发现（4）、AI 推理服务（6）、内容合规（3）、SEO/可访问性（5）、站长内容生产（4）、AI 服务文档（3）。

**架构含义：** 多数 FR 是**内容呈现 + 静态数据驱动的工具**，仅 AI 推理服务（FR21–26）和限流（FR25）涉及真后端逻辑。这意味着架构可以**强不对称**：前端重、后端薄、AI 服务独立。

**Non-Functional Requirements：**

PRD 共 33 个 NFR 分 6 类。最强约束三条：

- **性能预算：** Lighthouse Perf ≥ 85 + JS bundle ≤ 100KB gzip + LCP < 2.5s 移动端 → 强烈倾向 SSG（构建期渲染）而非 SSR / SPA
- **AI 契约稳定性：** v1 mock 但 schema 冻结 → OpenAPI spec 作为单一真源 + fixture 文件化
- **教学价值（NFR-M 系列）：** 强制要求结构化日志 / Sentry / CI/CD / OpenAPI spec / 单元测试 ≥ 70%

明确跳过：Scalability（无规模化预期）/ Integration（v1 无外部系统）/ i18n（仅中文）。

**Scale & Complexity：**

- **Project Scale：Medium**
- **Primary Technical Domain：** Full-stack Web（SSG-heavy frontend + 轻量 Python API + 独立 AI Service）
- **Architectural Components：** 3 个主边界 + 静态内容数据层 + fixture 数据层 + 限流计数层

### Technical Constraints & Dependencies

**显式禁止（来自 PRD 关键约束 + NFR-M6）：**

- 不引入 K8s / Service Mesh / Kafka 等过度技术
- 不收集 PII，不引入做用户画像的第三方 SDK（百度统计 / 字节系 / 含儿童画像广告 SDK）
- 不做用户系统、商城、UGC、多语言、原生 App
- 不强求 WCAG AAA（仅 AA 核心条款）

**已锁定的技术倾向（来自 PRD §Project Classification）：**

- 前端候选：Astro / Next.js（PRD 暗示 Astro，因 partial hydration 匹配 island 模式）
- 后端候选：FastAPI（Python 生态，匹配站主背景）
- 部署：Vercel / Railway 起步

**留给本文档解决的悬置项（来自 Readiness 报告）：**

1. 站长内容生产形式（Markdown + 静态构建 vs 简易 CMS）
2. AI service 部署边界（与主后端同实例 vs 独立 service）
3. 限流计数后端（Redis vs 内存）
4. 后端基础可用性 SLA 具体值

### Cross-Cutting Concerns Identified

1. **内容数据 schema 治理** —— 物种结构化字段 / 婚飞日历 / 入侵种清单的 schema 设计与版本演进
2. **SEO 与渲染时机** —— 物种页 / 长文必须构建期渲染（SSG），客户端 hydrate 不能阻塞首屏
3. **AI 契约冻结** —— OpenAPI spec 单一真源；fixture 文件化；契约变更须明确 migration
4. **限流与防滥用** —— AI 接口跨请求状态管理（10/min, 50/day per IP）
5. **站长内容生产管道** —— 新增物种 / 长文 / 季度入侵种更新的端到端工作流
6. **可观测性** —— 结构化日志（JSON）+ Sentry + 健康检查
7. **CI/CD** —— Lint + type check + test + Lighthouse CI + 自动部署
8. **部署与 CDN** —— HTTPS + HSTS + 静态资产 CDN + 图片优化管道

**关键基调（已与用户确认）：** 架构强不对称——**前端重、后端薄、AI 独立**。

### 视觉优先原则（用户额外指令，2026-05-11 锁定）

用户明确：**视觉效果优先 > 后端 / 用户互动复杂度**。该原则在架构与后续 UX / 实现阶段全程生效，决策含义如下：

- **业务后端：不做**。AI service 仍需 mock 存在（FR21–26 要求），但**不引入薄业务后端**作为 FastAPI 练手载体。教学价值 NFR 主要通过 AI service 本身 + 前端工程实践（CI/CD、测试、性能）落地。
- **6 MUST 全保留 v1**（PRD 不变）：婚飞日历、装备清单生成器、AI 入口页等仍按 PRD MUST 交付，但**实现形态简化为"纯客户端 React island + 静态 JSON 数据"**，不引入业务 API。
- **设计系统加码：** 在 Astro v6 + Tailwind 基础上追加 shadcn/ui 组件库（React 生态，与 Astro island 完美匹配），让按钮 / 卡片 / 弹窗等基础组件直接出 production-grade 视觉。

## Starter Template Evaluation

### Primary Technology Domain

Full-stack Web 应用：SSG-heavy 前端（内容站 + 轻交互工具）+ 轻量 Python AI 推理服务。**v1 不引入业务后端**——所有数据通过构建期静态化或客户端从公开 JSON 加载。

### Frontend Starter

**选定：`npm create astro@latest`（minimal template）+ Tailwind + React + sitemap + shadcn/ui**

**Astro 版本：v6**（2026 年当前稳定版，支持 React/Vue/Svelte/Solid 多框架 island、Tailwind CSS 4、shadcn/ui 组件库）

**初始化命令：**

```bash
# 1. 创建 Astro minimal 项目
npm create astro@latest -- \
  --template minimal \
  --typescript strict \
  --install \
  --git \
  --yes web

# 2. 添加 integrations
cd web
npx astro add tailwind react sitemap

# 3. 初始化 shadcn/ui
npx shadcn@latest init
```

**关键 integrations：**

- `tailwind` —— 设计系统底盘（NFR-A4 色彩对比度 / NFR-P5 JS bundle 预算）
- `react` —— 仅用于动态 island 组件（婚飞日历、装备清单生成器、Quiz、AI 上传页）
- `sitemap` —— 自动 sitemap.xml 生成（FR31）
- `shadcn/ui` —— production-grade 视觉基础（响应"视觉优先"用户指令）

**主动不引入：** Vue / Svelte（避免多框架混用 → 心智税）；MDX（Markdown 已够）；Image optimization 等可在需要时再加。

**Rationale：**

- Astro v6 partial hydration 与本项目"90% 静态 + 10% 交互"的形态天生匹配（NFR-P5 JS bundle ≤ 100KB gzip 几乎自动达标）
- 内置 SSG + sitemap + JSON-LD 支持 → SEO 约束（FR30–32）几乎免费满足
- 单文件 `.astro` 组件 + 可嵌入 React island → 低门槛入手 + 可学习 React island 模式
- shadcn/ui 提供 a11y-first 的 React 组件，按 copy-paste 模式集成（不引入 npm 依赖膨胀），与 Tailwind v4 协同
- 主动放弃营销 starter（AstroWind / Astroship 等）：它们带 Hero / Pricing / Features 等营销样板，会污染本项目"内容站 + 工具站"的语义边界

### Backend Starter

**选定：手搓最小 FastAPI 项目（仅 AI service，不含业务后端）**

**FastAPI 版本：** 当前稳定版（结合 Pydantic 2.10+、Uvicorn 最新版、pydantic-settings）

**初始化方式：** 不使用任何 starter generator，手动创建以下结构：

```
ai/
├── pyproject.toml          # uv 管理依赖
├── .env.example
├── app/
│   ├── main.py             # FastAPI 实例 + 路由挂载
│   ├── core/
│   │   ├── config.py       # pydantic-settings
│   │   ├── logging.py      # 结构化 JSON 日志（NFR-M2）
│   │   ├── sentry.py       # Sentry 接入（NFR-M3）
│   │   └── ratelimit.py    # 限流中间件
│   ├── api/v1/
│   │   ├── ai.py           # /count, /identify 路由
│   │   └── health.py       # /health
│   ├── ai/
│   │   ├── schemas.py      # Pydantic 模型（OpenAPI 单一真源）
│   │   ├── fixtures/       # mock JSON fixture 文件（FR41）
│   │   └── service.py      # 真模型未来替换的接口层
│   └── shared/
│       └── errors.py       # 统一错误响应格式
├── tests/                  # pytest，覆盖率 ≥ 70%（NFR-M1）
├── openapi.yaml            # 生成的 OpenAPI spec（FR39）
└── README.md               # 人类可读 API 文档（FR40）
```

**Rationale：**

- 所有官方 / 社区 starter（Full Stack FastAPI Template / FastLaunchAPI / create-fastapi-project）都假设有 DB + Auth + Celery —— v1 全部不需要
- 裁剪 starter 的工作量 ≥ 手搓最小项目的工作量
- **教学价值落地：** 站主能讲清楚每行代码为什么存在（符合 NFR-M6 "能否在简历上诚实写出'解决了 X 问题'"原则）
- 无 `api/` 业务后端目录（用户指令"后端可以放一下"已确认）

### Repo Structure

**选定：Monorepo（单 git 仓库，两个子目录）**

```
ant-popsci/
├── web/          # Astro v6 前端（含内容数据 src/content/）
├── ai/           # FastAPI AI 推理服务（mock，独立部署）
├── docs/         # 现有规划产物（PRD / Architecture / Readiness）
├── .github/
│   └── workflows/  # CI/CD（lint + test + Lighthouse CI + 部署）
├── README.md
└── pnpm-workspace.yaml  # 仅前端用 pnpm（后端用 uv）
```

> 注：相较于初始三子目录方案（web / api / ai），本版去掉 `api/`（业务后端），符合"视觉优先 + 后端最薄"用户指令。未来若 Phase 2 引入业务后端，可再加 `api/` 子目录。

**Rationale：**

- 单人维护，无团队协作冲突 → monorepo 的复杂度成本几乎为零
- AI service 的 OpenAPI spec 可由前端通过 codegen 生成 TypeScript types（共享契约）
- CI/CD 单仓库简单（一份 `.github/workflows/`）
- 部署灵活：`/web` → Vercel；`/ai` → Railway / Fly.io / 国内云
- **AI service 的"独立 service 边界"通过部署边界实现**（同 repo 不同 deploy target），代码组织不强制 microservice mesh

### Initialization Note

**第一个实现 story（隐含 FR）：** 按上述命令初始化 monorepo，建立两个子目录的最小可运行骨架（`web/` 出 hello world 页面 + shadcn 按钮 demo，`ai/` 出 `/api/v1/ai/health` 200）。

## Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions（已锁定）：**
- 数据存储形态、AI 服务边界、限流后端、Frontend 状态管理、托管平台、CI/CD 流水线

**Important Decisions（已锁定）：**
- 设计系统组件库（shadcn/ui）、内容生产工作流（Markdown + git）、错误监控（Sentry）

**Deferred / 显式不做（v1 不决策）：**
- 业务后端引入时机（v1 不做，留 Phase 2 评估）
- 真模型部署形态（云厂商 API vs 自训，留 Phase 2）
- 自定义域名绑定（v1 用平台自带子域）
- 流量分析工具（**v1 不做**，PRD UV 阶梯指标暂失观测能力——已留底）
- ICP 备案 / 国内云迁移（v1 不考虑，上线后看真实大陆访问反馈再处理）

### 1. Data Architecture（无传统 DB）

| 决策 | 选定方案 | 理由 |
|---|---|---|
| 数据库 | **不引入**（v1 无 DB） | 不收 PII（FR29），内容静态化即可 |
| 物种数据 | **Astro Content Collections + Markdown frontmatter + Zod schema** | 站主在编辑器写 Markdown，构建期类型校验（NFR-R4）；FR35 落地 |
| 长文 | Astro Content Collections（Markdown） | FR36 落地 |
| 婚飞日历数据 | `web/src/data/mating-flight.json`（静态 JSON + Zod 校验） | FR37 落地 |
| 入侵种清单 | `web/src/data/invasive-species.json`（静态 JSON） | FR38 落地，季度审核更新 |
| AI fixture | `ai/app/ai/fixtures/*.json`（公开 fixture） | FR41 落地 |
| 缓存策略 | CDN + 浏览器 cache（无应用层 cache） | Vercel 自动处理 |
| 备份 | **git 即备份** | 无 DB → 无 backup job 需求 |

### 2. Authentication & Security

| 决策 | 选定方案 | 理由 |
|---|---|---|
| 用户认证 | **无**（v1 无用户系统） | PRD 锁定 |
| AI service 防滥用 | Referrer 检查 + IP 限流 | NFR-S3 |
| HTTPS | 强制 + HSTS（Vercel/Railway 自动） | NFR-S4 |
| 内容安全 | 默认 CSP（限制 inline script + 仅本站资源） + sanitize Markdown 渲染 | NFR-S6 |
| 错误信息 | 统一错误响应格式，不暴露 stack trace 与版本信息 | NFR-S5 |

### 3. API & Communication Patterns

| 决策 | 选定方案 | 理由 |
|---|---|---|
| API 设计风格 | REST | PRD 锁定 |
| API 版本策略 | URL path（`/api/v1/...`）；schema 内 `model_version` 字段 | PRD 锁定 |
| OpenAPI spec | 由 FastAPI 自动生成 + 提交到 git；契约单一真源（NFR-M5） | FR39 |
| 错误响应格式 | 统一 JSON（`request_id` + `error.code` + `error.message` + `error.details`） | PRD 锁定 |
| **限流后端** | **内存（in-process）** | v1 单实例无横向扩展，内存计数足够；不引入 Redis（NFR-M6 不过度工程化） |
| 服务间通信 | 无（仅 web 浏览器 → AI service 单向 fetch） | 无后端服务编排需求 |

### 4. Frontend Architecture

| 决策 | 选定方案 | 理由 |
|---|---|---|
| 状态管理 | **无全局 store**；每个 island 用 React `useState` 自治 | 工具页 island 间无共享状态；Redux/Zustand 是 over-engineering |
| 路由 | Astro file-based routing | Astro v6 内置 |
| 组件架构 | Astro `.astro` 静态组件 + React island 交互（婚飞日历 / 装备清单 / Quiz / AI 上传页） | 利用 Astro partial hydration 优势 |
| **设计系统** | **Tailwind v4 + shadcn/ui + 自定义蚂蚁主题色**（橙红 / 土棕 / 苔藓绿） | 视觉优先用户指令；shadcn 提供 a11y-first production 视觉 |
| 字体 | 中文系统字体栈（PingFang / Microsoft YaHei / 思源黑体）+ 拉丁字体 Inter（学名） | 性能预算友好（NFR-P5），无 web font 加载延迟 |
| 图标 | Lucide React（与 shadcn 协同） | shadcn 默认搭配 |
| 性能优化 | Astro 默认（code splitting + lazy hydrate + image optimization） | NFR-P1–P7 |

### 5. Infrastructure & Deployment

| 决策 | 选定方案 | 理由 |
|---|---|---|
| **Frontend 托管** | **Vercel**（免费层） | 与 Astro 完美集成；CDN + edge 自动；Lighthouse CI 集成简单 |
| **AI service 托管** | **Railway**（按用量计费 ~$5/月） | Python/FastAPI 部署最简；自带健康检查 + 日志 |
| **AI service 部署边界** | **独立 deploy target**（同 monorepo 不同部署） | PRD"独立 service 边界"通过部署边界实现 |
| **内容生产工作流** | **Markdown + git commit + 自动构建部署** | 单人项目 → CMS 是 over-engineering |
| **域名 / SSL** | **v1 用 Vercel/Railway 自带子域** | 等 v1 内容完整后再绑自定义域名 |
| **可用性 SLA** | **99% 月可用性**（依赖 Vercel/Railway 各自约 99.9% SLA + 自身代码故障 24h 人工修复） | NFR-R1 + NFR-R2 |
| 错误监控 | **Sentry**（免费层 5K events/月） | NFR-M3 落地；前后端共享 DSN，关联 `request_id` |
| 流量分析 | **v1 不做** | 用户明确指令；PRD UV 阶梯指标 v1 不可观测，留底待 Phase 2 评估 |
| CI/CD | **GitHub Actions**（一份 workflow 覆盖前后端） | NFR-M4：lint + type check + test + Lighthouse CI + 自动部署 |
| 日志 | 后端 JSON 结构化日志（python-json-logger）→ Railway 自带日志聚合 | NFR-M2 |
| 健康检查 | `/api/v1/ai/health`（GET → 200） | Railway 健康探针 |
| 大陆访问 | **v1 不优化** | 上线后看真实大陆访问反馈，Phase 2 再评估 EdgeOne / 国内云迁移 / 双部署 |

### Decision Impact Analysis

**Implementation Sequence（建议从 Story 1 到 Story N 顺序）：**

1. Monorepo 初始化（`web/` Astro + `ai/` FastAPI 骨架，hello world 出页面）
2. CI/CD 流水线骨架（GitHub Actions，先跑 lint + type check）
3. 设计系统底层（Tailwind 主题色 + shadcn/ui 初始化 + 蚂蚁色板定义）
4. 物种页模板（Astro Content Collection schema + 1 个示例物种页 Markdown）
5. 物种页双层文案（儿童版 / 专业版 UX 形态待 Sally 阶段定）
6. 入侵种警示自动渲染（FR6 + FR7 联动）
7. AI service mock 骨架（OpenAPI spec + fixture + 限流中间件）
8. AI 上传页 island
9. 婚飞日历 island
10. 装备清单生成器 island
11. Quiz island
12. SEO 元素（sitemap + JSON-LD + Open Graph）
13. Lighthouse CI 接入
14. Sentry 接入 + 错误监控验证
15. v1 上线（用平台自带子域）

**Cross-Component Dependencies：**

- 物种页 schema → 婚飞日历筛选 → 装备清单生成器形成数据链
- shadcn 设计系统 → 全部 island UI 基础
- AI service OpenAPI spec → 前端通过 codegen 生成 TypeScript types → AI 上传页 island
- Sentry → 前端 + 后端共享 DSN，跨服务关联 `request_id`

**显式不做（避免 over-engineering）：**

- ❌ Redis / Memcached / Kafka / RabbitMQ / Service Mesh / K8s
- ❌ 数据库（PostgreSQL / MongoDB / MySQL）
- ❌ ORM（SQLModel / SQLAlchemy / Prisma）
- ❌ 业务后端（除 AI service 外不做）
- ❌ Auth 系统 / Session / Cookie 持久化
- ❌ 应用层 cache
- ❌ Microservice mesh / API gateway / Service discovery
- ❌ Backup 系统（git 即备份）
- ❌ 流量分析工具（v1 不做）
- ❌ 自定义域名（v1 不绑）
- ❌ ICP 备案 / 国内云优化（v1 不考虑）

### PRD 影响留底（架构决策对 PRD 的反向影响）

**1. NFR Measurable Outcomes 的"月独立访客 UV 阶梯指标"**（500 / 2000 / 5000）：
- v1 不引入流量分析 → **该指标 v1 不可观测**
- 不修改 PRD（按"用户决策时尊重 + 留底"原则）
- 替代信号：站主主观判断 + Sentry 错误事件量（间接反映流量）
- 真想看时：Phase 2 加 Vercel 自带统计或 Plausible

**2. Business Success "v1 上线即胜利"** 不受影响：本节决策完全可达成 PRD MVP MUST + SHOULD。

**3. NFR-R1 站点可用性 ≥ 99% 月** 受托管平台保护，但**大陆访问稳定性 v1 不优化** —— 实际中文用户体验可能低于 99%；此风险已在"大陆访问"决策行留底。

## Implementation Patterns & Consistency Rules

本节定义所有 AI 编码 agent / 站主在本仓库写代码时**必须遵守的约定**，避免"两个 agent 用不同命名 / 结构 / 格式"的混乱。

### 命名约定

**TypeScript / JavaScript（前端 `web/`）：**

| 对象 | 约定 | 示例 |
|---|---|---|
| React 组件 | PascalCase | `SpeciesCard.tsx`、`MatingFlightCalendar.tsx` |
| Astro 组件 | PascalCase | `Header.astro`、`SpeciesPageLayout.astro` |
| 页面文件（`src/pages/`） | kebab-case + 单数 | `src/pages/species/[genus].astro` |
| 普通工具 / 类型文件 | kebab-case | `src/lib/format-date.ts`、`src/types/species.ts` |
| 函数 / 变量 | camelCase | `getSpeciesBySlug`、`isInvasive` |
| 常量 | SCREAMING_SNAKE_CASE | `MAX_IMAGE_SIZE_MB`、`DEFAULT_TOP_K` |
| TypeScript 类型 | PascalCase | `Species`、`MatingFlightEntry`、`AiIdentifyResponse` |
| CSS class（Tailwind 之外的自定义） | kebab-case | `.invasive-badge`、`.species-grid` |

**Python（后端 `ai/`）：**

| 对象 | 约定 | 示例 |
|---|---|---|
| 模块 / 包 / 文件 | snake_case | `app/api/v1/ai.py`、`app/core/ratelimit.py` |
| 类 | PascalCase | `RateLimiter`、`AiCountResponse` |
| 函数 / 变量 | snake_case | `get_fixture_path`、`request_id` |
| 常量 | SCREAMING_SNAKE_CASE | `MAX_IMAGE_SIZE_MB = 10`、`RATE_LIMIT_PER_MIN = 10` |

**API 路径：**

- REST 风格、复数名词、小写、kebab-case：`/api/v1/ai/identify`、`/api/v1/ai/count`、`/api/v1/ai/health`
- URL 参数用花括号占位（OpenAPI 风格）：`/species/{genus}`
- 查询参数用 snake_case：`?province=zhejiang&month=5`

**JSON 字段：**

- AI service 响应（Python 生成）：**snake_case**，与 OpenAPI spec 一致 —— `request_id`、`model_version`、`bbox_format`
- 前端对接时通过 codegen 自动生成 TypeScript types，**不在前端手工 camelCase 化**（避免双套字段名）

### 文件 / 目录结构

**前端 `web/` 目录布局：**

```
web/
├── src/
│   ├── pages/                # Astro 路由（file-based）
│   │   ├── index.astro
│   │   ├── species/
│   │   │   └── [genus].astro
│   │   ├── tools/
│   │   │   ├── mating-flight.astro
│   │   │   └── equipment-checklist.astro
│   │   ├── ai/
│   │   │   ├── identify.astro
│   │   │   └── count.astro
│   │   └── articles/
│   │       └── [slug].astro
│   ├── components/           # Astro 静态组件（PascalCase）
│   │   ├── Header.astro
│   │   ├── InvasiveBadge.astro
│   │   └── SpeciesCard.astro
│   ├── islands/              # React 交互 island（PascalCase）
│   │   ├── MatingFlightCalendar.tsx
│   │   ├── EquipmentChecklist.tsx
│   │   ├── Quiz.tsx
│   │   └── AiUploader.tsx
│   ├── content/              # Astro Content Collections
│   │   ├── config.ts         # Zod schema 定义
│   │   ├── species/          # 物种 Markdown
│   │   └── articles/         # 长文 Markdown
│   ├── data/                 # 静态 JSON 数据
│   │   ├── mating-flight.json
│   │   ├── invasive-species.json
│   │   └── equipment-templates.json
│   ├── lib/                  # 工具函数
│   ├── types/                # TS 类型（部分 codegen 自 OpenAPI）
│   └── styles/
│       └── globals.css       # Tailwind + 自定义主题
├── public/                   # 静态资源（图片优先 CDN，公共资源放此）
├── astro.config.mjs
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

**后端 `ai/` 目录布局** —— 见 Step 3 已定义。

**测试位置约定：**

- 前端：`*.test.ts` 与源码 **co-located**（`src/lib/format-date.ts` + `src/lib/format-date.test.ts`）—— 用 Vitest
- 后端：`tests/` 镜像 `app/` 结构 —— 用 pytest

**配置文件：**

- 环境变量：`.env`（git 忽略）+ `.env.example`（提交，记录所需字段）
- Astro 配置：`astro.config.mjs`（不写 `.ts` 避免引入额外构建步骤）
- TypeScript：`tsconfig.json` 严格模式（`strict: true`）
- ESLint / Prettier：`eslint.config.js`（flat config）、`.prettierrc.json`

### 数据 / 通信格式

**API 响应封装（PRD 已锁定，复述于此作为 enforcement）：**

```json
{
  "request_id": "uuid-v4",
  "model_version": "mock-v0.1",
  "timestamp": "2026-05-11T12:34:56Z",
  "data": { /* 端点特定 payload */ },
  "extra": { /* 透传字段 */ }
}
```

**错误响应封装（PRD 已锁定）：**

```json
{
  "request_id": "uuid-v4",
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Human-readable message",
    "details": { /* 上下文字段 */ }
  }
}
```

**日期 / 时间格式：**

- API 中所有时间戳：**ISO 8601 + UTC**（`2026-05-11T12:34:56Z`）
- 前端展示：用户本地时区 + 中文格式（`2026 年 5 月 11 日`）
- 婚飞日历的"月份"字段：1–12 整数（不用字符串如 "May"）

**布尔值：**

- 总是 `true / false`，**禁止** 用 `1 / 0` 或 `"yes" / "no"`
- 字段命名以动词或形容词开头：`is_invasive`、`has_warning`、`enabled`

**枚举值：**

- 静态枚举用 SCREAMING_SNAKE_CASE：`"NEST_TYPE_PLASTER"`、`"DIFFICULTY_BEGINNER"`
- 或用结构化对象 `{ key: "plaster", display_name: "石膏巢" }` 二选一统一 —— **本项目选 key + display_name 模式**（i18n 友好，未来加多语言成本低）

### 错误处理 & 加载态

**前端错误处理：**

- React island 内：try/catch + `useState` 管理 error state；UI 用 shadcn `Alert` 组件统一显示
- 网络请求：所有 fetch 包装在 `lib/api-client.ts` 的 `apiCall<T>()` 函数中，统一处理 4xx / 5xx + 解析错误响应
- Astro 静态页面：构建期错误（Markdown frontmatter 校验失败等）直接 fail 构建（NFR-R4）

**后端错误处理：**

- 所有路由用 FastAPI `HTTPException` + 自定义 exception handler 统一转换为标准错误响应格式
- 永不返回原始 Python stack trace 给客户端（NFR-S5）
- Sentry 自动捕获未处理异常 + `request_id` 关联

**加载态：**

- React island：用 shadcn `Skeleton` 组件作为占位
- 上传 / 长操作：明确 `Loading` 按钮态（disabled + spinner）
- Astro 静态内容：无加载态（构建期渲染）

### 日志规范

**所有后端日志结构化（NFR-M2）：**

```json
{
  "timestamp": "2026-05-11T12:34:56.789Z",
  "level": "INFO",
  "request_id": "uuid-v4",
  "endpoint": "/api/v1/ai/identify",
  "method": "POST",
  "status": 200,
  "latency_ms": 45,
  "message": "AI identify request completed",
  "extra": { /* 自定义字段 */ }
}
```

**Level 使用约定：**

- `DEBUG`：开发期细节（默认不输出 production）
- `INFO`：正常请求 / 业务事件（如 mock fixture 加载）
- `WARN`：可恢复异常（如 fixture 文件缺失但有兜底）
- `ERROR`：应自动上报 Sentry 的真实错误
- 不用 `CRITICAL`（个人项目无 paging 需求）

### Enforcement

**所有 AI agent / 站主写代码时 MUST 遵守：**

1. 命名约定（前述表格）—— 由 ESLint + Prettier + ruff/black 自动校验
2. 文件结构（前述目录布局）—— 新增文件须在合适目录
3. API 响应封装格式（PRD 锁定）—— 每个新接口测试须断言 schema
4. 错误响应封装格式（PRD 锁定）—— 同上
5. 结构化日志格式 —— logger 配置全局应用
6. ISO 8601 UTC 时间戳 —— 后端用 `datetime.now(timezone.utc).isoformat()`
7. 中文 + 学名双关键词搜索（FR18）—— 搜索实现必须支持

**违反约定的处理：**

- CI 上 ESLint / Prettier / ruff / black / mypy / pytest 失败 → 阻断 PR 合并
- 人工审查时遇到 anti-pattern 直接拒收 + 在本节追加新规则（活文档）

### Anti-Patterns（禁止）

- ❌ 在前端手工 camelCase 化后端字段（造成双套字段名、TS types 与运行时不一致）
- ❌ 任何接口返回原始 Python stack trace（NFR-S5）
- ❌ 同步阻塞 I/O 写在 FastAPI `async def` 路由内（卡住 event loop）
- ❌ 在 Astro 组件里直接 fetch 后端 API（应在客户端 island 或构建期完成）
- ❌ 用 `console.log` 替代 logger 提交到 git（开发期 OK，PR 必须清理）
- ❌ 引入新 npm / pip 依赖未经 PR 评审
- ❌ 物种数据 / 婚飞数据等内容文件直接编辑后未跑 `pnpm build` 验证 schema

## Project Structure & Boundaries

### 完整项目树

```
ant-popsci/
├── README.md                      # 项目入口说明 + 一键启动指引
├── .gitignore
├── .editorconfig
├── pnpm-workspace.yaml            # 仅 web/ 用 pnpm（ai/ 用 uv）
├── .github/
│   └── workflows/
│       ├── ci.yml                 # lint + typecheck + test + lighthouse
│       └── deploy.yml             # 触发 Vercel + Railway 自动部署
│
├── docs/                          # 规划产物（已存在）
│   ├── PROJECT_BRIEF.md           # （位于项目根）
│   └── planning-artifacts/
│       ├── prd.md
│       ├── architecture.md         # 本文件
│       └── implementation-readiness-report-*.md
│
├── web/                           # 前端（Astro v6）
│   ├── package.json
│   ├── astro.config.mjs           # Astro 配置（含 integrations: tailwind, react, sitemap）
│   ├── tailwind.config.ts         # 蚂蚁主题色定义
│   ├── components.json            # shadcn/ui 配置
│   ├── tsconfig.json              # strict mode
│   ├── eslint.config.js
│   ├── .prettierrc.json
│   ├── .env.example               # PUBLIC_AI_BASE_URL 等
│   ├── public/                    # 静态资源（favicon、og 默认图等）
│   └── src/
│       ├── pages/                 # Astro file-based routing
│       │   ├── index.astro                # 首页 + 双轨入口卡（FR17）
│       │   ├── species/
│       │   │   ├── index.astro             # 物种图鉴网格
│       │   │   └── [genus].astro           # 物种页 (FR1–FR7)
│       │   ├── articles/
│       │   │   ├── index.astro             # 长文列表
│       │   │   └── [slug].astro            # 长文详情 (FR13)
│       │   ├── tools/
│       │   │   ├── mating-flight.astro     # 婚飞日历入口 (FR8–FR9)
│       │   │   ├── equipment-checklist.astro  # 装备清单 (FR10–FR12)
│       │   │   └── distribution-map.astro  # 中国省级分布 (FR19)
│       │   ├── ai/
│       │   │   ├── identify.astro          # AI 识别页 (FR21, FR23)
│       │   │   └── count.astro             # AI 计数页 (FR22, FR23)
│       │   ├── docs/
│       │   │   └── api.astro               # 人类可读 AI API 文档 (FR40)
│       │   ├── 404.astro
│       │   └── search.astro                # 中文 + 学名双关键词搜索 (FR18)
│       │
│       ├── components/             # Astro 静态组件（PascalCase）
│       │   ├── Header.astro
│       │   ├── Footer.astro
│       │   ├── SpeciesCard.astro
│       │   ├── InvasiveBadge.astro         # FR6
│       │   ├── DualLayerContent.astro      # 儿童版 / 专业版 双层文案 (FR2)
│       │   ├── DifficultyRating.astro      # 难度评级
│       │   ├── ExternalResourcesAggregator.astro  # FR5
│       │   └── SpeciesPageLayout.astro
│       │
│       ├── islands/                # React 交互 island（PascalCase）
│       │   ├── MatingFlightCalendar.tsx    # FR8 婚飞日历
│       │   ├── EquipmentChecklist.tsx      # FR10–FR12 装备清单生成器
│       │   ├── Quiz.tsx                    # FR14–FR15 小问答 + 徽章
│       │   ├── AiUploader.tsx              # FR21–FR22 AI 上传
│       │   └── ChinaProvinceMap.tsx        # FR19 省级地图
│       │
│       ├── content/                # Astro Content Collections
│       │   ├── config.ts           # Zod schema：species + articles
│       │   ├── species/            # 物种 Markdown（站主 git commit 即更新）
│       │   │   ├── camponotus-japonicus.md
│       │   │   └── ...
│       │   └── articles/           # 长文 Markdown
│       │       ├── ant-symbiosis.md
│       │       └── ...
│       │
│       ├── data/                   # 静态 JSON（Zod 校验）
│       │   ├── mating-flight.json          # FR37 物种 × 省份 × 月份
│       │   ├── invasive-species.json       # FR38 入侵种清单
│       │   ├── equipment-templates.json    # 装备清单模板（按物种 / 难度）
│       │   └── quiz-questions.json         # Quiz 题库（按物种关联）
│       │
│       ├── lib/                    # 工具函数
│       │   ├── api-client.ts        # AI service 客户端（统一错误处理）
│       │   ├── species-helpers.ts   # 物种数据查询 / 筛选
│       │   ├── search.ts            # 站内搜索（中文 + 学名）
│       │   ├── seo.ts               # JSON-LD 生成 (FR30)
│       │   └── format-date.ts
│       │
│       ├── types/                  # TS 类型
│       │   ├── species.ts           # 物种数据类型
│       │   ├── api.ts               # codegen 自 ai/openapi.yaml
│       │   └── content.ts
│       │
│       └── styles/
│           └── globals.css          # Tailwind + 自定义主题色
│
├── ai/                            # AI 推理服务（FastAPI）
│   ├── pyproject.toml             # uv 管理
│   ├── uv.lock
│   ├── .env.example               # SENTRY_DSN, ALLOWED_ORIGINS 等
│   ├── ruff.toml                  # linter
│   ├── README.md                  # 人类可读 API 文档（FR40 的备份位置）
│   ├── openapi.yaml               # 由 FastAPI 生成 + git 提交（FR39, NFR-M5）
│   │
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                # FastAPI 实例 + 中间件挂载
│   │   ├── core/
│   │   │   ├── __init__.py
│   │   │   ├── config.py          # pydantic-settings 配置
│   │   │   ├── logging.py         # JSON 结构化日志（NFR-M2）
│   │   │   ├── sentry.py          # Sentry 接入（NFR-M3）
│   │   │   ├── ratelimit.py       # 内存限流中间件（FR25, NFR-S3）
│   │   │   └── referrer.py        # Referrer 检查中间件（FR26）
│   │   ├── api/
│   │   │   └── v1/
│   │   │       ├── __init__.py
│   │   │       ├── ai.py           # /count, /identify 路由
│   │   │       └── health.py       # /health 路由
│   │   ├── ai/
│   │   │   ├── __init__.py
│   │   │   ├── schemas.py          # Pydantic 模型（FR24 公共字段）
│   │   │   ├── service.py          # 真模型未来替换的接口层
│   │   │   └── fixtures/           # mock JSON 数据（FR41，公开）
│   │   │       ├── identify_camponotus.json
│   │   │       ├── identify_messor.json
│   │   │       └── count_default.json
│   │   └── shared/
│   │       └── errors.py           # 统一错误响应封装
│   │
│   └── tests/                     # pytest（覆盖率 ≥ 70%，NFR-M1）
│       ├── conftest.py
│       ├── test_health.py
│       ├── test_ai_identify.py
│       ├── test_ai_count.py
│       ├── test_ratelimit.py
│       └── test_referrer.py
│
└── scripts/                       # 跨子目录脚本（可选）
    ├── codegen-types.sh            # 从 ai/openapi.yaml 生成 web/src/types/api.ts
    └── verify-content-schemas.sh   # 验证 web/src/content/ 与 web/src/data/
```

### 架构边界

**部署边界（物理隔离）：**

```
┌────────────────────┐         ┌──────────────────────┐
│  Browser (User)    │         │                      │
│                    │  HTTPS  │   Vercel Edge CDN    │
│  ┌──────────────┐  │ ◄─────► │   web/ (Astro SSG)   │
│  │ Astro Page   │  │         │                      │
│  │ + React      │  │         └──────────────────────┘
│  │ Islands      │  │                                  
│  └──────┬───────┘  │         ┌──────────────────────┐
│         │ multipart│  HTTPS  │   Railway            │
│         └──────────┼─────────►   ai/ (FastAPI mock) │
│                    │  +Refer │   + Fixtures         │
└────────────────────┘  +Limit │   + Sentry           │
                               └──────────────────────┘
```

**逻辑边界（代码隔离）：**

| 边界 | 说明 |
|---|---|
| **`web/` ↔ `ai/`** | 仅通过 HTTPS REST 调用；契约由 `ai/openapi.yaml` 单一真源；前端 TS types 由 codegen 生成（**不允许手工同步**） |
| **`web/src/components/` ↔ `web/src/islands/`** | components 是 Astro 静态（构建期渲染），islands 是 React 客户端（hydrated）；islands 不能在 components 里 import 渲染（反向 OK） |
| **`web/src/pages/` ↔ 其他 `src/`** | pages 是入口，可 import 任何东西；其他子目录互相 import 须遵守 lib → components/islands → pages 的方向 |
| **`web/src/content/` ↔ `web/src/data/`** | content 是 Markdown（站主写作），data 是结构化 JSON（脚本 / 手工编辑）；schema 都在 `content/config.ts` 或 Zod 文件定义 |
| **`ai/app/api/` ↔ `ai/app/ai/`** | api 层只做 HTTP 适配，不写业务逻辑；业务逻辑在 ai 层；schemas 单独提取避免循环依赖 |

### Requirements → Structure 映射

| FR / NFR | 实现位置 |
|---|---|
| **FR1–FR7** 物种内容呈现 | `web/src/pages/species/[genus].astro` + `web/src/components/SpeciesPageLayout.astro` + `DualLayerContent.astro` + `InvasiveBadge.astro`；数据源 `web/src/content/species/*.md` |
| **FR8–FR12** 饲养工具 | `web/src/pages/tools/mating-flight.astro` + `equipment-checklist.astro`；islands 实现交互；数据 `web/src/data/mating-flight.json` + `equipment-templates.json` |
| **FR13–FR16** 科普内容 + Quiz | `web/src/pages/articles/[slug].astro` + `web/src/islands/Quiz.tsx`；数据 `web/src/content/articles/*.md` + `web/src/data/quiz-questions.json` |
| **FR17–FR20** 导航与发现 | `web/src/pages/index.astro`（双轨入口）+ `search.astro` + `tools/distribution-map.astro` + `web/src/lib/search.ts` |
| **FR21–FR26** AI 推理服务 | `web/src/pages/ai/*.astro` + `web/src/islands/AiUploader.tsx` + `ai/app/api/v1/ai.py` + `ai/app/ai/*` 全套 |
| **FR27–FR29** 内容合规 | `ai/app/ai/schemas.py` 含免责字段 + `web/src/components/AiResultDisclaimer.astro`；FR28/FR29 由站主编辑流程保障，无代码强制 |
| **FR30–FR34** SEO + 可访问性 | `web/astro.config.mjs`（sitemap integration）+ `web/src/lib/seo.ts`（JSON-LD）+ 全站组件遵守 a11y 约定 |
| **FR35–FR38** 站长内容生产 | 仅靠 `web/src/content/config.ts` 的 Zod schema 提供构建期校验；无 admin UI |
| **FR39–FR41** AI 服务文档 | `ai/openapi.yaml`（自动生成）+ `web/src/pages/docs/api.astro`（人类可读）+ `ai/app/ai/fixtures/*.json` |
| **NFR-M1 测试覆盖率** | `ai/tests/` + `web/src/**/*.test.ts`（vitest） |
| **NFR-M2 结构化日志** | `ai/app/core/logging.py` |
| **NFR-M3 Sentry** | `ai/app/core/sentry.py` + `web/astro.config.mjs` Sentry integration |
| **NFR-M4 CI/CD** | `.github/workflows/ci.yml` + `deploy.yml` |
| **NFR-M5 OpenAPI 单一真源** | `ai/openapi.yaml` git tracked + `scripts/codegen-types.sh` |
| **NFR-M6 不引入复杂技术** | 由本文档显式不做清单enforcement |
| **NFR-C1–C5 内容质量** | 站主上线前 checklist + Zod 构建期校验 + `ai/app/api/v1/ai.py` 入侵种识别二次确认（未来真模型时） |

### 数据流

**内容数据流（构建期）：**

```
站主编辑 Markdown / JSON
        ↓
git commit + push
        ↓
GitHub Actions trigger
        ↓
Astro build (Zod 校验) → fail-fast 若 schema 错
        ↓
静态 HTML + JSON 输出 → Vercel Deploy
        ↓
CDN edge serve → 用户
```

**AI 请求流（运行期）：**

```
用户上传图片 (Browser)
        ↓
React island AiUploader.tsx
        ↓
POST multipart/form-data → web/src/lib/api-client.ts
        ↓
HTTPS to ai.<railway-domain>/api/v1/ai/identify
        ↓
ratelimit.py 检查 IP → referrer.py 检查 Referrer → 路由 ai.py
        ↓
Pydantic schema 验证 → ai/service.py → 加载 fixture
        ↓
JSON 响应（含 request_id, model_version, data, extra）
        ↓
React island 渲染结果（Top-3 候选 / count + bbox）
        ↓
点击候选 → 跳转 /species/{genus}
```

### Integration Points

**外部集成（v1 真实在用）：**

- **Sentry SaaS**：错误上报；前端 + 后端共享 organization
- **Vercel SaaS**：托管 + CDN + 自动部署
- **Railway SaaS**：托管 ai service + 日志聚合
- **GitHub**：仓库 + Actions CI

**外部集成（v1 不接入，留位）：**

- iNaturalist API（公民科学外链 → Phase 2）
- AntWeb API（物种数据自动校对 → Phase 2 内部 tool）
- antkeeping.info（婚飞数据来源 → 站主手工同步，无 API 调用）
- 真 AI 模型（Phase 2 接通；契约不变）

### 部署流程

**首次部署（一次性）：**

1. 站主在 Vercel / Railway 创建账号 + 关联 GitHub 仓库
2. Vercel：选 `web/` 子目录，框架自动识别 Astro
3. Railway：选 `ai/` 子目录，识别 Python + uv
4. 配置环境变量（`SENTRY_DSN`、`ALLOWED_ORIGINS` 等）
5. 推 main 分支 → 自动构建 + 部署
6. 拿到 `*.vercel.app` + `*.railway.app` 子域，写入 web 的 `PUBLIC_AI_BASE_URL`

**日常更新（git push 即部署）：**

```
站主 git commit + push main
        ↓
GitHub Actions: lint + typecheck + test + Lighthouse CI
        ↓
通过 → Vercel + Railway 自动重建并部署
        ↓
失败 → PR 阻断（NFR-M4）
```

## Architecture Validation Results

### Coherence Validation ✅

**Decision Compatibility：** 所有技术选型相互兼容——Astro v6 + React 19 + Tailwind v4 + shadcn/ui 是 2026 年主流前端组合；FastAPI + Pydantic 2.10 + uv 是当前 Python 生态主流；Vercel + Railway 部署边界清晰。

**Pattern Consistency：** 命名 / 文件结构 / API 格式 / 错误处理 / 日志规范交叉一致；PRD 锁定的 API 响应封装 + 错误格式被 Step 5 patterns + Step 6 structure 完整保留。

**Structure Alignment：** monorepo 两子目录（`web/` + `ai/`）映射部署边界；前端组件 / island / 内容 / 数据四层目录结构匹配"前端重 + 后端薄"基调。

### Requirements Coverage Validation

**Functional Requirements（41/41 全覆盖）：**

| FR 区块 | 覆盖度 | 落地位置 |
|---|---|---|
| FR1–FR7 物种内容 | ✅ 7/7 | `web/src/pages/species/` + 组件 + Content Collections |
| FR8–FR12 饲养工具 | ✅ 5/5 | `web/src/pages/tools/` + islands + 静态 JSON |
| FR13–FR16 科普 + Quiz | ✅ 4/4 | `web/src/pages/articles/` + `Quiz.tsx` |
| FR17–FR20 导航 | ✅ 4/4 | `index.astro` + `search.astro` + `lib/search.ts` |
| FR21–FR26 AI 推理 | ✅ 6/6 | `ai/` 全套 + `AiUploader.tsx` |
| FR27–FR29 合规 | ✅ 3/3 | schemas + `AiResultDisclaimer.astro` + 站主流程 |
| FR30–FR34 SEO + a11y | ✅ 5/5 | astro.config + sitemap + `lib/seo.ts` + 全站约定 |
| FR35–FR38 站长内容生产 | ✅ 4/4 | Content Collections + Zod 校验 + git workflow |
| FR39–FR41 AI 文档 | ✅ 3/3 | openapi.yaml + `pages/docs/api.astro` + fixtures |

**Non-Functional Requirements（30/33 完整覆盖，3 项部分覆盖）：**

| NFR 类 | 覆盖度 | 备注 |
|---|---|---|
| NFR-P1–P7 性能 | ✅ 7/7 | Astro SSG + Vercel CDN + bundle 监控 + Lighthouse CI |
| NFR-S1–S6 安全 / 隐私 | ✅ 6/6 | 无 PII + Referrer + 限流 + HTTPS + CSP + OWASP 基础 |
| NFR-R1–R4 可靠性 | ✅ 4/4 | 平台 SLA 99% + Sentry + fixture 永不 5xx + Zod 构建期校验 |
| NFR-A1–A5 可访问性 | ✅ 5/5 | Lighthouse CI + shadcn a11y-first + WCAG AA |
| NFR-M1–M6 可维护性 | ✅ 6/6 | pytest + vitest + JSON 日志 + Sentry + GH Actions + OpenAPI |
| NFR-C1–C5 内容质量 | ⚠️ 2/5 全代码 + 3/5 流程 | NFR-C1 / C2 由 Zod + 自动化测试断言保障；NFR-C3 / C4 / C5 由站主上线前 checklist 保障，代码层无强制 |

**Measurable Outcomes（PRD 同节）：** ⚠️ 部分覆盖——UV 阶梯指标（500/2000/5000）**v1 不可观测**（用户决策不引入分析工具，已在 Decision Impact Analysis 留底）。

### Implementation Readiness Validation ✅

- **Decision Completeness：** 所有 critical 决策（数据 / Auth / API / 前端 / 基础设施）均已锁定，含具体技术 + 版本 + 理由。
- **Structure Completeness：** 完整项目树到文件级，每个 FR / NFR 有明确实现位置。
- **Pattern Completeness：** 命名 / 文件 / API / 错误 / 日志五类约定已定，含 anti-pattern 清单。

### Gap Analysis

**Critical Gaps（阻塞实施）：** 无。

**Important Gaps（不阻塞但影响体验 / 衡量）：**

1. **UV 指标失观测能力**（用户明确指令 → 留底，Phase 2 评估）
2. **大陆访问稳定性 v1 不优化**（已留底，上线后看真实反馈再处理）
3. **NFR-C3/C4/C5 无代码强制**（站主流程保障，建议 v1 上线前做一次内容审核 checklist）

**Nice-to-Have Gaps：**

- 自定义域名（Phase 2）
- AI 入口真模型接通（Phase 2）
- 业务后端（无需求时不引入；若 Phase 2 想加 Quiz 持久化等再评估）

### Architecture Completeness Checklist

**Requirements Analysis**

- [x] Project context thoroughly analyzed
- [x] Scale and complexity assessed
- [x] Technical constraints identified
- [x] Cross-cutting concerns mapped

**Architectural Decisions**

- [x] Critical decisions documented with versions
- [x] Technology stack fully specified
- [x] Integration patterns defined
- [x] Performance considerations addressed

**Implementation Patterns**

- [x] Naming conventions established
- [x] Structure patterns defined
- [x] Communication patterns specified
- [x] Process patterns documented

**Project Structure**

- [x] Complete directory structure defined
- [x] Component boundaries established
- [x] Integration points mapped
- [x] Requirements to structure mapping complete

**全 16 项打钩 ✅**

### Architecture Readiness Assessment

**Overall Status：🟢 READY FOR IMPLEMENTATION**

**Confidence Level：High**

依据：① 41 FR / 33 NFR 全部有明确架构落点；② 所有 4 个 PRD 悬置项已闭环决策；③ Critical Gap 为零；④ Important Gap 全部已留底且不阻塞 v1 上线。

**Key Strengths：**

- **极简架构**：仅 web + ai 两个部署边界，无 DB / 无 Auth / 无 message queue / 无 cache 层
- **契约前置**：OpenAPI spec 单一真源，AI 模型未来替换零前端改动
- **视觉优先**：Astro v6 + Tailwind v4 + shadcn/ui 组合给 v1 即开即用的 production 视觉
- **教学价值落地**：CI/CD + 结构化日志 + Sentry + 测试覆盖率 70% + OpenAPI spec 全部到位
- **不过度工程化**：明确不做清单覆盖 K8s / Kafka / Service Mesh / DB / ORM / Auth / Cache 等

**Areas for Future Enhancement（Phase 2）：**

- 流量分析（Vercel 自带或 Plausible / Umami）→ 重新可观测 UV 指标
- 大陆访问优化（EdgeOne 或国内云双部署）
- AI 入口接通至少一个真模型（云厂商 API 起步）
- 自定义域名 + ICP 备案（视真实大陆访问需求）
- 内容质量自动化校验扩展（NFR-C3/C4/C5 加自动化检测）

### Implementation Handoff

**AI Agent 实施时遵守：**

- 严格按本文档 Section 1–6 的决策实施，不擅自引入未列出的技术
- 命名 / 结构 / 格式 / 错误 / 日志全套约定不可破例（除非通过 PR 评审更新本文档）
- 所有新增 FR / NFR 实施先回查 PRD + 本文档 Requirements → Structure 映射表
- 遇到本文档未覆盖的细节决策，优先选**最简方案**（与"视觉优先 + 后端最薄"基调一致）

**First Implementation Priority（Story 1）：**

```bash
# 1. 创建 monorepo 根目录
cd /Users/ningzichang/Desktop/ant-popsci
mkdir -p web ai .github/workflows scripts

# 2. 初始化 web/
cd web
npm create astro@latest -- --template minimal --typescript strict --install --git --yes .
npx astro add tailwind react sitemap
npx shadcn@latest init

# 3. 初始化 ai/
cd ../ai
uv init --app .
uv add fastapi uvicorn pydantic-settings python-json-logger sentry-sdk

# 4. CI/CD 骨架
cd ..
# 创建 .github/workflows/ci.yml（lint + typecheck + test）
# 创建 .github/workflows/deploy.yml（push main → 自动部署）

# 5. 验收：本地 pnpm dev 出 hello world + uv run uvicorn 出 /health 200
```
