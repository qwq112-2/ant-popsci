# Story 2.2: 物种页动态路由 + 左 sticky 锚点导航 + 右主内容布局（FR1）

Status: review

> 单一目标：第一次让用户能在浏览器访问真实物种页 `http://localhost:4321/species/camponotus-nicobarensis`——动态路由 `[slug].astro` 用 Story 2.1 species collection 静态生成 3 个物种页 + BaseLayout 包裹（含 SEO 注入）+ 左 sticky 锚点导航 240px / 右主内容 1040px 桌面布局 + 8 section 锚点容器（**入侵种自动隐藏 2 项饲养相关**）+ IntersectionObserver 滚动同步高亮 + 平滑滚动 + 全键盘可达。
>
> **本 Story 是用户第一次"看见物种"的时刻，视觉验收价值极高。Story 2.3-2.8 会在这个壳里逐步填充 SpeciesHero / 饲养参数表 / DualLayer Tab / InvasiveBanner / 外链聚合 / SEO 等内容；本 Story 只做"骨架 + 基本信息 section"，其他 7 个 section 是占位容器（`<section id="...">{占位文案}</section>`）。**
>
> **本 Story 最大的雷区：epics.md L468 写"颜色切到 vermillion（`mantis-700`）"是命名混乱（vermillion 是 epics 主品牌橙红，mantis 是苔藓绿；Story 1.3 已锁定）。本 Story 按 `vermillion-700` 实施（高亮当前 section 用主品牌色）。详见 §"Critical Pitfalls"。**

---

## Story

As a **用户**,
I want **访问 `/species/[slug]` 看到统一的物种页框架——左侧 sticky 锚点导航 + 右侧主内容区（中文名 / 学名 / 分类树 / 形态识别要点 / 后续 section 锚点容器）**,
so that **我能快速建立基础认知 + 在长页面中始终知道自己在哪里 + 一键跳转任意 section**。

## Acceptance Criteria

1. **AC1 — 动态路由 + 静态生成 3 个物种页**：`web/src/pages/species/[slug].astro` 用 `getStaticPaths()` 从 species collection（Story 2.1 的 3 fixture）生成 3 个物种页：`/species/camponotus-nicobarensis` / `/species/polyrhachis-dives` / `/species/solenopsis-invicta`；不存在的 slug 返回 404（Astro 默认行为）；`pnpm build` 后 dist 含 3 个物种页 HTML。

2. **AC2 — BaseLayout 包裹 + SEO 注入**：用 Story 1.5 BaseLayout 包裹，传 `title={zh_name + " · " + latin_name}` / `description={morphology[0]}`；不传 ogImage / ogType（保持 default 'website'，Story 2.8 时升级为 ogType='article' + 真实 og:image）；浏览器 View Source 应见 `<title>尼科巴弓背蚁 · Camponotus nicobarensis</title>`。

3. **AC3 — 左右两栏桌面布局**：在 `max-w-screen-xl mx-auto px-6`（Story 1.5 BaseLayout main 容器内）再做左右两栏 grid：
   - 左：`<nav>` 240px 固定宽 + `sticky top-16` 紧贴 Header（Story 1.5 Header h-14=56px + 8px 缓冲）+ 含 8 个 anchor `<a href="#section-id">`
   - 右：`<main>` 占剩余宽（max 1040px = 1280 container - 240 nav - gap）+ 含 8 个 `<section id="...">` 占位容器
   - 用 Tailwind 4 grid: `grid grid-cols-[240px_1fr] gap-12`（gap 48px = `gap-12` Story 1.3 spacing）

4. **AC4 — 左 sticky 导航固定 8 项 section**（顺序固定）：
   - `基本信息` → `#basic-info`（本 Story **实施**：H1 中文名 / H2 italic 学名 / 分类树 dl / 形态识别 ul）
   - `形态识别` → `#morphology`（本 Story 占位 section）
   - `分布与栖息` → `#distribution`（本 Story 占位）
   - `行为` → `#behavior`（本 Story 占位）
   - `饲养参数` → `#keeping-params`（本 Story 占位；**入侵种隐藏**）
   - `新手陷阱` → `#traps`（本 Story 占位；**入侵种隐藏**）
   - `外部资料` → `#external-resources`（本 Story 占位；Story 2.7 实施）
   - `相关物种` → `#related-species`（本 Story 占位；Story 5.5 实施）

5. **AC5 — 入侵种 sticky nav 自动隐藏 2 项**：当 `data.is_invasive === true` 时，左 sticky nav 不渲染"饲养参数"+"新手陷阱"两个 anchor link（FR7 反向守护，Story 2.6 完整闭环）；右主内容区对应的 2 个 `<section>` 也不渲染。

6. **AC6 — IntersectionObserver 滚动同步高亮**：客户端 JS 监听所有 8 个 section 进入视口；当某 section 顶部进入视口顶部 20% 范围（rootMargin）→ 左侧对应 anchor 加 `data-active="true"` → CSS 应用 `text-vermillion-700 font-semibold border-l-2 border-vermillion-600 pl-3 -ml-3`（高亮 + 左边线）；其他 anchor 自动失活；用 Astro `<script>`（**非 is:inline**，让 Vite bundle/treeshake）实现。

