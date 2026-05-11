---
stepsCompleted:
  - step-01-validate-prerequisites
  - step-02-design-epics
  - step-03-create-stories
  - step-04-final-validation
inputDocuments:
  - docs/planning-artifacts/prd.md
  - docs/planning-artifacts/architecture.md
  - docs/planning-artifacts/ux-design-specification.md
  - docs/planning-artifacts/implementation-readiness-report-2026-05-11.md
projectName: 蚂蚁科普网站
date: 2026-05-11
---

# 蚂蚁科普网站 - Epic Breakdown

## Overview

本文档将 PRD 41 FRs、UX 设计规范（14 自建组件 + 4 个 PRD 决策落定）、Architecture（Astro v6 + FastAPI + monorepo + 视觉优先 + 桌面优先）的全部需求拆解为可实施的 Epic / Story backlog。

**v1 范围约束（继承自 PRD + 架构期 + UX 期用户决策）：**
- 桌面优先（mobile 延后 Phase 2）
- 不做业务后端（仅 AI service mock）
- 不做流量分析、不做自定义域名、不做大陆访问优化（Phase 2）
- 视觉效果优先 > 后端复杂度
- 6 MUST + 2 SHOULD 必须全覆盖；COULD 项 Phase 2

## Requirements Inventory

### Functional Requirements（41 项 · 来源 PRD §Functional Requirements）

**A. 物种内容呈现（7 项）**

- FR1：用户可访问任一物种页，查看中文名、学名（斜体）、完整分类树、活蚁照片、形态识别要点。
- FR2：用户可在物种页同时查看儿童版与专业版双层文案；两层并存且互不覆盖（**已锁 = Tab 切换**）。
- FR3：饲养轨用户可在物种页查看结构化饲养参数（婚飞月份/温湿度/食性/巢型/难度/陷阱）。
- FR4：用户可在物种页查看视觉对比图（蚁后 vs 工蚁实际尺寸）。
- FR5：用户可在物种页底部查看站主整理的"外部资料聚合"（精选外链）。
- FR6：系统对入侵物种自动渲染橙红色警示 badge + 法律合规文案（**已锁 = 顶部全宽 banner**）。
- FR7：系统对入侵物种自动隐藏所有饲养相关 UI 元素。

**B. 饲养工具（5 项）**

- FR8：饲养轨用户可使用婚飞日历，按"省份 × 月份"筛选当月本地区可抓种。
- FR9：用户可从婚飞日历直接跳转到对应物种页。
- FR10：饲养轨用户可使用装备清单生成器，输出可截图的入门装备清单。
- FR11：装备清单生成器输出页须支持移动端长截图（v1 桌面端兜底实现）。
- FR12：物种页 ↔ 装备清单生成器双向跳转（已预选物种）。

**C. 科普内容与互动（4 项）**

- FR13：用户可访问行为科普长文，v1 至少 5 篇。
- FR14：科普轨用户可在物种页底部参与 Quiz，即时反馈。
- FR15：用户答对一定题目后系统颁发徽章（可截图分享，v1 不持久化）。
- FR16：用户在科普轨可从物种页 / 长文页跳转相关行为主题长文。

**D. 导航与发现（4 项）**

- FR17：用户进入首页可看到双轨入口卡（**已锁 = 60/40 不对称，饲养大**）。
- FR18：用户可使用站内搜索，中文 + 学名双关键词命中。
- FR19：用户可访问中国省级分布地图，点选省份查看常见种 → 跳物种页。
- FR20：用户可在物种页 / 工具页 / 科普长文之间通过站内链接相互跳转。

**E. AI 推理服务（v1 Mock，6 项）**

- FR21：用户可访问 `/ai/identify`，上传图片 → 获 Top-3 候选属。
- FR22：用户可访问 `/ai/count`，上传图片 → 获数量 + 标注框。
- FR23：系统在所有 AI 结果页显示"演示模式"提示与免责声明（**已锁 = sticky 黄横条 + 结果页底注**）。
- FR24：AI 服务对所有响应包含 `request_id` / `model_version` / `timestamp` / `extra` 公共字段。
- FR25：AI 服务对超出限流的请求返回 `429` + `Retry-After`（10/min, 50/day per IP）。
- FR26：AI 服务对非本站来源的请求返回 `403`（Referrer 检查）。

**F. 内容合规与版权（3 项）**

- FR27：系统对所有 AI 推理结果页显示标准免责文案。
- FR28：站点所有图文内容须可追溯到三类合法来源（站主原创 / 已授权 / CC 或 PD）。
- FR29：站点不收集 PII，不引入做用户画像的第三方 SDK。

**G. SEO 与可访问性（5 项）**

- FR30：所有物种页与长文页输出语义化 HTML + JSON-LD 结构化数据。
- FR31：系统自动生成 sitemap.xml + robots.txt（禁抓 `/api/*`）。
- FR32：每页须有独立 `title` / `description` / Open Graph 标签。
- FR33：所有页面须达 Lighthouse 可访问性分 ≥ 90（v1 桌面端 first-class）。
- FR34：所有图片须有 `alt` 文字；入侵警示 badge 不依赖颜色单独传达。

**H. 站长内容生产（4 项）**

- FR35：站主可新增 / 编辑物种页（Markdown + Astro Content Collections + Zod schema）。
- FR36：站主可新增 / 编辑长文。
- FR37：站主可维护婚飞日历的物种 × 省份 × 月份数据（静态 JSON）。
- FR38：站主可维护入侵种清单（季度审核），1 周内全站同步。

**I. AI 服务文档（v1 必产出物，3 项）**

- FR39：系统提供 OpenAPI 3.0 spec 文件（`openapi.yaml`，git tracked）。
- FR40：站点提供人类可读的 AI API 文档（`/docs` 路径）。
- FR41：AI mock 返回从公开 fixture JSON 文件加载。

### NonFunctional Requirements（33 项 · 来源 PRD §Non-Functional Requirements）

**1. Performance（7 项）：** Lighthouse Perf ≥ 85 / LCP < 2.5s / INP/FID < 200ms / CLS < 0.1 / JS bundle ≤ 100KB gzip / 单图 ≤ 200KB / AI mock 接口 < 800ms

**2. Security & Privacy（6 项）：** 不收 PII / cookie 仅技术必要 / AI Referrer + IP 限流 / HTTPS + HSTS / 不暴露内部信息 / OWASP Top 10 基础

**3. Reliability（4 项）：** 站点可用性 ≥ 99% 月 / 人工修复 ≤ 24h / AI mock 永不返 5xx / 数据格式构建期校验

**4. Accessibility（5 项）：** Lighthouse a11y ≥ 90 / WCAG 2.1 AA 核心 / 全键盘可达 / 色彩对比 ≥ 4.5:1 / 关键信息不依赖颜色

**5. Maintainability（6 项 · 教学价值落地）：** 单元测试覆盖率 ≥ 70% / 结构化 JSON 日志 / Sentry / GitHub Actions CI/CD / OpenAPI spec 单一真源 / 不引入 K8s/Kafka/Service Mesh

**6. Content Quality（5 项）：** 物种核心参数错误率 = 0 / 入侵警示触发率 = 100% / 图片来源可追溯 / 学术引用可溯源 / 婚飞数据须标注 source

### Additional Requirements（来源 Architecture）

**Monorepo 初始化：**
- monorepo 两子目录：`web/`（Astro v6 minimal）+ `ai/`（手搓 FastAPI）
- 不引入业务后端（无 `api/` 目录）
- pnpm workspace（前端）+ uv（后端）

**Frontend Stack：**
- `npm create astro@latest --template minimal --typescript strict`
- `npx astro add tailwind react sitemap`
- `npx shadcn@latest init`
- 字体栈：中文系统字体 + Inter + JetBrains Mono

**Backend Stack（AI service）：**
- 手搓 FastAPI minimal（不用任何 starter generator）
- 依赖：fastapi + uvicorn + pydantic-settings + python-json-logger + sentry-sdk
- feature-based 结构：`app/api/v1/` + `app/core/` + `app/ai/`

**部署与 CI/CD：**
- Vercel（web）+ Railway（ai），平台子域，无自定义域名
- GitHub Actions：lint + typecheck + test + Lighthouse CI + 自动部署
- Sentry 错误监控（前后端共享 DSN）

**数据存储：**
- 无 DB，无 ORM
- Astro Content Collections（物种 / 长文 Markdown）
- 静态 JSON：`mating-flight.json` / `invasive-species.json` / `equipment-templates.json` / `quiz-questions.json`
- AI fixture：`ai/app/ai/fixtures/*.json`

**API 契约：**
- OpenAPI 3.0 spec 自动生成 + git tracked
- 限流：内存 in-process（v1 单实例）
- Referrer 检查 + IP 限流中间件

**显式不做：** Redis / Memcached / Kafka / RabbitMQ / Service Mesh / K8s / DB / ORM / Auth / Cache / 业务后端 / 流量分析 / 自定义域名 / ICP 备案 / 大陆访问优化（全 Phase 2）

### UX Design Requirements（15 项 · 来源 UX Design Specification）

**自建组件（14 项）：**

- UX-DR1：实现 `InvasiveBanner`（顶部全宽警示横条，48px 高，不可关闭，role="alert"）
- UX-DR2：实现 `InvasiveBadge`（inline 入侵种 pill，blood-red bg + 图标 + 文字三重传达）
- UX-DR3：实现 `DualLayerContent`（双层文案 Tab 容器，URL 场景驱动默认 Tab，shadcn Tabs 基础）
- UX-DR4：实现 `DifficultyRating`（1–5 蚂蚁图标，颜色按难度梯度，4-5 星用 mantis-700 而非 vermillion）
- UX-DR5：实现 `SpeciesHero`（物种页 Hero 三视图等距 + 比例尺 + 视觉对比图）
- UX-DR6：实现 `SpeciesCard`（物种网格卡，hover scale 1.02 + shadow-card-hover）
- UX-DR7：实现 `ExternalResourcesAggregator`（物种页底部精选外链）
- UX-DR8：实现 `MatingFlightCalendar`（左筛右图，省份 × 月份双维度，cookie 缓存上次选择）
- UX-DR9：实现 `EquipmentChecklist`（多步表单 + 截图友好输出页，无 sticky 元素）
- UX-DR10：实现 `Quiz`（题卡 + 答完即时反馈 + 徽章弹出，无后端持久化）
- UX-DR11：实现 `AiUploader`（dropzone + skeleton loading 2-3s 模拟 + Toast 错误）
- UX-DR12：实现 `AiDemoBanner`（sticky 黄横条 36px，仅 /ai/identify 与 /ai/count 显示）
- UX-DR13：实现 `ChinaProvinceMap`（自建 SVG 中国地图，省份 hover + 点选跳转）
- UX-DR14：实现 `ThemeToggle`（sun/moon 切换，localStorage 持久化，SSR 内联 script 防 FOUC）

**设计系统底层（1 项）：**

- UX-DR15：完整设计系统 token 实施
  - **配色：** 5 色板（蚁腹橙红 / 苔藓绿 / 土棕 / 血橙红 / 暖灰）含 50–950 完整 scale，semantic tokens light/dark 双套
  - **字号：** 6 级（display 48 / h1 36 / h2 24 / h3 20 / body 16 / small 14 / xs 12）含 line-height + letter-spacing 中文呼吸感
  - **字体栈：** 中文系统字体 + Inter（拉丁/学名）+ JetBrains Mono（参数表）
  - **spacing：** Tailwind 默认 4px base + 关键间距（gap-8 卡片 padding / gap-12 子区块 / gap-24 section）
  - **radius：** 6 / 8 / 12 / 16px（不超过 16px）
  - **shadow：** 5 级克制阴影 + 暖橙 card-hover 变体
  - **motion：** fast 150ms / base 250ms / slow 400ms + ease-out 默认
  - **dark mode："森林之夜"** #1A1612 暖深棕黑
  - **focus ring：** 2px outline + 2px offset 全局规则

### FR Coverage Map

每个 FR / UX-DR 标注归属哪个 Epic。FR 出现在多个 Epic 表示"主实施 + 后续回扫"双重承担。

**Functional Requirements：**

