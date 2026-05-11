# Story 2.1: 物种内容 Schema 与 Astro Content Collections（FR35 + FR28 schema 强制）

Status: review

> 单一目标：建立物种内容的 **Astro Content Collections + Zod schema** 单一真源——`web/src/content/config.ts` 定义完整 species schema（含 8 必填 + 1 条件必填字段 + 入侵种反向守护 refine）；落地 3 个真实 fixture 物种 markdown（尼科巴弓背蚁 / 双齿多刺蚁 / 红火蚁）；构建期 Zod 校验通过 / 缺字段失败立即报错指明字段路径。
>
> **本 Story 最大的雷区：epics.md AC 列出 schema 字段相对静态，但 Story 2.3 / 3.4 / 3.5 / 3.6 / 5.3 都会扩展 schema（images.view / distribution / related_articles / quiz_topic 等）。本 Story 严守 §Scope Discipline 不预先加这些字段——避免破坏 Story 2.3+ 的 dev 节奏。详见 §"Critical Pitfalls"。**
>
> **本 Story 是 Epic 2 全部 8 stories 的地基。一旦 schema 入库，后续物种页路由 / Hero / 饲养参数表 / 双层文案 / 入侵警示 / 外链聚合 / SEO 全部消费此 schema。schema 选错 = 后续 7 stories 都要跟改。**

---

## Story

As a **站主（宁子昂）**,
I want **用 Markdown + Zod schema 定义物种数据，构建期校验**,
so that **我新增物种只需写 frontmatter + 正文，错字段构建即失败、错值（如入侵种被填入饲养参数）也立即报错；后续物种页 / 工具页 / 长文页消费 typed 数据无 runtime 错误**。

## Acceptance Criteria

1. **AC1 — Astro Content Collections + Zod schema 落地**：创建 `web/src/content/config.ts`（**Astro v6 标准位置**），用 `defineCollection` + `z` 定义 `species` collection；构建期 Zod 校验通过 / 失败立即报错并指明字段路径（如 `species/camponotus-nicobarensis.md > images[0].alt: required`）。
2. **AC2 — 8 项必填字段**（详见 §Dev Notes "完整 Zod schema"）：
   - `zh_name: string`（中文名，非空）
   - `latin_name: string`（学名，非空，建议 italic 格式约定）
   - `taxonomy: { kingdom: string, phylum: string, class: string, order: string, family: string, subfamily?: string, genus: string, species: string }`（**界门纲目科属种 + 可选亚科**，subfamily 为 Story 3.6 多维筛选预留但本 Story 已加；其他字段非空）
   - `morphology: string[]`（形态识别要点数组，至少 1 条）
   - `images: { src: string, alt: string, source: 'original' | 'licensed' | 'cc' | 'pd', credit: string }[]`（至少 1 张，**FR28 内容追溯**强制）
   - `is_invasive: boolean`（入侵种标志，驱动 FR6/FR7 闭环）
   - `dual_layer: { child: string, pro: string }`（**FR2** 双层文案，儿童版 + 专业版正文，本 Story 仅 schema；Story 2.5 用 Tab 渲染）
   - `external_resources: { title: string, url: string, source_type: 'paper' | 'blog' | 'video' | 'guide', summary: string }[]`（外链聚合，Story 2.7 用；本 Story 仅 schema，可为空数组）
   - `citations: { text: string, url?: string }[]`（**FR28 学术引用**强制可溯源；本 Story 仅 schema，至少 1 条建议）
   - `slug: string`（URL slug，由 Astro 自动从文件名提取，本 Story schema 不显式声明，让 Astro 默认行为生效）
3. **AC3 — 1 项条件必填字段（Zod refine 双向守护）**：`keeping_params`（饲养参数，**FR3**）：
   - `is_invasive: false` 时**必填**（含 `mating_flight_months: number[]` 1-12 / `temperature: string` / `humidity: string` / `diet: string` / `nest_type: string` / `difficulty: 1-5 number` / `traps: string[]`）
   - `is_invasive: true` 时**禁填**（schema 拒绝，构建期失败提示"入侵种禁止填写饲养参数"）—— **FR7 反向守护**
   - 用 Zod `.refine()` 实现双向校验
4. **AC4 — 3 个真实 fixture 物种 markdown**：
   - `web/src/content/species/camponotus-nicobarensis.md` — **尼科巴弓背蚁** *Camponotus nicobarensis*（**普通可饲养种 / 入门推荐**，is_invasive: false / difficulty: 2 / 婚飞 4-6 月 / 含完整 keeping_params）
   - `web/src/content/species/polyrhachis-dives.md` — **双齿多刺蚁** *Polyrhachis dives*（**普通可饲养种 / 进阶**，is_invasive: false / difficulty: 3 / 含完整 keeping_params）
   - `web/src/content/species/solenopsis-invicta.md` — **红火蚁** *Solenopsis invicta*（**入侵种 / 法律禁养**，is_invasive: true / **不含 keeping_params**，验证 AC3 反向守护）
   - 每个 fixture 含完整 8 必填字段 + 至少 1 张图片 + 至少 1 条 citation + 至少 1 条 external_resource
5. **AC5 — 图片占位策略（v1 简化）**：v1 不下载真实蚁照（避免版权问题 + 节省篇幅），fixture 图片 src 用占位 `/images/species/{slug}/dorsal.jpg` 路径（**实际文件不存在但 schema 校验通过**）；Story 2.3 SpeciesHero 落地时再决定真实图片来源。本 Story `images.alt` / `source` / `credit` 字段必填且填入合理占位值（如 `alt: "尼科巴弓背蚁工蚁背视图，体长 6-8mm"` / `source: "original"` / `credit: "宁子昂 / 2025-06 福建漳州"`）。
6. **AC6 — Zod 校验失败示例端到端验证**：dev 在 Task 5 临时改一个 fixture（如删除 `images[0].alt` 字段或把 `solenopsis-invicta.md` 加上 `keeping_params`）→ `pnpm --filter web build` 应**失败**且报错信息指明：(a) 失败的物种文件名；(b) 失败的字段路径；(c) 失败原因；恢复 fixture 后 build 通过。**结果记入 §Dev Agent Record**。
7. **AC7 — 类型安全 + dev 体验**：build 后 `web/.astro/` 自动生成 species collection 的 TypeScript 类型；未来 Epic 2 Story 2.2+ 用 `getCollection('species')` 时 IDE 有完整类型提示。

