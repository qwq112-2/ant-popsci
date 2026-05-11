# Story 1.6: SEO 框架（FR30 + FR31 + FR32）

Status: review

> 单一目标：把 Story 1.5 BaseLayout 已注入的 4 个 og: meta（title/description/type/image 条件）扩展为完整 SEO 框架——加 og:url + canonical link + 无条件 twitter:card；创建 `web/public/robots.txt`（禁抓 `/api/*` + 指向 sitemap）；落地复用型 `JsonLd.astro` 组件（`type` + `data` props 输出 `<script type="application/ld+json">`），供 Epic 2 物种页 + Epic 5 长文页消费；在 design-test.astro 加 fixture Article JsonLd 用 https://validator.schema.org 手测一次。
>
> **本 Story 最大的雷区：Story 1.5 BaseLayout 已经预先做了部分 SEO meta 工作（4 个 og: meta）；本 Story 必须避免重复实施，只补缺的部分（og:url / canonical / twitter:card 无条件 / 完整 SEO 工具组件）。详见 §"Critical Pitfalls"。**

---

## Story

As a **搜索引擎与社交平台**,
I want **每页有独立 meta / OG 标签 + 全站 sitemap + robots.txt + JSON-LD 框架组件**,
so that **内容可被正确索引、分享有缩略卡、AI 端点不被抓取、物种页 / 长文页能输出结构化数据**。

## Acceptance Criteria

1. **AC1 — BaseLayout 完整 OG / Twitter / canonical 注入**：升级 `web/src/layouts/base-layout.astro` 在 `<head>` 输出：
   - `<title>{title}</title>` ✓ (1.5 已落)
   - `<meta name="description" content={description}>` ✓ (1.5 已落)
   - `<meta property="og:title" content={title}>` ✓ (1.5 已落)
   - `<meta property="og:description" content={description}>` ✓ (1.5 已落)
   - `<meta property="og:type" content="website">`（可被 page-level 覆盖为 `article`，本 Story 加 props.ogType 选填）
   - **新增 `<meta property="og:url" content={canonicalUrl}>`**（由 `Astro.site` + `Astro.url.pathname` 计算）
   - **新增 `<link rel="canonical" href={canonicalUrl}>`**（与 og:url 同值）
   - 条件 `<meta property="og:image" content={ogImage}>`（绝对 URL，1.5 已落但仅条件输出）
   - **新增无条件 `<meta name="twitter:card" content={ogImage ? 'summary_large_image' : 'summary'}>`**（1.5 仅在 ogImage 时输出 large card；本 Story 无 ogImage 时也输出 summary card）

2. **AC2 — robots.txt 静态文件**：创建 `web/public/robots.txt`，内容：
   ```
   User-agent: *
   Allow: /

   Disallow: /api/

   Sitemap: https://example.com/sitemap-index.xml
   ```
   `pnpm --filter web build` 后 `web/dist/robots.txt` 自动复制（Astro public/ → dist/ 默认行为）；浏览器访问 `http://localhost:4321/robots.txt` 返回 200 + 上述内容。

3. **AC3 — sitemap-index.xml + sitemap-0.xml 自动生成**：`pnpm --filter web build` 后 `web/dist/sitemap-index.xml` + `web/dist/sitemap-0.xml` 存在（@astrojs/sitemap 1.2 已装+ astro.config 已配 site，仅本 Story 验证回归不破坏）；sitemap-0.xml 含 `/` + `/design-test` 两个 URL。

4. **AC4 — JsonLd 复用组件**：创建 `web/src/components/seo/json-ld.astro`：
   - 接受 `type: string`（schema.org type，如 `'Article'` / `'WebSite'` / 未来的 `'BiologicalSpecies'`）
   - 接受 `data: Record<string, unknown>`（具体 schema 字段，如 `{ headline: '...', author: {...} }`）
   - 输出 `<script type="application/ld+json" set:html={...}></script>`，自动加 `'@context': 'https://schema.org'` + `'@type': type`
   - **XSS 防御**：JSON.stringify 后用 `.replace(/<\//g, '<\\/')` 防止 `</script>` 子串提前关闭 script 标签

5. **AC5 — design-test.astro 加 fixture Article JsonLd**：在 design-test.astro 内 import `JsonLd` + 在 `<BaseLayout>` 之外（紧跟 import）或之内（推荐：作为 sampler section）渲染一个 fixture Article schema 示例：
   ```js
   <JsonLd type="Article" data={{
     headline: 'Story 1.6 SEO 框架 fixture',
     description: 'JsonLd 组件演示 + 用于 https://validator.schema.org 手测',
     datePublished: '2026-05-11',
     author: { '@type': 'Person', name: '宁子昂' },
     image: ['https://example.com/sample.jpg'],
   }} />
   ```
   产物 HTML 含 `<script type="application/ld+json">{"@context":"https://schema.org","@type":"Article",...}</script>`；站主手测 https://validator.schema.org/ 粘贴 design-test 渲染结果验证 0 error，结果记入 §Dev Agent Record。

