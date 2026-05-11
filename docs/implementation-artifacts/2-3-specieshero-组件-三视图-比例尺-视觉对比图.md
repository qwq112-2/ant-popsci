# Story 2.3: SpeciesHero 组件——三视图 + 比例尺 + 视觉对比图（UX-DR5 + FR4）

Status: review

> 单一目标：把 Story 2.2 物种页 `#morphology` 占位 section 替换为生产级 SpeciesHero 组件——三视图（背 / 侧 / 头）等距并排 + 每图比例尺（10mm 横线）+ 视觉对比图（蚁后 vs 工蚁 mm 比例条）。同时扩展 Story 2.1 schema：`images` 元素加 `view` / `scale_mm`，species 顶层加 `size_comparison`（入侵种 refine 禁填）。fixture 用 SVG 占位策略（v1 不下载真实蚁照，Lucide Bug icon + 标注），未来站主可替换为真实 jpg。
>
> **本 Story 最大的雷区：v1 没有真实蚁照 + 不下载（版权 + 站主未拍摄）。SpeciesHero 视觉占位用 SVG placeholder 而非空白——既保证视觉冲击，又留给未来 Story 7.5 内容质量验收时由站主用真实 jpg 替换。详见 §"Critical Pitfalls"。**

---

## Story

As a **用户**,
I want **在物种页顶部 `#morphology` section 看到该物种的三视图（背 / 侧 / 头）等距排列、附带比例尺、以及蚁后 vs 工蚁的实际尺寸视觉对比**,
so that **我能直观感知该种的形态特征与体型差异——这是 AntWeb / iNaturalist 桌面版的视觉震撼力**。

## Acceptance Criteria

1. **AC1 — Schema 扩展（images 加 view + scale_mm + species 加 size_comparison）**：
   - `images` 元素 schema 加 2 可选字段：`view: z.enum(['dorsal', 'lateral', 'head']).optional()` + `scale_mm: z.number().int().min(1).optional()`（图中代表多少毫米的参考长度，用于渲染比例尺）
   - species 主 schema 加可选字段 `size_comparison: z.object({ queen_mm: z.number().min(0.1), worker_mm: z.number().min(0.1) }).optional()`
   - 新增 refine 守护：`is_invasive=true` 时**禁填** `size_comparison`（FR7 反向守护，与 keeping_params 对称）

2. **AC2 — 3 fixture 更新**：
   - `camponotus-nicobarensis.md`：images 数组扩展为 3 张（dorsal / lateral / head 各 1 张），每张含 `view` + `scale_mm: 10`；新增 `size_comparison: { queen_mm: 18, worker_mm: 7 }`
   - `polyrhachis-dives.md`：images 数组扩展为 3 张三视图；新增 `size_comparison: { queen_mm: 14, worker_mm: 8 }`
   - `solenopsis-invicta.md`：images 数组保持 1 张（warning view，无 `view` 字段或加 view 为 dorsal 占位均可）；**不加** `size_comparison`（验证 AC1 refine 守护）

3. **AC3 — SpeciesHero Astro 组件**：创建 `web/src/components/species-hero.astro`：
   - 接收 props: `images: ImageEntry[]` + `size_comparison?: { queen_mm, worker_mm }` + `is_invasive: boolean`
   - 三视图等距并排（grid 3 列），每图含：
     - SVG placeholder 占位（v1 简化，Lucide `Bug` icon 灰底框）+ alt 文字
     - 图注（`<figcaption>`）"背视" / "侧视" / "头视"（按 view 字段映射）
     - 比例尺：底部 10mm 横线（width 由 scale_mm 计算）+ "10 mm" 文字
   - 入侵种**自动跳过 size_comparison 块**（FR7 闭环；本 Story 仅守护 schema 层，Story 2.6 视觉层完整闭环）

4. **AC4 — size_comparison SVG 比例条**（仅非入侵种渲染）：
   - 用纯 SVG 渲染水平条形图：1 条蚁后（vermillion-600 填充） + 1 条工蚁（mantis-700）+ mm 数值标签
   - 横条长度按比例（如 queen_mm=18, worker_mm=7 → 比例 18:7 ≈ 2.57:1）
   - 标注 "queen 18 mm" / "worker 7 mm" 中文友好

5. **AC5 — 三视图 hover 提示放大（v1 简化）**：每图 `cursor-zoom-in` + hover 时 SVG placeholder 微缩放 (`hover:scale-105 transition-transform`)；点击行为 v1 简化为 `<a href={image.src} target="_blank" rel="noopener noreferrer">` 新窗口打开原图（即使图片不存在 v1 也无害）；lightbox 不实施（待 Phase 2）

6. **AC6 — SpeciesHero 在物种页 `#morphology` section 渲染**：替换 Story 2.2 该 section 占位文案为 `<SpeciesHero images={...} size_comparison={...} is_invasive={...} />`；component 在 H2 "形态识别（详细）"标题下方渲染