- FR1：Epic 2（物种页中文+学名+分类树+三视图+形态识别要点）+ Epic 3 Story 3.6（图鉴主页落地多维筛选）
- FR2：Epic 2（双层文案 Tab）
- FR3：Epic 2（结构化饲养参数）
- FR4：Epic 2（视觉对比图）
- FR5：Epic 2（外部资料聚合）
- FR6：Epic 2（入侵种顶部全宽 banner）
- FR7：Epic 2（入侵种隐藏饲养 UI）
- FR8：Epic 4（婚飞日历省份×月份筛选）
- FR9：Epic 4（婚飞日历跳物种页）
- FR10：Epic 4（装备清单生成器）
- FR11：Epic 4（截图友好输出）
- FR12：Epic 4（物种页↔工具页双向跳转）
- FR13：Epic 5（v1 ≥ 5 篇行为科普长文）
- FR14：Epic 5（Quiz 即时反馈）
- FR15：Epic 5（徽章可截图分享，无持久化）
- FR16：Epic 5（物种页/长文页跨主题跳转）
- FR17：Epic 3（首页 60/40 双轨入口）
- FR18：Epic 3（站内搜索中文+学名）
- FR19：Epic 3（中国省级分布地图）
- FR20：Epic 3（站内交叉链接）
- FR21：Epic 6（/ai/identify Top-3 候选属）
- FR22：Epic 6（/ai/count 数量+标注框）
- FR23：Epic 6（演示模式 sticky 黄横条 + 结果页底注）
- FR24：Epic 6（公共字段 request_id/model_version/timestamp/extra）
- FR25：Epic 6（429 + Retry-After 限流）
- FR26：Epic 6（403 Referrer 检查）
- FR27：Epic 6（AI 结果页免责文案）
- FR28：Epic 2（物种内容追溯主实施）+ Epic 7（长文/外链上线前回扫）
- FR29：Epic 1（默认守护：不收 PII / 不引第三方 SDK）+ Epic 7（上线前回扫）
- FR30：Epic 1（JSON-LD 框架组件）+ Epic 2（物种页落地）+ Epic 5（长文落地）
- FR31：Epic 1（sitemap.xml + robots.txt 含禁抓 /api/*）
- FR32：Epic 1（全局 title/description/OG 框架）+ Epic 2（物种页）+ Epic 5（长文）
- FR33：Epic 1（基础壳 a11y）+ Epic 2（物种页）+ Epic 5（长文）+ Epic 7（全站回扫达 ≥ 90）
- FR34：Epic 2（物种图片）+ Epic 5（长文图片）+ Epic 7（全站回扫，badge 不依赖颜色）
- FR35：Epic 2（站主新增/编辑物种页 + Astro Content Collections + Zod schema）
- FR36：Epic 5（站主新增/编辑长文）
- FR37：Epic 4（站主维护婚飞日历静态 JSON）
- FR38：Epic 7（站主维护入侵种清单，1 周内全站同步）
- FR39：Epic 6（OpenAPI 3.0 spec git tracked）
- FR40：Epic 6（人类可读 AI API 文档 /docs）
- FR41：Epic 6（AI mock 从公开 fixture JSON 加载）

**UX Design Requirements：**

- UX-DR1：Epic 2（InvasiveBanner）
- UX-DR2：Epic 2（InvasiveBadge）
- UX-DR3：Epic 2（DualLayerContent）
- UX-DR4：Epic 2（DifficultyRating）
- UX-DR5：Epic 2（SpeciesHero）
- UX-DR6：Epic 3（SpeciesCard）
- UX-DR7：Epic 2（ExternalResourcesAggregator）
- UX-DR8：Epic 4（MatingFlightCalendar）
- UX-DR9：Epic 4（EquipmentChecklist）
- UX-DR10：Epic 5（Quiz）
- UX-DR11：Epic 6（AiUploader）
- UX-DR12：Epic 6（AiDemoBanner）
- UX-DR13：Epic 3（ChinaProvinceMap）
- UX-DR14：Epic 1（ThemeToggle）
- UX-DR15：Epic 1（设计系统 token 全套）

**NFR 集中归属（NFR 由 Epic 7 集中验收，但单 Epic 内部需自检）：**

- Performance（7 项）：Epic 7 集中验收，Epic 1 设置 Lighthouse CI 门禁
- Security & Privacy（6 项）：Epic 1（HTTPS+HSTS+不收 PII 默认守护）+ Epic 6（限流+Referrer+OWASP）+ Epic 7
- Reliability（4 项）：Epic 6（AI mock 永不 5xx + 数据格式构建期校验）+ Epic 7
- Accessibility（5 项）：Epic 1（基础壳）+ Epic 2/5（落地）+ Epic 7（全站回扫达 ≥ 90）
- Maintainability（6 项）：Epic 1（CI/CD + JSON 日志 + Sentry + OpenAPI 单一真源）+ Epic 7（覆盖率 ≥ 70% 回扫）
- Content Quality（5 项）：Epic 2（物种核心参数 + 入侵警示触发率）+ Epic 4（婚飞数据 source）+ Epic 7

## Epic List

### Epic 1: 项目基础与设计系统底座（Foundation & Design System）

用户可访问站点任一页面看到统一视觉语言、可一键切换"森林之夜"暗色模式、所有页面具备 SEO 与 a11y 骨架；站主可看到一个上线、可监控、CI 通过的空壳站点。

**FRs covered:** FR29（默认守护）, FR30（JSON-LD 框架组件）, FR31（sitemap+robots）, FR32（全局 meta 框架）, FR33（基础壳 a11y）

**UX-DRs covered:** UX-DR14（ThemeToggle）, UX-DR15（设计系统 token 全套）

**含工程基础：** Monorepo（pnpm workspace + uv 占位）/ Astro v6 minimal + Tailwind + shadcn + sitemap / Layout/Header/Footer 壳 / GitHub Actions CI（lint+typecheck+test+Lighthouse CI）/ 前端 Sentry 接入 / Vercel 部署占位

### Epic 2: 物种内容呈现（Species Content Experience）

用户可访问任一物种页，看到中文+学名+分类树+三视图+视觉对比+饲养参数+双层文案 Tab（已锁）+ 外链聚合；入侵种自动触发顶部全宽 banner（已锁）+ inline badge + 隐藏所有饲养 UI。

**FRs covered:** FR1, FR2, FR3, FR4, FR5, FR6, FR7, FR28（物种内容追溯）, FR30（物种页落地）, FR32（物种页落地）, FR33（物种页 a11y）, FR34（物种页图片 alt）, FR35

**UX-DRs covered:** UX-DR1（InvasiveBanner）, UX-DR2（InvasiveBadge）, UX-DR3（DualLayerContent）, UX-DR4（DifficultyRating）, UX-DR5（SpeciesHero）, UX-DR7（ExternalResourcesAggregator）

### Epic 3: 导航发现与首页（Discovery & Home）

用户进入首页看到 60/40 不对称双轨入口（已锁，饲养大）；可通过站内搜索（中文 + 学名）、中国省级分布地图、`/species` 物种图鉴主页（含亚科 / 难度 / 入侵 / 婚飞月份多维筛选面板）、SpeciesCard 网格找到目标物种并跳转。

**FRs covered:** FR1（图鉴主页落地）, FR17, FR18, FR19, FR20

**UX-DRs covered:** UX-DR6（SpeciesCard）, UX-DR13（ChinaProvinceMap）

### Epic 4: 饲养工具集（Keeper Tools）

饲养轨用户可用婚飞日历按"省份×月份"筛选当月本地区可抓种 → 一键跳物种页 → 用装备清单生成器输出可截图的入门装备清单；物种页 ↔ 工具页双向跳转。

**FRs covered:** FR8, FR9, FR10, FR11, FR12, FR37

**UX-DRs covered:** UX-DR8（MatingFlightCalendar）, UX-DR9（EquipmentChecklist）

### Epic 5: 科普轨内容与互动（Educator Track）

科普轨用户可阅读至少 5 篇行为科普长文，在物种页 / 长文页底部参与 Quiz 即时反馈，答对获可截图徽章；从物种页 / 长文页可跳转相关行为主题长文。

**FRs covered:** FR13, FR14, FR15, FR16, FR36, FR30（长文落地）, FR32（长文落地）, FR33（长文 a11y）, FR34（长文图片 alt）

**UX-DRs covered:** UX-DR10（Quiz）

### Epic 6: AI 推理 Mock 服务（AI Inference Mock）

用户可访问 /ai/identify 上传图片获 Top-3 候选属，访问 /ai/count 上传图片获数量+标注框；全程 sticky 黄横条（已锁）显示演示模式 + 结果页底注；限流 / Referrer 检查 / 永不 5xx。

**FRs covered:** FR21, FR22, FR23, FR24, FR25, FR26, FR27, FR39, FR40, FR41

**UX-DRs covered:** UX-DR11（AiUploader）, UX-DR12（AiDemoBanner）

**含工程基础：** FastAPI 手搓骨架（fastapi+uvicorn+pydantic-settings+python-json-logger+sentry-sdk）/ feature-based 结构 `app/api/v1/` + `app/core/` + `app/ai/` / OpenAPI 自动生成 + git tracked / fixture JSON 加载 / Railway 部署 / 后端 Sentry

### Epic 7: 内容运维与质量门禁（Content Ops & Quality Gates）

站主可季度审核入侵种清单并 1 周内全站同步；全站达 Lighthouse Perf ≥ 85 / a11y ≥ 90 / 单测 ≥ 70%，所有 NFR 性能 / 安全 / 可访问性 / 内容质量上线门禁通过——用户得到一个稳定、合规、达标可上线的网站。

**FRs covered:** FR28（长文/外链回扫）, FR29（上线前回扫）, FR33（全站达标）, FR34（全站回扫）, FR38

**NFRs covered（集中验收）：** Performance 7 项 + Accessibility 5 项 + Maintainability 6 项 + Content Quality 5 项 + Security 6 项 + Reliability 4 项

### Epic 间依赖与执行顺序

- Epic 2/3/4/5/6 都依赖 Epic 1（设计系统 + Layout 壳 + SEO 框架）
- Epic 3 依赖 Epic 2（搜索/地图跳物种页需要物种页存在）
- Epic 4 弱依赖 Epic 2（FR12 双向跳转；工具页本身可独立 demo）
- Epic 5 弱依赖 Epic 2（Quiz 嵌入物种页 + 长文跳物种页）
- Epic 6 完全独立（FastAPI 单独服务）
- Epic 7 是验收 Epic，逻辑上必须最后

**推荐执行顺序：1 → 2 → 3 / 4 / 5 / 6（可并行）→ 7**

---

## Epic 1: 项目基础与设计系统底座 — Stories

### Story 1.1: Monorepo 与 Astro 项目骨架初始化

As a 站主, I want 一个可启动的 Astro 项目骨架与 monorepo 结构, So that 后续所有前端与 AI 服务工作有共享根目录与构建管道。

**Acceptance Criteria:**

- **Given** 一个空仓库 **When** 执行 `pnpm install && pnpm --filter web dev` **Then** `web/` 子目录启动 Astro 开发服务器，浏览器访问 `localhost:4321` 看到 Astro 默认欢迎页
- **And** 仓库根目录存在 `pnpm-workspace.yaml`，声明 `web` 为 workspace 包；`ai/` 子目录存在 `pyproject.toml` 占位（uv 初始化），暂无业务代码
- **And** `web/` 由 `npm create astro@latest --template minimal --typescript strict` 生成，`tsconfig.json` 启用 strict mode，`pnpm --filter web exec tsc --noEmit` 通过
- **And** 仓库根目录 `.gitignore` 覆盖 `node_modules` / `dist` / `.astro` / `.venv` / `__pycache__`

### Story 1.2: Tailwind + shadcn + sitemap 集成

As a 站主, I want Astro 项目集成 Tailwind / React island / shadcn / sitemap, So that 后续可用 shadcn 组件与 Tailwind 工具类，且产物自带 sitemap。

**Acceptance Criteria:**

- **Given** Story 1.1 完成 **When** 执行 `pnpm --filter web exec astro add tailwind react sitemap` **Then** `astro.config.mjs` 自动注册 4 个 integration，`pnpm --filter web dev` 仍正常启动
- **And** 执行 `pnpm --filter web exec shadcn@latest init`，生成 `components.json`，组件输出路径 `web/src/components/ui/`
- **And** 创建 demo 页面 `web/src/pages/_design-test.astro` 内嵌 shadcn `<Button>`（React island），浏览器看到按钮渲染正确（页面将在 Story 1.7 完成后删除）
- **And** Tailwind 配置 `web/tailwind.config.mjs` 启用 `darkMode: 'class'`
- **And** 启用 Astro 内置 `astro:assets` 图片优化（NFR-P6）：所有 `web/src/content/` 与 `web/src/assets/` 下的图片通过 `import` + `<Image src={imported} />` 使用，构建期自动转 WebP/AVIF + 生成响应式 srcset（多分辨率）+ 默认 `loading="lazy"`；`astro.config.mjs` 配置 `image.service` 用默认 sharp 服务
- **And** demo 页验证 `astro:assets` 工作：在 `_design-test.astro` 引入一张测试图通过 `<Image>` 渲染，构建后 `dist/` 含 `.webp` / `.avif` 与 `srcset` 多尺寸输出（手动 `pnpm --filter web build` 检查产物一次）

### Story 1.3: 设计系统 Token 实施（UX-DR15）

As a 用户, I want 全站使用统一的颜色 / 字号 / spacing / radius / shadow / motion 规范, So that 所有页面有一致视觉语言。

**Acceptance Criteria:**

- **Given** Story 1.2 完成 **When** 查看 `web/tailwind.config.mjs` 与 `web/src/styles/global.css` **Then** 5 色板（蚁腹橙红 vermillion / 苔藓绿 mantis / 土棕 earth / 血橙红 blood / 暖灰 warm-gray）每色含 50–950 完整 scale 写入 Tailwind theme.extend.colors 与 CSS 变量
- **And** semantic tokens（`--color-bg` / `--color-fg` / `--color-muted` / `--color-accent` / `--color-warning` / `--color-danger` 等）有 light 与 dark 双套，dark 模式背景 `#1A1612`（"森林之夜"暖深棕黑）
- **And** 6 级字号（display 48 / h1 36 / h2 24 / h3 20 / body 16 / small 14 / xs 12）配置 line-height + letter-spacing 适合中文呼吸感
- **And** 字体栈：中文系统字体（PingFang / Noto Sans CJK SC / 微软雅黑 fallback）+ Inter（拉丁/学名 italic）+ JetBrains Mono（参数表）通过 Tailwind `fontFamily.sans` / `fontFamily.serif` / `fontFamily.mono` 暴露
- **And** spacing 沿用 Tailwind 4px base + 关键间距（gap-8/12/24）保留；radius 限制在 6/8/12/16px；shadow 5 级 + `shadow-card-hover` 暖橙变体；motion duration token `fast: 150ms / base: 250ms / slow: 400ms` + `ease-out` 默认
- **And** 全局 focus 规则：`*:focus-visible` 应用 2px solid outline + 2px offset，使用 vermillion 色

### Story 1.4: ThemeToggle 与暗色模式（UX-DR14）

As a 用户, I want 一键切换 light / "森林之夜" dark 模式, So that 我可按偏好阅读且不被强光晃眼。

**Acceptance Criteria:**

- **Given** Story 1.3 完成 **When** 用户点击 Header 中 sun/moon 图标 **Then** `<html>` class 在 `dark` ↔ 无之间切换，全站颜色立即切换无延迟
- **And** 选择写入 `localStorage` key `theme`（值 `light` / `dark`），下次访问自动应用
- **And** Layout `<head>` 中**首位**内联一段同步 script：在 hydration 前读取 localStorage 并应用 class，防止 FOUC（dark 模式刷新无白屏闪烁）
- **And** 首次访问无 localStorage 时，跟随 `prefers-color-scheme` 系统偏好作为默认
- **And** ThemeToggle 全键盘可达：Tab 聚焦后 Enter / Space 切换，焦点环可见
- **And** 按钮 `aria-label` 动态："切换至深色模式" / "切换至浅色模式"

### Story 1.5: Layout / Header / Footer 壳

As a 用户, I want 所有页面共享统一的页眉与页脚, So that 我可一致地导航与查看法律信息。

**Acceptance Criteria:**

- **Given** Story 1.3 + 1.4 完成 **When** 访问任意页面 **Then** 页面渲染 Header（站名 logo + 主导航占位 [物种 / 工具 / 科普 / AI 演示] + ThemeToggle）+ 主内容 slot + Footer（版权年份 + 站主信息 + 法律链接占位 + AI 演示模式说明链接）
- **And** Layout 组件 `web/src/layouts/BaseLayout.astro` 接受 props: `title` / `description` / `ogImage?` / `bodyClass?`
- **And** Header 在桌面端 `sticky top-0`，背景 backdrop-blur 不挡内容
- **And** Footer 使用 `bg-warm-gray-100` (light) / `bg-warm-gray-900` (dark)
- **And** 主内容区使用 `max-w-screen-lg mx-auto px-6` 桌面优先布局（移动端不优化，v1 桌面 first-class）
- **And** Header/Footer 不含外部 SDK / analytics 链接

### Story 1.6: SEO 框架（FR30 + FR31 + FR32）

As a 搜索引擎与社交平台, I want 每页有独立 meta / OG 标签 + 全站 sitemap + robots.txt + JSON-LD 框架组件, So that 内容可被正确索引、分享有缩略卡、AI 端点不被抓取。

**Acceptance Criteria:**

- **Given** Story 1.5 完成 **When** 查看任意页面 source **Then** `<title>` / `<meta name="description">` / `<meta property="og:title|og:description|og:image|og:type|og:url">` / `<meta name="twitter:card" content="summary_large_image">` 全部存在，由 Layout props 注入
- **And** `pnpm --filter web build` 后 `dist/sitemap-index.xml` 与 `dist/sitemap-0.xml` 自动生成（@astrojs/sitemap）
- **And** `web/public/robots.txt` 包含 `User-agent: *` / `Disallow: /api/*` / `Sitemap: https://<host>/sitemap-index.xml`
- **And** 提供 `web/src/components/seo/JsonLd.astro` 组件，接受 `type` 与 `data` props 输出 `<script type="application/ld+json">`，供 Epic 2 / Epic 5 物种页与长文页复用
- **And** 创建 fixture 页面演示 JsonLd 输出 `Article` schema，用 https://validator.schema.org 验证通过（手动 sanity check 一次，结果记入 Story 完成笔记）

### Story 1.7: a11y 基础壳达标 + PII / 第三方 SDK 默认守护（FR33 + FR29）

As a 用户与隐私关注者, I want 基础壳页面 Lighthouse a11y ≥ 90，且站点不收集 PII、不引入第三方分析 SDK, So that 我访问站点不被追踪。

**Acceptance Criteria:**

- **Given** Story 1.5 + 1.6 完成 **When** 对一个空壳测试页（仅 Header/Footer/ThemeToggle/Hello world）跑 Lighthouse desktop **Then** Accessibility 分数 ≥ 90
- **And** `<html lang="zh-CN">` 与正确的 `<meta charset="utf-8">` / `<meta name="viewport">`
- **And** 全键盘可达：Tab 顺序 logo → 主导航 → ThemeToggle → 主内容 → Footer 链接，无键盘陷阱
- **And** package.json 与所有 import 不包含 GA / Google Tag Manager / 友盟 / 百度统计 / Mixpanel / Amplitude / Hotjar / Clarity 等任何 analytics SDK
- **And** 不写入任何标识用户身份的 cookie；仅技术必要 cookie（如未来 i18n / theme 已用 localStorage）
- **And** 删除 Story 1.2 留下的 `_design-test.astro` 测试页

### Story 1.8: GitHub Actions CI + Lighthouse CI + Sentry + Vercel 部署

As a 站主, I want 每次 push 自动跑质量门禁、运行时错误进 Sentry、main 分支自动部署 Vercel, So that 上线流程闭环、问题可观测。

**Acceptance Criteria:**

- **Given** Story 1.1–1.7 完成 **When** 向 main 分支 push commit **Then** `.github/workflows/ci.yml` 执行 `pnpm install --frozen-lockfile` → `pnpm --filter web lint` → `pnpm --filter web exec tsc --noEmit` → `pnpm --filter web test` → `pnpm --filter web build` → `pnpm dlx @lhci/cli autorun`
- **And** Lighthouse CI 配置 `lighthouserc.cjs`，对首页（基础壳）阈值：Performance ≥ 85 / Accessibility ≥ 90 / Best Practices ≥ 90 / SEO ≥ 90，PR 上 fail 阻塞 merge
- **And** 前端 Sentry 通过 `@sentry/astro` integration 接入，DSN 读环境变量 `PUBLIC_SENTRY_DSN`，未配置时 init 不报错（local dev 可空）
- **And** Vercel 项目连接仓库 `web/` 作为 root，main 分支 push 后自动构建部署，得到 `*.vercel.app` 平台子域 URL
- **And** 部署 URL 记录于 `README.md` 的 "Deployments" 段落，包含 web 与 ai（ai 部署占位 Epic 6 实施时填充）
- **And** Vercel 项目环境变量配置 `PUBLIC_SENTRY_DSN`（可暂留空字符串）

---

## Epic 2: 物种内容呈现 — Stories

### Story 2.1: 物种内容 Schema 与 Astro Content Collections（FR35 + FR28 schema 强制）

As a 站主, I want 用 Markdown + Zod schema 定义物种数据，构建期校验, So that 我新增物种只需写 frontmatter + 正文，错字段构建即失败。

**Acceptance Criteria:**

- **Given** Story 1.1 完成 **When** 在 `web/src/content/species/` 新增 `*.md` 文件 **Then** `web/src/content/config.ts` 用 Astro Content Collections + Zod 定义 species collection schema，构建期校验通过 / 失败立即报错
- **And** Schema 必填字段：`zh_name`（中文名）/ `latin_name`（学名）/ `taxonomy`（界门纲目科属种 6 级对象）/ `morphology`（形态识别要点 string[]）/ `images`（含 `src` / `alt` / `source`（站主原创|已授权|CC|PD）/ `credit`）/ `is_invasive`（boolean）/ `slug`
- **And** Schema 选填字段（入侵种为 false 时必填，true 时禁填，Zod refine 校验）：`keeping_params`（含 `mating_flight_months: number[]` / `temperature: string` / `humidity: string` / `diet: string` / `nest_type: string` / `difficulty: 1–5` / `traps: string[]`）
- **And** Schema 必填：`dual_layer`（含 `child: string` 儿童版正文 / `pro: string` 专业版正文）
- **And** Schema 必填：`external_resources`（数组，含 `title` / `url` / `source_type`（论文|博客|视频|图鉴）/ `summary`）
- **And** Schema 必填：`citations`（学术引用数组，含 `text` / `url?`）—— 落实 FR28 内容追溯
- **And** 创建 3 个 fixture 物种：1 个普通可饲养种（如尼科巴弓背蚁 *Camponotus nicobarensis*）+ 1 个入侵种（如红火蚁 *Solenopsis invicta*）+ 1 个普通种（如双齿多刺蚁 *Polyrhachis dives*）
- **And** Zod 校验失败示例：删除 fixture 中某必填字段后 `pnpm --filter web build` 报错并指明字段路径

### Story 2.2: 物种页动态路由 + 左 sticky 锚点导航 + 右主内容布局（FR1）

As a 用户, I want 访问 `/species/[slug]` 看到统一的物种页框架——左侧 sticky 锚点导航（自动同步当前 section）+ 右侧主内容区（中文名 / 学名 / 分类树 / 形态识别要点 / 后续 section 锚点容器）, So that 我能快速建立基础认知 + 在长页面中始终知道自己在哪里 + 一键跳转任意 section。

**Acceptance Criteria:**

- **Given** Story 2.1 完成 **When** 浏览器访问 `/species/camponotus-nicobarensis` **Then** 页面渲染左 sticky 锚点导航（240px 固定宽度）+ 右主内容区（最大宽度 1040px，含 H1 中文名 / H2 italic 学名 / 完整分类树 / 形态识别要点列表 `<ul>`）
- **And** 路由文件 `web/src/pages/species/[slug].astro` 用 `getStaticPaths()` 从 species collection 生成所有物种页
- **And** 用 Story 1.5 `BaseLayout` 包裹，传入 `title={zh_name + " · " + latin_name}` / `description={morphology[0]}`
- **And** 不存在的 slug 返回 404
- **And** 整体布局（桌面 first-class）：在 `container-base`（1280px max-width）容器内左右两栏 —— 左侧 sticky `<nav>` (240px / `top-16` 紧贴 Header) + 右侧 `<main>` (1040px max)
- **And** 左 sticky 锚点导航固定 8 项 section（顺序固定）：`基本信息 / 形态识别 / 分布与栖息 / 行为 / 饲养参数 / 新手陷阱 / 外部资料 / 相关物种`，每项是 `<a href="#section-id">` 锚点
- **And** 入侵种物种页（`is_invasive: true`）：左 sticky 导航**自动隐藏**两项 `饲养参数 / 新手陷阱`（FR7 闭环；后续 Story 2.6 验收）
- **And** 滚动浏览自动同步高亮当前 section（IntersectionObserver 实现）：当某 section 进入视口顶部 20% 范围，左侧对应锚点 `data-active="true"`，颜色切到 vermillion（`mantis-700`）+ 加 left border `border-l-2 border-mantis-600`
- **And** 锚点点击触发平滑滚动（`scroll-behavior: smooth`，对应 section `scroll-margin-top: 4rem` 避免被 Header 遮挡）
- **And** Hero 三视图区由 Story 2.3 `SpeciesHero` 组件渲染在右主内容区顶部（标题块上方），不属于本 Story 范围
- **And** 全键盘可达：Tab 顺序进入左 sticky nav → 8 个锚点链接逐个 focus → Enter 跳转，焦点环可见
- **And** 移动端兜底（v1 桌面优先）：< lg 断点（< 1024px）时左 sticky nav 隐藏，主内容占满宽度（不优化但能看）

### Story 2.3: SpeciesHero 组件——三视图 + 比例尺 + 视觉对比图（UX-DR5 + FR4）

As a 用户, I want 在物种页顶部看到该物种的三视图（背 / 侧 / 头）等距排列、附带比例尺、以及蚁后 vs 工蚁的实际尺寸视觉对比, So that 我能直观感知该种的形态特征与体型差异。

**Acceptance Criteria:**

- **Given** Story 2.2 完成 **When** 物种 schema `images` 数组含 `view: "dorsal" | "lateral" | "head"` 的三张图 **Then** SpeciesHero 组件渲染三视图等距并排，每图下方有图注（"背视" / "侧视" / "头视"）+ 比例尺（10mm 横线 + "10 mm" 文字）
- **And** Schema 扩展：`images` 元素新增可选 `view` 与 `scale_mm`（图中 10px 代表多少 mm）
- **And** 视觉对比图块：当 schema 有 `size_comparison`（含 `queen_mm: number` / `worker_mm: number`）时，渲染一个 SVG 比例条，蚁后 / 工蚁实际毫米对比可视化（横条长度按比例）
- **And** 入侵种自动跳过 size_comparison 块（饲养相关，FR7 闭环由 Story 2.6 收口）
- **And** 三视图 hover 显示放大提示（cursor zoom-in，点击打开 lightbox 占位 / 或新窗口打开原图）
- **And** 组件位置：物种页顶部 hero 区，紧接基础信息块下方

### Story 2.4: 结构化饲养参数表 + DifficultyRating（FR3 + UX-DR4）

As a 饲养轨用户, I want 在物种页看到结构化的饲养参数（婚飞月份 / 温湿度 / 食性 / 巢型 / 难度 / 陷阱）与 1–5 难度评分, So that 我能快速判断是否适合自己饲养。

**Acceptance Criteria:**

- **Given** Story 2.2 完成且物种 `is_invasive: false` **When** 访问物种页 **Then** 渲染饲养参数表块（标题 "饲养参数"），6 项参数用 `<dl>` 或表格展示（婚飞月份用 1-12 月点阵高亮 + 中文月份 / 温湿度文字 / 食性文字 / 巢型文字 / 难度用 DifficultyRating 组件 / 陷阱用 `<ul>` 列表）
- **And** DifficultyRating 组件接受 `value: 1-5`，渲染 5 个蚂蚁 SVG 图标，前 N 个填充对应难度颜色
- **And** 颜色梯度：1 = mantis-400 / 2 = mantis-500 / 3 = vermillion-500 / 4 = mantis-700 / 5 = mantis-900（4-5 星用 mantis-700+ 而非 vermillion，避免与入侵警示血橙红冲突）
- **And** DifficultyRating 旁附文字标签（"入门 / 进阶 / 高难"）作为非颜色冗余传达（FR34 不依赖颜色）
- **And** 参数表使用 JetBrains Mono 字体显示数值与温湿度，sans 字体显示中文标签
- **And** 婚飞月份 1-12 点阵：12 个圆点横排，月份对应位置高亮（vermillion），未命中月份灰色

### Story 2.5: DualLayerContent 双层文案 Tab（FR2 + UX-DR3）

As a 双轨用户, I want 在物种页用 Tab 切换查看"儿童版"与"专业版"双层文案，URL 决定默认 Tab, So that 我以适合的语言深度阅读，且不会丢失另一层。

**Acceptance Criteria:**

- **Given** Story 2.2 完成 **When** 访问 `/species/[slug]?track=keeper` **Then** DualLayerContent Tab 默认激活"专业版"（饲养轨假定专业偏好）；访问 `?track=educator` 默认激活"儿童版"；无 query 参数默认"专业版"
- **And** 组件基于 shadcn `Tabs`，两个 TabsTrigger："儿童版"、"专业版"；TabsContent 渲染 `dual_layer.child` 与 `dual_layer.pro`（Markdown 渲染为 HTML）
- **And** 切换 Tab 不刷新页面，URL query `track` 不变（不写入 history），仅影响默认值
- **And** 两层文案在 schema 必填，缺一构建失败（已由 Story 2.1 schema 保证）
- **And** Tab 全键盘可达：Tab 聚焦 → Arrow Left/Right 切换（shadcn 默认行为），焦点环可见
- **And** Tab 状态切换有 250ms ease-out 过渡（Story 1.3 base motion token）
- **And** 移动端 Tab 不优化（v1 桌面优先），桌面端 Tab 标签字号 h3-20

### Story 2.6: 入侵种警示完整闭环（FR6 + FR7 + UX-DR1 + UX-DR2 + FR34 part）

As a 用户, I want 访问入侵种物种页时立即看到顶部全宽法律合规警示横条 + inline 入侵 badge，且不显示任何饲养相关 UI, So that 我清楚此种受法律管制不可饲养，且不被误导。

**Acceptance Criteria:**

- **Given** 物种 `is_invasive: true`（如红火蚁）**When** 访问物种页 **Then** BaseLayout 之上、Header 之下渲染 `InvasiveBanner`：48px 高、全宽、blood-700 背景、白字、role="alert"、不可关闭、内容 = "⚠ 入侵物种 · [中文名] 已被列为重点管理外来入侵物种，依据《生物安全法》禁止个人饲养、运输、释放。如发现请联系当地林业部门。"
- **And** InvasiveBanner 不依赖颜色：左侧含警示图标（⚠）+ "入侵物种"明显文字 + blood-700 背景，三重传达（FR34）
- **And** 物种页中文名旁渲染 `InvasiveBadge`：inline pill、blood-700 bg + 警示图标 + "入侵种" 文字
- **And** 物种页**不渲染**：饲养参数表（Story 2.4）/ size_comparison 视觉对比（Story 2.3 已部分约束）/ 任何"饲养难度"DifficultyRating / 任何指向装备清单生成器的 CTA
- **And** 物种页**仍渲染**：基础信息（Story 2.2）/ 三视图 hero（Story 2.3 跳过 size_comparison）/ DualLayerContent 双层文案（Story 2.5）/ 外链聚合（Story 2.7）
- **And** 入侵种 schema 不允许填写 `keeping_params` 与 `size_comparison`（Story 2.1 Zod refine 校验，构建期失败）—— 反向保险
- **And** SpeciesCard（Epic 3 Story 3.1）将能读取 `is_invasive` 显示 InvasiveBadge 角标 —— 此 Story 仅保证组件可复用导出
- **And** Lighthouse a11y 对入侵种页仍 ≥ 90，Banner role="alert" 被屏幕阅读器立即播报

### Story 2.7: ExternalResourcesAggregator 外链聚合（FR5 + UX-DR7）

As a 用户, I want 在物种页底部看到站主整理的精选外部资料（论文 / 博客 / 视频 / 图鉴）, So that 我能进一步深入研究。

**Acceptance Criteria:**

- **Given** Story 2.2 完成且物种 schema `external_resources` 非空 **When** 滚动到物种页底部 **Then** ExternalResourcesAggregator 组件渲染 "外部资料" 标题 + 资料卡片网格（每卡：来源类型 badge 论文/博客/视频/图鉴 + 标题 + 简述 + 域名）
- **And** 每张资料卡可点击，新窗口打开（`target="_blank" rel="noopener noreferrer"`）
- **And** 来源类型 badge 颜色：论文 mantis-600 / 博客 earth-500 / 视频 vermillion-500 / 图鉴 warm-gray-600
- **And** badge 不依赖颜色：每个 badge 含中文文字标签（FR34）
- **And** 域名（host）从 url 解析显示在卡片角，方便用户判断来源可信度
- **And** 外链空数组时整个组件不渲染（不显示空标题）

### Story 2.8: 物种页 SEO/JSON-LD + 内容追溯展示 + a11y 达标（FR30 + FR32 + FR33 + FR34 + FR28 落地）

As a 搜索引擎与用户, I want 每个物种页有独立 SEO meta + JSON-LD 结构化数据 + 内容来源追溯展示 + 全部图片 alt + Lighthouse a11y ≥ 90, So that 物种页可被正确索引、内容来源透明、所有用户可访问。

**Acceptance Criteria:**

- **Given** Story 2.2–2.7 完成 **When** 查看物种页 source **Then** `<title>` = `{zh_name} · {latin_name}` / `<meta name="description">` = `morphology[0]` 截断 160 字符 / `og:image` = `images[0].src`（绝对 URL）
- **And** 用 Story 1.6 `JsonLd` 组件输出 schema.org `Article` + 自定义 `additionalType: "BiologicalSpecies"`，含 `name` (zh_name)、`alternateName` (latin_name)、`image`、`description`、`citation`（从 `citations` 转换）
- **And** 物种页底部新增 "图片来源 / 学术引用" 折叠区（默认折叠），展开后展示：每张图片的 `source` + `credit`（FR28 图片追溯）/ `citations` 数组完整列表（FR28 学术追溯）
- **And** 所有 `<img>` 都有 `alt` 文字（来自 schema `images[i].alt`，必填）；装饰性 SVG 图标（如难度蚂蚁、警示图标）有 `aria-hidden="true"` 与文字冗余
- **And** 入侵 banner role="alert" / Tabs aria 属性（shadcn 默认）/ 难度 rating 有 `aria-label="难度 N 级"` / 资料卡 link 有可访问名
- **And** 对 3 个 fixture 物种页（含 1 入侵种）跑 Lighthouse desktop，a11y 分数全部 ≥ 90
- **And** 用 https://validator.schema.org 验证 JsonLd 输出无错误（手动 sanity check 一次记入完成笔记）

---

## Epic 3: 导航发现与首页 — Stories

### Story 3.1: SpeciesCard 组件（UX-DR6）

As a 用户, I want 在物种网格中看到统一格式的物种卡（缩略图 + 中文名 + 学名 + 难度，入侵种带角标）, So that 我能快速浏览并识别可饲养性。

**Acceptance Criteria:**

- **Given** Epic 2 物种 schema 已就绪 **When** 在任意页面用 `<SpeciesCard species={...} />` **Then** 渲染卡片：上方主图（4:3 裁切）/ 中部中文名（h3-20）+ 学名（small italic）/ 底部难度 rating（非入侵种）或 InvasiveBadge（入侵种）
- **And** hover 状态：`transform scale-1.02 + shadow-card-hover`，过渡 250ms ease-out（Story 1.3 motion token）
- **And** 整卡可点击跳转 `/species/{slug}`，使用 `<a>` 包裹，全键盘可达：Tab focus 后焦点环可见，Enter 跳转
- **And** 卡片宽度自适应父容器 grid（最小 240px，最大 320px）
- **And** 入侵种卡片：右上角渲染 InvasiveBadge（复用 Story 2.6），不渲染 DifficultyRating
- **And** 缩略图使用 `<img loading="lazy">` + 必填 `alt`（来自 species.images[0].alt）
- **And** 组件位置 `web/src/components/species/SpeciesCard.astro`，Astro 静态组件（无 client island）

### Story 3.2: 首页 60/40 不对称双轨入口（FR17 已锁）

As a 首次访客, I want 进入首页立即看到 60/40 不对称的双轨入口（饲养轨大、科普轨小）, So that 我能快速分流到适合自己的内容轨道。

**Acceptance Criteria:**

- **Given** Story 1.5 BaseLayout + Story 3.1 SpeciesCard 完成 **When** 访问 `/` **Then** Hero 区下方渲染双轨入口卡片：grid 60/40 桌面布局，左侧饲养轨（占 60%），右侧科普轨（占 40%）
- **And** 饲养轨卡片：标题 "我想养蚂蚁"（display-48）+ 副标 "婚飞日历 / 装备清单 / 物种百科"（h3-20）+ 主 CTA "开始饲养"（vermillion-600 实色按钮）+ 配图（占卡片 50% 高度）
- **And** 科普轨卡片：标题 "我想了解蚂蚁"（h1-36）+ 副标 "行为科普 / Quiz 互动 / 物种知识"（body-16）+ 主 CTA "开始探索"（mantis-600 描边按钮）+ 配图（占卡片 50% 高度）
- **And** 两卡片 hover：vermillion 卡 shadow-card-hover + scale 1.01；mantis 卡边框颜色加深
- **And** 饲养轨 CTA 跳 `/species`（物种百科入口，由 Epic 2 提供）；科普轨 CTA 跳 `/articles`（长文列表，由 Epic 5 提供）
- **And** 双轨入口下方渲染"精选物种"网格（4-6 张 SpeciesCard，从 species collection 取 `featured: true` 物种或最近添加 6 个），不依赖 Epic 5
- **And** 首页 Hero 区文案 + 双轨卡片在桌面端 1280px 宽度下 above the fold（无需滚动可见）
- **And** 移动端不优化（v1 桌面优先，垂直堆叠即可）

### Story 3.3: 站内搜索——中文 + 学名双关键词命中（FR18）

As a 用户, I want 在 Header 搜索框输入中文或拉丁学名都能命中物种, So that 我能用任意已知名称找到目标物种。

**Acceptance Criteria:**

- **Given** Story 1.5 Header 完成 + Epic 2 物种数据就绪 **When** 用户在 Header 搜索框输入 "弓背" 或 "Camponotus" **Then** 即时下拉显示匹配物种列表（最多 8 个，每条：中文名 + 学名 italic + 缩略图），点击跳物种页
- **And** 搜索方案：v1 用客户端 fuse.js（约 11KB gzip），构建期生成 `web/src/data/species-search-index.json`（含 zh_name / latin_name / slug / thumb），客户端加载后 fuzzy match
- **And** Fuse 配置：`keys: ['zh_name', 'latin_name']`，`threshold: 0.3`，`includeMatches: true`
- **And** 中文输入命中 zh_name 字段；拉丁字母输入命中 latin_name 字段（Fuse 自动按 token 匹配）
- **And** 空输入时不显示下拉；输入 ≥ 1 字符 debounce 200ms 后查询
- **And** 无结果时显示 "未找到匹配物种，可尝试 [常见物种] 链接"（指向 `/species`）
- **And** 搜索框 `<input type="search">` 全键盘可达：Tab focus / Enter 提交跳 `/search?q=...` 完整结果页 / Esc 清空
- **And** `/search?q=...` 完整结果页：用 SpeciesCard 网格显示所有命中（无数量限制），URL 可分享

### Story 3.4: ChinaProvinceMap 中国省级分布地图（FR19 + UX-DR13）

As a 用户, I want 在 `/map` 页面看到中国地图，可点选省份查看该省常见种, So that 我能按地理分布探索物种。

**Acceptance Criteria:**

- **Given** Story 3.1 SpeciesCard 完成 **When** 访问 `/map` **Then** 页面渲染自建 SVG 中国地图（34 省级行政区，从公开 GeoJSON 简化转换为 SVG 静态资源 `web/public/china-provinces.svg`）
- **And** Story 2.1 species schema **扩展**新增必填字段 `distribution.provinces: string[]`（值为 GB/T 2260 省级编码或省名拼音），3 个 fixture 物种回填示例数据（如尼科巴弓背蚁 = ["广东","云南","海南"]）
- **And** 省份 SVG path hover：填充色变 vermillion-300，鼠标光标 pointer，显示 tooltip（省名）
- **And** 点选省份：右侧（或下方）显示 "[省名] 常见种" 标题 + 过滤后的 SpeciesCard 网格（含该省份的所有物种），无匹配显示 "暂无该省常见种数据"
- **And** SVG 地图全键盘可达：Tab 顺序按省份编码遍历，Enter 选中（或为简化只在桌面 mouse 优化，键盘可达通过 fallback `<select>` 提供）
- **And** 不依赖颜色：每个省份 path 有 `<title>` 子元素（屏幕阅读器播报省名），选中省份在右侧文字标题明确显示
- **And** 入侵种在地图过滤结果中显示（卡片带 InvasiveBadge），点击跳物种页（仍触发 InvasiveBanner 警示，由 Epic 2 闭环负责）
- **And** Header 主导航增加 "分布地图" 入口指向 `/map`

### Story 3.5: 站内交叉链接策略——物种页相关链接区（FR20 种子实施）

As a 用户, I want 物种页底部能看到通向相关工具与相关长文的链接, So that 我能在浏览物种时无缝跳转到对应的饲养工具或科普长文。

**Acceptance Criteria:**

- **Given** Story 2.8 物种页完成 **When** 滚动到物种页底部（外链聚合下方） **Then** 渲染 "相关工具" + "相关长文" 两个链接区
- **And** "相关工具"区（仅非入侵种显示）：两个 CTA 卡 —— "查看 [物种名] 婚飞月份" 跳 `/tools/mating-flight?species={slug}`（Epic 4 实施时接入）/ "为 [物种名] 生成入门装备清单" 跳 `/tools/equipment?species={slug}`（Epic 4 实施时接入）
- **And** "相关长文"区：从 species schema 新增可选字段 `related_articles: string[]`（长文 slug 数组）查询，渲染最多 3 张长文卡（标题 + 摘要 + 缩略图），跳 `/articles/{slug}`（Epic 5 实施时接入）
- **And** Story 2.1 species schema 扩展加 `related_articles?: string[]`（选填，长文 slug 数组）；fixture 暂留空数组
- **And** 入侵种物种页**不显示** "相关工具" 区（FR7 闭环）；仍显示 "相关长文" 区（科普长文允许聚合入侵种相关行为研究）
- **And** Epic 4 / Epic 5 实施完成后，对应路由生效，Story 3.5 的链接自然激活；Story 3.5 不等待 Epic 4/5，链接先存在（404 由 Epic 4/5 完成时消除）
- **And** FR20 在工具页 / 长文页方向的反向链接由 Epic 4 / Epic 5 各自 Story 实施（不在 3.5 范围）

### Story 3.6: 物种图鉴主页 `/species` + 多维筛选面板（FR1 + FR20 + UX Step 12 §7 落地）

As a 用户, I want 访问 `/species` 看到完整物种图鉴主页，左侧多维筛选面板（亚科 / 难度 / 是否入侵种 / 婚飞月份）即时过滤右侧 SpeciesCard 网格, So that 我能按任意维度浏览站内全部物种，而不只是首页"精选 6 张"。

**Acceptance Criteria:**

- **Given** Story 3.1 SpeciesCard + Epic 2 物种 collection（含 schema 字段 `taxonomy.subfamily` / `keeping_params.difficulty` / `keeping_params.mating_flight_months` / `is_invasive`）完成 **When** 访问 `/species`（路由 `web/src/pages/species/index.astro`） **Then** 页面渲染左右分栏：左侧筛选面板 280px 固定 + 右侧 SpeciesCard 网格 4 列（自适应 3-6 列）
- **And** 顶部 H1 "物种图鉴" + 副标 `text-small muted` "显示 N / M 个物种"，N 随筛选实时更新
- **And** 左侧筛选面板含 4 个筛选区块（多选 + 即时筛选无 "应用" 按钮）：
  - **亚科** (Subfamily)：从 species collection 提取所有 `taxonomy.subfamily` 唯一值，每项 checkbox + 物种数 badge
  - **难度** (Difficulty)：1-5 颗星 checkbox（入侵种无难度，被 "是否入侵种" 筛选独立处理）
  - **是否入侵种**：单选三态 `全部 / 仅可饲养 / 仅入侵种`（默认"全部"）
  - **婚飞月份**：1-12 月 12 个 chip 多选（入侵种自动跳过此过滤；选了月份 = 该物种 `keeping_params.mating_flight_months` 包含至少一个所选月份）
- **And** "重置筛选" 按钮在面板顶部，一键清空所有筛选条件
- **And** 筛选条件即时同步到 URL query（如 `/species?subfamily=Formicinae&difficulty=1,2&invasive=non&months=5,6`），URL 可分享重建
- **And** 右侧 SpeciesCard 网格：使用 Story 3.1 SpeciesCard 组件，4 列默认（`grid-cols-2 lg:grid-cols-4`），按物种 `zh_name` 字母序排序，hover 即时反馈
- **And** 筛选无结果时显示空状态："当前筛选无匹配物种，[重置筛选] 或调整条件"（`shadcn Alert` 中性色）
- **And** 入侵种卡片：仍然显示在结果中（带 InvasiveBadge 角标，由 Story 3.1 已实现），点击仍跳物种页（仍触发 InvasiveBanner，由 Epic 2 闭环负责）
- **And** 实现方式：React island `<SpeciesGalleryFilters>` 包裹左侧筛选 + 右侧网格；构建期生成 `web/src/data/species-search-index.json`（与 Story 3.3 共享或独立）含全部物种的 `slug / zh_name / latin_name / subfamily / difficulty / mating_flight_months / is_invasive / thumb`，客户端 hydrate 后做内存过滤
- **And** 全键盘可达：Tab 顺序左侧筛选 chip → checkbox → 重置按钮 → 右侧物种卡，焦点环可见
- **And** Header 主导航 "物种" 入口指向 `/species`（替换 / 补充原 Story 1.5 主导航占位的"物种"项）
- **And** SEO：Story 1.6 SEO 框架自动给 `/species` 注入 `<title>蚂蚁图鉴 · 蚂蚁科普网站</title>` / `<meta name="description">浏览站内全部蚂蚁物种 ...`
- **And** 移动端兜底（v1 桌面优先）：< lg 断点筛选面板折叠为顶部 hamburger 抽屉（shadcn Sheet 占位即可，不深度优化）

---

## Epic 4: 饲养工具集 — Stories

### Story 4.1: 婚飞日历静态数据 + Schema 校验（FR37 + NFR Content Quality "婚飞数据须标注 source"）

As a 站主, I want 在 `web/src/data/mating-flight.json` 维护"物种 × 省份 × 月份 × 来源"数据，构建期 Zod 校验, So that 数据格式错误立即报错，且每条数据来源可追溯。

**Acceptance Criteria:**

- **Given** Epic 2 物种 collection 已就绪 **When** 在 `web/src/data/mating-flight.json` 新增条目 **Then** Zod schema 在构建期校验通过 / 失败立即报错，schema 位置 `web/src/data/schemas/mating-flight.ts`
- **And** 数据结构（数组）：每条 `{ species_slug: string, province: string, months: number[], source: string, source_url?: string, notes?: string }`
- **And** Zod 校验：`species_slug` 必须存在于 species collection（用 `astro:content` getCollection 在构建脚本校验）；`province` 必须在 34 省级行政区白名单（与 Story 3.4 SVG 地图一致）；`months` 数组元素 1–12；`source` 必填非空字符串
- **And** Fixture：填入 5 条数据（覆盖 3 个 fixture 物种 × 2-3 个省份 × 月份范围），每条标注 source（如"《中国蚂蚁名录》v3.0 / 站主田野观察 2025-06"）
- **And** 入侵种 species_slug 不允许写入此 JSON（Zod refine 校验，构建期失败）—— FR7 一致性
- **And** README 新增段落 "婚飞日历数据维护"，给站主 1-2 行说明：编辑 JSON / 跑 `pnpm --filter web build` 校验

### Story 4.2: MatingFlightCalendar 婚飞日历组件（FR8 + FR9 + UX-DR8）

As a 饲养轨用户, I want 在 `/tools/mating-flight` 选择省份与月份，立即看到当月当省可抓种网格, So that 我能精准把握当地婚飞窗口期。

**Acceptance Criteria:**

- **Given** Story 4.1 数据 + Story 3.1 SpeciesCard 完成 **When** 访问 `/tools/mating-flight` **Then** 页面渲染左右分栏：左侧筛选区（省份下拉 + 月份选择 1-12 + "本月" 快捷按钮）+ 右侧结果区（标题 "[省名] · [月份] 月可抓种" + SpeciesCard 网格）
- **And** 省份默认值优先级：URL `?province=GD` > cookie `mf_province` > 用户首次访问无默认（提示"请选择省份"）
- **And** 月份默认值：URL `?month=5` > 当前月份（new Date().getMonth() + 1）
- **And** 用户切换省份 / 月份：右侧结果即时更新（无刷新），URL query `?province=&month=` 同步（不写入 history）；省份选择写入 cookie `mf_province`（Path=/, Max-Age=2592000 仅 30 天）
- **And** 结果空时显示 "[省名] [月份] 月暂无可抓种数据，可尝试相邻月份"
- **And** 物种卡点击跳 `/species/{slug}`（FR9 闭环）
- **And** 入侵种自动从结果中过滤（Story 4.1 schema 已守护，此处冗余防御）
- **And** 结果卡下方显示该数据 source（来自 mating-flight.json，"数据来源：[source]"）—— 落实 NFR Content Quality
- **And** 全键盘可达：Tab focus 省份下拉 → 月份按钮 → 物种卡链接，焦点环可见
- **And** Header 主导航增加 "婚飞日历" 入口指向 `/tools/mating-flight`

### Story 4.3: EquipmentChecklist 多步表单（FR10 + UX-DR9 part 1）

As a 饲养轨用户, I want 在 `/tools/equipment` 通过多步表单输入饲养偏好（物种类型 / 巢箱 / 觅食区 / 温湿控 / 工具）, So that 系统按我的选择生成定制化入门装备清单。

**Acceptance Criteria:**

- **Given** Epic 2 物种 collection 完成 **When** 访问 `/tools/equipment` **Then** 渲染 5 步表单（顶部进度条 1/5 → 5/5）：Step 1 物种类型（小型木匠蚁 / 弓背蚁 / 多刺蚁 / 收获蚁 / 其他）+ Step 2 巢箱类型（石膏 / 亚克力 / 试管 / 木质）+ Step 3 觅食区（连体 / 分体 / 无）+ Step 4 温湿控（被动 / 主动加湿 / 加热垫）+ Step 5 工具（必备 / 进阶）
- **And** 数据驱动：`web/src/data/equipment-templates.json`（含 questions 与推荐组合规则）
- **And** 物种 slug 预选：URL `?species=camponotus-nicobarensis` 自动跳过 Step 1（推断物种类型为弓背蚁），从 Step 2 开始（FR12 物种页 → 工具页）
- **And** 表单 v1 桌面端实现：**无 sticky 元素**（FR11 截图友好的前置约束）；步骤切换在主内容区内完成，不悬浮
- **And** 上一步 / 下一步按钮全键盘可达，Step 间不需要鼠标
- **And** 用户输入实时存 `sessionStorage`（key: `equipment_state`），刷新页面不丢失；URL query 同步选择（如 `?step=3&q1=camponotus&q2=acrylic`），完整 URL 可分享重建
- **And** Step 5 完成后 "生成清单" 按钮跳 `/tools/equipment/result?...`（Story 4.4 实施）
- **And** 入侵种 slug 拒绝预选：URL `?species={invasive_slug}` 显示错误提示 "[物种名] 是受管制入侵种，不可饲养，无法生成装备清单"，提供"返回物种页"链接
- **And** Header 主导航增加 "装备清单" 入口指向 `/tools/equipment`

### Story 4.4: 装备清单截图友好输出页（FR10 完成 + FR11 + UX-DR9 part 2）

As a 饲养轨用户, I want 在 `/tools/equipment/result` 看到结构化装备清单，无悬浮元素，便于截图保存, So that 我能把清单存到手机或打印作购物参考。

**Acceptance Criteria:**

- **Given** Story 4.3 完成 **When** 用户点击 "生成清单" 跳 `/tools/equipment/result?q1=...` **Then** 页面渲染：顶部清单标题（"为 [物种类型] 入门饲养推荐装备" + 生成日期）+ 主清单（按类目分组：巢箱 / 觅食区 / 温湿控 / 工具 / 食物 / 试管套装 / 其他，每项含名称 + 数量 + 说明 + 价格区间）+ 底部"基于物种 [名] 推荐"链接（如 query 含 species）回物种页
- **And** **无任何 sticky / fixed 元素**（FR11）：Header 在结果页改用 static 定位（覆盖全站 sticky Header）；无浮动按钮 / 无浮动 ToC
- **And** 顶部"保存图片"提示卡：包含两段引导 "桌面端：浏览器右键 → 截图整页 / 或 Cmd+Shift+4 (Mac) / Win+Shift+S (Win)" 与 "v1 暂未实现移动端长截图，桌面端使用最佳"（FR11 移动延后 Phase 2 留底）
- **And** 清单内容长度无截断（即使滚动多屏，整页截图保留全部内容）
- **And** 不含外链跳转按钮（避免截图歧义），但清单内可包含购买参考品牌 / 关键字（不含外部购买 URL）
- **And** 数据来源：`equipment-templates.json` 按 query 匹配组合规则生成清单
- **And** 无后端持久化：完整 URL 可分享重建（如 `/tools/equipment/result?species=camponotus-nicobarensis&nest=acrylic&...`）
- **And** "重新生成"按钮回 `/tools/equipment?<回填 query>`，用户可继续修改

### Story 4.5: 物种页 ↔ 工具页双向跳转闭环（FR12）

As a 饲养轨用户, I want 在物种页和工具页之间无缝双向跳转，预选信息透传, So that 我探索物种与规划饲养无缝衔接。

**Acceptance Criteria:**

- **Given** Story 3.5 物种页相关链接区 + Story 4.2 婚飞日历 + Story 4.4 装备清单结果页完成 **When** 用户在物种页点击 "查看 [物种名] 婚飞月份" **Then** 跳 `/tools/mating-flight?species={slug}`，自动选中该物种所属省份的第一个（默认广东，或用户 cookie 已存省份），月份默认本月，结果区高亮该物种卡片
- **And** Story 4.2 扩展：URL 含 `?species={slug}` 时，结果区将该物种排在第一个并加 "您来自 [物种名] 物种页" 提示横条（带返回链接）
- **And** 物种页点击 "为 [物种名] 生成入门装备清单" 跳 `/tools/equipment?species={slug}`，Story 4.3 已实现预选行为
- **And** 装备清单结果页（Story 4.4）底部 "基于物种 [名] 推荐" 链接回 `/species/{slug}`（含 query `?species` 时显示）
- **And** 婚飞日历结果区每张物种卡点击跳 `/species/{slug}`（Story 4.2 已实现 FR9）
- **And** 入侵种 slug 透传场景：装备清单页拒绝（Story 4.3 已实现）；婚飞日历页（Story 4.1 schema 已守护，不可能命中入侵种）
- **And** 双向跳转链接全键盘可达，焦点环可见
- **And** 端到端手测脚本：物种页 A → 婚飞日历（A 高亮）→ 点 A 物种卡回物种页 A → 点装备清单 → 装备结果页 → 底部链接回物种页 A，全程 query 与状态正确

---

## Epic 5: 科普轨内容与互动 — Stories

### Story 5.1: 长文 Schema 与 Astro Content Collections（FR36 + FR28 schema 强制）

As a 站主, I want 用 Markdown + Zod schema 定义行为科普长文数据，构建期校验, So that 我新增长文只需写 frontmatter + 正文，错字段构建即失败。

**Acceptance Criteria:**

- **Given** Story 1.1 完成 **When** 在 `web/src/content/articles/` 新增 `*.md` 文件 **Then** `web/src/content/config.ts` 用 Astro Content Collections + Zod 定义 articles collection schema，构建期校验通过 / 失败立即报错
- **And** Schema 必填字段：`title` / `slug` / `description`（≤ 200 字摘要）/ `cover`（含 `src` / `alt` / `source` / `credit`）/ `publish_date`（ISO date）/ `topic_tags: string[]`（行为主题白名单：觅食 / 婚飞 / 种内冲突 / 育幼 / 信息素 / 巢内分工 / 其他）/ `citations` 数组（含 `text` / `url?`）—— FR28 内容追溯
- **And** Schema 选填字段：`related_species: string[]`（物种 slug 数组，校验须存在于 species collection）/ `related_articles: string[]`（其他长文 slug 数组）/ `quiz_topic: string`（关联 Quiz 题库的 topic_tag，由 Story 5.3 消费）/ `featured: boolean`
- **And** Schema 必填字段：`reading_time_min: number`（站主估算阅读时长，分钟）
- **And** **Fixture：5 篇长文**，覆盖 5 个不同 topic_tag：「觅食轨迹与信息素」/「弓背蚁的婚飞夜」/「种内战争——蚂蚁的领地之争」/「工蚁如何育幼？」/「巢内分工的形成机制」，每篇 800-2000 字，含 cover image + ≥ 2 条 citations
- **And** Zod 校验失败示例：删除 fixture 中某必填字段（如 cover.alt）后 `pnpm --filter web build` 报错并指明字段路径
- **And** 至少 1 篇 fixture 长文 `related_species` 引用 Epic 2 的 fixture 物种（建立物种 ↔ 长文交叉数据）

### Story 5.2: 长文动态路由 + 列表页 + SEO/JSON-LD/a11y 全套（FR13 + FR30 + FR32 + FR33 + FR34 长文落地）

As a 用户, I want 访问 `/articles` 看到长文列表（按发布日期 / topic 筛选），点击进入长文阅读页，每页有完整 SEO + 高 a11y, So that 我能舒适地阅读、搜索引擎能正确索引、所有用户都能访问。

**Acceptance Criteria:**

- **Given** Story 5.1 完成（5 篇长文 fixture）**When** 访问 `/articles` **Then** 列表页渲染：顶部 topic_tags 筛选 chip 组（点击切换显示）+ 长文卡网格（封面 + 标题 + 描述 + topic 标签 + 阅读时长 + 发布日期），按 publish_date 倒序，可通过 chip 过滤
- **And** 访问 `/articles/[slug]` 渲染长文阅读页：max-w-prose 排版（720px 主内容，~36 中文字符/行，符合中文呼吸感 line-height）；H1 标题 / cover image 顶部 / 正文 Markdown 渲染（h2/h3/p/ul/ol/blockquote/img/code 全部样式化）/ 底部 citations 列表 + topic_tags chip + 发布日期与阅读时长
- **And** 用 Story 1.5 `BaseLayout` 包裹，传入 `title={article.title}` / `description={article.description}` / `ogImage={article.cover.src}`
- **And** 用 Story 1.6 `JsonLd` 组件输出 schema.org `Article`（含 headline / image / datePublished / author 站主信息 / description / citation 数组）
- **And** 所有 `<img>` 必填 `alt`（来自 schema cover.alt 与正文 Markdown 强制 alt）；装饰图标 `aria-hidden="true"` + 文字冗余（FR34）
- **And** Header 主导航增加 "科普长文" 入口指向 `/articles`
- **And** 对 5 篇 fixture 长文跑 Lighthouse desktop，a11y 分数全部 ≥ 90
- **And** 用 https://validator.schema.org 验证 JsonLd 输出无错误（手动 sanity check 一次记入完成笔记）
- **And** Markdown 中的 `<img>` 缺失 alt 属性时构建报错（自定义 remark plugin 校验）

### Story 5.3: Quiz 题库数据 + Quiz 组件（FR14 + UX-DR10）

As a 科普轨用户, I want 在物种页 / 长文页底部看到与该主题相关的 Quiz 题，答完即时反馈对错与解释, So that 我能验证学习效果并立即获得知识反馈。

**Acceptance Criteria:**

- **Given** Story 5.1 / 5.2 完成 **When** 站主在 `web/src/data/quiz-questions.json` 定义题目 **Then** Zod schema 校验通过；schema 位置 `web/src/data/schemas/quiz.ts`
- **And** 题目结构（数组）：每题 `{ id: string, question: string, options: string[](2-5), correct_index: number, explanation: string, topic_tag: string, difficulty: 1-3, related_to?: { species_slug?: string, article_slug?: string } }`
- **And** Fixture：12 道题，覆盖 5 个 topic_tag（每 topic ≥ 2 道）+ 部分关联 fixture 物种 / 长文
- **And** Quiz 组件 `<Quiz topicTag={...} count={5}>` 渲染：题卡（题号 + 题目 + 选项 radio button 列表 + "提交" 按钮）；用户选择后点提交即时显示对错（绿色对 / 红色错，且文字标 "✓ 正确" / "✗ 错误"，FR34 不依赖颜色）+ 解释展开 + "下一题" 按钮
- **And** Quiz 组件接受 `count` 参数（默认 5），按 topic_tag 从题库随机抽取，使用 client-side seedrandom 保证同一 session 同 topic 抽题一致
- **And** Quiz 嵌入位置：长文页底部（`topicTag={article.topic_tags[0]}`）+ 物种页底部（`topicTag` 取自该物种 schema 新增可选字段 `quiz_topic?: string`，未填则不渲染）
- **And** 答题进度存 `sessionStorage`（key: `quiz_progress_{topicTag}`），刷新不丢失；切换页面/Topic 重置
- **And** 全键盘可达：Tab focus 选项 → Space/Enter 选中 → Tab 到提交按钮 → Enter 提交，焦点环可见
- **And** Story 2.1 species schema 扩展：新增可选字段 `quiz_topic?: string`（值需在 topic_tags 白名单），fixture 物种回填示例（如 *Camponotus nicobarensis* → "觅食"）

### Story 5.4: 徽章系统——答对 N 题颁发可截图徽章（FR15 + UX-DR10 part）

As a 科普轨用户, I want 答对一定题目后看到徽章弹窗，可截图保存分享, So that 我有正向反馈、社交分享动力，且不需要登录账号。

**Acceptance Criteria:**

- **Given** Story 5.3 Quiz 组件完成 **When** 用户在某 topic Quiz 中答对全部 5 道（或自定义阈值，session 内累计） **Then** 弹出徽章 modal：显示 SVG 徽章图（蚂蚁图案 + topic 中文名 + "学者徽章" 字样 + 当日日期）+ "保存图片" 引导（Cmd+Shift+4 / Win+Shift+S 截图）+ "继续探索"按钮关闭弹窗
- **And** 徽章设计：`web/public/badges/{topic_tag}.svg` 静态资源 5 张（每 topic 一张），含 topic 主题色（觅食 mantis / 婚飞 vermillion / 种内冲突 blood / 育幼 earth / 信息素 warm-gray）
- **And** **无后端持久化**：徽章状态仅存 `sessionStorage`（key: `badges_earned`，值为 topic_tag 数组），刷新页面重置；不写 localStorage（v1 明确，避免 PII / 用户跟踪）
- **And** 徽章 modal 用 shadcn `Dialog`，全键盘可达：Esc 关闭，Tab 循环聚焦
- **And** 徽章弹窗内不含外部分享按钮（避免引入第三方 SDK，FR29）；仅截图引导
- **And** 用户重复答对同一 topic：徽章不重复弹出（session 内）
- **And** 徽章 modal 视觉示意符合 UX 规范：圆形 SVG 徽章 240×240，深色背景 modal，徽章居中，文字白色

### Story 5.5: 物种 ↔ 长文双向跳转闭环（FR16）

As a 科普轨用户, I want 在物种页底部看到相关长文，在长文页底部看到相关物种与相关长文, So that 我能在物种与行为研究之间无缝跨越探索。

**Acceptance Criteria:**

- **Given** Story 3.5 物种页 "相关长文" 区 + Story 5.1 长文 schema `related_species` / `related_articles` 字段完成 **When** 用户在物种页点击 "相关长文" 区某长文卡 **Then** 跳 `/articles/{slug}` 长文阅读页，由 Story 5.2 渲染
- **And** 长文页底部新增 "相关物种" 区：从 article schema `related_species` 数组渲染 SpeciesCard 网格（最多 4 张），点击跳 `/species/{slug}`
- **And** 长文页底部新增 "相关长文" 区：从 article schema `related_articles` 数组渲染长文卡（最多 3 张），点击跳 `/articles/{slug}`
- **And** Story 3.5 物种页 "相关长文" 区数据源切换：除原 species.related_articles 字段外，自动反向查询所有 article.related_species 包含该物种 slug 的长文（合并去重，最多 3 张）—— 提升交叉发现率
- **And** 入侵种物种页：仍显示 "相关长文" 区（行为研究允许聚合入侵种主题），FR7 闭环只屏蔽饲养相关 UI
- **And** 双向链接全键盘可达，焦点环可见
- **And** 端到端手测脚本：物种 A → 长文 X（A 在 X.related_species）→ 长文 X 底部相关物种 A → 物种 A → 长文 Y（Y 在 X.related_articles）；全程闭环可达
- **And** 至少 1 篇 fixture 长文与 1 个 fixture 物种建立双向交叉，端到端可测

---

## Epic 6: AI 推理 Mock 服务 — Stories

### Story 6.1: FastAPI 骨架 + 配置 + 结构化日志 + Sentry + Fixture 加载

As a 站主, I want 一个手搓的 FastAPI minimal 服务骨架，含 Pydantic 配置 / JSON 日志 / Sentry / 静态 fixture 加载工具, So that 后续端点可立即接入这套基础设施。

**Acceptance Criteria:**

- **Given** Story 1.1 完成（`ai/` 子目录有 pyproject.toml） **When** 在 `ai/` 执行 `uv sync && uv run uvicorn app.main:app --reload` **Then** 服务启动在 :8000，访问 `/healthz` 返 `{"status":"ok","version":"0.1.0"}`
- **And** 依赖（pyproject.toml）：`fastapi` / `uvicorn[standard]` / `pydantic` / `pydantic-settings` / `python-json-logger` / `sentry-sdk[fastapi]`
- **And** Feature-based 目录结构：`app/main.py` / `app/core/{config,logging,exceptions}.py` / `app/api/v1/__init__.py` / `app/ai/{fixtures,loaders}.py` / `app/schemas/common.py`
- **And** `app/core/config.py` 用 pydantic-settings BaseSettings：`SENTRY_DSN` / `ENV (development|production)` / `CORS_ORIGINS`(默认 [])  / `RATE_LIMIT_PER_MIN=10` / `RATE_LIMIT_PER_DAY=50` / `ALLOWED_REFERRERS`(默认空数组)
- **And** `app/core/logging.py` 用 python-json-logger：所有日志 JSON 格式输出 stdout，含 `timestamp` / `level` / `msg` / 自定义 `extra`（含 `request_id`）
- **And** `app/main.py` Sentry init：`sentry_sdk.init(dsn=settings.SENTRY_DSN, environment=settings.ENV, traces_sample_rate=0.0)`，DSN 空时不 init 不报错
- **And** `app/ai/loaders.py` 提供 `load_fixture(name: str) -> dict`：从 `app/ai/fixtures/{name}.json` 加载 JSON，文件不存在 raise FileNotFoundError
- **And** `app/schemas/common.py` 定义 `BaseAIResponse`：含 `request_id` (str UUID) / `model_version` (str) / `timestamp` (datetime ISO UTC) / `extra` (dict)，所有端点响应 model 须继承 —— 落实 FR24
- **And** `ai/Makefile` 或 README 提供命令：`uv run uvicorn app.main:app --reload` / `uv run pytest`

### Story 6.2: /ai/v1/identify 端点（FR21 + FR24 + FR41）

As a 用户/前端, I want POST `/ai/v1/identify` 上传图片获 Top-3 候选属, So that 我能体验 AI 物种识别功能。

**Acceptance Criteria:**

- **Given** Story 6.1 完成 **When** POST `multipart/form-data` 到 `/ai/v1/identify`，含 `image` 文件字段 **Then** 响应 200 含：`candidates`（Top-3 数组，每条 `genus` / `confidence` / `chinese_name`）+ `request_id` + `model_version` + `timestamp` + `extra`
- **And** 端点位置 `app/api/v1/identify.py`，路由前缀 `/ai/v1`
- **And** Pydantic 响应 model `IdentifyResponse` 继承 `BaseAIResponse`
- **And** Mock 数据：从 `app/ai/fixtures/identify.json` 加载（FR41，公开 git tracked），包含 3-5 组候选预设结果，根据图片 hash（MD5）取模选择，**相同图片返回相同结果**（确定性 mock）
- **And** `model_version="mock-0.1.0"`，`timestamp` ISO UTC，`request_id` UUID4
- **And** 图片大小限制 5MB，超出返 413 + `{"error":"file_too_large"}`
- **And** 不接受非 `image/*` MIME 类型，返 415 + `{"error":"unsupported_media_type"}`
- **And** 端到端测试：pytest 用 httpx TestClient 上传一张测试图片，断言响应结构与公共字段 4 项均存在
- **And** 此端点测试覆盖率 ≥ 70%（NFR Maintainability）

### Story 6.3: /ai/v1/count 端点（FR22 + FR24 + FR41）

As a 用户/前端, I want POST `/ai/v1/count` 上传图片获蚂蚁数量与标注框, So that 我能体验 AI 数量统计功能。

**Acceptance Criteria:**

- **Given** Story 6.1 完成 **When** POST `multipart/form-data` 到 `/ai/v1/count` **Then** 响应 200 含：`count: int` + `boxes: 数组`（每框 `x` / `y` / `w` / `h` / `confidence`）+ `request_id` + `model_version` + `timestamp` + `extra`
- **And** 端点位置 `app/api/v1/count.py`
- **And** Pydantic 响应 model `CountResponse` 继承 `BaseAIResponse`
- **And** Mock 数据：从 `app/ai/fixtures/count.json` 加载（FR41 git tracked），预设 5-10 组数量+标注框结果，按图片 hash 取模（确定性）
- **And** `boxes` 数组每框含 `x: int (px), y: int (px), w: int (px), h: int (px), confidence: float (0-1)`
- **And** 同图片大小（5MB）/ MIME（image/*）限制（与 Story 6.2 一致），用共享中间件或工具函数（避免代码重复）
- **And** 端到端测试覆盖：pytest 上传测试图，断言响应结构 + 公共字段 + boxes 结构

### Story 6.4: 限流 + Referrer + CORS + 永不 5xx（FR25 + FR26 + NFR Security + NFR Reliability）

As a 服务运维者, I want AI 服务对超限 IP 返 429、对非本站 Referrer 返 403、对所有未捕获异常返结构化 4xx/5xx（永不让 5xx 暴露内部）, So that 服务安全可控且 mock 永远稳定。

**Acceptance Criteria:**

- **Given** Story 6.1-6.3 完成 **When** 单 IP 在 1 分钟内请求 > 10 次 **Then** 第 11 次返 429 + `Retry-After` header（值为剩余秒数到下一分钟）+ JSON body `{"error":"rate_limit_exceeded","scope":"per_minute"}`
- **And** 单 IP 在 24 小时内请求 > 50 次返 429 + `Retry-After`（剩余秒数到次日 0:00 UTC）+ `{"error":"rate_limit_exceeded","scope":"per_day"}`
- **And** 限流实现：`app/core/rate_limit.py` 用内存字典（v1 单实例，Architecture 已声明无 Redis），TTL 自动清理过期 IP 计数
- **And** Referrer 中间件：检查 `request.headers["referer"]`，若 host 不在 `settings.ALLOWED_REFERRERS` 返 403 + `{"error":"forbidden_referrer"}`；GET `/healthz` / GET `/docs` / GET `/openapi.json` 豁免（公开访问）
- **And** `ALLOWED_REFERRERS` 通过环境变量配置（逗号分隔），生产环境必填非空
- **And** CORS 中间件：允许 `settings.CORS_ORIGINS`（生产指向 web Vercel 子域），允许 `GET/POST`，credentials false
- **And** 全局异常处理（FastAPI exception_handler）：捕获所有未捕获 `Exception`，返 500 + `{"error":"internal_error","request_id": ...}`，Sentry 必须捕获原异常；500 响应**不暴露 stack trace**（NFR Security "不暴露内部信息"）
- **And** NFR Reliability "AI mock 永不 5xx"：`/ai/v1/*` 端点业务逻辑用 try/except 兜底，业务错误（fixture 加载失败 / 图片解析失败 / hash 计算异常）返 422 + 友好 error 字段而非 500
- **And** 限流 / Referrer / 异常路径 pytest 覆盖：模拟超限请求断言 429 + Retry-After / 模拟错误 Referrer 断言 403 / 触发异常路径断言 422 而非 500

### Story 6.5: OpenAPI 3.0 spec git tracked + /docs 人类可读文档（FR39 + FR40）

As a 站主与开发者, I want OpenAPI 3.0 spec 文件存在于 git 仓库（单一真源），且 `/docs` 路径提供人类可读 API 文档, So that API 契约可版本化、外部调用者可查阅。

**Acceptance Criteria:**

- **Given** Story 6.2 + 6.3 完成 **When** 执行 `ai/scripts/export_openapi.py` **Then** 生成 `ai/openapi.yaml` 含全部端点定义、Pydantic schema、限流说明
- **And** `ai/scripts/export_openapi.py` 调用 FastAPI `app.openapi()` 输出 yaml，作为构建期 / 手动命令
- **And** `openapi.yaml` git tracked（非 .gitignore），每次端点变更需重新生成（README 提示站主）
- **And** CI 步骤：GitHub Actions 跑 `ai/scripts/export_openapi.py`，对比 git 中 `openapi.yaml`，不一致 fail（提醒站主提交更新）—— 落实 NFR Maintainability "OpenAPI spec 单一真源"
- **And** `/docs` 路径：FastAPI 默认 Swagger UI（开发环境）+ ReDoc 替代（生产环境，更好可读性），通过环境变量切换；GET 请求 Referrer 中间件豁免（Story 6.4 已配置）
- **And** `/openapi.json` 公开（路由豁免 Referrer 检查）
- **And** 端点描述：每个端点 docstring 详细描述请求 / 响应 / 限流 / 错误码，体现于 OpenAPI 文档
- **And** `README.md` "API 文档" 段落链接 `/docs` URL（Railway 部署后由 Story 6.6 填充实际 URL）

### Story 6.6: Railway 部署 + 环境变量 + Sentry 后端接入

As a 站主, I want AI 服务部署到 Railway 平台子域，环境变量配置完整、Sentry 错误监控生效, So that 服务上线可观测且与 web 前端打通。

**Acceptance Criteria:**

- **Given** Story 6.1-6.5 完成 **When** 在 Railway 创建新项目，连接仓库 `ai/` 子目录 **Then** push 到 main 自动构建部署，使用 `Procfile` 启动方案（单行 `web: uvicorn app.main:app --host 0.0.0.0 --port $PORT`）
- **And** Railway 环境变量配置完整：`SENTRY_DSN`（必填）/ `ENV=production` / `CORS_ORIGINS=https://<web-vercel-url>` / `ALLOWED_REFERRERS=https://<web-vercel-url>` / `RATE_LIMIT_PER_MIN=10` / `RATE_LIMIT_PER_DAY=50`
- **And** 部署成功后 Railway 子域 `/healthz` 返 200，`/docs` 可访问
- **And** `README.md` "Deployments" 段落更新 ai 子域 URL（占位由 Story 1.8 留下）
- **And** web 前端 `.env.example` 增加 `PUBLIC_AI_API_BASE` 指向 ai Railway 子域，Vercel 环境变量同步配置
- **And** 后端 Sentry 接入验证：故意触发一次异常（dev 环境），Sentry dashboard 收到事件含 `request_id` 字段（验证一次后删除测试代码）
- **And** GitHub Actions CI 增加 ai 子目录步骤：`uv sync && uv run pytest && uv run python scripts/export_openapi.py` 与 git diff openapi.yaml 校验

### Story 6.7: 前端 AI 整套——AiUploader + AiDemoBanner + 两个 AI 页面 + 免责文案（UX-DR11 + UX-DR12 + FR23 + FR27）

As a 用户, I want 在 `/ai/identify` 与 `/ai/count` 上传图片体验 AI 演示，全程顶部 sticky 黄横条提醒"演示模式"+ 结果页底注 + 免责声明, So that 我清楚这是 mock 不是生产 AI、且交互流畅可靠。

**Acceptance Criteria:**

- **Given** Story 1.5 BaseLayout + Story 6.6 后端部署完成 **When** 用户访问 `/ai/identify` 或 `/ai/count` **Then** 页面顶部紧贴 Header 渲染 `AiDemoBanner`：sticky 36px 高、`yellow-400` 背景、深色字、内容 "⚠ 演示模式 · 本页 AI 结果由静态 fixture 生成，非真实推理。详情见 [免责说明]"，**仅这两个路由显示**，其他页面隐藏
- **And** AiDemoBanner 不可关闭（v1 简化），`role="note"`，`aria-label="演示模式提示"`
- **And** `AiUploader` 组件 `<AiUploader endpoint={...} onResult={...}>`：dropzone 区（拖拽 + 点击选择，桌面端优先）+ 文件预览缩略图 + "开始识别" / "开始计数" 按钮
- **And** 上传中显示 skeleton loading **强制最少 2-3s**（即使后端响应更快也保留最少 2s 模拟，UX-DR11 约束，强化"演示感"非真实推理）
- **And** 错误处理：网络错误 / 413 / 415 / 429 / 403 用 shadcn Toast 提示（不阻塞页面），中文友好文案（如 429 → "请求过于频繁，请 [N] 秒后重试"，N 来自 Retry-After header）
- **And** `/ai/identify` 结果页：显示 Top-3 候选属（每条：候选名 + 中文名 + confidence 进度条），结果页底部 FR27 免责文案 + 公共字段 `request_id`（debug 用，small 字号灰字）
- **And** `/ai/count` 结果页：显示 `count` 大数字 + 标注框 SVG 叠加在原图（boxes 渲染为半透明矩形 + confidence 标注），底部同样 FR27 免责文案
- **And** FR27 免责文案标准化（`web/src/components/ai/AiDisclaimer.astro`）："本页 AI 推理结果由静态 fixture 生成，仅供产品演示与教学用途，不代表真实物种识别准确度。请勿用于学术、商业或法律决策。"
- **And** Header 主导航增加 "AI 演示" 入口指向 `/ai/identify`
- **And** 全键盘可达：Tab focus dropzone → 上传按钮 → 结果区，焦点环可见；dropzone 必须支持键盘选择（label + input file 模式）
- **And** 客户端通过 `import.meta.env.PUBLIC_AI_API_BASE` 调 `fetch(api+"/ai/v1/identify", { method: "POST", body: formData, credentials: "omit" })`
- **And** Lighthouse a11y ≥ 90 for `/ai/identify` 与 `/ai/count`

---

## Epic 7: 内容运维与质量门禁 — Stories

### Story 7.1: 入侵种清单维护流程 + 季度审核 + 1 周同步（FR38）

As a 站主, I want 入侵种清单作为单一数据源、季度审核流程清晰、更新后 1 周内全站同步, So that 入侵种警示 100% 准确，无遗漏与误报。

**Acceptance Criteria:**

- **Given** Epic 2 完成（species schema 含 `is_invasive` 字段） **When** 站主季度审核 **Then** `web/src/data/invasive-species.json` 作为单一数据源，每条含 `latin_name` / `chinese_name` / `legal_basis`（法律依据）/ `source_url` / `added_date` / `last_reviewed_date`
- **And** Species schema 双向校验（构建期）：`is_invasive=true` 物种的 `latin_name` 必须出现在 invasive-species.json，否则构建报错；invasive-species.json 中每条 `latin_name` 必须存在对应 species collection 物种页（保证警示触发链完整）
- **And** 季度审核流程文档：`docs/operations/quarterly-invasive-review-sop.md` 含 SOP（数据源 / 审核步骤 / 更新时机 / 1 周同步窗口说明）
- **And** "1 周内全站同步"：因为静态构建，PR 合并入 main 后 Vercel 自动部署 ≤ 5 分钟生效；流程上 1 周指 PR 提交到合并的最长容忍延迟
- **And** 站主每季度提交一次 PR：`docs/operations/quarterly-invasive-review-{year}Q{n}.md` 记录本次审核（新增/移除/无变化），含审核日期与依据
- **And** **NFR Content Quality "入侵警示触发率 = 100%" 验收**：手测脚本 `docs/operations/invasive-trigger-test.md`——访问全部 invasive-species.json 列出的物种页，确认 InvasiveBanner + InvasiveBadge 渲染、饲养相关 UI 全部隐藏（FR7 闭环）
- **And** v1 fixture：invasive-species.json 至少 3 条数据，覆盖红火蚁 / 阿根廷蚁 / 小火蚁

### Story 7.2: 全站 Performance 门禁达标（NFR Performance 7 项）

As a 用户, I want 全站达 Lighthouse Perf ≥ 85 / LCP < 2.5s / INP < 200ms / CLS < 0.1 / JS bundle ≤ 100KB gzip / 单图 ≤ 200KB / AI mock < 800ms, So that 我访问任意页面体验流畅。

**Acceptance Criteria:**

- **Given** 全部 Epic 1-6 完成 **When** 跑 Lighthouse desktop on 6 类典型页面（首页 / 物种页 / 物种页入侵种 / 长文页 / 婚飞日历 / `/ai/identify`） **Then** Performance 分数全部 ≥ 85
- **And** LCP（Largest Contentful Paint）全部页面 < 2.5s（Lighthouse 实测中位数）
- **And** INP（Interaction to Next Paint）/ FID < 200ms
- **And** CLS（Cumulative Layout Shift）< 0.1
- **And** `pnpm --filter web build` 后初始 JS bundle 总大小 ≤ 100KB gzip（用 vite-plugin-bundle-visualizer 或 Astro 默认输出验证）
- **And** 所有图片资源 ≤ 200KB：构建期 lint `web/src/scripts/check-image-size.ts` 扫描 `web/public/` 与 `web/src/content/`，超出报错
- **And** AI mock 接口 P95 < 800ms：用 Story 6.6 部署后跑 `hey -n 100 -c 10 https://<ai-url>/ai/v1/identify`，记录 P50/P95，写入 `docs/operations/perf-benchmark-{date}.md`
- **And** Lighthouse CI 阈值已在 Story 1.8 配置 Perf ≥ 85，本 Story 验证全站达标 + 修复未达标项
- **And** 修复行动 backlog（如有未达标）：图片懒加载 / 字体 subset / 关键 CSS 内联 / React island 按需 hydration / Astro static-first 复检
- **And** 验证 NFR-P6 图片优化全套生效：`astro:assets`（Story 1.2 已启用）实际产出 WebP/AVIF + srcset，对 6 类典型页面 Network 面板抽查图片格式与多尺寸 srcset 加载，记录于 `docs/operations/perf-benchmark-{date}.md`

### Story 7.3: 全站 Accessibility 门禁达标 + 全图 alt + 不依赖颜色（FR33 + FR34 + NFR a11y 5 项）

As a 残障用户与所有用户, I want 全站达 Lighthouse a11y ≥ 90 / WCAG 2.1 AA 核心 / 全键盘可达 / 色彩对比 ≥ 4.5:1 / 关键信息不依赖颜色, So that 任何用户都能完整使用所有功能。

**Acceptance Criteria:**

- **Given** 全部 Epic 1-6 完成 **When** 跑 Lighthouse a11y on 8 类典型页面 **Then** a11y 分数全部 ≥ 90
- **And** WCAG 2.1 AA 核心条款手测覆盖：1.1.1 Non-text Content / 1.3.1 Info and Relationships / 1.4.3 Contrast / 2.1.1 Keyboard / 2.4.7 Focus Visible / 4.1.2 Name, Role, Value
- **And** 全键盘可达验收：从首页 Tab 顺序遍历 → 物种页 → 双层文案 Tab → Quiz → AI uploader → 婚飞日历，全程无键盘陷阱、所有交互可达，每页焦点环可见
- **And** 色彩对比 ≥ 4.5:1：用 axe DevTools 扫描全站典型页面（含 dark mode），记录所有违规并修复（特别注意 dark 下 vermillion / mantis 文字 vs 背景）
- **And** **不依赖颜色（FR34）整站验收清单**：DifficultyRating 文字标签 / InvasiveBadge 文字 / Quiz 对错 ✓✗ 文字 / 来源 badge 文字 / 月份点阵 + 月份文字双重传达 / 视觉对比图配数字标注，逐项核查
- **And** 全图 alt：grep 全站 `<img>` 与 Astro Image 组件确认 100% 有 `alt`（构建期 remark plugin 已守护 Markdown，需复检自建组件如 SpeciesHero / 装备清单输出页 / 徽章 modal 等）
- **And** axe-core 跑 6 类典型页面：`pnpm --filter web exec axe http://localhost:4321/...` 或 Playwright + axe，结果记入 `docs/operations/a11y-audit-{date}.md`
- **And** 修复行动优先级：违反 WCAG AA 核心 = 阻塞上线 / Lighthouse a11y < 90 = 阻塞上线 / 其他 = P1 修复

### Story 7.4: 全站 Security 门禁 + PII / 第三方 SDK 上线前回扫（FR29 + NFR Security 6 项）

As a 用户与隐私关注者, I want 全站不收集 PII / cookie 仅技术必要 / AI 限流生效 / HTTPS+HSTS / 不暴露内部信息 / OWASP Top 10 基础, So that 我访问站点不被追踪、数据安全。

**Acceptance Criteria:**

- **Given** 全部 Epic 1-6 完成 **When** 上线前 Security 回扫 **Then** 整仓 grep 验证：无 GA / GTM / 友盟 / 百度统计 / Mixpanel / Amplitude / Hotjar / Clarity 等 SDK 引入；package.json 与 pyproject.toml 依赖审计通过
- **And** Cookie 审计：浏览器 DevTools Network 面板访问全站典型页面，确认 cookie 仅 `mf_province`（婚飞日历省份）+ Vercel 平台技术 cookie，无任何身份/会话/广告/分析 cookie
- **And** HTTPS + HSTS：Vercel + Railway 平台默认提供，验证 `https://<web-url>` 与 `https://<ai-url>` 自动 HTTPS，HSTS header 存在（`curl -I` 验证）
- **And** AI 限流 + Referrer 端到端验证：从 curl 直接打 ai 端点（无 Referrer）→ 期望 403；连续打 11 次/分钟 → 期望第 11 次 429 + Retry-After
- **And** 不暴露内部信息：故意触发服务器异常（如 invalid JSON），响应 body 不含 stack trace / 文件路径 / 内部错误细节；Sentry 端捕获完整信息
- **And** OWASP Top 10 基础检查：A01 Broken Access Control（仅 ai 端点 = Referrer 检查 ✓）/ A02 Crypto（HTTPS only ✓）/ A03 Injection（无 SQL/ORM，仅静态 JSON 与 Markdown，input 仅 multipart 文件 → MIME 检查 ✓）/ A05 Misconfig（CORS 严格白名单 ✓）/ A06 Vulnerable Components（`pnpm audit` + `uv lock` 依赖审计 ≥ 0 critical）/ A07 Auth（v1 无 auth, N/A）/ A09 Logging（结构化 JSON + Sentry ✓）
- **And** 审计记入 `docs/operations/security-audit-{date}.md`：审计日期 / 检查项清单 / 通过状态 / 修复项

### Story 7.5: 全站 Content Quality 验收 + FR28 内容追溯回扫（FR28 + NFR Content Quality 5 项）

As a 用户与学术使用者, I want 物种核心参数错误率=0 / 入侵警示触发率=100% / 图片来源可追溯 / 学术引用可溯源 / 婚飞数据须标注 source, So that 我可信赖站点内容。

**Acceptance Criteria:**

- **Given** 全部 Epic 1-6 完成 **When** 内容质量回扫 **Then** 全部 fixture 物种核心参数（中文名 / 学名 / 分类树 / 婚飞月份 / 难度）由站主对照 ≥ 1 个权威源（《中国蚂蚁名录》/ AntWeb / AntWiki）人工核对，错误率 = 0
- **And** 入侵警示触发率 100%：复用 Story 7.1 的手测脚本，对全部 invasive-species.json 列表逐条验证物种页 InvasiveBanner + InvasiveBadge + 饲养 UI 隐藏
- **And** 图片来源可追溯（FR28）：grep 全站物种 / 长文 schema 的 `cover.source` / `images[].source` 字段，无空值；每张图来源可在物种页"图片来源"折叠区或长文页 citations 找到
- **And** 学术引用可溯源（FR28）：每物种 schema citations ≥ 1 条 / 每长文 schema citations ≥ 2 条；引用文字+url 完整，url 实际可访问（手测一遍）
- **And** 婚飞数据须标注 source：`mating-flight.json` 全部条目 `source` 字段非空（Zod schema 已守护）；前端 Story 4.2 婚飞日历结果显示 source 已实现
- **And** 内容质量审计记入 `docs/operations/content-quality-audit-{date}.md`：每项检查通过 / 修复 + 站主签字
- **And** "物种核心参数错误率 = 0" v1 实施定义：以站主审核签字为准，未来若用户反馈发现错误为 P0 修复

### Story 7.6: 单测覆盖率 ≥ 70% 全栈 + Reliability / Maintainability 收尾（NFR Maintainability 6 项 + NFR Reliability 4 项）

As a 站主与未来维护者, I want 前后端单测覆盖率 ≥ 70% / 结构化 JSON 日志 / Sentry / GitHub Actions CI/CD / OpenAPI 单一真源 / 不引入 K8s, So that 项目可长期维护、问题可观测、上线流程闭环。

**Acceptance Criteria:**

- **Given** 全部 Epic 1-6 完成 **When** 跑 `pnpm --filter web exec vitest --coverage` 与 `cd ai && uv run pytest --cov` **Then** 前端覆盖率 ≥ 70%（行覆盖率），后端覆盖率 ≥ 70%
- **And** CI 集成：覆盖率门禁加入 GitHub Actions（前后端各一），低于阈值 fail
- **And** 测试盲点优先补：Quiz 答题逻辑 / 装备清单生成规则 / 婚飞日历 cookie + URL 同步 / AI 限流 / Referrer 中间件 / Zod schema 校验失败路径
- **And** 结构化 JSON 日志验收：后端 Story 6.1 已实现 python-json-logger；前端 dev 用 console.log，prod 构建剥离（vite define `__PROD__: true`）
- **And** Sentry 前后端验证：Story 1.8 + 6.6 已接入；本 Story 验证 dashboard 可见前后端事件流、release 标签关联 git commit hash
- **And** GitHub Actions CI/CD 验收：完整 workflow 跑通 lint + typecheck + test + Lighthouse CI + axe a11y + OpenAPI 校验 + 部署，PR 上失败阻塞 merge
- **And** OpenAPI spec 单一真源（Story 6.5 已实现）+ CI 校验通过
- **And** 不引入 K8s / Kafka / Service Mesh 验证：grep 全仓 `kind: Deployment` / `Kafka` / `Istio` / `Linkerd` 等关键字 0 命中（守护 Architecture 显式不做清单）
- **And** **NFR Reliability 验收**：站点可用性 ≥ 99% 月（Vercel + Railway 平台 SLA 即满足，无需自建监控，写入 docs/operations/reliability-baseline.md）/ 人工修复 ≤ 24h（v1 由站主承诺，README 记录联系方式）/ AI mock 永不 5xx（跑 50 次随机请求验证 0 个 5xx）/ 数据格式构建期校验（全部 schema Story 已实现）

### Story 7.7: 上线 Smoke Test + Production Checklist + 公开发布

As a 站主, I want 上线前完成 smoke test + production checklist，确认 6 MUST + 2 SHOULD 全覆盖、所有质量门禁通过, So that 我可放心公开发布 v1。

**Acceptance Criteria:**

- **Given** Story 7.1-7.6 全部完成 **When** 跑 production checklist **Then** **6 MUST 全部 ✓**：物种页双层文案 + 入侵种警示闭环 + 婚飞日历 + 装备清单生成器 + AI 演示（identify+count）+ 行为科普长文 ≥ 5 篇
- **And** **2 SHOULD 全部 ✓**：Quiz 互动 + 中国分布地图
- **And** 上线 smoke test 脚本（`docs/operations/smoke-test-v1.md`）：手测 5 个 User Journey（饲养轨新手 / 科普轨学习者 / 入侵种警示触发 / AI 演示体验 / 站主内容更新），每个走完整路径并记录通过 / 异常
- **And** Production checklist：Vercel / Railway 平台子域可访问 + 所有页面 SEO meta 正确 + sitemap.xml 可访问 + robots.txt 含 `Disallow: /api/*` + AI 服务 `/healthz` 200 + Sentry 接入验证 + Lighthouse CI 全绿
- **And** 公开发布前最后回扫：grep 仓库无 TODO / FIXME / XXX 阻塞上线项；README 完整含项目简介 / 部署链接 / 维护说明 / 法律声明 / 数据来源
- **And** v1 公开发布：站主决定发布日期，记录于 `docs/operations/v1-launch-{date}.md`（含 6 MUST + 2 SHOULD 验收记录、Lighthouse 截图、Sentry 接入截图、所有 NFR 检查清单）
- **And** **显式声明 v1 不做（COULD + Phase 2 范围）**：移动端适配 / Anti-Patterns 标本馆 / 季节性自动适配 / 装备清单 PDF 导出 / 流量分析 / 自定义域名 / 大陆访问优化 / 用户账号系统，记入 `docs/operations/v1-out-of-scope.md`，避免上线后用户反馈被误判为 bug