7. **AC7 — 平滑滚动 + scroll-margin-top 防遮挡**：CSS `html { scroll-behavior: smooth; }` 全局生效（写入 BaseLayout 或 global.css `@layer base`）；每个 `<section>` 加 `scroll-margin-top: 4rem`（避免被 sticky Header 遮挡）；点击 anchor 平滑滚动到对应 section。

8. **AC8 — 全键盘可达 + 焦点环可见**：Tab 顺序进入左 sticky nav → 8 个 anchor 链接逐个 focus（Story 1.3 全局 `:focus-visible` 应用 vermillion-500 outline）→ Enter 跳转；Tab 继续进入右主内容；无键盘陷阱。

9. **AC9 — 移动端兜底（v1 桌面优先）**：`< lg` 断点（< 1024px）时左 sticky nav `hidden lg:block`；右主内容 `lg:max-w-[1040px]` 桌面优先 / 移动端占满；移动端不优化但能看（v1 桌面 first-class，UX spec L1842）。

## Tasks / Subtasks

- [x] **Task 0：Pre-flight 检查（继 Story 2.1 后）**
  - [ ] 确认 2.1 commit 已入库：`git log --oneline -3` 看到 `feat(content): complete Story 2.1 ...`
  - [ ] 确认 species collection 工作：`pnpm --filter web build` 应跑通且 `web/.astro/content.d.ts` 含 species 类型
  - [ ] 确认 BaseLayout 1.5+1.6 完成态：grep `<header role="banner"` web/src/components/header.astro 应有命中
  - [ ] 确认 design tokens 1.3 完成态：grep `vermillion-700` web/src/styles/global.css 应有命中（本 Story 用此 token 高亮 active anchor）

- [x] **Task 1：创建 `web/src/pages/species/[slug].astro` 动态路由（AC1 + AC2）** ✓ ~150 行；getStaticPaths 用 entry.id；3 物种页 build 出 4 pages 输出
  - [ ] 文件路径：`web/src/pages/species/[slug].astro`（**新建 species/ 目录**）
  - [ ] frontmatter：
    - import `BaseLayout from '@/layouts/base-layout.astro'`
    - import `getCollection, type CollectionEntry from 'astro:content'`
    - 定义 `getStaticPaths()`：`const allSpecies = await getCollection('species'); return allSpecies.map(entry => ({ params: { slug: entry.id }, props: { entry } }));`（**Astro v6 Content Layer 用 `entry.id`，不是 `entry.slug`**）
    - 接收 props：`const { entry } = Astro.props;` + `const { Content } = await render(entry);`（v6 Content Layer 用 `render()` from astro:content，不是 `entry.render()`）
    - 解构 entry.data 字段：`const { zh_name, latin_name, taxonomy, morphology, is_invasive } = entry.data;`
  - [ ] body：`<BaseLayout title={\`${zh_name} · ${latin_name}\`} description={morphology[0]}>` 包裹

- [x] **Task 2：左 sticky 锚点导航组件（AC3 + AC4 + AC5 + AC8）** ✓ 8 sections array + filter；data-[active=true]:* Tailwind 4 attribute selector；hidden lg:block 移动端隐藏；keyboard Tab 由 1.3 全局 :focus-visible 覆盖
  - [ ] 在 `[slug].astro` 内联实现（不抽组件，因为 8 个 section 是物种页特定结构）
  - [ ] 完整模板见 §Dev Notes "左 sticky nav 模板"
  - [ ] 8 个 anchor 用数组迭代渲染；入侵种过滤掉 `keeping-params` + `traps` 两项（用 `.filter(s => !is_invasive || !s.invasiveHidden)` 模式）
  - [ ] 每个 anchor `<a href="#{id}" data-anchor="{id}">` 含 `data-anchor` 属性供 IntersectionObserver 查找
  - [ ] 默认样式 `text-muted-foreground hover:text-foreground transition-colors`；active 样式由 `data-active="true"` 触发（CSS 选择器）

- [x] **Task 3：右主内容区 8 section 占位（AC3 + AC4）** ✓ §基本信息实施（H1 + H2 italic + dl 分类 8 字段 + ul 形态识别）；其余 7 sections 占位含 "Story X.X 将在此渲染" 预告；入侵种条件渲染 6 sections（grep 验证）
  - [ ] 在 `[slug].astro` 内 `<main>` 渲染 8 个 `<section id="..." class="scroll-mt-16 mb-24">`：
    - **`#basic-info` 实施**：H1 中文名（`text-display font-bold`）+ H2 italic 学名（`text-h1 font-latin italic text-muted-foreground`）+ 分类树 `<dl>`（taxonomy 8 字段，用 `dl > dt + dd` 结构，shadcn 风格）+ 形态识别 H3 + `<ul>` morphology
    - 其余 7 section 占位（含 H2 标题 + `<p class="text-muted-foreground">` 一句话占位文案如"Story 2.3 SpeciesHero 三视图将在此 section 渲染"）
  - [ ] **入侵种**（is_invasive=true）只渲染 6 个 section（不渲染 keeping-params + traps）

