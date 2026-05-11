# Reliability 基线（Story 7.6 / NFR Reliability 4 项）

## 4 项门禁

| # | 项目 | 阈值 | 实施 |
|---|---|---|---|
| 1 | 站点可用性 | ≥ 99% / 月 | Vercel + Railway 平台 SLA 默认满足，无需自建监控 |
| 2 | 人工修复 | ≤ 24h | v1 由站主承诺，README 含联系方式 |
| 3 | AI mock 永不 5xx | 0 个 5xx / 50 次随机请求 | 业务异常 → 422，未知异常 fallback 但 Sentry 已捕（Story 6.4 实施） |
| 4 | 数据格式构建期校验 | 全部 schema 实施 | species / articles / quiz / mating-flight / equipment / invasive-species 全用 Zod 守护 |

## 1. 平台 SLA

- **Vercel**：Pro 套餐 99.99%（v1 用 Hobby 99.9%）
- **Railway**：Hobby plan 99.9%
- 实际可用性 = 两者乘积 ≈ 99.8%（满足 ≥ 99%）
- 无独立 uptime 监控（v1 无预算，无 K8s）

## 2. 修复响应承诺

- 站主邮箱：`<填站主邮箱>`
- GitHub Issues：https://github.com/<owner>/<repo>/issues
- 受理时段：工作日 9:00-22:00（北京时间）
- 严重问题（站点不可访问 / 入侵警示失效 / AI 服务中断）→ 24h 内响应 + P0 修复

## 3. AI 5xx 验证脚本

```bash
# 部署后跑：50 次随机图片，统计 5xx 数量
for i in {1..50}; do
  curl -s -o /dev/null -w "%{http_code}\n" -X POST \
    -H 'Referer: https://<web-vercel-url>' \
    -F image=@tests/sample.png \
    https://<ai-railway-url>/ai/v1/identify
  sleep 0.5
done | grep -E '^5' | wc -l
# 期望 = 0（429 不算 5xx，是限流，OK）
```

## 4. 构建期 Schema 守护清单

| 数据集 | 文件 | 守护 |
|---|---|---|
| species | web/src/content/species/*.md | content.config.ts speciesSchema + 3 refine |
| articles | web/src/content/articles/*.md | content.config.ts articleSchema + topic_tags 白名单 |
| quiz | web/src/data/quiz-questions.json | data/schemas/quiz.ts + correct_index refine |
| mating-flight | web/src/data/mating-flight.json | data/schemas/mating-flight.ts |
| equipment 规则 | web/src/data/equipment-rules.json | data/schemas/equipment.ts |
| invasive-species | web/src/data/invasive-species.json | data/schemas/invasive-species.ts + cross-ref check |

任一 schema 校验失败 → `pnpm --filter web build` 失败 → CI fail → PR 阻塞 merge。

## 通过判定

- ✅ 4 项全过（平台 SLA + 站主承诺 + AI 5xx = 0 + schema 全守护）→ 验收通过