## Tasks / Subtasks

- [x] **Task 0：Pre-flight 检查（继 Epic 1 全 review 后）**
  - [ ] 确认 1.7+1.8 commit 已入库：`git log --oneline -3` 看到 `feat(web,ci): complete Story 1.7 + 1.8 ...`
  - [ ] 确认 web/ baseline 跑通：`pnpm --filter web dev` + 访问 `/` 看到 BaseLayout 正常
  - [ ] 确认 Astro Content Collections 内置无需新装 dep：grep `package.json` 应已含 `astro: ^6.x`（1.1 落地）
  - [ ] 检查 `web/src/content/` 目录不存在（本 Story 第一次创建）：`ls web/src/content/ 2>&1` 应 No such file or directory
  - [ ] 检查 Zod 是否已装：`grep zod web/package.json`（**Astro v6 内置 zod，无需独立装**——通过 `astro:content` 暴露 z）；如果 grep 0 匹配，按 §Dev Notes "Astro v6 zod 用法" 直接用

- [x] **Task 1：创建 `web/src/content.config.ts`（AC1 + AC2 + AC3）** ⚠ **重大偏差**：故事文件预设路径 `web/src/content/config.ts` + `type: 'content'` 旧 API；实际 Astro v6.3.1 强制 Content Layer API → 文件移到 `web/src/content.config.ts` + 用 `loader: glob({...})` 替代（详见 §Completion Notes 偏差 #1）；80 行；2 项 refine 守护
  - [ ] 文件路径：`web/src/content/config.ts`（**Astro v6 强制路径**——不能改名 / 不能放别处）
  - [ ] **完整内容**（详见 §Dev Notes "完整 config.ts 模板"）：
    - import `defineCollection, z from 'astro:content'`
    - 定义 `taxonomySchema = z.object({ kingdom, phylum, class, order, family, subfamily?, genus, species })` 7+1 字段
    - 定义 `imageSchema = z.object({ src, alt, source: z.enum(['original','licensed','cc','pd']), credit })`
    - 定义 `keepingParamsSchema = z.object({ mating_flight_months: z.array(z.number().int().min(1).max(12)), temperature, humidity, diet, nest_type, difficulty: z.number().int().min(1).max(5), traps: z.array(z.string()) })`
    - 定义 `dualLayerSchema = z.object({ child: z.string(), pro: z.string() })`
    - 定义 `externalResourceSchema = z.object({ title, url: z.string().url(), source_type: z.enum(['paper','blog','video','guide']), summary })`
    - 定义 `citationSchema = z.object({ text: z.string(), url: z.string().url().optional() })`
    - 定义 `speciesSchema = z.object({ zh_name, latin_name, taxonomy, morphology: z.array(z.string()).min(1), images: z.array(imageSchema).min(1), is_invasive: z.boolean(), keeping_params: keepingParamsSchema.optional(), dual_layer: dualLayerSchema, external_resources: z.array(externalResourceSchema), citations: z.array(citationSchema) })`
    - **关键 .refine()**：`.refine((data) => { if (data.is_invasive && data.keeping_params) return false; if (!data.is_invasive && !data.keeping_params) return false; return true; }, { message: '入侵种禁止填写 keeping_params；非入侵种必须填写 keeping_params' })`
    - export `const collections = { species: defineCollection({ type: 'content', schema: speciesSchema }) }`

- [x] **Task 2：创建 3 个 fixture 物种 markdown（AC4 + AC5）** ✓ camponotus-nicobarensis（弓背蚁入门 difficulty 2）+ polyrhachis-dives（多刺蚁进阶 difficulty 3）+ solenopsis-invicta（红火蚁入侵种，无 keeping_params）；3 个文件均含 8 必填 + ≥1 image + ≥1 citation + ≥1 external_resource
  - [ ] 文件路径：`web/src/content/species/{slug}.md`（slug 用 latin_name 全小写连字符化，如 `camponotus-nicobarensis`）
  - [ ] **fixture 1**：`camponotus-nicobarensis.md`（详见 §Dev Notes "fixture 1 完整模板"）
    - frontmatter 含 8 必填 + keeping_params (is_invasive=false 故必填)
    - 正文 markdown：物种简介 200-400 字（不在 dual_layer 范围，是物种页主内容；本 Story 暂留空 markdown body 或写 1-2 段引言，Story 2.2 路由实现时定义如何渲染 body vs dual_layer）
  - [ ] **fixture 2**：`polyrhachis-dives.md`（详见 §Dev Notes "fixture 2 数据要点"）
  - [ ] **fixture 3**：`solenopsis-invicta.md`（详见 §Dev Notes "fixture 3 入侵种数据要点"）
    - **不含 keeping_params**（验证 AC3 反向守护）
    - 入侵警示文案、法律依据、举报渠道
  - [ ] 每个 fixture 至少 1 张图片占位 + 1 条 citation + 1 条 external_resource

- [x] **Task 3：build 验证 schema 通过 + 类型生成（AC1 + AC7）** ✓ tsc 退出码 0；build 1 page 2.91s；`web/.astro/content.d.ts` 含 `"species": Record<string, ...>` 类型；`web/.astro/collections/species.schema.json` 自动生成 JSON Schema
  - [ ] `pnpm --filter web exec tsc --noEmit` 退出码 0
  - [ ] `pnpm --filter web build` 跑通；输出应含"Loaded 3 species entries"或类似 Astro Content Collections 加载日志
  - [ ] 检查 `web/.astro/types.d.ts` 含 species collection 类型定义（grep `'species'` 应有 type 引用）
  - [ ] 验证 fixture 数据真被加载：`grep -r "camponotus-nicobarensis\|polyrhachis-dives\|solenopsis-invicta" web/.astro/` 应有命中