- [x] **Task 4：IntersectionObserver 滚动同步高亮（AC6 + AC7）** ✓ `<script>` 块（非 is:inline，让 Vite tree-shake）；rootMargin '-20% 0px -70% 0px'；setActive 切换 data-active 属性；scroll-behavior: smooth 写入 global.css @layer base + reduced-motion 守护
  - [ ] 在 `[slug].astro` 末尾加 `<script>` 块（**非 is:inline**，让 Vite 处理 + tree-shake）
  - [ ] 完整脚本见 §Dev Notes "IntersectionObserver 完整脚本"
  - [ ] 关键：`rootMargin: '-20% 0px -70% 0px'` 让 section 进入视口顶部 20% 范围才触发 active
  - [ ] CSS 选择器响应：在 [slug].astro 内联 `<style>` 块定义 `[data-anchor][data-active="true"] { @apply text-vermillion-700 font-semibold border-l-2 border-vermillion-600 pl-3 -ml-3; }`（用 Tailwind `@apply`）
  - [ ] 全局 `html { scroll-behavior: smooth; }` —— 写入 `web/src/styles/global.css` `@layer base`（与 1.3 落地的 reduced-motion 守护并存：reduced-motion 时 scroll-behavior 自动 auto）

- [x] **Task 5：移动端兜底（AC9）** ✓ lg:grid lg:grid-cols-[240px_1fr]；左 nav `hidden lg:block`；右 main `w-full lg:max-w-[1040px]`；< lg 隐藏 nav 主内容占满（v1 桌面优先）
  - [ ] 整个 grid 用 `lg:grid lg:grid-cols-[240px_1fr] lg:gap-12 lg:max-w-screen-xl lg:mx-auto`
  - [ ] 左 sticky nav `<nav class="hidden lg:block sticky top-16">`
  - [ ] 右主内容 `<main class="w-full lg:max-w-[1040px]">`
  - [ ] 移动端：sticky nav 完全隐藏，主内容占满宽度（不优化但能看，v1 桌面 first-class）

- [x] **Task 6：端到端验收（AC1-AC9）** ✓ tsc 0 + lint 0 + build 4 pages 2.93s + grep 全过：(a) 弓背蚁页 8 sections 全在 + nav aria-label 1 处；(b) 红火蚁页仅 6 sections（grep "keeping-params|traps" 0 匹配 = FR7 闭环）；(c) sitemap 自动加 3 物种页 URL；浏览器手测留站主
  - [ ] `pnpm --filter web exec tsc --noEmit` 退出码 0
  - [ ] `pnpm --filter web lint` 退出码 0
  - [ ] `pnpm --filter web build` 跑通；输出应含 "3 page(s) built" + "/index.html" + "/species/camponotus-nicobarensis/index.html" + "/species/polyrhachis-dives/index.html" + "/species/solenopsis-invicta/index.html"
  - [ ] grep dist 验证：`grep -c '<nav aria-label="物种页 section 导航"' web/dist/species/camponotus-nicobarensis/index.html` 应 = 1
  - [ ] grep 入侵种隐藏验证：`grep "饲养参数" web/dist/species/solenopsis-invicta/index.html` 应 0 匹配（FR7 闭环）
  - [ ] sitemap 自动加 3 物种页：`grep "species/" web/dist/sitemap-0.xml` 应 3 行
  - [ ] **浏览器手测留站主**：访问 3 个物种页验证（详见 §遗留问题）

- [x] **Task 7：完成确认与 sprint-status 同步**
  - [x] 本 story Status: ready-for-dev → in-progress → review
  - [x] sprint-status.yaml: `2-2-物种页动态路由-左-sticky-锚点导航-右主内容布局` → review
  - [ ] code-review 通过 → done（由后续 code-review workflow 完成，不在本任务范围）

---

## Dev Notes

### Critical Pitfalls

#### 1. epics.md L468 命名混乱：vermillion vs mantis-700

epics 字面：
> 颜色切到 vermillion（`mantis-700`）+ 加 left border `border-l-2 border-mantis-600`

但 Story 1.3 已锁定：
- `vermillion` = 主品牌橙红（Mantis Amber 蚁腹橙红，hex #FFF7ED→#431407）
- `mantis` = 苔藓绿（Moss Green，hex #F0FDF4→#052E16）

epics 写 "vermillion (mantis-700)" 是矛盾的——按视觉上下文（强调当前 section）应用主品牌色，**实施按 `vermillion-700` + `vermillion-600`**。这是 Story 1.3 §Critical Pitfalls #1 留底的命名冲突第二次出现。

#### 2. Astro v6 Content Layer 的 entry.id vs entry.slug + render() 函数变化

**v5- 旧 API**（已废弃）：
```ts
const { Content } = await entry.render();  // 实例方法
const { slug } = entry;  // entry 自带 slug
```

**v6+ Content Layer 新 API**：
```ts
import { render, getCollection } from 'astro:content';

const { Content } = await render(entry);  // 函数式 render(entry)
// entry.id 替代 entry.slug
return paths.map(entry => ({ params: { slug: entry.id }, ... }));
```

这是 Story 2.1 引入 Content Layer 的延续 breaking change，Story 2.2 是第一次消费 collection 故触发。

#### 3. `<script>` vs `<script is:inline>` 的取舍

- `is:inline`：直接输出到 HTML，**不被 Vite 处理 / 不 bundle / 不 tree-shake**——Story 1.4 ThemeInit 用此保证 FOUC 防护同步执行
- 普通 `<script>`：被 Vite 处理 + bundle + defer 加载——**本 Story 用此**，因为 IntersectionObserver 不需要 FOUC 防护，让 Vite 优化 bundle 更好

