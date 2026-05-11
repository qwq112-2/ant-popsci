# 入侵警示触发率手测脚本（Story 7.1 / NFR Content Quality）

## 目标

每季度审核或上线前，验证 `invasive-species.json` 中**每条**入侵种的物种页都正确触发"入侵警示完整闭环"——FR6 + FR7 + UX-DR1 + UX-DR2 全部生效，触发率 100%。

## 测试步骤

对 `web/src/data/invasive-species.json` 中**每个** `latin_name`，构造物种页 URL `https://<host>/species/<slug>` 后访问并核对以下清单：

### A. 入侵警示渲染（应可见）

- [ ] 顶部全宽 **InvasiveBanner**（红色，"⚠ 此物种为入侵物种 · 法律禁止饲养..."）
- [ ] 物种 zh_name 标题旁的 **InvasiveBadge**（红色 chip，"入侵种"）
- [ ] 法律依据 / 举报渠道（external_resources）

### B. 饲养相关 UI（应隐藏 / 不渲染）

- [ ] 左侧 sticky 锚点导航**无** "饲养参数" 项
- [ ] 左侧 sticky 锚点导航**无** "新手陷阱" 项
- [ ] 主内容区**无** §饲养参数 section
- [ ] 主内容区**无** §新手陷阱 section
- [ ] §相关工具区**不渲染**（无"婚飞月份"+"装备清单"两按钮）
- [ ] §形态识别 — 体型对比图 size_comparison **不渲染**（FR7 反向守护）

### C. 内容追溯（FR28）

- [ ] 底部"图片来源 / 学术引用"折叠区可展开
- [ ] 学术引用 ≥ 1 条且含 url 的可点击访问

### D. 跨页守护

- [ ] 装备清单 `/tools/equipment?species=<slug>` 应返回入侵种警示卡（拒绝生成）
- [ ] 婚飞日历不应有该入侵种卡（schema 守护：入侵种禁填 keeping_params 即无 mating_flight_months）

## v1 fixture 测试目标

| latin_name | slug | 目标 URL |
|---|---|---|
| Solenopsis invicta | solenopsis-invicta | /species/solenopsis-invicta |
| Linepithema humile | linepithema-humile | /species/linepithema-humile |
| Wasmannia auropunctata | wasmannia-auropunctata | /species/wasmannia-auropunctata |

## 通过标准

3 物种 × 上述 A+B+C+D 全勾 → 入侵警示触发率 100%，验收通过。
任意 1 项不通过 → P0 修复，不可上线。