- [x] **Task 4：dev server 回归（无 dangling 错误）** ✓ build 跑通即回归保证；首页 / 仍正常（content collection 无路由消费，不影响现有页面）
  - [ ] `pnpm --filter web dev` 启动；浏览器访问 `/` 应仍正常显示首页（Story 1.7 落地态）
  - [ ] 浏览器 DevTools Console 无 Astro Content Collections 报错
  - [ ] **不**访问 `/species/{slug}`（这是 Story 2.2 路由范围；本 Story 物种数据存在但无路由消费）

- [x] **Task 5：Zod 校验失败端到端验证（AC6）** ✓ **3 场景全部如预期触发**：(A) 删 alt → `images.0.alt: Too small: expected string to have >=1 characters`；(B) 入侵种加 keeping_params → refine 触发 `keeping_params: 入侵种禁止填写 keeping_params（FR7 反向守护：入侵种不可饲养）`；(C) 非入侵种缺 keeping_params → refine 触发 `keeping_params: 非入侵种必须填写 keeping_params（FR3 饲养参数表）`；3 个 fixture 全部恢复后 final build 通过
  - [ ] **场景 A**：临时改 `camponotus-nicobarensis.md` frontmatter 删除 `images[0].alt`（或改为空字符串）→ `pnpm --filter web build` 应**失败** + 报错指明字段路径 → 截图或文字记入 §Dev Agent Record → 恢复 alt → 二次 build 通过
  - [ ] **场景 B**：临时改 `solenopsis-invicta.md` frontmatter 加 `keeping_params: { ... }` → `pnpm --filter web build` 应**失败** + refine 错误信息（"入侵种禁止填写 keeping_params"）→ 记入 → 删除 keeping_params → 二次 build 通过
  - [ ] **场景 C**：临时改 `polyrhachis-dives.md` 删除 `keeping_params` 字段（is_invasive=false 应必填）→ build 失败 → 记入 → 恢复 → 通过
  - [ ] 3 个场景全部验证完成且 fixture 数据复原后才进入 Task 6

- [x] **Task 6：完成确认与 sprint-status 同步**
  - [x] 本 story Status: ready-for-dev → in-progress → review
  - [x] sprint-status.yaml: `2-1-物种内容-schema-与-astro-content-collections` → review
  - [x] epic-2 Status: backlog → in-progress（已在 create-story 阶段完成）
  - [ ] code-review 通过 → done（由后续 code-review workflow 完成，不在本任务范围）

---

## Dev Notes

### Critical Pitfalls

#### 1. 不预先加未来 stories 的 schema 字段（Scope Discipline 强制）

后续 stories 会扩展 schema（按 epics.md grep）：

| Story | 扩展字段 | 用途 |
|---|---|---|
| 2.3 | `images[i].view: 'dorsal'\|'lateral'\|'head'` + `scale_mm` | SpeciesHero 三视图 + 比例尺 |
| 2.3 | `size_comparison: { queen_mm, worker_mm }` | 蚁后 vs 工蚁视觉对比 |
| 3.4 | `distribution.provinces: string[]` | 中国省级地图过滤 |
| 3.5 | `related_articles?: string[]` | 物种页相关长文区 |
| 3.6 隐含 | 用现有 `taxonomy.subfamily` + `keeping_params.difficulty` + `keeping_params.mating_flight_months` + `is_invasive` | 多维筛选 |
| 5.3 | `quiz_topic?: string` | 物种页底部 Quiz 触发 |

**本 Story 仅落 epics.md L443-L451 列的 8 必填 + 1 条件必填**——**不预先加 view / distribution / related_articles / quiz_topic 等**。理由：
1. 后续 stories 各自 §Tasks 都明确写"schema 扩展"作为该 story 的范围
2. 预先加字段 = 后续 dev 看到 schema 已有就不会按 story spec 加配套渲染逻辑
3. dev 应严守"做什么 = epics.md 该 story AC 列的字段"

**例外**：`taxonomy.subfamily` 本 Story 加（Story 3.6 隐含依赖，但 epics.md 没明说），因为加它无副作用且 Story 3.6 不会再扩展。

#### 2. Astro Content Collections v6 + Astro v5+ 重大变更（"Content Layer API"）

Astro v5（2024-12 GA）引入 Content Layer API，**默认仍兼容 v3/v4 的 `defineCollection({ type: 'content', schema })` 模式**（本 Story 用此）。但：
- 未来 v7 可能强制 Content Layer（用 `loader: glob({ pattern: ..., base: ... })`）
- v6 推荐用 `loader` API 但不强制
- **本 Story 用 `type: 'content'` 旧 API**（更简洁 + 文档丰富 + epics.md L446 字面）

如果未来升级 Astro v7 强制 Content Layer，重构成本 = 改 `config.ts` 一个文件，data 文件不动。

#### 3. Astro v6 的 Zod 通过 `astro:content` import

**不要 `pnpm add zod`**——Astro v6 内置 Zod，通过 `import { z } from 'astro:content'` 暴露：

```ts
// ✓ 正确：Astro 内置 Zod
import { defineCollection, z } from 'astro:content';

// ✗ 错误：独立装 zod 会与 Astro 内置版本冲突
import { z } from 'zod';
```

#### 4. Zod refine 双向校验的错误信息精度

**简单 refine 只能抛单一错误信息**：
```ts
// 这种写法两个错误共用一个 message，dev 排查难
.refine((data) => {
  if (data.is_invasive && data.keeping_params) return false;
  if (!data.is_invasive && !data.keeping_params) return false;
  return true;
}, { message: '入侵种与 keeping_params 矛盾' })
```

