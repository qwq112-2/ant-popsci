# Accessibility 验收审计（Story 7.3 / FR33+FR34 + NFR a11y 5 项）

> 站主使用：上线前复制为 `a11y-audit-{YYYY-MM-DD}.md` 并填实测数据。

## 测试日期：____ / 测试人：____ / 站点版本（git hash）：____

## 5 项门禁

| # | 项目 | 阈值 | 实测 | 状态 |
|---|---|---|---|---|
| 1 | Lighthouse a11y | ≥ 90（8 类典型页面全部） | | |
| 2 | WCAG 2.1 AA 核心 | 6 条款手测全过 | | |
| 3 | 全键盘可达 | 无键盘陷阱 + 焦点环全程可见 | | |
| 4 | 色彩对比 | ≥ 4.5:1（含 dark mode） | | |
| 5 | 不依赖颜色（FR34） | 7 项检查清单全过 | | |

## 8 类典型页面 Lighthouse a11y

| 页面 | URL | a11y 分 |
|---|---|---|
| 首页 | / | |
| 物种页 | /species/camponotus-nicobarensis | |
| 物种页入侵种 | /species/solenopsis-invicta | |
| 长文页 | /articles/foraging-trails-pheromones | |
| 长文列表 | /articles | |
| 婚飞日历 | /tools/mating-flight | |
| 装备清单 | /tools/equipment | |
| AI 识别 | /ai/identify | |

## WCAG 2.1 AA 核心条款

- [ ] 1.1.1 Non-text Content — 全图 alt 100%（grep `<img` 与 Astro Image，构建期 remark plugin 已守护 markdown）
- [ ] 1.3.1 Info and Relationships — 标题层级正确 / `<table>` 用 `<thead>` `<tbody>` / 表单 label-for
- [ ] 1.4.3 Contrast — axe DevTools 扫描全站，违规 = 0
- [ ] 2.1.1 Keyboard — Tab 走完 5 个 user journey 无键盘陷阱
- [ ] 2.4.7 Focus Visible — 全程焦点环可见（vermillion-700 outline）
- [ ] 4.1.2 Name, Role, Value — 自定义组件含 aria-label / role / state

## FR34 不依赖颜色 7 项整站清单

- [ ] DifficultyRating — 数字 + 文字标签（"难度 3 / 5"）
- [ ] InvasiveBadge — 文字（"入侵种"）
- [ ] Quiz 对错反馈 — ✓ 正确 / ✗ 错误 文字（不仅依赖绿/红）
- [ ] 来源 badge — 文字（"原创 / 授权 / CC / 公有"）
- [ ] 婚飞月份 — 月份点阵 + 月份文字双重传达
- [ ] 视觉对比图 — 配数字标注（mm）
- [ ] AI uploader — error 用 role=alert 文字（不仅红色 div）

## 全键盘 5 个 User Journey 检测

1. **饲养轨**：首页 → 物种 → 婚飞日历 → 装备清单 → 输出页（全 Tab 可达）
2. **科普轨**：首页 → 长文列表 → 长文 → Quiz → 徽章 modal（modal Esc 关闭）
3. **入侵种警示**：搜索 "红火蚁" → 物种页（banner 可读屏访问）
4. **AI 演示**：AI 识别页 → dropzone（label/input file 键盘选）→ 提交 → 结果
5. **跨页跳转**：物种页 → 婚飞日历高亮 → 返回 → 装备清单

## axe-core 扫描记录

```bash
# 安装 axe CLI（一次性）
pnpm dlx @axe-core/cli http://localhost:4321/ > docs/operations/axe-output.json

# 抽 6 类典型页面跑一遍
for url in / /species/camponotus-nicobarensis /articles/foraging-trails-pheromones /tools/mating-flight /tools/equipment /ai/identify; do
  pnpm dlx @axe-core/cli "http://localhost:4321$url"
done
```

## 修复优先级

- 🔴 WCAG AA 核心违规 = **阻塞上线**
- 🔴 Lighthouse a11y < 90 = **阻塞上线**
- 🟡 其他 = P1 修复（72h 内）

## 通过判定

- ✅ 5 项门禁全过 + 8 类页面 a11y ≥ 90 + 7 项 FR34 全勾 + 5 个 journey 键盘可达 → 验收通过
- ❌ 任一阻塞项不通过 → 修复后重测