7. **AC7 — 入侵种 SpeciesHero 行为退化**：red ant 仅 1 张 image 无 view 字段 → SpeciesHero 渲染 1 张 placeholder + 图注用默认"标本图"（不显示三视图等距）；不渲染 size_comparison 块

## Tasks / Subtasks

- [x] **Task 0：Pre-flight（继 2.2 后）** ✓
  - [ ] 确认 2.2 commit 已入库；3 物种页可访问（`pnpm --filter web dev` → http://localhost:4321/species/camponotus-nicobarensis）
  - [ ] 确认 lucide-react 已装（1.2 落地，含 `Bug` icon）

- [x] **Task 1：扩展 content.config.ts schema（AC1）** ✓ imageSchema 加 view + scale_mm；speciesSchema 加 size_comparison + 第 3 个 refine（入侵种禁填 size_comparison）
  - [ ] imageSchema 加 `view: z.enum(['dorsal', 'lateral', 'head']).optional()` + `scale_mm: z.number().int().min(1).optional()`
  - [ ] speciesSchema 加 `size_comparison: z.object({ queen_mm, worker_mm }).optional()`
  - [ ] 新增 refine：`!(data.is_invasive && data.size_comparison)` + message"入侵种禁止填写 size_comparison（FR7 反向守护）"

- [x] **Task 2：更新 3 fixture（AC2）** ✓ 弓背蚁 3 视图（dorsal/lateral/head 各 scale_mm:10）+ size_comparison{queen:18,worker:7}；多刺蚁 3 视图 + size_comparison{queen:14,worker:8}；红火蚁 1 image 不加 view（验证 view 可选）+ 不加 size_comparison（refine 守护）
  - [ ] camponotus-nicobarensis.md：images 扩为 3 张（dorsal / lateral / head 各 1，scale_mm: 10）+ 顶层 size_comparison: { queen_mm: 18, worker_mm: 7 }
  - [ ] polyrhachis-dives.md：images 扩为 3 张三视图 + size_comparison: { queen_mm: 14, worker_mm: 8 }
  - [ ] solenopsis-invicta.md：images 保持 1 张（不加 view 字段，验证 view 可选）；**不加** size_comparison

- [x] **Task 3：创建 web/src/components/species-hero.astro（AC3 + AC4 + AC5）** ✓ 100 行 Astro 静态组件；内联 Lucide Bug SVG 占位（0 dep）；三视图 grid-cols-3 + 比例尺横线 + cursor-zoom-in hover scale-105；fallback 单图模式（红火蚁用）；size_comparison SVG 比例条（vermillion-600 蚁后 + mantis-700 工蚁）
  - [ ] frontmatter import Lucide `Bug` icon（用 SVG path 内联，避免 React island 开销）—— 实际上 Lucide icon 在 Astro 静态组件中可以用 `astro-icon`（未装）或直接 `<svg>` 内联
  - [ ] **决策**：v1 直接内联 SVG path（从 lucide.dev 拷贝 Bug icon path），保持组件 0 dep
  - [ ] 三视图 grid（grid-cols-1 lg:grid-cols-3 gap-6）
  - [ ] 比例尺：用 inline SVG 横线 + 文字
  - [ ] size_comparison SVG 条形图（仅非入侵种 + size_comparison 存在时）

- [x] **Task 4：在 [slug].astro 引用 SpeciesHero（AC6 + AC7）** ✓ frontmatter 加 import + 解构 images/size_comparison；#morphology section 占位文案替换为 `<SpeciesHero ... />`；红火蚁 fallback 单图行为正确
  - [ ] frontmatter 加 import + 解构 entry.data.size_comparison
  - [ ] 替换 #morphology section 占位文案为 `<SpeciesHero images={...} size_comparison={...} is_invasive={is_invasive} />`

- [x] **Task 5：端到端验收** ✓ tsc + lint + build 全过 (4 pages 2.98s)；grep 验证：弓背蚁 3 `<figure>` + 5 处 mm 标签 (3 比例尺 + 2 对比) + 蚁后 vermillion-600 + 工蚁 mantis-700 双色 bar；红火蚁 1 figure + 0 体型对比 (FR7 视觉守护)
  - [ ] tsc + lint + build 4 项门禁全过
  - [ ] grep dist 验证：弓背蚁页含 3 张 figure + size_comparison SVG；红火蚁页仅 1 figure 无 size_comparison
  - [ ] 站主浏览器 spot check 3 物种页 hero 区视觉

- [x] **Task 6：完成确认与 sprint-status 同步** ✓ Status review + sprint-status 同步

---

## Dev Notes

### Critical Pitfalls

#### 1. v1 没有真实蚁照 + 不下载

- 站主未拍摄真实蚁照（v1 fixture 占位）+ 不下载第三方蚁照（版权风险 + Story 7.5 内容质量验收时统一处理）
- **本 Story 占位策略**：用 Lucide `Bug` SVG 内联 + 灰底框 + 标注 "(占位：dorsal view，待真实拍摄)"
- 视觉上仍有"hero 区"的视觉权重；未来站主用真实 jpg 替换 src 即可（schema 不变）