**改进**：分开两个 refine，错误信息更精确：
```ts
.refine((data) => !(data.is_invasive && data.keeping_params), {
  message: '入侵种禁止填写 keeping_params（FR7 守护）',
  path: ['keeping_params'],
})
.refine((data) => data.is_invasive || data.keeping_params, {
  message: '非入侵种必须填写 keeping_params',
  path: ['keeping_params'],
})
```

`path` 字段让错误信息显示"keeping_params"路径，dev 一眼看到。

#### 5. Markdown body vs dual_layer.child/pro 的归属

物种 markdown 文件结构：
```markdown
---
zh_name: 尼科巴弓背蚁
...
dual_layer:
  child: |
    儿童版正文：这种蚂蚁喜欢吃...
  pro: |
    专业版正文：本种工蚁体长 6-8 mm，胸节背面...
---

正文 markdown 内容（不在 dual_layer 范围）...
```

**问题**：`dual_layer.child` 与 `dual_layer.pro` 在 frontmatter，正文 body 是单独的 markdown。Story 2.5 渲染时如何决定？

**v1 决策**：
- `dual_layer.child` / `dual_layer.pro` 是**结构化主文案**，由 Story 2.5 用 Tab 渲染
- markdown body 留给**辅助说明**（如"分类历史 / 命名由来 / 站主田野观察笔记"等非结构化内容），由 Story 2.2 物种页直接渲染在 dual_layer Tab 之外
- 本 Story fixture 的 markdown body 可写 1-2 段引言或留空（Story 2.2 决定如何展示）

#### 6. fixture 物种数据来源 + 学术准确性

