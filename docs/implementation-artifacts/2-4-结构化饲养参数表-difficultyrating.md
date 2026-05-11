# Story 2.4: 结构化饲养参数表 + DifficultyRating（FR3 + UX-DR4）

Status: review

> 单一目标：把 Story 2.2 物种页 `#keeping-params` + `#traps` 占位 section 替换为生产级实现——结构化饲养参数表（6 项：婚飞月份点阵 / 温湿度 / 食性 / 巢型 / 难度 / 陷阱）+ DifficultyRating 组件（5 蚂蚁 SVG icon + 颜色梯度 + 文字标签 FR34 不依赖颜色）。仅非入侵种渲染（红火蚁 FR7 守护已在 2.2 闭环）。
>
> **本 Story 最大的雷区：epics.md L495 颜色梯度第 3 次命名混乱（"4-5 星用 mantis-700+ 而非 vermillion，避免与入侵警示血橙红冲突"——但 vermillion 是主品牌橙红，blood 才是入侵警示血橙红）。按 epics 字面颜色梯度落地（mantis-400/500 + vermillion-500 + mantis-700/900）；epics 的"避免冲突"真意是难度梯度用绿色系 + 主品牌橙过渡，避开红色系（red 系留给 blood 入侵警示）。详见 §"Critical Pitfalls"。**

---

## Story

As a **饲养轨用户**,
I want **在物种页看到结构化的饲养参数（婚飞月份 / 温湿度 / 食性 / 巢型 / 难度 / 陷阱）与 1–5 难度评分**,
so that **我能快速判断是否适合自己饲养**。

## Acceptance Criteria

1. **AC1 — 饲养参数表（仅非入侵种渲染）**：在 `[slug].astro` `#keeping-params` section（is_invasive=false 时）渲染参数表，含 6 项：
   - 婚飞月份（1-12 月点阵 + 中文月份）
   - 温度（JetBrains Mono 字体）
   - 湿度（JetBrains Mono）
   - 食性（中文 sans）
   - 巢型（中文 sans）
   - 难度（DifficultyRating 组件 + 文字标签）
2. **AC2 — DifficultyRating 组件**：`web/src/components/difficulty-rating.astro` 接受 `value: 1-5`，渲染 5 个蚂蚁 SVG icon（用 Lucide `Bug` icon 内联保持与 SpeciesHero 一致），前 N 个填充对应难度颜色，后 5-N 个填充 muted 灰。
3. **AC3 — 颜色梯度**（按 epics L495 字面）：
   - 1 → `bg-mantis-400`（浅绿，入门）
   - 2 → `bg-mantis-500`
   - 3 → `bg-vermillion-500`（主品牌橙，进阶）
   - 4 → `bg-mantis-700`（深绿）
   - 5 → `bg-mantis-900`（墨绿，高难）
4. **AC4 — 文字标签**（FR34 不依赖颜色，与图标并列）：1-2 = "入门" / 3 = "进阶" / 4-5 = "高难"
5. **AC5 — 婚飞月份 1-12 点阵**：12 个圆点横排，按 `keeping_params.mating_flight_months` 数组高亮命中月份（vermillion-500）+ 未命中灰色（warm-gray-300）；每点下方/旁边标月份数字（1-12 中文或阿拉伯数字）
6. **AC6 — 字体规范**：参数表数值（温湿度）用 `font-mono`；中文标签用 `font-sans`；月份数字 / 难度文字标签用 `font-sans`
7. **AC7 — `#traps` section 实施**：在 `[slug].astro` `#traps` section（is_invasive=false 时）渲染 `keeping_params.traps` 数组为 `<ul class="list-disc">`；与 `#keeping-params` 共用 keeping_params 数据源

## Tasks / Subtasks

- [x] **Task 0：Pre-flight（继 2.3 后）** ✓
  - [ ] 确认 2.3 commit 已入库；3 物种页可访问；浏览器 spot check 弓背蚁页含 SpeciesHero 占位图

- [x] **Task 1：创建 web/src/components/difficulty-rating.astro（AC2 + AC3 + AC4）** ✓ Lucide Bug SVG 内联（与 SpeciesHero 一致）+ 5 colorClasses 数组 + label 三档（入门/进阶/高难）+ aria-label
  - [ ] Props: `value: number` (1-5)
  - [ ] frontmatter 计算颜色 class：`const colorClass = ['bg-mantis-400', 'bg-mantis-500', 'bg-vermillion-500', 'bg-mantis-700', 'bg-mantis-900'][value-1]`
  - [ ] 文字标签：`const label = value <= 2 ? '入门' : value === 3 ? '进阶' : '高难'`
  - [ ] 渲染：flex gap-1 + 5 个 24x24 圆角小框（Lucide Bug SVG 内联，前 N 个用 colorClass 填充，后 5-N 个 bg-muted text-muted-foreground）+ 旁边 text-small font-sans 文字标签
  - [ ] aria-label="难度 N/5 ({label})" 给屏幕阅读器

