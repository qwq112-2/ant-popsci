# 入侵种清单季度审核 SOP（Story 7.1 / FR38）

## 目标

确保 `web/src/data/invasive-species.json` 作为入侵种警示的**单一数据源**，季度审核流程清晰、更新后 1 周内全站同步、入侵警示触发率 100%、无遗漏与误报。

## 数据源

| 文件 | 说明 |
|---|---|
| `web/src/data/invasive-species.json` | 入侵种唯一清单（latin_name / chinese_name / legal_basis / source_url / added_date / last_reviewed_date） |
| `web/src/content/species/<slug>.md` | 物种页 markdown，`is_invasive: true` 物种必须在清单内 |
| `web/scripts/check-invasive-cross-ref.ts` | 构建期双向校验（prebuild 自动跑），任意违反 → build fail |

## 季度审核步骤（每年 4 次：3 月底 / 6 月底 / 9 月底 / 12 月底）

1. **核对官方源**（按重要性顺序）：
   - 农业农村部《国家重点管理外来入侵物种名录》最新公告
   - 国家市场监管总局《进境植物检疫性有害生物名录》
   - IUCN 全球入侵物种数据库（GISD）"100 worst" 清单
   - CDC / 各省级生态环境厅 / 海关总署近期公告
2. **对照检查现有清单**：
   - 每条 `latin_name` 是否仍在官方名录？
   - `legal_basis` 引用是否过时（如新公告替代）？
   - `source_url` 是否仍可访问？
   - 更新 `last_reviewed_date` 字段为本次审核日期
3. **新增入侵种**：
   - 在 `invasive-species.json` 末尾追加条目
   - 在 `web/src/content/species/<slug>.md` 创建对应物种页（`is_invasive: true`，禁填 keeping_params 与 size_comparison — schema refine 自动守护）
   - 物种页至少包含：morphology / images / dual_layer / external_resources（举报渠道）/ citations（法律依据）
4. **移除已不在名录的物种**（罕见）：
   - 从 `invasive-species.json` 删除条目
   - 物种页改 `is_invasive: false` 并补全 keeping_params（如未来恢复饲养可能性），或直接删除物种页
5. **构建验证**：
   - 本地跑 `pnpm --filter web check:invasive` 确认双向校验通过
   - 本地跑 `pnpm --filter web build` 确认 build 通过
6. **手测验证**（NFR Content Quality "入侵警示触发率 = 100%"）：
   - 参照 `docs/operations/invasive-trigger-test.md` 跑一遍
7. **提交季度审核记录**：
   - 创建 `docs/operations/quarterly-invasive-review-{YYYY}Q{N}.md`，记录本次审核日期、检查项、新增/移除/无变化
   - PR 合并到 main → Vercel 自动部署 ≤ 5 分钟生效

## "1 周同步窗口" 含义

因为站点是静态构建，PR 合并入 main 后 Vercel 自动部署完成时间通常 ≤ 5 分钟。"1 周内全站同步"是流程上的最长容忍延迟（PR 提交到合并），即官方名录变化后站主**最迟在 7 个自然日内**完成 PR 合并。

## 失误情况处理

| 场景 | 处理 |
|---|---|
| Build fail（cross-ref 校验报错） | 按报错信息修：清单与物种页二选一对齐 |
| 入侵警示未触发（用户反馈） | P0 优先级，立即排查 schema / clear cache / dev server 重启；查 invasive-trigger-test.md |
| 误报为入侵种（站主自查） | 季度审核移除 + 改 species 页 `is_invasive: false` 并补 keeping_params |

## 相关文件

- `web/src/data/invasive-species.json` — 单一数据源
- `web/src/data/schemas/invasive-species.ts` — Zod schema
- `web/src/data/invasive-species.ts` — 入口 + 构建期校验
- `web/scripts/check-invasive-cross-ref.ts` — 跨 collection 双向校验
- `docs/operations/invasive-trigger-test.md` — 手测脚本
- `docs/operations/quarterly-invasive-review-{YYYY}Q{N}.md` — 季度审核记录