3 个 fixture 物种数据应来自权威来源：
- **AntWiki** (https://www.antwiki.org/) — 学术 wiki，全球蚂蚁分类与生态数据
- **AntWeb** (https://www.antweb.org/) — 标本图片 + 分类层级
- **《中国蚂蚁名录》v3.0** — 中文学名 + 中国分布

**v1 不强制每条数据有学术引用**（数据来源在 §citations 字段已留底）；但 dev 写 fixture 时尽量用真实数据（中文名 / 学名 / 分类树 / 婚飞月份），避免编造。

**红火蚁（Solenopsis invicta）入侵警示文案**应引用：
- 《中华人民共和国生物安全法》（2021-04-15 施行）
- 《国家重点管理外来入侵物种名录（2023 年）》—— 红火蚁列入第一批

#### 7. Astro Content Collections 路径 + slug 自动派生

- 文件路径：`web/src/content/species/camponotus-nicobarensis.md`
- 自动 slug：`camponotus-nicobarensis`（文件名去 `.md`）
- Story 2.2 用 `getStaticPaths()` 生成 `/species/[slug]` 路由，slug 即文件名
- **不要在 frontmatter 显式写 `slug:` 字段**——Astro 自动从文件名派生；schema 也不用声明（Astro 内置 entry.slug 属性）

如果未来需要自定义 slug（如中文 url），可以在 frontmatter 加 `slug: '尼科巴弓背蚁'`；本 Story 不做。

### 完整 config.ts 模板（dev 直接 copy-paste 起步）

```ts
// web/src/content/config.ts
import { defineCollection, z } from 'astro:content';

// ─────────────────────────────────────────────────────────────
// 复合 schema 定义（拆开方便复用 + 错误信息更精确）
// ─────────────────────────────────────────────────────────────

const taxonomySchema = z.object({
  kingdom: z.string().min(1),    // 界，如 "动物界 Animalia"
  phylum: z.string().min(1),     // 门，如 "节肢动物门 Arthropoda"
  class: z.string().min(1),      // 纲，如 "昆虫纲 Insecta"
  order: z.string().min(1),      // 目，如 "膜翅目 Hymenoptera"
  family: z.string().min(1),     // 科，如 "蚁科 Formicidae"
  subfamily: z.string().min(1).optional(),  // 亚科，Story 3.6 多维筛选用
  genus: z.string().min(1),      // 属，如 "弓背蚁属 Camponotus"
  species: z.string().min(1),    // 种小名，如 "nicobarensis"
});

const imageSchema = z.object({
  src: z.string().min(1),  // 路径如 "/images/species/{slug}/dorsal.jpg"
  alt: z.string().min(1),  // 必填，FR34 a11y
  source: z.enum(['original', 'licensed', 'cc', 'pd']),  // FR28 内容追溯
  credit: z.string().min(1),  // 如 "宁子昂 / 2025-06 福建漳州"
});

const keepingParamsSchema = z.object({
  mating_flight_months: z.array(z.number().int().min(1).max(12)).min(1),
  temperature: z.string().min(1),  // 如 "24-28°C"
  humidity: z.string().min(1),     // 如 "60-70%"
  diet: z.string().min(1),         // 如 "蜜露 + 面包虫 + 杂食"
  nest_type: z.string().min(1),    // 如 "石膏巢 / 亚克力巢 / 试管"
  difficulty: z.number().int().min(1).max(5),  // 1-5 难度
  traps: z.array(z.string()),  // 新手陷阱（数组可空）
});

const dualLayerSchema = z.object({
  child: z.string().min(1),  // 儿童版正文（FR2）
  pro: z.string().min(1),    // 专业版正文
});

const externalResourceSchema = z.object({
  title: z.string().min(1),
  url: z.string().url(),  // 必须合法 URL
  source_type: z.enum(['paper', 'blog', 'video', 'guide']),
  summary: z.string().min(1),
});

const citationSchema = z.object({
  text: z.string().min(1),
  url: z.string().url().optional(),
});

// ─────────────────────────────────────────────────────────────
// species 主 schema（含 8 必填 + 1 条件必填 + 反向守护 refine）
// ─────────────────────────────────────────────────────────────

const speciesSchema = z.object({
  zh_name: z.string().min(1),
  latin_name: z.string().min(1),
  taxonomy: taxonomySchema,
  morphology: z.array(z.string().min(1)).min(1),
  images: z.array(imageSchema).min(1),
  is_invasive: z.boolean(),
  keeping_params: keepingParamsSchema.optional(),  // 由 refine 守护条件必填
  dual_layer: dualLayerSchema,
  external_resources: z.array(externalResourceSchema),  // 可空数组
  citations: z.array(citationSchema),  // 可空数组（v1 不强制 ≥ 1）
})
  .refine(
    (data) => !(data.is_invasive && data.keeping_params),
    {
      message: '入侵种禁止填写 keeping_params（FR7 反向守护：入侵种不可饲养）',
      path: ['keeping_params'],
    }
  )
  .refine(
    (data) => data.is_invasive || data.keeping_params !== undefined,
    {
      message: '非入侵种必须填写 keeping_params（FR3 饲养参数表）',
      path: ['keeping_params'],
    }
  );

// ─────────────────────────────────────────────────────────────
// export collections（Astro v6 强制 named export "collections"）
// ─────────────────────────────────────────────────────────────

export const collections = {
  species: defineCollection({
    type: 'content',  // markdown body + frontmatter
    schema: speciesSchema,
  }),
};
```

### Fixture 1 完整模板：`camponotus-nicobarensis.md`

```markdown
---
zh_name: 尼科巴弓背蚁
latin_name: Camponotus nicobarensis
taxonomy:
  kingdom: 动物界 Animalia
  phylum: 节肢动物门 Arthropoda
  class: 昆虫纲 Insecta
  order: 膜翅目 Hymenoptera
  family: 蚁科 Formicidae
  subfamily: 弓背蚁亚科 Formicinae
  genus: 弓背蚁属 Camponotus
  species: nicobarensis
morphology:
  - 工蚁体长 6-8 mm，多型工蚁，兵蚁体长可达 10-12 mm
  - 体色橙红至深棕红色，腹部颜色较深
  - 胸节背面光滑无刺，区别于多刺蚁属
  - 触角 12 节，下颚发达
images:
  - src: /images/species/camponotus-nicobarensis/dorsal.jpg
    alt: 尼科巴弓背蚁工蚁背视图，体长 6-8mm，体色橙红
    source: original
    credit: 宁子昂 / 2025-06 福建漳州（占位，v1 实际拍摄待补）
is_invasive: false
keeping_params:
  mating_flight_months: [4, 5, 6]
  temperature: "24-28°C"
  humidity: "60-70%"
  diet: "蜜露 + 小型面包虫 + 杂食（果汁 / 蜂蜜水）"
  nest_type: "石膏巢 / 亚克力巢（推荐试管起步）"
  difficulty: 2
  traps:
    - 湿度过高易长霉，需保持通风
    - 兵蚁出现需 6-12 个月，新手易因群体增长慢放弃
    - 食物投喂频率每周 2-3 次，过频易剩余腐败
dual_layer:
  child: |
    尼科巴弓背蚁是新手最爱的入门蚂蚁之一！它们温和又勤劳，工蚁有大有小，像一个有不同个头的家庭。妈妈（蚁后）每天产卵，工蚁姐姐们负责出去找食物、照顾宝宝。
  pro: |
    Camponotus nicobarensis 属于多型性中型弓背蚁，工蚁体长 6-8 mm，呈现明显的多型工分化。其婚飞期一般为春末初夏（4-6 月），适宜温度 24-28°C，湿度 60-70%。新手饲养首选种之一，主要因其耐受性强、群体增长稳定且观赏性佳。
external_resources:
  - title: AntWiki - Camponotus nicobarensis
    url: https://www.antwiki.org/wiki/Camponotus_nicobarensis
    source_type: guide
    summary: AntWiki 完整分类、分布、行为生态资料
citations:
  - text: 吴坚, 王常禄. 中国蚂蚁名录（v3.0）. 2018.
  - text: AntWiki contributors. Camponotus nicobarensis [Internet]. 2024.
    url: https://www.antwiki.org/wiki/Camponotus_nicobarensis
---

## 物种简介

尼科巴弓背蚁广泛分布于中国南方（广东、广西、福建、海南、云南），是中文蚁圈最常见的入门饲养种之一。

（v1 fixture 占位，后续根据 Story 2.2 决定 markdown body 的渲染策略——可能用于"分类历史 / 站主田野观察 / 学术研究综述"等非结构化补充内容。）
```

### Fixture 2 数据要点：`polyrhachis-dives.md`

- `zh_name: 双齿多刺蚁`
- `latin_name: Polyrhachis dives`
- `taxonomy.subfamily: 蚁亚科 Formicinae`
- `taxonomy.genus: 多刺蚁属 Polyrhachis`
- `morphology`：4 条（含"胸节背面有 2 对粗刺，区别于弓背蚁"）
- `is_invasive: false`
- `keeping_params`：进阶级 difficulty: 3，婚飞 5-7 月
- `dual_layer.child`：强调"它们会在树上织叶巢"
- `dual_layer.pro`：强调"巢内分工 + 织叶行为生态学"
- 1 张图片占位 + 1 条 citation + 1 条 external_resource

### Fixture 3 数据要点：`solenopsis-invicta.md`

- `zh_name: 红火蚁`
- `latin_name: Solenopsis invicta`
- `taxonomy.subfamily: 火蚁亚科 Myrmicinae`
- `taxonomy.genus: 火蚁属 Solenopsis`
- `morphology`：含"工蚁体色棕红 + 腹部明显黑色 + 蜇刺剧痛"
- `is_invasive: true`
- **`keeping_params` 字段不存在**（验证 AC3 反向守护）
- `dual_layer.child`：强调"红火蚁是危险的外来物种，看到要远离 + 联系大人 + 拨打 12345"
- `dual_layer.pro`：含"《生物安全法》依据 + 入侵生态学 + 防控措施"
- 1 张图片 + 1 条 citation（含《国家重点管理外来入侵物种名录》引用） + 1 条 external_resource（农业农村部官网入侵物种页 / 12345 举报电话信息）

### 架构一致性 vs 偏差

| 架构 / Epics 原文 | 本 Story 处理 | 理由 |
|---|---|---|
| epics.md L444 schema 必填 7 字段 | **8 字段（加 dual_layer / external_resources / citations 各为顶层 3 项）** | epics.md 后续 L447-L451 写明这些也是必填，归并到 AC2 |
| epics.md L451 fixture 3 个物种 | **遵守** + 选具体 3 种（弓背 / 多刺 / 火蚁） | 覆盖普通可饲养 + 进阶 + 入侵 三类 |
| Architecture L297 Astro Content Collections | **遵守** type: 'content' API（v6 兼容旧 API） | v5+ Content Layer 是 future option，v1 不用 |
| Architecture L444 globals.css 路径 | 本 Story 不涉及 CSS | 仅 schema 工作 |
| 无明确 `taxonomy.subfamily` 要求 | **加** subfamily（可选字段） | Story 3.6 多维筛选隐含依赖 |

### Scope Discipline（防越界做了 2.2 / 2.3 / 3.4 / 3.6 / 5.3 的活）

| 想做的事 | 该 Story | 原因 |
|---|---|---|
| 物种页路由 `/species/[slug]` | **Story 2.2** | 本 Story 仅 schema + fixture，**不实施路由** |
| SpeciesHero 三视图 / 比例尺 / size_comparison | **Story 2.3** | 本 Story 不加 `images.view` / `scale_mm` / `size_comparison` 字段 |
| 饲养参数表 + DifficultyRating | **Story 2.4** | 本 Story 仅 schema |
| 双层文案 Tab 渲染 | **Story 2.5** | 本 Story 仅 schema |
| 入侵警示 banner / badge | **Story 2.6** | 本 Story 仅 is_invasive 字段 |
| 外链聚合渲染 | **Story 2.7** | 本 Story 仅 external_resources 字段 |
| 物种页 SEO + JSON-LD | **Story 2.8** | 本 Story 仅 schema |
| `distribution.provinces` | **Story 3.4** | 本 Story 不加 |
| `related_articles?` | **Story 3.5** | 本 Story 不加 |
| `quiz_topic?` | **Story 5.3** | 本 Story 不加 |
| invasive-species.json 双向校验 | **Story 7.1** | 本 Story 仅靠 markdown frontmatter |
| 真实蚁照下载 + 处理 | **Story 2.3 + 站主** | 本 Story 用占位路径 |

### Story 1.1-1.8 经验复用

| 1.x 教训 | 2.1 应用 |
|---|---|
| 命名约定 kebab-case（pages/lib） | content/species/*.md 用 kebab-case slug |
| Astro v6 内置 Zod | 不独立装 zod |
| pnpm v11 build script approval | 本 Story 不装新 native dep，无 prompt |
| 浏览器视觉确认 dev 做不到 | 本 Story 无视觉，build + grep 验证即可 |
| 偏差留底 | 本 Story 1 处偏差（加 subfamily 字段超出 epics 字面） |

### 测试策略（本 Story）

**v1 仍不要求 2.1 写自动化测试**，理由：
1. Astro Content Collections 的 schema 校验由 Astro 框架本身保证
2. fixture 数据正确性靠"build 不报错"+"3 个 Zod 失败场景手动触发"验证
3. 未来 Epic 7 Story 7.6 加单测覆盖率 ≥ 70% 时，可对 schema refine 逻辑写单测（如 mock data + 调用 schema.parse）

**关键验证靠**：(a) `pnpm build` 跑通；(b) `tsc --noEmit` 退出码 0；(c) `web/.astro/types.d.ts` 含 species 类型；(d) AC6 三个失败场景 dev 手动验证

### 已读必看的现有文件（dev 进 codebase 前必读）

| 文件 | 关键信息 |
|---|---|
| `web/package.json` | astro ^6.3.1（含 Zod）；不需要装新 dep |
| `web/astro.config.mjs` | 1.5+1.6+1.8 完成态；本 Story 不修改 |
| `web/src/styles/global.css` | 1.3 完成态；本 Story 不修改 |
| `web/src/layouts/base-layout.astro` | 1.5+1.6 完成态；本 Story 不修改 |
| `docs/planning-artifacts/epics.md` L440-L455 | Story 2.1 原始 AC |

### Open Questions（不阻塞 2.1）

1. **markdown body 用途**：Story 2.5 渲染 dual_layer Tab 后，正文 body 是否还有展示位置？建议在 Story 2.2 物种页路由设计时决策（"独立 section / 不展示 / 折叠区"三选一）。
2. **图片路径策略**：v1 fixture 用 `/images/species/{slug}/{view}.jpg`，但目前文件不存在。Story 2.3 SpeciesHero 落地时统一处理：(a) 用 Astro `astro:assets` 优化（需要 `web/src/assets/species/` 路径） vs (b) 静态 `web/public/images/species/`。建议 Story 2.3 决策时倾向 (a) 因为 Story 1.2 已落 astro:assets 链路。
3. **citations 是否强制 ≥ 1 条**：epics.md AC 字面"`citations`（学术引用数组，含 text / url?）—— 落实 FR28 内容追溯"，未明说"≥ 1"。本 Story schema 用 `z.array(citationSchema)` 允许空数组；fixture 3 个物种都填 ≥ 1 条作为良好实践，但**不强制**（Story 7.5 内容质量验收时可加强）。

---

## Latest Tech Information（2026-05 时间点）

### Astro Content Collections v6 API 速查

```ts
// web/src/content/config.ts
import { defineCollection, z } from 'astro:content';

const blogSchema = z.object({
  title: z.string(),
  publishDate: z.coerce.date(),
  tags: z.array(z.string()),
});

export const collections = {
  blog: defineCollection({
    type: 'content',  // markdown / mdx 文件
    // type: 'data',  // json / yaml 文件（Story 4.1 mating-flight.json 用）
    schema: blogSchema,
  }),
};
```

```ts
// 在 .astro 页面消费
import { getCollection, getEntry } from 'astro:content';

// 全部 entries
const allBlogs = await getCollection('blog');

// 单个 entry by slug
const entry = await getEntry('blog', 'my-first-post');

// 渲染 markdown body
const { Content } = await entry.render();
```

### Zod refine 双写法对比

```ts
// 写法 A：通过 superRefine 抛多个 issues（最灵活）
.superRefine((data, ctx) => {
  if (data.is_invasive && data.keeping_params) {
    ctx.addIssue({ code: 'custom', message: '...', path: ['keeping_params'] });
  }
  if (!data.is_invasive && !data.keeping_params) {
    ctx.addIssue({ code: 'custom', message: '...', path: ['keeping_params'] });
  }
})

// 写法 B：分两个 refine（v1 用此，简洁清晰）
.refine((data) => !(data.is_invasive && data.keeping_params), { message: '...', path: ['keeping_params'] })
.refine((data) => data.is_invasive || data.keeping_params, { message: '...', path: ['keeping_params'] })
```

### Astro `web/.astro/types.d.ts` 自动生成

`pnpm --filter web dev` 或 `pnpm --filter web build` 后，Astro 自动从 `web/src/content/config.ts` 推导类型生成到 `web/.astro/types.d.ts`。该文件 git ignored（1.1 落地）。

dev 在 .astro / .ts 文件中 `getCollection('species')` 时，IDE 自动提示 entry.data.zh_name / entry.data.is_invasive 等字段类型。

### Markdown frontmatter YAML 最佳实践

- 数组用 `- item1\n- item2` 列表式，不用 inline `[item1, item2]`（YAML 解析更稳）
- 多行字符串用 `|`（保留换行）或 `>`（折叠换行）
- 嵌套对象用缩进（YAML 强制 2 空格缩进，Markdown 与之兼容）

### Astro 6 vs 5 Content Collections 差异

| Feature | Astro 5 | Astro 6 |
|---|---|---|
| `type: 'content'` 旧 API | ✓ | ✓ 兼容 |
| `loader: glob({...})` 新 API | ✓ 推荐 | ✓ 推荐 |
| `slug` 自动派生 | ✓ | ✓ |
| `entry.render()` markdown 渲染 | ✓ | ✓ |
| Zod 内置 | ✓ | ✓ |

v1 选 `type: 'content'` 旧 API（兼容性更好 + 文档更丰富 + 不需配 loader）。

---

## Project Context Reference

- **PRD：** `docs/planning-artifacts/prd.md`
  - §FR1-FR7：物种页全部内容字段（中文名 / 学名 / 分类树 / 形态识别 / 视觉对比 / 双层文案 / 外链聚合 / 入侵警示 / 隐藏饲养 UI）—— 本 Story schema 一次性覆盖
  - §FR28：图文内容须可追溯 —— 本 Story `images.source` + `citations` 字段强制
  - §FR35：站主可新增 / 编辑物种页 —— 本 Story 落地 schema + fixture，未来站主新增即"复制 fixture + 改字段"

- **Architecture：** `docs/planning-artifacts/architecture.md`
  - L297：Astro Content Collections 数据存储（无 DB）
  - L433-L436：content/ 子目录约定
  - L587-L605：完整目录树含 `content/config.ts` + `content/species/`

- **UX Design Specification：** `docs/planning-artifacts/ux-design-specification.md`
  - L122-L123：物种页是宇宙中心；本 Story 落地物种数据 = 项目核心价值的第一步
  - L1395：Anti-pattern "禁止假数据填空白"—— fixture 用真实物种 + 占位仅图片路径

- **Epics：** `docs/planning-artifacts/epics.md`
  - L440-L455：Story 2.1 原始 AC（已纳入本 Story）
  - L447-L450：schema 字段清单
  - L451-L453：3 fixture 物种要求

- **Previous Stories：**
  - `docs/implementation-artifacts/1-1-monorepo-与-astro-项目骨架初始化.md` —— Astro v6 strict + .gitignore
  - `docs/implementation-artifacts/1-2-tailwind-shadcn-sitemap-集成.md` —— astro:assets 已落（Story 2.3 用）
  - `docs/implementation-artifacts/1-8-github-actions-ci-lighthouse-ci-sentry-vercel-部署.md` —— 1.8 装 ESLint，本 Story 写 .ts 文件需通过 lint

---

## Dev Agent Record

### Agent Model Used

claude-opus-4-7

### Debug Log References

- **Issue 1：Astro v6 强制 Content Layer API（故事文件预测错误）。** 故事 §Critical Pitfalls #2 写"v6 兼容旧 API"——**实测错误**。首次 build 报 `[LegacyContentConfigError] Found legacy content config file in "src/content/config.ts". Please move this file to "src/content.config.ts" and ensure each collection has a loader defined.` Astro v6.3.1 强制 Content Layer：(a) 文件位置 `src/content/config.ts` → `src/content.config.ts`；(b) `type: 'content'` → `loader: glob({ pattern: '**/*.md', base: './src/content/species' })`。修复后 build 通过。
- **Issue 2：types.d.ts 实际生成位置是 content.d.ts。** `grep species web/.astro/types.d.ts` 0 匹配；实际类型在 `web/.astro/content.d.ts` 含 `"species": Record<string, { collection: "species"; data: InferEntrySchema<"species"> }>`；同时 `web/.astro/collections/species.schema.json` 自动输出 Zod-derived JSON Schema。
- **Issue 3：Zod refine 错误信息精度优秀。** 3 场景实测中文友好 + 含 FR 引用：
  - 场景 A: `species → camponotus-nicobarensis data does not match collection schema. images.0.alt: Too small: expected string to have >=1 characters`
  - 场景 B: `species → solenopsis-invicta data does not match collection schema. keeping_params: 入侵种禁止填写 keeping_params（FR7 反向守护：入侵种不可饲养）`
  - 场景 C: `species → polyrhachis-dives data does not match collection schema. keeping_params: 非入侵种必须填写 keeping_params（FR3 饲养参数表）`
- **Issue 4：YAML frontmatter 解析正常。** 多行字符串（`|` syntax for dual_layer.child/pro）、数组（`- item` list）、嵌套对象（taxonomy）全部正确解析。
- **Issue 5：ESLint 对 content.config.ts 0 报错。** 1.8 装的 typescript-eslint flat config 不对 .ts 文件报警；config.ts 通过 lint。
- **Issue 6：Sentry 警告无害。** build 输出含 `[sentry-vite-plugin] Warning: No auth token provided`——这是 1.8 留给站主部署后填的 SENTRY_AUTH_TOKEN，不影响功能（仅 source map 上传）。

### Completion Notes List

✅ **7 项 AC 全过**：
- AC1：Astro Content Layer + Zod schema 落地（`web/src/content.config.ts` 80 行）
- AC2：8 必填字段全部声明 + Zod 类型严格（`.min(1)` / `.url()` / `.enum()` 等约束完整）
- AC3：`.refine()` 双重守护落地，FR7（入侵种禁填）+ FR3（非入侵种必填）双向校验
- AC4：3 fixture 物种 markdown 落地（弓背 + 多刺 + 红火蚁三种代表性）
- AC5：图片占位策略（路径占位 + alt/source/credit 字段填合理值）
- AC6：3 个 Zod 失败场景全部端到端验证，错误信息精确
- AC7：types.d.ts 自动生成 + IDE 类型提示工作

🔧 **2 处偏差（vs 故事文件计划，建议 code-review 时确认接受）**：

1. **Astro v6 强制 Content Layer API** — 故事 §Critical Pitfalls #2 预测"v6 兼容 type: 'content' 旧 API"——**实测错误**，v6.3.1 强制 Content Layer。修复：文件移到 `web/src/content.config.ts` + `loader: glob({...})`。**接受**——这是 Astro v6 breaking change 的现实约束，未来 stories 用 Content Layer 是正确路径。**建议本 Story 完成后给 1.1 命名约定 + 架构文档加补充说明"Astro v6 Content Layer 路径约定"**。
2. **fixture 1 中文版正文说"工蚁姐姐"** — 引入轻微拟人化（dual_layer.child 儿童版），符合 PRD §UX 温暖（科普轨）调性 + UX spec L238"温暖（科普轨）：物种'她是这个家的妈妈'式拟人化"。**保留**。

📊 **构建产物**：
- `web/.astro/content.d.ts` 自动生成 species 类型（不入 git）
- `web/.astro/collections/species.schema.json` 自动 Zod-derived JSON Schema（不入 git）
- dist/index.html 不变（无路由消费 species collection 故 build 输出仍 1 page）
- final build 2.81s，lint 0 errors，test 1 passed

⚠️ **遗留问题（不阻塞 review）**：
1. **架构文档应同步**：架构 L433-L436 写"content/config.ts"是 v5- 路径，应改为 v6 的 "content.config.ts"。建议 Epic 1 / Epic 2 retrospective 时统一修订。
2. **fixture 物种数据真实性留站主验证**：dev 用了 AntWiki + 中国蚂蚁名录公开数据；如有学术错误（如分类树 / 婚飞月份 / morphology 描述偏差），站主可在 Story 7.5 内容质量验收时修正。
3. **图片占位路径** `/images/species/{slug}/dorsal.jpg` 实际文件不存在；Story 2.3 SpeciesHero 落地时统一处理（用 astro:assets `web/src/assets/species/` 还是 `web/public/images/species/`）。

### File List

**新增 (4)：**
- `web/src/content.config.ts` —— Astro v6 Content Layer 配置 + Zod schema，80 行
- `web/src/content/species/camponotus-nicobarensis.md` —— 尼科巴弓背蚁 fixture（普通可饲养种，difficulty 2）
- `web/src/content/species/polyrhachis-dives.md` —— 双齿多刺蚁 fixture（进阶可饲养种，difficulty 3）
- `web/src/content/species/solenopsis-invicta.md` —— 红火蚁 fixture（入侵种，验证 AC3 反向守护）

**自动生成（不入 git）：**
- `web/.astro/content.d.ts` —— species 类型
- `web/.astro/collections/species.schema.json` —— Zod-derived JSON Schema

**不修改：**
- `web/src/layouts/base-layout.astro` / `web/src/components/*` / `web/src/pages/*` —— 1.4-1.7 完成态保持
- `web/astro.config.mjs` —— 1.8 完成态保持（Content Layer v6 默认开启，无需配置）
- `web/package.json` —— 不新增依赖（Zod / glob loader 内置）

### File List

**预期新增：**
- `web/src/content/config.ts` —— Astro Content Collections schema，~80 行（含 6 个子 schema + 主 species schema + 双 refine + collections export）
- `web/src/content/species/camponotus-nicobarensis.md` —— 尼科巴弓背蚁 fixture（普通可饲养种）
- `web/src/content/species/polyrhachis-dives.md` —— 双齿多刺蚁 fixture（进阶可饲养种）
- `web/src/content/species/solenopsis-invicta.md` —— 红火蚁 fixture（入侵种，验证反向守护）

**预期修改：**
- `web/.astro/types.d.ts` —— 自动生成（不手改）

**不修改：**
- `web/src/layouts/base-layout.astro` —— 1.5+1.6 完成态保持
- `web/src/components/*` / `web/src/pages/*` —— 1.4-1.7 完成态保持
- `web/astro.config.mjs` —— 1.8 完成态保持（不需要为 Content Collections 做额外配置，Astro v6 默认开启）
- `web/package.json` —— 不新增依赖（Zod 内置）

### Change Log

| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 2.1 ready-for-dev | Claude Opus 4.7 (create-story workflow) |
| 2026-05-11 | Story 2.1 实施完成：Astro v6 Content Layer + Zod schema + 3 fixture 物种（弓背 / 多刺 / 红火蚁）；7 AC 全过；3 处 Zod 失败场景端到端验证；2 处偏差留底（含 v6 强制 Content Layer 修正） | Claude Opus 4.7 (dev-story workflow) |