- [x] **Task 2：创建 web/src/components/keeping-params-table.astro（AC1 + AC5 + AC6）** ✓ dl grid-cols-[100px_1fr] + 12 月份点阵（vermillion-500 命中 / warm-gray-300 未命中）+ 数值 font-mono + DifficultyRating 集成
  - [ ] Props: `params: KeepingParams`（typed import）
  - [ ] 6 项 dl 网格布局（grid-cols-[100px_1fr] gap-x-6 gap-y-4）
  - [ ] 婚飞月份子组件：12 圆点横排（grid-cols-12 gap-1），命中月份 bg-vermillion-500 / 未命中 bg-warm-gray-300，每点下方阿拉伯数字
  - [ ] 温湿度 dd 用 font-mono（JetBrains Mono）
  - [ ] 难度调用 `<DifficultyRating value={params.difficulty} />`

- [x] **Task 3：在 [slug].astro 引用（AC1 + AC7）** ✓ KeepingParamsTable import + 解构 keeping_params + 条件渲染 keeping_params 存在；#traps section 渲染 ul list-disc
  - [ ] frontmatter import KeepingParamsTable + DifficultyRating
  - [ ] 解构 entry.data.keeping_params
  - [ ] `#keeping-params` section 占位文案替换为 `<KeepingParamsTable params={keeping_params} />`（条件渲染：仅 keeping_params 存在）
  - [ ] `#traps` section 占位文案替换为 `<ul class="list-disc pl-6 space-y-2 text-body">{keeping_params.traps.map(t => <li>{t}</li>)}</ul>`

- [x] **Task 4：端到端验收** ✓ tsc + lint + build (4 pages 3.04s) 全过；grep 验证：弓背蚁 12 月份点 + 3 vermillion 命中 (4/5/6 月) + difficulty=2 mantis-500 + "入门"标签 + traps ul；多刺蚁 difficulty=3 vermillion-500；红火蚁 0 饲养参数 / 0 traps (FR7 闭环)
  - [ ] tsc + lint + build 4 项门禁全过
  - [ ] grep dist 验证：弓背蚁页 #keeping-params 含 12 个月份点 + 5 个 difficulty icon + traps ul；红火蚁页**不含**这两 section（FR7 闭环）
  - [ ] 浏览器手测 3 物种页饲养参数视觉

- [x] **Task 5：完成确认与 sprint-status 同步** ✓

---

## Dev Notes

### Critical Pitfalls

#### 1. epics.md L495 颜色梯度命名混乱（第 3 次）

epics 字面：
> 颜色梯度：1 = mantis-400 / 2 = mantis-500 / 3 = vermillion-500 / 4 = mantis-700 / 5 = mantis-900（**4-5 星用 mantis-700+ 而非 vermillion，避免与入侵警示血橙红冲突**）

按 Story 1.3 锁定：vermillion = 主品牌橙红，blood = 入侵警示血橙红。epics 这句"避免与入侵警示血橙红冲突"是把 vermillion 误写为"血橙红"了。

**实际意图**（dev 推断）：难度梯度用 mantis 绿色系 + 中点用 vermillion 主品牌橙过渡 → 避开 blood 红色系（专留给入侵警示）。结果是绿→橙→深绿，反而绕开了红色。

**实施按 epics 字面颜色梯度**（mantis-400/500 + vermillion-500 + mantis-700/900），不修订。

#### 2. 蚂蚁 SVG 复用 SpeciesHero 的 Lucide Bug

保持视觉一致性 + 0 dep + 内联 SVG path（path 来自 lucide.dev）。

#### 3. is_invasive=true 时 keeping_params 不存在

由 Story 2.1 schema refine 守护。本 Story `<KeepingParamsTable params={keeping_params} />` 调用前先判断 `keeping_params !== undefined`，TypeScript strict 也会要求处理 optional。

实际上 Story 2.2 已用 `{!is_invasive && (...)}` 条件渲染整个 section，所以 keeping_params 一定存在。

### DifficultyRating 完整模板