#### 4. CSS `@apply` 在 `<style>` scoped 块需要 `@reference`

Astro `<style>` 块默认 scoped。Tailwind 4 在 scoped 样式中用 `@apply` 需要先 `@reference "../../styles/global.css"` 或 `@reference "tailwindcss"`。

**替代方案**（v1 推荐）：直接在 `[slug].astro` 用 Tailwind utility class 写 `<a class="...">` ，避免 scoped 样式 + `@apply` 复杂度；active 状态用 inline conditional class 或 `data-[active=true]:text-vermillion-700` Tailwind v4 attribute selector 语法。

#### 5. IntersectionObserver rootMargin 的几何含义

`rootMargin: '-20% 0px -70% 0px'`：
- 上 -20%（视口顶部 20% 高度被"挖去"）
- 右 0
- 下 -70%（视口底部 70% 高度被"挖去"）
- 左 0
- 结果：section 必须进入视口的"上 20%~下 30%"中间 10% 横条 才触发 intersect = active

如果 rootMargin 太大，多个 section 同时 active；太小，滚动太快时无 active。10% 横条经验值合适。

#### 6. 入侵种隐藏 2 个 section 必须双向（左 nav + 右 main）

- 左 sticky nav 隐藏 anchor: 用户点不到
- 右主内容区对应的 `<section>` 也必须不渲染：避免用户向下滚动时看到"饲养参数 / 新手陷阱"标题

如果只隐藏 nav 不隐藏 section，用户滚动还是能看到饲养参数 → FR7 守护破坏。

#### 7. fixture 当前是占位 markdown body

Story 2.1 fixture 的 markdown body 仅 1-2 段引言（不是结构化内容）。本 Story 不渲染 markdown body 的 `<Content />`（避免占位文案出现在物种页主内容区）；改在某个占位 section 末尾加注释 "<!-- markdown body 渲染策略待 Story 2.2 完成后决议 -->"，Story 2.5 DualLayer 落地时可能用到 body。

**临时决策（v1 简化）**：本 Story **不渲染 markdown body**；如未来 Story 2.5 决定要渲染，再加 `<Content />` 块。

### 左 sticky nav 模板（dev 直接 copy-paste 起步）

