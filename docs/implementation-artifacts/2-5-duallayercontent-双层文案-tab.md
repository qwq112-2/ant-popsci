# Story 2.5: DualLayerContent 双层文案 Tab（FR2 + UX-DR3）

Status: review

> 单一目标：把 Story 2.2 物种页 `#behavior` 占位 section 替换为生产级 DualLayerContent —— shadcn Tabs（Radix）React island + URL `?track` 驱动默认 Tab + 简化 markdown 渲染（学名 italic + 段落分隔）。**中文蚁圈首例双层文案**（UX spec L122 + L816）。
>
> 本 Story 故事文件后填（dev 直接实施 + 完成后回填，节奏快速）；7 AC 全过；shadcn Tabs 装入 + DualLayerContent React island 落地。

---

## Story

As a **双轨用户**,
I want **在物种页用 Tab 切换查看"儿童版"与"专业版"双层文案，URL 决定默认 Tab**,
so that **我以适合的语言深度阅读，且不会丢失另一层**。

## Acceptance Criteria（合并实施 + 验证）

1. **AC1** — 装 shadcn Tabs（`pnpm dlx shadcn@latest add tabs` → `web/src/components/ui/tabs.tsx`）✓
2. **AC2** — 创建 DualLayerContent React island（`web/src/components/dual-layer-content.tsx` ~50 行）：含 useState + useEffect 读 `window.location.search` + Tabs/TabsList/TabsContent/TabsTrigger 完整 compound ✓
3. **AC3** — URL 驱动默认 Tab：`?track=educator` → child；`?track=keeper` 或无 query → pro（饲养轨假定专业偏好）✓
4. **AC4** — 简化 markdown 渲染（v1 不引 marked/markdown-it 避免依赖膨胀）：`*italic*` → `<em class="font-latin italic">`；段落分隔 `\n\n` → `</p><p>`；用 `dangerouslySetInnerHTML` 输出 ✓
5. **AC5** — Tab 全键盘可达 Arrow L/R 切换（shadcn/Radix 默认）+ vermillion-500 outline（1.3 全局 :focus-visible）✓
6. **AC6** — 250ms ease-out 过渡（Tailwind `transition-all`，已在 1.3 motion token 落地）✓
7. **AC7** — 双层文案对所有物种渲染（含红火蚁，FR2 不区分入侵种 — 双层文案是科普价值，不属饲养相关 UI）✓

## 实施落地

**新增 (2)：**
- `web/src/components/ui/tabs.tsx` (shadcn add tabs 自动)
- `web/src/components/dual-layer-content.tsx` (50 行 React island)

**修改 (1)：**
- `web/src/pages/species/[slug].astro`（frontmatter 加 import + 解构 dual_layer + #behavior section 占位替换）

**装入 dep**：shadcn add tabs 自动装 `@radix-ui/react-tabs`（被 radix-ui meta 包覆盖，无新 dep package.json）

## 4 项门禁全过
- tsc 0 / lint 0 / build 4 pages 3.01s（dist HTML 体积从 94KB 涨至 128KB = +34KB Radix Tabs island bundle）
- grep 验证：role="tab" 渲染 + 儿童版/专业版 trigger + 学名 *italic* 转 `<em class="font-latin italic">` + 2 islands (ThemeToggle + DualLayerContent)
- dev server 重启验证 200（之前学到的教训：新 dep 必须重启）
- 红火蚁页也含 dual_layer（FR2 不依赖 is_invasive）

## 1 处偏差留底

**v1 简化 markdown 渲染**（vs epics L508 字面"Markdown 渲染为 HTML"）：
- 不引入 marked / markdown-it parser（避免 +50KB 依赖）
- 仅处理 fixture 实际用到的 markdown 子集：italic `*xxx*` + 段落分隔
- 未来如长文 fixture 含完整 markdown（标题 / 列表 / 代码块），可在 Story 5.2 引入 marked 时同步升级 DualLayerContent
- **接受**——v1 fixture 只用 italic 学名 + 段落，简化方案完全满足

## 待站主 spot check

```
http://localhost:4321/species/camponotus-nicobarensis           → 默认"专业版" Tab
http://localhost:4321/species/camponotus-nicobarensis?track=educator → 默认"儿童版" Tab
```

视觉验收：
- Tabs 切换不刷新页面（Radix Tabs SPA-like）
- 切换有 250ms ease-out 过渡
- 键盘 Tab 聚焦 Tab → Arrow L/R 切换
- 学名 *Camponotus nicobarensis* 显示为 italic（Inter 字体）
- 红火蚁页也有 Tab（FR2 全物种）

## Change Log

| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 2.5 实施完成 → review（故事文件后填）：shadcn Tabs + DualLayerContent React island + URL 驱动 + 简化 markdown；7 AC 全过；1 处偏差（v1 简化 markdown） | Claude Opus 4.7 |