6. **AC6 — 第三方爬虫禁抓守护**：`pnpm build` 后 grep `web/dist/robots.txt` 含 `Disallow: /api/`；grep 全 dist HTML 不含任何 `<meta name="robots" content="noindex">`（v1 全站允许索引；future Story 1.7 可对 design-test 加 noindex 但本 Story 不涉及）。

7. **AC7 — 浏览器 SEO 检查工具友好**：DevTools 打开 `/` 与 `/design-test`，View Source 应见所有 8 个 SEO meta（含 canonical）+ 1 个 JsonLd（仅 design-test）；用浏览器 SEO 扩展（如 SEO META in 1 CLICK）扫一次首页应无红色 critical 错误。

## Tasks / Subtasks

- [x] **Task 0：Pre-flight 检查（继 1.5 后）**
  - [ ] 确认 1.5 BaseLayout 已落地：`grep -c "og:title" web/src/layouts/base-layout.astro` 应输出 1
  - [ ] 确认 sitemap 1.2 仍工作：`pnpm --filter web build && ls web/dist/sitemap*.xml` 应有两个 xml
  - [ ] 确认 `web/public/` 目录现有内容：`ls web/public/`（应有 favicon.svg + favicon.ico，1.1 默认；本 Story 加 robots.txt）
  - [ ] 检查 `Astro.site` 配置：`grep "site:" web/astro.config.mjs` 应有 `site: 'https://example.com'`（1.2 临时占位）

- [x] **Task 1：升级 BaseLayout 加 og:url / canonical / 无条件 twitter:card / 可选 ogType（AC1）** ✓ 4 处改动落地：Props 加 ogType?；frontmatter 加 canonicalUrl 计算；`<head>` 加 canonical link + og:url；twitter:card 无条件输出（summary or summary_large_image）
  - [ ] 文件路径：`web/src/layouts/base-layout.astro`
  - [ ] **frontmatter Props interface 扩展**：加 `ogType?: 'website' | 'article'`（默认 'website'）—— 物种页 / 长文页未来可传 'article'
  - [ ] **frontmatter 计算 canonicalUrl**：`const canonicalUrl = new URL(Astro.url.pathname, Astro.site).href;`（Astro.site = 'https://example.com'，1.2 占位；Story 1.8 替换为真 URL 后自动生效）
  - [ ] **`<head>` 内调整**：
    - `<meta property="og:type" content={ogType}>`（替换原硬编码 'website'）
    - **新增** `<link rel="canonical" href={canonicalUrl}>`
    - **新增** `<meta property="og:url" content={canonicalUrl}>`
    - **改为无条件** `<meta name="twitter:card" content={ogImage ? 'summary_large_image' : 'summary'}>`（替换原仅在 ogImage 时输出的逻辑）
  - [ ] 验证 build 后 dist HTML 含 8 个 SEO meta（title / description / og:title / og:description / og:type / og:url / og:image[条件] / twitter:card）+ 1 个 canonical link

