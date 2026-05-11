# v1 显式不做（Phase 2 范围）— Story 7.7 / 站主与用户预期对齐

## 目的

公开发布前明确 v1 **不做**的功能清单，避免上线后用户反馈被误判为 bug；这些项已在 PRD / Architecture / UX 显式留底为 Phase 2+ 范围。

## v1 不做清单

### 1. 移动端适配 / 响应式优化（Phase 2）
- v1 仅桌面优先（≥ 1024px 视口）— 项目 memory 留底
- 移动端访问可能出现：触摸目标过小、文字过窄、横滚、Lighthouse mobile 评分未达标
- Phase 2 计划：完整移动断点 + 触摸目标 ≥ 44×44 + 移动 Lighthouse a11y ≥ 90

### 2. Anti-Patterns 标本馆
- "常见错误饲养方式 / 错误识别" 反向科普库
- v1 仅有正向"新手陷阱"列表（物种页字段）；Anti-Patterns 主页 + 卡片库 留 Phase 2

### 3. 季节性自动适配
- 婚飞日历按当前季节自动高亮"本月物种"
- v1 仅手动选月份；自动 detect 用户时区 + 适配留 Phase 2

### 4. 装备清单 PDF 导出
- 当前为截图友好输出页（Cmd+Shift+4 / Win+Shift+S）
- PDF 一键导出（含价格 + 多语言版） 留 Phase 2

### 5. 流量分析 / 数据看板
- v1 不接入 GA / Mixpanel / 任何分析 SDK（NFR Security 守护）
- Phase 2 若需要将用 Plausible / Umami self-hosted

### 6. 自定义域名
- v1 用 Vercel 默认子域 `<project>.vercel.app` + Railway 默认子域
- Phase 2 配自有域名 + Cloudflare DNS

### 7. 大陆访问优化
- v1 部署在 Vercel + Railway 全球 edge，不专门为大陆 ICP 备案做镜像
- Phase 2 若大陆访问占主要 traffic 考虑 七牛 / 腾讯云镜像

### 8. 用户账号系统
- v1 完全无登录 / 用户态（cookie 仅 mf_province 业务存储）
- Phase 2 如需"我的收藏 / 我的徽章 / 物种笔记"再考虑

### 9. AI 真实推理
- v1 仅 mock（fixture + MD5 取模），明确标注"演示模式"
- Phase 2/3 接入真实 vision 模型（需 GPU 后端、训练数据、专业标注）

### 10. UGC（用户生成内容）
- 用户上传物种照片 / 评论 / 论坛
- v1 完全静态站，无任何 UGC；Phase 3+ 才考虑

## 用户反馈分类指引

| 用户反馈类型 | v1 处理 |
|---|---|
| "手机上看不清/横滚" | 移动适配 Phase 2，回复"v1 桌面优先" |
| "AI 识别不准" | 演示模式说明，回复"v1 是 mock 推理" |
| "想看错误饲养例子" | Anti-Patterns Phase 2，加入 backlog |
| "希望加省份" | 婚飞日历数据更新，按"季度审核"流程处理 |
| "想登录收藏" | Phase 2/3，加入 backlog |
| 物种数据错误 | **P0 修复**（NFR Content Quality 错误率 = 0） |
| 入侵警示未触发 | **P0 修复**（NFR Content Quality 触发率 = 100%） |
| AI 服务 5xx | **P0 修复**（NFR Reliability "永不 5xx"） |

## 引用源
- PRD §"显式不做（Won't Have）" 段
- Architecture §"显式不引入" 段
- UX §"v1 桌面优先（Phase 2 移动适配）" 段
- 项目 memory `feedback_v1_desktop_only.md`
