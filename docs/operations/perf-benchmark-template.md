# Performance 验收 Benchmark（Story 7.2 / NFR Performance 7 项）

> 站主使用：每次重大变更或上线前复制此文件为 `perf-benchmark-{YYYY-MM-DD}.md`，跑一遍并填入实测数据。

## 测试日期：____ / 测试人：____ / 站点版本（git hash）：____

## 7 项门禁

| # | 项目 | 阈值 | 实测 | 状态 |
|---|---|---|---|---|
| 1 | Lighthouse Perf | ≥ 85 | | |
| 2 | LCP | < 2.5s | | |
| 3 | INP / FID | < 200ms | | |
| 4 | CLS | < 0.1 | | |
| 5 | 初始 JS bundle (gzip) | ≤ 100KB | | |
| 6 | 单图大小 | ≤ 200KB | (`pnpm --filter web check:image-size`) | |
| 7 | AI mock P95 延迟 | < 800ms | | |

## 6 类典型页面 Lighthouse Desktop 跑一遍

| 页面 | URL | Perf | LCP | INP | CLS |
|---|---|---|---|---|---|
| 首页 | / | | | | |
| 物种页 | /species/camponotus-nicobarensis | | | | |
| 物种页（入侵种） | /species/solenopsis-invicta | | | | |
| 长文页 | /articles/foraging-trails-pheromones | | | | |
| 婚飞日历 | /tools/mating-flight | | | | |
| AI 识别 | /ai/identify | | | | |

## 操作命令

```bash
# 1. 单图大小门禁
pnpm --filter web check:image-size

# 2. JS bundle 大小（手测）
pnpm --filter web build
ls -lh web/dist/_astro/*.js | sort -k5 -hr | head -10
gzip -l web/dist/_astro/*.js | sort -k2 -nr | head

# 3. Lighthouse CI（已配 lighthouserc.cjs，CI 自动跑）
pnpm dlx @lhci/cli autorun

# 4. AI mock P95 延迟（部署后跑）
hey -n 100 -c 10 -m POST -D tests/sample.png \
  -H 'Referer: https://<web-vercel-url>' \
  https://<ai-railway-url>/ai/v1/identify | tail -10

# 5. 验证 astro:assets 产 WebP/AVIF + srcset：
#    访问任意物种页 → DevTools Network 面板筛 image → 抽查 srcset 与格式
```

## NFR-P6 图片优化生效记录

- [ ] DevTools 抽查 6 类典型页面的图片，确认浏览器加载 WebP/AVIF（fall back: PNG/JPG）
- [ ] 抽查 `<img>` 元素含 srcset 多尺寸候选

## 不达标修复 backlog

(填写当 Perf < 85 / LCP > 2.5s / 等不达标时的修复行动)

| 项目 | 问题描述 | 修复方案 | 状态 |
|---|---|---|---|
| | | | |

## 通过判定

- ✅ 7 项门禁全过 + 6 类页面全过 → Perf 验收通过，可上线
- ❌ 任一不达标 → 阻塞上线，按修复 backlog 处理