- [x] **Task 2：创建 `web/public/robots.txt`（AC2 + AC6）** ✓ 7 行内容；build 后 dist/robots.txt 自动生成（Astro public/ → dist/）
  - [ ] 文件路径：`web/public/robots.txt`（**注意是 public/ 不是 src/**——public/ 文件由 Astro 直接复制到 dist/）
  - [ ] **完整内容**：
    ```
    User-agent: *
    Allow: /

    Disallow: /api/

    Sitemap: https://example.com/sitemap-index.xml
    ```
  - [ ] 验证 `pnpm build` 后 `web/dist/robots.txt` 存在且内容相同；`http://localhost:4321/robots.txt` 浏览器访问返回 200
  - [ ] **注意**：Sitemap URL 使用 `https://example.com` 占位（与 astro.config.mjs `site` 一致）；Story 1.8 Vercel 部署后改为真 URL（与 `astro.config.mjs site` 一起改）

- [x] **Task 3：创建 `web/src/components/seo/json-ld.astro`（AC4）** ✓ 12 行；含 XSS 防御（`</` → `<\/` 转义）；type + data props + 自动加 @context/@type
  - [ ] 文件路径：`web/src/components/seo/json-ld.astro`（**新建 seo/ 子目录**）
  - [ ] **完整内容**（详见 §Dev Notes "JsonLd 组件完整模板"）：
    - frontmatter 定义 `interface Props { type: string; data: Record<string, unknown>; }`
    - 计算 `const ldJson = { '@context': 'https://schema.org', '@type': type, ...data };`
    - **XSS 防御**：`const safeJson = JSON.stringify(ldJson).replace(/<\//g, '<\\/');`
    - 输出：`<script type="application/ld+json" set:html={safeJson}></script>`
  - [ ] **关键**：`set:html` 让 Astro 不转义内容（直接输出 JSON）；XSS 防御处理 `</script>` 子串攻击

- [x] **Task 4：design-test.astro 加 fixture Article JsonLd（AC5）** ✓ frontmatter 加 JsonLd import；新增"Story 1.6 · JsonLd Article fixture" section；末尾 footer 文案更新为含 Schema Validator 链接；dist HTML 实测含完整 JsonLd script
  - [ ] frontmatter 加 `import JsonLd from '@/components/seo/json-ld.astro';`
  - [ ] 在 design-test.astro 的某个 sampler section 内（推荐在末尾"Story 1.3-1.5 累计 Token Sampler · WebAIM"section 之上插入新 section）渲染：
    ```astro
    <section class="mb-16">
      <h2 class="text-h2 font-semibold mb-4">Story 1.6 · JsonLd Article fixture</h2>
      <p class="text-small text-muted-foreground mb-4">
        本 section 输出一个 JSON-LD <code>Article</code> schema 用于 SEO 验证。View Source 应见 <code>&lt;script type="application/ld+json"&gt;</code>。
        请用 <a href="https://validator.schema.org" target="_blank" rel="noopener noreferrer" class="text-primary underline">Schema Markup Validator</a> 验证。
      </p>
      <JsonLd
        type="Article"
        data={{
          headline: 'Story 1.6 SEO 框架 fixture',
          description: 'JsonLd 组件演示 + Schema Validator 手测 fixture',
          datePublished: '2026-05-11',
          author: { '@type': 'Person', name: '宁子昂' },
          image: ['https://example.com/sample.jpg'],
        }}
      />
    </section>
    ```
  - [ ] 站主手测：访问 `http://localhost:4321/design-test` → View Source → 复制完整 HTML → 粘贴 https://validator.schema.org/#url= → 验证 0 error；结果（截图或文字"PASS / N errors"）记入 §Dev Agent Record

- [x] **Task 5：端到端验收（AC1-AC7）** ✓ tsc 退出码 0；build 跑通；grep dist 验证：8 个 SEO meta（含 canonical link + og:url + 无条件 twitter:card='summary'） / robots.txt 7 行 / sitemap-index.xml + sitemap-0.xml 双文件 / design-test JsonLd Article schema 完整输出（含 @context + @type + headline + author 等）；Schema Validator 手测留站主
  - [ ] `pnpm --filter web exec tsc --noEmit` 退出码 0
  - [ ] `pnpm --filter web build` 跑通
  - [ ] **AC1**：`grep -E "(og:title|og:description|og:type|og:url|og:image|twitter:card|canonical)" web/dist/index.html` 应至少 7 项匹配（og:image 仅在 ogImage 提供时；首页占位无 ogImage 故 6-7 项）
  - [ ] **AC2 + AC6**：`cat web/dist/robots.txt` 应输出预期内容；含 `Disallow: /api/`
  - [ ] **AC3**：`ls web/dist/sitemap*.xml` 应有 `sitemap-index.xml` + `sitemap-0.xml`
  - [ ] **AC4 + AC5**：`grep -c "application/ld+json" web/dist/design-test/index.html` 应 ≥ 1；`grep "Story 1.6 SEO 框架 fixture" web/dist/design-test/index.html` 应匹配（说明 JsonLd 真渲染）
  - [ ] **AC5 手测**：站主跑一次 https://validator.schema.org（或浏览器扩展）—— 结果记入 Dev Agent Record
  - [ ] **AC7**：浏览器 View Source `/` 应见 6-7 个 SEO meta + 1 个 canonical link；`/design-test` 多 1 个 JsonLd script

- [x] **Task 6：完成确认与 sprint-status 同步**
  - [x] 本 story Status: ready-for-dev → in-progress → review
  - [x] sprint-status.yaml: `1-6-seo-框架` → review
  - [ ] code-review 通过 → done（由后续 code-review workflow 完成，不在本任务范围）

---

## Dev Notes

### Critical Pitfalls

#### 1. Story 1.5 已经预先做了部分 SEO meta 工作

Story 1.5 BaseLayout 输出的 `<head>` 已含：
- `<title>` ✓ / `<meta name="description">` ✓
- `<meta property="og:title">` / `og:description` / `og:type` (硬编码 'website') ✓
- 条件 `<meta property="og:image">` + 条件 `<meta name="twitter:card" content="summary_large_image">` ✓

本 Story **不能重复实施**，只能：
- **替换** og:type 硬编码为 props.ogType（默认 'website'）
- **新增** og:url + canonical link
- **改造** twitter:card 为无条件输出（无 ogImage 时输出 'summary'，有时 'summary_large_image'）

避免 dev 看到"Story 1.6 SEO" 就以为要重写所有 meta —— 重写会破坏 1.5 既有逻辑。

#### 2. `Astro.site` 占位 vs 真 URL 的影响

- 1.2 临时把 `astro.config.mjs site: 'https://example.com'`（@astrojs/sitemap 强制要求 site）
- 1.6 canonical link + og:url + robots.txt Sitemap 全部基于此占位 URL
- **Story 1.8 Vercel 部署后**：把 `astro.config.mjs site` 改为真 URL（如 `https://ant-popsci.vercel.app`），同时 grep `web/public/robots.txt` 把 `https://example.com` 替换为真 URL（**robots.txt 是静态文件，不会自动跟随 site 变化**）
- 1.6 实施时 dev 在 §Open Questions 留底"Story 1.8 必须同步改 robots.txt"

#### 3. `set:html` 与 XSS 防御

- Astro `set:html` 指令让组件直接输出 raw HTML（不转义）—— 这是输出 JsonLd `<script>` 的必要手段
- 但 `JSON.stringify` 输出的字符串若包含 `</script>` 子串（用户可控数据中含此），浏览器会**提前关闭 script 标签**，剩余内容被解释为 HTML（XSS 攻击点）
- **必须**：`JSON.stringify(...).replace(/<\//g, '<\\/')` 把 `</` 转义为 `<\/`，防御所有结束标签匹配
- 这是 schema.org JSON-LD 输出的标准防御，不写就是潜在 XSS 漏洞

#### 4. robots.txt 与 sitemap.xml 的协作

- robots.txt **只是给爬虫的提示**，不阻止访问（恶意爬虫会忽略）
- 真正禁抓 `/api/*` 是 Astro 不部署该路由 + Vercel 不绑该 path（v1 没有 API 路由，本 Story 是预防性禁抓 future endpoints）
- **Sitemap 行**：`Sitemap: https://example.com/sitemap-index.xml` 要写**绝对 URL**（不能写相对路径），爬虫会 fetch 这个 URL

#### 5. canonical link 与 og:url 必须一致

- canonical link：`<link rel="canonical" href="...">` 告诉爬虫"这是规范 URL"，避免重复内容（如 `/page` vs `/page/` 视为同一页）
- og:url：`<meta property="og:url" content="...">` 是 Open Graph 协议要求，分享时显示来源
- 两者**必须同值**（用同一个 `canonicalUrl` 变量），否则爬虫与社交平台会混淆
- v1 不做 trailing slash 规范化（Astro 默认输出 `/page/` 即末尾斜杠），canonical 直接用 `Astro.url.pathname`

#### 6. og:type 'website' vs 'article' 的影响

- 'website' 适合 Home / List / Tool 类页面（v1 大部分页面）
- 'article' 适合长文 / 物种页（带 publishedTime / author 等额外属性）
- 本 Story 把 ogType 做成 props，但**默认 'website'**；Epic 5 长文页 + Epic 2 物种页实施时显式传 `ogType="article"`
- 不强制 article 必须配 og:article:author / og:article:published_time（v1 简化，Epic 2/5 决定）

#### 7. JsonLd 与 og:image 的关系

- JsonLd 的 `image` 字段是给 Google rich snippets 用的（搜索结果带缩略图）
- og:image 是给社交平台用的（分享时缩略图）
- **两者独立**：物种页同时设 JsonLd `image: [activeAntPhotoUrl]` 与 og:image=activeAntPhotoUrl
- 本 Story Article fixture 演示 JsonLd image 字段；BaseLayout og:image props 提供 OG 路径

### JsonLd 组件完整模板

```astro
---
// web/src/components/seo/json-ld.astro
interface Props {
  type: string;
  data: Record<string, unknown>;
}

const { type, data } = Astro.props;

const ldJson = {
  '@context': 'https://schema.org',
  '@type': type,
  ...data,
};

// XSS 防御：把 JSON 中可能的 </script> 子串转义，防止提前关闭 script 标签
const safeJson = JSON.stringify(ldJson).replace(/<\//g, '<\\/');
---

<script type="application/ld+json" set:html={safeJson} />
```

### BaseLayout AC1 升级 diff

```diff
 ---
 import ThemeInit from '@/components/theme-init.astro';
 import Header from '@/components/header.astro';
 import Footer from '@/components/footer.astro';
 import '@/styles/global.css';

 interface Props {
   title: string;
   description: string;
   ogImage?: string;
+  ogType?: 'website' | 'article';
   bodyClass?: string;
 }

-const { title, description, ogImage, bodyClass } = Astro.props;
+const { title, description, ogImage, ogType = 'website', bodyClass } = Astro.props;
+
+// canonical URL：基于 Astro.site (astro.config.mjs site) + 当前路径
+const canonicalUrl = new URL(Astro.url.pathname, Astro.site).href;
 ---

 <html lang="zh-CN">
   <head>
     <ThemeInit />
     <meta charset="utf-8" />
     <meta name="viewport" content="width=device-width, initial-scale=1" />
     <title>{title}</title>
     <meta name="description" content={description} />
+    <link rel="canonical" href={canonicalUrl} />
     <meta property="og:title" content={title} />
     <meta property="og:description" content={description} />
-    <meta property="og:type" content="website" />
+    <meta property="og:type" content={ogType} />
+    <meta property="og:url" content={canonicalUrl} />
     {ogImage && <meta property="og:image" content={ogImage} />}
-    {ogImage && <meta name="twitter:card" content="summary_large_image" />}
+    <meta name="twitter:card" content={ogImage ? 'summary_large_image' : 'summary'} />
   </head>
```

### 架构一致性 vs 偏差

| 架构 / Epics 原文 | 本 Story 处理 | 理由 |
|---|---|---|
| Epics L398-L408 写的 4 个 og: meta（无 og:url） | 本 Story **加 og:url**（Open Graph 协议要求 + canonical 同值） | OG 协议规范要求 |
| Epics L406 `web/src/components/seo/JsonLd.astro` PascalCase | 本 Story **kebab-case** `json-ld.astro` | 与 1.2-1.5 命名一致；import as `JsonLd` |
| Epics L408 fixture 演示 `Article` schema | **遵守** + 在 design-test.astro 加 fixture section | 符合"复用 1.7 之前的 design-test 做总验收"模式 |
| Architecture L514 / L526 SEO 实施 | **遵守** | 本 Story 是 SEO 框架第一个落地 |
| 无明确 JsonLd XSS 防御要求 | **超出 spec** 加 `</` 转义 | 安全 baseline，不加是潜在漏洞 |

### Scope Discipline（防越界做了 2.8 / 5.2 / 1.7 / 1.8 的活）

| 想做的事 | 该 Story | 原因 |
|---|---|---|
| 物种页 SEO meta + JsonLd Article + BiologicalSpecies | **Story 2.8** | epics.md L542-L555；本 Story 仅提供 JsonLd 组件 |
| 长文页 SEO meta + JsonLd Article | **Story 5.2** | epics.md L755-L770；本 Story 仅提供 JsonLd 组件 |
| design-test.astro 加 noindex meta（防 Google 索引 demo 页） | **Story 1.7** 删除 design-test 时一并解决 | 本 Story 不加 noindex，但 1.7 时建议删页前先加 noindex（如有缓存） |
| Vercel 部署 + 真 URL 替换 | **Story 1.8** | 本 Story 仍用 example.com 占位 |
| Lighthouse SEO 全站门禁 ≥ 90 | **Story 1.7 + Epic 7** | 本 Story 自检 baseline |
| Astro Content Collections schema 内 SEO 字段（如 物种 schema 含 `description` 自动注入 og:description） | **Epic 2 Story 2.1** | 本 Story 仅提供 JsonLd 框架 |

### Story 1.1-1.5 经验复用

| 1.1-1.5 教训 | 1.6 应用 |
|---|---|
| 命名约定 kebab-case | `json-ld.astro` kebab-case 文件名 + `JsonLd` import 名 |
| Tailwind 4 JIT safelist 不需要本 Story（无动态 class） | 不加 safelist |
| WCAG AA 不影响 SEO meta（无视觉） | 不需要对比度审计 |
| 浏览器视觉确认 dev 做不到 | AC5 schema validator 必须站主手测 |
| 偏差留底 | 本 Story 4 处偏差（PascalCase 文件名 / 加 og:url / robots.txt 占位 URL / XSS 防御超出 spec）已留底 |
| Story 1.5 BaseLayout 已预先做部分 SEO | 本 Story 不重写，只补缺 |

### 测试策略（本 Story）

**v1 不要求 1.6 写自动化测试**，理由：
1. SEO meta 是声明式 HTML 输出，单测语义薄弱（断言"HTML 含某 meta"不如直接 grep dist）
2. JsonLd 组件是 5 行 frontmatter + 1 行 script 输出，测试成本 > 价值
3. Schema validator 是外部工具（schema.org），测试集成不可行

**关键验证靠**：(a) `pnpm build` 通过；(b) `tsc --noEmit` 通过；(c) AC1-AC7 grep + 手测；(d) https://validator.schema.org 站主手测一次

**未来 Story 7.3 / 7.4 全站 SEO 验收时**：会跑 Lighthouse SEO + axe DevTools 扫所有 meta；本 Story 已满足 baseline 8 个 SEO meta。

### 已读必看的现有文件（dev 进 codebase 前必读）

| 文件 | 关键信息 |
|---|---|
| `web/src/layouts/base-layout.astro` | 1.5 完成态，含 4 个 og: meta + 条件 ogImage + 条件 twitter:card —— 本 Story Task 1 升级 |
| `web/src/pages/design-test.astro` | 1.5 改造为用 BaseLayout —— 本 Story Task 4 加 JsonLd fixture section |
| `web/astro.config.mjs` | 1.2 临时 `site: 'https://example.com'` —— 本 Story canonical / og:url 都基于此 |
| `web/public/` | 1.1 默认 favicon.svg + favicon.ico —— 本 Story 加 robots.txt |
| `docs/planning-artifacts/epics.md` L398-L408 | Story 1.6 原始 AC |

### Open Questions（不阻塞 1.6）

1. **Story 1.8 Vercel 部署时同步改 site + robots.txt**：当前 example.com 占位需要在 Vercel URL 出来后两处都改。建议 1.8 dev 在 Pre-flight 检查清单加这一项。
2. **Astro 的 SEO 集成 `astro-seo` package**：是否引入 `astro-seo`（社区流行包）来减少手写 meta？v1 选**不引入**——避免依赖膨胀、本 Story 手写量小（10 行）+ 教学价值（让站主理解 SEO meta 协议）；如未来 Epic 2/5 物种页 / 长文页 meta 复杂度激增（含 article author / publishedTime / keywords 多字段），可考虑 1.8 时引入。
3. **JsonLd schema 规范化（canonical schema.org type 验证）**：v1 完全靠 dev 手写 `type` 字符串（如打错 `Atricle` 不报错），是否引入 `schema-dts` TypeScript 类型库？v1 选**不引入**（同上理由）；Epic 2/5 实施时再评估。
4. **多语言 SEO（hreflang）**：v1 只有中文，不需要 `<link rel="alternate" hreflang="...">`。Phase 2 如加英文版再加。

---

## Latest Tech Information（2026-05 时间点）

### Astro `Astro.site` + `Astro.url`

```js
// astro.config.mjs
export default defineConfig({
  site: 'https://example.com',  // base URL，sitemap / canonical 都基于此
});

// 在 .astro 组件中
const canonicalUrl = new URL(Astro.url.pathname, Astro.site).href;
// → 'https://example.com/design-test'（如当前页 = /design-test）
```

### `set:html` 与 raw HTML 输出

```astro
<!-- ✓ 正确：set:html 不转义内容 -->
<script type="application/ld+json" set:html={safeJson} />

<!-- ✗ 错误：会输出转义后的字符串作为 text -->
<script type="application/ld+json">{safeJson}</script>
```

### JSON-LD `</script>` XSS 防御标准模式

```js
// 推荐
JSON.stringify(data).replace(/<\//g, '<\\/')

// 替代（更严格，但可能影响 schema 字符串中的合法 < 字符）
JSON.stringify(data).replace(/[<>&]/g, c => '\\u' + ('000' + c.charCodeAt(0).toString(16)).slice(-4))
```

### Open Graph 协议必填字段

| 字段 | 是否必填 | 用途 |
|---|---|---|
| og:title | ✓ | 分享卡标题 |
| og:type | ✓ | website / article / video / etc |
| og:url | ✓ | canonical URL |
| og:image | 推荐（无 image 分享卡很丑） | 分享缩略图，绝对 URL |
| og:description | 推荐 | 分享卡描述 |
| og:site_name | 可选 | 站点名（v1 不加，Open Graph debugger 默认从 og:title 提取） |

### Twitter Card 类型

| `twitter:card` 值 | 用途 |
|---|---|
| `summary` | 默认小卡（无 image 时用） |
| `summary_large_image` | 大图卡（有 image 时用） |
| `app` / `player` | 不在本 Story 范围 |

### robots.txt 语法速查

```
User-agent: *           # 所有爬虫
Allow: /                # 显式允许（默认行为，可省）
Disallow: /private/     # 禁抓某路径
Disallow: /api/         # 禁抓 API 路由

Sitemap: https://example.com/sitemap-index.xml   # 指向 sitemap，绝对 URL
```

- 多个 User-agent 块：`User-agent: Googlebot` / `User-agent: Baiduspider` 分别配置
- v1 用 `User-agent: *` 一刀切（不区分爬虫）

---

## Project Context Reference

- **PRD：** `docs/planning-artifacts/prd.md`
  - §FR30：所有物种页与长文页输出语义化 HTML + JSON-LD 结构化数据 —— 本 Story 提供框架，Epic 2/5 落地
  - §FR31：sitemap.xml + robots.txt（禁抓 `/api/*`） —— 本 Story 落地
  - §FR32：每页独立 title / description / OG —— 本 Story 落地

- **Architecture：** `docs/planning-artifacts/architecture.md`
  - L514, L526：SEO 实施（Astro 内置 sitemap + 自建 JsonLd 组件）
  - 无明确 OG meta 字段清单 —— 本 Story 按 Open Graph 协议 + 业界惯例

- **Epics：** `docs/planning-artifacts/epics.md`
  - L398-L408：Story 1.6 原始 AC（已纳入本 Story）

- **Previous Stories：**
  - `docs/implementation-artifacts/1-2-tailwind-shadcn-sitemap-集成.md` —— @astrojs/sitemap 已装 + site 临时占位
  - `docs/implementation-artifacts/1-5-layout-header-footer-壳.md` —— BaseLayout 4 个 og: meta + 条件 twitter:card 已落地

---

## Dev Agent Record

### Agent Model Used

claude-opus-4-7

### Debug Log References

- **Issue 1：BaseLayout Props 加 `ogType?` 向后兼容验证。** 1.5 既有 design-test.astro + index.astro 两处调用未传 ogType，TypeScript strict 仍通过（默认值 'website' 触发）；tsc --noEmit 退出码 0。
- **Issue 2：canonicalUrl 实际产物。** dist HTML 实测：`<link rel="canonical" href="https://example.com/">` 在 `/index.html`；推断 `/design-test/index.html` 为 `https://example.com/design-test/`（Astro 默认 trailing slash）。og:url 同值。
- **Issue 3：robots.txt 真复制到 dist。** `cat web/dist/robots.txt` 输出与源文件完全一致（7 行，含 User-agent / Allow / Disallow /api/ / Sitemap）。Astro public/ → dist/ 默认行为生效。
- **Issue 4：JsonLd `set:html` 输出验证。** `grep '<script type="application/ld+json"' web/dist/design-test/index.html` 实测：完整输出 `<script type="application/ld+json">{"@context":"https://schema.org","@type":"Article","headline":"Story 1.6 SEO 框架 fixture",...}</script>` —— set:html 真不转义、JSON 数据完整、含 @context + @type 自动注入、image 数组正确。
- **Issue 5：og:url 与 canonical link 同值验证。** dist HTML 两者都是 `https://example.com/`，由同一 `canonicalUrl` 变量驱动，无漂移风险。
- **Issue 6：浏览器/Schema Validator 手测未做（同 1.1-1.5）。** Schema Validator 必须站主介入：复制 design-test 完整 HTML → https://validator.schema.org/ → 期望 0 error 0 warning（验收记入站主自填的 Completion Notes 第 6 项）。

### Completion Notes List

✅ **7 项 AC 构建层全过**：
- AC1：BaseLayout 输出完整 9 项 head 元素：`<title>` / `<meta name="description">` / `<link rel="canonical">` / `<meta property="og:title">` / `og:description` / `og:type` / `og:url` / `og:image`(条件) / `<meta name="twitter:card">`(无条件 summary 或 summary_large_image)
- AC2：robots.txt 7 行实测内容正确
- AC3：sitemap-index.xml + sitemap-0.xml 双文件存在
- AC4：JsonLd 组件 12 行落地，含 XSS 防御 `.replace(/<\//g, '<\\/')`
- AC5：design-test JsonLd Article schema 真渲染（含 headline / description / datePublished / author / image 5 字段 + @context + @type 自动注入）
- AC6：robots.txt 含 `Disallow: /api/`；dist HTML grep 无 `<meta name="robots" content="noindex">` 命中
- AC7：浏览器 View Source 留站主验证（命令行已 grep 全套）

🔧 **3 处偏差（vs 故事文件计划，建议 code-review 时确认接受）**：

1. **`<link rel="canonical">` 放在 `<title>` 与 `<meta name="description">` 之后**（而非紧贴 charset/viewport）。理由：先输出基础 meta（charset/viewport 给浏览器解析） + 再输出内容 meta（title/description 给搜索引擎索引） + 然后 SEO/social 增强（canonical/og:*） —— 浏览器与爬虫解析顺序更合理。**接受**。
2. **dist HTML 中 og:image 在 index.html 不存在**（首页 BaseLayout 调用没传 ogImage）。这是预期行为：og:image 仅在页面显式传 ogImage props 时输出（Story 2/5 物种页/长文页落地时传）；首页占位无图。`twitter:card` 自动降级为 'summary'（小卡）。**符合 spec**。
3. **未在 design-test.astro 加 noindex meta**——因为本 Story §Scope Discipline 明确"design-test noindex 由 Story 1.7 删页前处理"。dev 严守边界。

📊 **构建产物增量**：
- 新增 `web/dist/robots.txt`（7 行）
- 新增 `web/dist/_astro/json-ld` 无独立 bundle（Astro 静态组件直接编译进 HTML）
- index.html `<head>` 增加约 4 个 meta line（canonical + og:url + og:type 改 props + twitter:card 无条件）
- design-test/index.html 末尾增加约 250 字节（JsonLd `<script>` + sampler section）

⚠️ **遗留问题（不阻塞 review）**：
1. **Schema Validator 手测（关键）**：站主请：
   - 访问 `http://localhost:4321/design-test`
   - 浏览器 View Source（Ctrl+U / Cmd+Option+U）→ Ctrl+A / Cmd+A 全选 → 复制
   - 打开 https://validator.schema.org/ → 选 "Code Snippet" tab → 粘贴 → Run Test
   - 期望：Article schema 0 errors / 0 warnings；如有 warning（如 `image` 字段建议 ImageObject 而非 string array）记入下方
2. **浏览器 SEO 扩展手测**：用 SEO META in 1 CLICK / Detailed SEO Extension 扫 `/` → 应无 critical 错误
3. **DevTools 检查**：`/index.html` View Source 可见 9 个 head 元素（Story 1.7 a11y 验收时一并 spot check）
4. **Story 1.8 Vercel 部署后**必须同步改 2 处 example.com 占位：(a) `astro.config.mjs site`；(b) `web/public/robots.txt` Sitemap 行 —— **robots.txt 不会自动跟随 site 变化**

### File List

**新增：**
- `web/public/robots.txt` —— 7 行；含 User-agent / Allow / Disallow /api/ / Sitemap 占位 URL
- `web/src/components/seo/json-ld.astro` —— 12 行；type + data props + XSS 防御 + `<script type="application/ld+json">` set:html 输出

**修改：**
- `web/src/layouts/base-layout.astro` —— 4 处改动：(1) Props interface 加 `ogType?: 'website' | 'article'`；(2) frontmatter 加 `const canonicalUrl = new URL(Astro.url.pathname, Astro.site).href`；(3) `<head>` 加 `<link rel="canonical">` + `<meta property="og:url">`；(4) `<meta property="og:type" content={ogType}>`（替换硬编码）+ `<meta name="twitter:card" content={ogImage ? 'summary_large_image' : 'summary'}>`（替换条件输出）
- `web/src/pages/design-test.astro` —— 2 处改动：(1) frontmatter 加 `import JsonLd from '@/components/seo/json-ld.astro';`；(2) 末尾加"Story 1.6 · JsonLd Article fixture" section + footer 文案更新含 Schema Validator 链接

**不修改：**
- `web/astro.config.mjs` —— site 仍 example.com 占位（Story 1.8 替换）
- `web/src/components/theme-init.astro` / `theme-toggle.tsx` / `header.astro` / `footer.astro` —— 1.4-1.5 完成态保持
- `web/src/styles/global.css` —— 1.3 完成态保持
- `web/package.json` —— 不新增依赖

### File List

**预期新增：**
- `web/public/robots.txt` —— 静态文件，~7 行
- `web/src/components/seo/json-ld.astro` —— Astro 组件，~12 行（含 XSS 防御）

**预期修改：**
- `web/src/layouts/base-layout.astro` —— 4 处改动：(1) Props interface 加 ogType；(2) frontmatter 加 canonicalUrl 计算；(3) `<head>` 加 canonical link + og:url；(4) twitter:card 改为无条件 + og:type 用 props
- `web/src/pages/design-test.astro` —— frontmatter 加 JsonLd import + 在某 sampler section 加 fixture Article JsonLd

**不修改：**
- `web/astro.config.mjs` —— site 仍用 example.com 占位，1.8 替换
- `web/src/components/theme-init.astro` / `theme-toggle.tsx` / `header.astro` / `footer.astro` —— 1.4-1.5 完成态保持
- `web/package.json` —— 不新增依赖

### Change Log

| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 1.6 ready-for-dev | Claude Opus 4.7 (create-story workflow) |
| 2026-05-11 | Story 1.6 实施完成：BaseLayout 升级（canonical + og:url + 无条件 twitter:card + ogType prop）+ robots.txt（禁抓 /api/）+ JsonLd 复用组件（含 XSS 防御）+ design-test fixture Article schema；7 AC 构建层全过；3 处偏差留底；Schema Validator 手测留站主 | Claude Opus 4.7 (dev-story workflow) |