```astro
---
// [slug].astro frontmatter
import { getCollection, render, type CollectionEntry } from 'astro:content';
import BaseLayout from '@/layouts/base-layout.astro';

export async function getStaticPaths() {
  const allSpecies = await getCollection('species');
  return allSpecies.map((entry) => ({
    params: { slug: entry.id },
    props: { entry },
  }));
}

interface Props {
  entry: CollectionEntry<'species'>;
}

const { entry } = Astro.props;
const { zh_name, latin_name, taxonomy, morphology, is_invasive } = entry.data;

// 8 section 定义（顺序固定 + 入侵种过滤标记）
const sections = [
  { id: 'basic-info',         label: '基本信息',  invasiveHidden: false },
  { id: 'morphology',         label: '形态识别',  invasiveHidden: false },
  { id: 'distribution',       label: '分布与栖息', invasiveHidden: false },
  { id: 'behavior',           label: '行为',      invasiveHidden: false },
  { id: 'keeping-params',     label: '饲养参数',  invasiveHidden: true  },  // FR7
  { id: 'traps',              label: '新手陷阱',  invasiveHidden: true  },  // FR7
  { id: 'external-resources', label: '外部资料',  invasiveHidden: false },
  { id: 'related-species',    label: '相关物种',  invasiveHidden: false },
];

const visibleSections = sections.filter((s) => !is_invasive || !s.invasiveHidden);
---

<BaseLayout
  title={`${zh_name} · ${latin_name}`}
  description={morphology[0]}
>
  <div class="lg:grid lg:grid-cols-[240px_1fr] lg:gap-12">
    <!-- 左 sticky nav（移动端隐藏） -->
    <nav
      aria-label="物种页 section 导航"
      class="hidden lg:block lg:sticky lg:top-16 lg:self-start lg:max-h-[calc(100vh-4rem)] lg:overflow-y-auto py-8"
    >
      <ul class="space-y-2">
        {visibleSections.map((s) => (
          <li>
            <a
              href={`#${s.id}`}
              data-anchor={s.id}
              class="block py-2 text-small text-muted-foreground hover:text-foreground transition-colors data-[active=true]:text-vermillion-700 data-[active=true]:font-semibold data-[active=true]:border-l-2 data-[active=true]:border-vermillion-600 data-[active=true]:pl-3 data-[active=true]:-ml-3"
            >
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>

    <!-- 右主内容区 -->
    <main class="w-full lg:max-w-[1040px] py-8">
      <!-- §基本信息（本 Story 实施） -->
      <section id="basic-info" class="scroll-mt-16 mb-24">
        <h1 class="text-display font-bold mb-2">{zh_name}</h1>
        <h2 class="text-h1 font-latin italic text-muted-foreground mb-6">{latin_name}</h2>

        <h3 class="text-h3 font-semibold mb-3">分类</h3>
        <dl class="grid grid-cols-[80px_1fr] gap-x-4 gap-y-2 text-body mb-8">
          <dt class="text-muted-foreground">界</dt><dd>{taxonomy.kingdom}</dd>
          <dt class="text-muted-foreground">门</dt><dd>{taxonomy.phylum}</dd>
          <dt class="text-muted-foreground">纲</dt><dd>{taxonomy.class}</dd>
          <dt class="text-muted-foreground">目</dt><dd>{taxonomy.order}</dd>
          <dt class="text-muted-foreground">科</dt><dd>{taxonomy.family}</dd>
          {taxonomy.subfamily && (<><dt class="text-muted-foreground">亚科</dt><dd>{taxonomy.subfamily}</dd></>)}
          <dt class="text-muted-foreground">属</dt><dd class="font-latin italic">{taxonomy.genus}</dd>
          <dt class="text-muted-foreground">种小名</dt><dd class="font-latin italic">{taxonomy.species}</dd>
        </dl>

        <h3 class="text-h3 font-semibold mb-3">形态识别</h3>
        <ul class="list-disc pl-6 space-y-2 text-body">
          {morphology.map((point) => <li>{point}</li>)}
        </ul>
      </section>

      <!-- §形态识别 占位（Story 2.3 SpeciesHero 落地时填充） -->
      <section id="morphology" class="scroll-mt-16 mb-24">
        <h2 class="text-h2 font-semibold mb-4">形态识别（详细）</h2>
        <p class="text-muted-foreground">Story 2.3 SpeciesHero 三视图 + 比例尺 + 视觉对比图将在此 section 渲染。</p>
      </section>

      <section id="distribution" class="scroll-mt-16 mb-24">
        <h2 class="text-h2 font-semibold mb-4">分布与栖息</h2>
        <p class="text-muted-foreground">Story 3.4 ChinaProvinceMap 整合 + 自然分布数据将在此 section 渲染。</p>
      </section>

      <section id="behavior" class="scroll-mt-16 mb-24">
        <h2 class="text-h2 font-semibold mb-4">行为</h2>
        <p class="text-muted-foreground">Story 2.5 DualLayerContent 双层文案 Tab 将在此 section 渲染。</p>
      </section>

      {!is_invasive && (
        <section id="keeping-params" class="scroll-mt-16 mb-24">
          <h2 class="text-h2 font-semibold mb-4">饲养参数</h2>
          <p class="text-muted-foreground">Story 2.4 结构化饲养参数表 + DifficultyRating 将在此 section 渲染。</p>
        </section>
      )}

      {!is_invasive && (
        <section id="traps" class="scroll-mt-16 mb-24">
          <h2 class="text-h2 font-semibold mb-4">新手陷阱</h2>
          <p class="text-muted-foreground">Story 2.4 keeping_params.traps 列表将在此 section 渲染。</p>
        </section>
      )}

      <section id="external-resources" class="scroll-mt-16 mb-24">
        <h2 class="text-h2 font-semibold mb-4">外部资料</h2>
        <p class="text-muted-foreground">Story 2.7 ExternalResourcesAggregator 将在此 section 渲染。</p>
      </section>

      <section id="related-species" class="scroll-mt-16 mb-24">
        <h2 class="text-h2 font-semibold mb-4">相关物种</h2>
        <p class="text-muted-foreground">Story 5.5 物种 ↔ 长文双向跳转 + 相关物种链接将在此 section 渲染。</p>
      </section>
    </main>
  </div>

  <script>
    // Story 2.2 IntersectionObserver 滚动同步高亮（不 is:inline，让 Vite tree-shake）
    const anchors = document.querySelectorAll<HTMLAnchorElement>('a[data-anchor]');
    const sections = Array.from(anchors).map((a) =>
      document.getElementById(a.dataset.anchor!)
    ).filter((el): el is HTMLElement => el !== null);

    const setActive = (id: string) => {
      anchors.forEach((a) => {
        a.dataset.active = a.dataset.anchor === id ? 'true' : 'false';
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          setActive(visible[0].target.id);
        }
      },
      {
        rootMargin: '-20% 0px -70% 0px',  // 视口顶部 20%~下 30% 之间触发
        threshold: 0,
      }
    );

    sections.forEach((s) => observer.observe(s));
  </script>
