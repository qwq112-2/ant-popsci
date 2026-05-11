# 蚂蚁科普网站（ant-popsci）

面向中文蚁迷的工具优先 Web 平台，目标是**让中文蚁迷第一次能在一个站点完成「识—养—查—逛」的全链路**。双轨结构（科普轨 / 饲养轨）+ AI 入口预留（v1 mock）。

详见 [`PROJECT_BRIEF.md`](./PROJECT_BRIEF.md) 与 [`docs/planning-artifacts/prd.md`](./docs/planning-artifacts/prd.md)。

## 本地开发

前置工具：Node ≥ 22.12（用 nvm/Volta 管），Python ≥ 3.13（uv 自动管），pnpm（推荐 corepack 启用），uv ≥ 0.4。

```bash
# 1. 前端（Astro v6）
pnpm install
pnpm --filter web dev      # http://localhost:4321

# 2. 后端 AI 服务（FastAPI，Story 6.1 起开始落地）
cd ai
uv sync                    # v1.1 仅 pyproject.toml 占位，无业务依赖
```

类型检查：

```bash
pnpm --filter web exec tsc --noEmit
```

## 目录结构

```
ant-popsci/
├── README.md                 # 本文件
├── .gitignore
├── pnpm-workspace.yaml       # 仅 web/ 用 pnpm（ai/ 用 uv）
├── docs/
│   ├── planning-artifacts/   # PRD / Architecture / UX / Epics / IR Report
│   └── implementation-artifacts/  # Story 文件 + sprint-status.yaml
├── web/                      # 前端（Astro v6 + 后续 Tailwind 4 + shadcn）
└── ai/                       # AI 推理服务（FastAPI，Story 6.1 起）
```

完整目录树详见 [`docs/planning-artifacts/architecture.md`](./docs/planning-artifacts/architecture.md) §"目录结构"。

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
3. Framework Preset：Astro（自动识别，因 `vercel.json` 已配）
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

## API 文档

_v1.1 占位；Story 6.5 完成 OpenAPI 3.0 spec 与 `/docs` 后填充。_

## 项目状态

- **当前阶段：** Epic 1 实施中（Story 1.1 完成 → review）
- **范围进度：** Sprint Status 见 [`docs/implementation-artifacts/sprint-status.yaml`](./docs/implementation-artifacts/sprint-status.yaml)
- **执行节奏：** Epic 1 → 2 → 3/4/5/6（可并行）→ 7

## 法律声明

- 物种数据 / 图片来源遵循 PRD §Domain-Specific Requirements §2 内容版权 SOP（站主原创 / 已授权 / CC 或 PD 三类）
- 入侵物种警示遵循中国农业农村部公布清单，季度审核
- v1 不收集 PII，不引入做用户画像的第三方 SDK