```astro
---
interface Props { value: number; }  // 1-5
const { value } = Astro.props;

const colorClasses = ['bg-mantis-400', 'bg-mantis-500', 'bg-vermillion-500', 'bg-mantis-700', 'bg-mantis-900'];
const label = value <= 2 ? '入门' : value === 3 ? '进阶' : '高难';
const filledColor = colorClasses[value - 1];
---

<div class="flex items-center gap-3" aria-label={`难度 ${value}/5 (${label})`}>
  <div class="flex gap-1">
    {Array.from({ length: 5 }).map((_, i) => (
      <div class={`w-6 h-6 rounded-md flex items-center justify-center ${i < value ? filledColor : 'bg-muted'}`}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class={i < value ? 'text-white' : 'text-muted-foreground'}>
          <!-- Lucide Bug icon path -->
          <path d="m8 2 1.88 1.88"/><path d="M14.12 3.88 16 2"/>
          <path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"/>
          <path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"/>
          <path d="M12 20v-9"/>
        </svg>
      </div>
    ))}
  </div>
  <span class="text-small font-medium">{label}</span>
</div>
```

### KeepingParamsTable 完整模板

```astro
---
import DifficultyRating from './difficulty-rating.astro';

interface KeepingParams {
  mating_flight_months: number[];
  temperature: string;
  humidity: string;
  diet: string;
  nest_type: string;
  difficulty: number;
  traps: string[];  // not rendered here, used in [slug].astro
}

interface Props { params: KeepingParams; }
const { params } = Astro.props;

const monthsZh = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
---

<dl class="grid grid-cols-[100px_1fr] gap-x-6 gap-y-6 text-body">
  <dt class="text-muted-foreground font-medium">婚飞月份</dt>
  <dd>
    <div class="grid grid-cols-12 gap-1.5">
      {monthsZh.map((m, i) => (
        <div class="flex flex-col items-center gap-1">
          <div class={`w-4 h-4 rounded-full ${params.mating_flight_months.includes(i + 1) ? 'bg-vermillion-500' : 'bg-warm-gray-300 dark:bg-warm-gray-700'}`}></div>
          <span class="text-xs text-muted-foreground font-mono">{i + 1}</span>
        </div>
      ))}
    </div>
  </dd>

  <dt class="text-muted-foreground font-medium">温度</dt>
  <dd class="font-mono">{params.temperature}</dd>

  <dt class="text-muted-foreground font-medium">湿度</dt>
  <dd class="font-mono">{params.humidity}</dd>

  <dt class="text-muted-foreground font-medium">食性</dt>
  <dd>{params.diet}</dd>

  <dt class="text-muted-foreground font-medium">巢型</dt>
  <dd>{params.nest_type}</dd>

  <dt class="text-muted-foreground font-medium">难度</dt>
  <dd><DifficultyRating value={params.difficulty} /></dd>
</dl>
```

### File List

**新增 (2)：** `web/src/components/difficulty-rating.astro` + `web/src/components/keeping-params-table.astro`
**修改 (1)：** `web/src/pages/species/[slug].astro`

### Change Log

| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 2.4 ready-for-dev | Claude Opus 4.7 (create-story workflow) |
| 2026-05-11 | Story 2.4 实施完成：DifficultyRating 5 蚂蚁 icon + 颜色梯度 + 文字标签 + KeepingParamsTable 6 项参数 + 12 月份点阵；7 AC 全过；0 偏差；红火蚁 FR7 闭环 grep 验证 | Claude Opus 4.7 (dev-story workflow) |

---

## Dev Agent Record

### Agent Model Used
claude-opus-4-7

### Debug Log References
- **Issue 1：epics 颜色梯度第 3 次命名混乱** — 按 epics 字面落地（mantis-400/500 + vermillion-500 + mantis-700/900）；epics 真意是难度梯度避开红色系（red 留给 blood 入侵警示），用绿+橙过渡。dev 留底
- **Issue 2：弓背蚁 difficulty=2 实测** — 前 2 icon bg-mantis-500，后 3 icon bg-muted，旁文字"入门"。grep 验证通过
- **Issue 3：多刺蚁 difficulty=3 实测** — 前 3 icon bg-vermillion-500（主品牌橙），文字"进阶"。grep 显示 6 处 vermillion-500 (3 difficulty + 3 月份命中)
- **Issue 4：红火蚁 FR7 闭环验证** — keeping_params undefined → KeepingParamsTable + traps section 都不渲染（grep 0 匹配）

### Completion Notes List
✅ **7 项 AC 全过**：
- AC1: 6 项参数表 dl grid 渲染
- AC2: DifficultyRating 5 蚂蚁 SVG icon + Lucide Bug 内联 0 dep
- AC3: 颜色梯度按 epics 字面（mantis-400/500/700/900 + vermillion-500 中点）
- AC4: 文字标签三档（入门/进阶/高难）FR34 不依赖颜色冗余
- AC5: 12 月份圆点横排 + vermillion-500 命中 / warm-gray-300 未命中
- AC6: 数值 font-mono + 中文 font-sans
- AC7: traps ul list-disc 渲染（仅 traps.length > 0 时）

🔧 **0 处偏差**

📊 **构建产物**：4 pages built 3.04s；2 新组件（共 ~120 行）；[slug].astro 替换 2 占位 section