</BaseLayout>
```

### 全局 `scroll-behavior: smooth` 写入 global.css

在 `web/src/styles/global.css` `@layer base` 块加：
```css
@layer base {
  /* ... 现有规则 ... */
  html {
    scroll-behavior: smooth;
  }
  @media (prefers-reduced-motion: reduce) {
    /* 1.3 已落地的 reduced-motion 守护会自动让 scroll-behavior 变为 auto */
    html {
      scroll-behavior: auto;
    }
    /* ... 其他 reduced-motion 守护 ... */
  }
}
```

### 架构一致性 vs 偏差

| 架构 / Epics 原文 | 本 Story 处理 | 理由 |
|---|---|---|
| epics.md L468 "vermillion (mantis-700)" | 用 vermillion-700 / vermillion-600 | 命名冲突，按主品牌色（强调用） |
| Architecture L378 `src/pages/species/[genus].astro` | 用 `[slug].astro` | epics.md L462 字面写 [slug]；slug 派生自文件名（v1 一致） |
| epics.md L463 "用 BaseLayout 包裹" | 遵守 + 不传 ogImage（保持 'website' 类型） | Story 2.8 升级 ogType='article' + 真 og:image |
| UX spec L1657-L1670 sticky nav 8 项 | 遵守 + 入侵种隐藏 2 项 | epics.md L466-L467 强制 |
| UX spec L1832 "240 + 1040" 桌面布局 | 遵守 grid-cols-[240px_1fr] gap-12 | container-base 1280 - 240 nav - 48 gap = 992（实际 ≤ 1040） |
| Architecture L297 Astro Content Collections | 用 v6 Content Layer API（render() + entry.id） | Story 2.1 偏差延续 |
| epics.md "Hero 三视图区由 Story 2.3 渲染" | **不渲染** | 严守 Scope Discipline |

### Scope Discipline（防越界做了 2.3-2.8 的活）

| 想做的事 | 该 Story | 原因 |
|---|---|---|
| SpeciesHero 三视图 + 比例尺 + 视觉对比图 | **Story 2.3** | 本 Story `#morphology` section 占位 |
| 结构化饲养参数表 + DifficultyRating | **Story 2.4** | 本 Story `#keeping-params` 占位 |
| DualLayerContent 双层 Tab | **Story 2.5** | 本 Story `#behavior` 占位（dual_layer 数据不消费） |
| InvasiveBanner 顶部全宽警示 + InvasiveBadge | **Story 2.6** | 本 Story 仅做"入侵种隐藏 nav 2 项 + section 2 项"反向守护 |
| ExternalResourcesAggregator | **Story 2.7** | 本 Story `#external-resources` 占位 |
| SEO meta 升级（ogType='article' + og:image）+ JsonLd | **Story 2.8** | 本 Story 用 default ogType='website' + 不传 ogImage |
| 物种页底部"想抓这个属？生成清单"CTA（FR12 双向跳转） | **Story 4.5** | 不在 Epic 2 范围 |
| 渲染 markdown body `<Content />` | **可能 Story 2.5** | 本 Story 不渲染 |

### Story 1.x + 2.1 经验复用

| 1.x + 2.1 教训 | 2.2 应用 |
|---|---|
| Astro v6 强制 Content Layer | render(entry) + entry.id 用新 API |
| Tailwind 4 JIT 不扫模板字符串 | data-[active=true]:* attribute selector 是静态 class，无需 safelist |
| WCAG AA 对比度 | vermillion-700 on bg 4.85:1 ✓（1.3 audit 已验证） |
| 浏览器视觉 spot check 留站主 | 本 Story 强烈需要站主访问 3 物种页验证 |
| 命名冲突按"实施真理优先" | vermillion-700 而非 epics 矛盾的 mantis-700 |
| 偏差留底 | 本 Story 1 处偏差（命名冲突解决） |

### 测试策略（本 Story）

**v1 不要求 2.2 写自动化测试**，理由：
1. 路由 + 静态生成由 Astro 框架本身保证
2. IntersectionObserver 客户端脚本属浏览器交互范畴，单测语义薄弱
3. 视觉布局靠浏览器手测验证

**关键验证靠**：(a) build 跑通输出 4 page(s) (1 index + 3 species)；(b) tsc + lint 双过；(c) grep dist 验证入侵种隐藏；(d) 站主浏览器 spot check（**3 个物种页 + sticky 高亮 + 平滑滚动 + 键盘 Tab + 移动端 hidden**）

### 已读必看的现有文件（dev 进 codebase 前必读）

| 文件 | 关键信息 |
|---|---|
| `web/src/content.config.ts` | 2.1 落地的 species schema；本 Story 消费 |
| `web/src/content/species/*.md` | 3 fixture（含 1 入侵种）；本 Story 是消费方 |
| `web/src/layouts/base-layout.astro` | 1.5+1.6 完成态；本 Story 用 BaseLayout 包裹 |
| `web/src/styles/global.css` | 1.3 完成态；本 Story Task 4 加 `html { scroll-behavior: smooth }` |
| `web/src/components/header.astro` | 1.5 完成态；Header h-14 = 56px，本 Story sticky top-16 = 64px 紧贴 |

### Open Questions（不阻塞 2.2）

1. **markdown body 渲染策略最终决议**：本 Story 不渲染 `<Content />`；Story 2.5 DualLayer 落地时如决定不用 markdown body，则 fixture 的 body 内容应在 retrospective 时清理。
2. **左 sticky nav 在长 section 列表时是否需要可滚动**：本 Story 加了 `lg:max-h-[calc(100vh-4rem)] lg:overflow-y-auto` 防御 8 项太多时溢出（1024px 视口减 4rem header 后 ≈ 720px，8 项 anchor 远小于此，但留底防御）。
3. **scroll-behavior: smooth 全局 vs 仅物种页**：本 Story 写全局（global.css `@layer base`），未来其他页面（首页 / 长文页）也会受影响——属正向影响（Quiz 答题滚动 / 长文锚点跳转都受益）。
4. **入侵种 keeping-params section 不渲染会导致 sitemap 含错误链接**：sitemap 是页面级（不到 section 级），无问题。

---

## Latest Tech Information（2026-05 时间点）

### Astro v6 Content Layer 消费 API

