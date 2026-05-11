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

_v1.1 占位；Story 1.8（web → Vercel）与 Story 6.6（ai → Railway）完成后填充实际 URL。_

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