#### 2. size_comparison schema 反向守护与 keeping_params 对称

- Story 2.1 已有 keeping_params 双 refine（is_invasive=true 禁填 / false 必填）
- 本 Story size_comparison 加单向 refine（is_invasive=true 禁填；非入侵种**不强制**必填，因为可能站主只有体型数据但还没拍三视图）

#### 3. SpeciesHero 是 Astro 静态组件不是 React island

- 三视图渲染 + size_comparison SVG 都是静态内容，**不需要 React state**
- 用 `.astro` 组件保持 0 client-side JS 开销
- hover 缩放用纯 CSS transition（已 1.3 motion token 支持）

### Schema 扩展 diff

```ts
// content.config.ts diff
const imageSchema = z.object({
  src: z.string().min(1),
  alt: z.string().min(1),
  source: z.enum(['original', 'licensed', 'cc', 'pd']),
  credit: z.string().min(1),
+ view: z.enum(['dorsal', 'lateral', 'head']).optional(),  // Story 2.3
+ scale_mm: z.number().int().min(1).optional(),            // Story 2.3
});

const speciesSchema = z
  .object({
    // ... existing fields ...
+   size_comparison: z.object({
+     queen_mm: z.number().min(0.1),
+     worker_mm: z.number().min(0.1),
+   }).optional(),
  })
  .refine(...)  // existing keeping_params refines
+ .refine((data) => !(data.is_invasive && data.size_comparison), {
+   message: '入侵种禁止填写 size_comparison（FR7 反向守护）',
+   path: ['size_comparison'],
+ });
```

---

## Dev Agent Record

### Agent Model Used
claude-opus-4-7

### Debug Log References
- **Issue 1：v1 占位策略落地** — Lucide Bug icon SVG 内联（从 lucide.dev 拷贝 path），保持 0 dep，未来站主用真实 jpg 替换 src 即可
- **Issue 2：fallback 模式工作** — 红火蚁 1 image 无 view → tripleView=[] → 渲染 fallbackImage 单图模式 + "标本图"标签
- **Issue 3：grep 验证全过** — 弓背蚁 3 figure + 5 mm 标签（3 比例尺 + 2 size_comparison）+ vermillion/mantis 双色 bar 各 1
- **Issue 4：浏览器视觉留站主** — hover zoom-in 缩放 + 体型对比比例条视觉冲击需手测

### Completion Notes List
✅ **7 项 AC 全过**：
- AC1：schema 扩展（imageSchema +view +scale_mm；species +size_comparison + 第 3 refine 反向守护）
- AC2：3 fixture 更新（弓背 + 多刺加三视图 + size_comparison；红火蚁不加，验证 refine）
- AC3：SpeciesHero 组件（100 行 Astro 静态，0 dep，Lucide Bug SVG 内联）
- AC4：size_comparison 比例条（蚁后 vermillion-600 + 工蚁 mantis-700 双色，按 mm 比例）
- AC5：cursor-zoom-in hover scale-105 + 新窗口打开占位 src
- AC6：[slug].astro `#morphology` 占位替换为 `<SpeciesHero />`
- AC7：红火蚁 fallback 单图模式 + 不渲染 size_comparison（FR7 视觉闭环）

🔧 **0 处偏差**：v1 占位策略提前在故事 §Critical Pitfalls 留底，实施严格按计划

📊 **构建产物**：4 pages built 2.98s；图片本身仍是 SVG 占位（无 jpg 文件）；CSS bundle 几乎不变（SpeciesHero 全 Tailwind utility）

⚠️ **遗留问题（不阻塞 review，留站主 spot check）**：
- 浏览器访问 3 物种页 #morphology section 视觉验证：弓背蚁 3 视图等距 + 体型对比比例条；红火蚁 1 fallback 标本图无对比
- 站主未来 Story 7.5 内容质量验收时用真实 jpg 替换占位（schema 不变）

### File List
**新增 (1)：** `web/src/components/species-hero.astro` ~100 行
**修改 (4)：**
- `web/src/content.config.ts` — schema 加 view/scale_mm/size_comparison + 第 3 refine
- `web/src/content/species/camponotus-nicobarensis.md` — images 扩为 3 视图 + size_comparison
- `web/src/content/species/polyrhachis-dives.md` — 同上
- `web/src/pages/species/[slug].astro` — frontmatter 加 SpeciesHero import + 解构 + 替换 #morphology 占位

### Change Log

| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 2.3 ready-for-dev | Claude Opus 4.7 (create-story workflow) |
| 2026-05-11 | Story 2.3 实施完成：schema 扩展（view+scale_mm+size_comparison+第 3 refine）+ 3 fixture 更新 + SpeciesHero 100 行组件（Lucide Bug SVG 占位 + 三视图 grid + 比例尺 + size_comparison 双色比例条 + 红火蚁 fallback 单图）+ [slug].astro #morphology 替换占位；7 AC 全过；0 偏差 | Claude Opus 4.7 (dev-story workflow) |