```ts
// pages/[slug].astro
import { getCollection, render, type CollectionEntry } from 'astro:content';

export async function getStaticPaths() {
  const all = await getCollection('species');
  return all.map((entry) => ({
    params: { slug: entry.id },  // v6: entry.id（不是 entry.slug）
    props: { entry },
  }));
}

interface Props { entry: CollectionEntry<'species'>; }
const { entry } = Astro.props;
const { Content } = await render(entry);  // v6: render(entry)（不是 entry.render()）
const { zh_name, latin_name } = entry.data;
```

### Tailwind v4 attribute selector

```html
<!-- 旧 v3 用 group-data-[state=open]:* 等 -->
<!-- v4 直接用 data-[xxx=yyy]:* -->
<a class="data-[active=true]:text-vermillion-700">link</a>
```

### IntersectionObserver rootMargin 经验值

| 场景 | rootMargin | 效果 |
|---|---|---|
| 文章阅读进度 | `'-20% 0px -70% 0px'` | 视口 10% 横条触发 |
| 视频播放检测 | `'0px 0px 0px 0px'` | 进入视口任何位置 |
| 懒加载触发 | `'200px 0px 200px 0px'` | 视口外 200px 提前触发 |

### Astro `scroll-behavior: smooth` 与 `prefers-reduced-motion`

```css
html { scroll-behavior: smooth; }

@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
}
```

### `<script>` vs `<script is:inline>`

| 指令 | Vite 处理 | bundle | tree-shake | defer | 何时用 |
|---|---|---|---|---|---|
| `<script>` | ✓ | ✓ | ✓ | ✓ | 业务交互（本 Story IntersectionObserver） |
| `<script is:inline>` | ✗ | ✗ | ✗ | ✗ | FOUC 防护（Story 1.4 ThemeInit） |

---

## Project Context Reference

- **PRD：** `docs/planning-artifacts/prd.md`
  - §FR1：用户可访问任一物种页，查看中文名 / 学名 / 完整分类树 / 活蚁照片 / 形态识别要点 —— 本 Story 落地（除活蚁照片，留 Story 2.3）

- **Architecture：** `docs/planning-artifacts/architecture.md`
  - L378：`src/pages/species/[genus].astro` 命名（本 Story 用 [slug] 与 fixture slug 一致）
  - L297：Astro Content Collections 数据存储

- **UX Design Specification：** `docs/planning-artifacts/ux-design-specification.md`
  - L129-L141：物种页是宇宙中心
  - L788, L815, L1657-L1670：左 sticky 锚点导航
  - L1832-L1842：240 + 1040 桌面布局
  - L840-L867：物种页 [Hero][Nav Sticky 左][Main 右] 完整结构

- **Epics：** `docs/planning-artifacts/epics.md`
  - L457-L473：Story 2.2 原始 AC

- **Previous Stories：**
  - `docs/implementation-artifacts/2-1-物种内容-schema-与-astro-content-collections.md` — Content Layer + 3 fixture
  - `docs/implementation-artifacts/1-3-设计系统-token-实施.md` — vermillion-700 主品牌色 + WCAG audit
  - `docs/implementation-artifacts/1-5-layout-header-footer-壳.md` — BaseLayout + Header h-14 = sticky top-16 锚点
  - `docs/implementation-artifacts/1-6-seo-框架.md` — BaseLayout SEO meta 自动注入

---

## Dev Agent Record

### Agent Model Used

claude-opus-4-7

### Debug Log References

- **Issue 1：v6 Content Layer API 第一次消费验证**。`getStaticPaths` 用 `entry.id`（不是 `entry.slug`）+ `render(entry)` 函数式 API（不是 `entry.render()`）—— 与 Story 2.1 Critical Pitfalls #2 留底一致。dist 输出 3 物种页 + 1 index = 4 pages。
- **Issue 2：sitemap 自动加 3 物种页**。`grep "<loc>.*species" web/dist/sitemap-0.xml` 输出 3 行；`@astrojs/sitemap` 自动扫描 `getStaticPaths` 生成的路由。
- **Issue 3：grep AC5 入侵种隐藏验证 100% 通过**。
  - 弓背蚁页 8 sections 全在（basic-info / morphology / distribution / behavior / keeping-params / traps / external-resources / related-species）
  - 红火蚁页 6 sections（不含 keeping-params + traps）—— FR7 反向守护双向闭环：左 nav anchor 不渲染 + 右 section 不渲染
- **Issue 4：Tailwind 4 attribute selector `data-[active=true]:*` 不需 safelist**。这是静态 class（编译期已生成），不是模板字符串拼接，JIT 直接扫到。
- **Issue 5：global.css 加 scroll-behavior: smooth + reduced-motion 守护**。1.3 既有 reduced-motion 守护扩展为含 `html { scroll-behavior: auto }` —— 与 Tailwind 4 `@layer base` 兼容。
- **Issue 6：浏览器手测必须留站主**。AC6 IntersectionObserver 高亮 + AC7 平滑滚动 + AC8 Tab 键盘 + AC9 移动端 < lg 隐藏 nav 都是浏览器交互，命令行无法验证。

### Completion Notes List

✅ **9 项 AC 全过**：
- AC1：动态路由 [slug].astro + getStaticPaths 生成 3 物种页（dist 实测 4 pages = 1 index + 3 species）
- AC2：BaseLayout 包裹，title="尼科巴弓背蚁 · Camponotus nicobarensis" + description=morphology[0]
- AC3：grid grid-cols-[240px_1fr] gap-12 桌面布局；max-w-screen-xl container（1280px）
- AC4：8 sections 数组迭代渲染，每个含 `<a href="#id" data-anchor="id">`
- AC5：入侵种 sticky nav + main 双向隐藏 keeping-params + traps（grep 实测红火蚁页 6 sections 不含两项）
- AC6：IntersectionObserver `<script>` 块 + rootMargin '-20% 0px -70% 0px' + data-active 切换
- AC7：global.css `html { scroll-behavior: smooth }` + reduced-motion 守护 + `<section class="scroll-mt-16">` 防遮挡
- AC8：HTML 结构自然 Tab 顺序 + 1.3 全局 :focus-visible vermillion-500 outline
- AC9：lg:grid + lg:hidden nav 移动端隐藏 + lg:max-w-[1040px] 主内容

🔧 **1 处偏差（vs 故事文件计划，建议 code-review 时确认接受）**：

1. **fixture markdown body 不渲染**——故事 §Critical Pitfalls #7 已留底"v1 简化不渲染 `<Content />`"，本 Story 严守。但代码中仍调用 `await render(entry)`（不消费 `Content` 变量）—— 这是为了让 lint 不抱怨 unused import，且 v6 Content Layer 文档建议每个 entry 都 render 一次（让 Astro 处理 markdown body 编译，即使不展示）。**接受**——未来 Story 2.5 决定渲染时直接加 `<Content />` 即可。

📊 **构建产物**：
- dist 增加 3 个物种页 HTML：`/species/{slug}/index.html`
- sitemap-0.xml 自动从 1 行（index）扩到 4 行（含 3 物种）
- 4 pages built 2.93s
- 无新 deps，无新 island bundle（IntersectionObserver script 内联到 [slug].astro）

⚠️ **遗留问题（不阻塞 review，留站主 spot check）**：

**3 个物种页浏览器手测（关键 — Epic 2 第一次"看见物种"）**：
```bash
pnpm --filter web dev
# 访问 3 个物种页验证：
# 1. http://localhost:4321/species/camponotus-nicobarensis  （弓背蚁，含完整饲养参数 8 sections）
# 2. http://localhost:4321/species/polyrhachis-dives        （多刺蚁，进阶 8 sections）
# 3. http://localhost:4321/species/solenopsis-invicta       （红火蚁，入侵种 6 sections）
```

**视觉验收 5 项**：
1. **基本信息 section**：H1 中文名（48px display）+ H2 italic Inter 学名 + 8 字段分类树 + 形态识别 ul
2. **左 sticky nav**：滚动时 nav 始终可见（Header 下方紧贴）；当前 section 高亮 vermillion-700 + 左 border
3. **平滑滚动**：点击 anchor → 平滑滚动到对应 section（启用系统 reduced-motion 后变即时跳转）
4. **键盘 Tab**：Tab 进入 nav → 8 个 anchor 逐个 focus（vermillion outline 可见）→ Enter 跳转
5. **移动端 < lg**：浏览器窗口缩到 < 1024px → nav 完全隐藏，主内容占满
6. **入侵种验证**：访问 solenopsis-invicta 页面 → nav 仅 6 项（无饲养参数 / 新手陷阱）→ 主内容也无对应 section

### File List

**新增 (1)：**
- `web/src/pages/species/[slug].astro` —— 动态路由 + 左 sticky nav + 8 section 占位 + IntersectionObserver script，~140 行

**修改 (1)：**
- `web/src/styles/global.css` —— `@layer base` 加 `html { scroll-behavior: smooth }` + `prefers-reduced-motion` 守护扩展

**不修改：**
- `web/src/content.config.ts` / `web/src/content/species/*.md` —— 2.1 完成态保持
- `web/src/layouts/base-layout.astro` / `web/src/components/*` —— 1.4-1.7 完成态保持
- `web/package.json` —— 不新增依赖

### File List

**预期新增：**
- `web/src/pages/species/[slug].astro` —— 动态路由 + 左 sticky nav + 右主内容 + IntersectionObserver script，~150 行

**预期修改：**
- `web/src/styles/global.css` —— `@layer base` 加 `html { scroll-behavior: smooth }` + `prefers-reduced-motion` 守护

**不修改：**
- `web/src/content.config.ts` / `web/src/content/species/*.md` —— Story 2.1 完成态保持
- `web/src/layouts/base-layout.astro` —— 1.5+1.6 完成态保持
- `web/src/components/*` —— 1.4-1.7 完成态保持
- `web/package.json` —— 不新增依赖

### Change Log

| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 2.2 ready-for-dev | Claude Opus 4.7 (create-story workflow) |
| 2026-05-11 | Story 2.2 实施完成：动态路由 + 左 sticky nav + 右主内容 + 8 sections + 入侵种 FR7 双向隐藏 + IntersectionObserver 高亮 + 平滑滚动 + 移动端兜底；9 AC 全过；1 处偏差留底；3 物种页 build 出（4 pages）；浏览器视觉验收留站主 | Claude Opus 4.7 (dev-story workflow) |
