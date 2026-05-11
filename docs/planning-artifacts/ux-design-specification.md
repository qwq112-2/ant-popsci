---
stepsCompleted:
  - step-01-init
  - step-02-discovery
  - step-03-core-experience
  - step-04-emotional-response
  - step-05-inspiration
  - step-06-design-system
  - step-07-defining-experience
  - step-08-visual-foundation
  - step-09-design-directions
  - step-10-user-journeys
  - step-11-component-strategy
  - step-12-ux-patterns
  - step-13-responsive-accessibility
  - step-14-complete
status: complete
completedAt: 2026-05-11
lastStep: 14
keyDecisionsResolved:
  FR2_dual_layer: Tab 切换（儿童版 / 专业版顶部 Tab，状态切换清晰，两套文案互不混淆）
  FR17_homepage_tracks: 不对称 60/40，饲养轨更大居左（默认引导饲养），科普轨较小居右（"显眼但次级"）
  FR6_invasive_badge: 顶部全宽 banner（页面顶部血橙红横条 + 警示图标 + 文案，不可关闭，最强可见性）
  FR23_ai_demo_notice: 顶部 sticky 黄横条 + 结果页底注（双重提示，不弹窗不打断）
v1Platform: desktop-only（用户 2026-05-11 决策；移动适配延后 Phase 2）
inputDocuments:
  - docs/planning-artifacts/prd.md
  - docs/planning-artifacts/architecture.md
  - docs/planning-artifacts/implementation-readiness-report-2026-05-11.md
  - PROJECT_BRIEF.md
workflowType: ux-design
project_name: 蚂蚁科普网站
user_name: 宁子昂
date: 2026-05-11
designConstraints:
  stack: Astro v6 + Tailwind v4 + shadcn/ui + Lucide React
  fonts: 中文系统字体栈（PingFang / 微软雅黑 / 思源黑体）+ Inter（拉丁学名）
  colorPalette: 蚂蚁主题色（橙红 / 土棕 / 苔藓绿）— 具体 token 由本工作流定
  responsive: Mobile-first 375px 起；触摸目标 ≥ 44×44px；断点 sm/md/lg/xl
  performance: JS bundle ≤ 100KB gzip / 单图 ≤ 200KB
  accessibility: Lighthouse a11y ≥ 90，WCAG 2.1 AA 核心
visualParadigms:
  - 物种卡片：参考 AntWeb 标本卡（白底 + 三视图 + 比例尺）。科普轨用活蚁；标本图仅在饲养轨
  - 观察记录卡：参考 iNaturalist
  - 筛选 + 地图布局：参考 antmaps.org
keyDecisionsToProduce:
  - 物种页双层文案具体形式（折叠 / Tab / 滚动分层 / 同页平铺四选一）— FR2
  - 首页双轨入口卡视觉权重 — FR17
  - 入侵种警示 badge 视觉规范 — FR6 + FR34 + NFR-A5
  - AI 占位页"演示模式"提示位置 — FR23
  - 最小设计系统（color tokens / 字体层级 / spacing / 触摸目标）
inheritedPriority: 视觉效果优先 > 后端 / 用户互动复杂度（架构期已锁的核心原则）
---

# UX Design Specification 蚂蚁科普网站

**Author:** 宁子昂
**Designer:** Sally (UX Designer)
**Date:** 2026-05-11

---

<!-- UX design content will be appended sequentially through collaborative workflow steps -->

## Executive Summary

### Project Vision

蚂蚁科普网站是一个**让中文蚁迷第一次能在一个站点完成「识—养—查—逛」全链路**的工具优先内容站。UX 必须服务双轨结构：科普轨（5–12 岁孩子 + 家长）与饲养轨（新手 → 进阶蚁迷），并兼容偶然访客（SEO 来路）与 AI 占位入口尝试者。

**设计基调：** 视觉效果优先（用户已锁的核心原则），后端 / 用户互动复杂度可让步；视觉决策的最高仲裁标准是"产品体验取舍时不让步"。

### v1 平台范围（重大决策 · 2026-05-11）

**v1 = 桌面端优先（Desktop-only）**

用户在 UX 阶段（Step 2）明确指令："全部目前只考虑做电脑看的网页版"。

**含义：**

- v1 所有页面以桌面端 1280px+ 为主要设计画布；lg / xl 断点是 first-class
- 移动端（sm / md）仅做"能看不难看"的最低兜底（Tailwind 默认响应式 + Astro 自动），不专门优化
- 触摸目标尺寸约束（44×44px）软化为桌面鼠标可点尺寸（≥ 24px）
- Lighthouse Performance / Accessibility 评分 v1 仅强求 desktop ≥ 85 / 90，mobile 不阻断上线
- 移动端完整体验 = **Phase 2 工作项**，含 mobile-first 重设计、触摸交互、长截图分享等

**与 PRD/Architecture 的冲突留底（v1 内不解决）：**

- Journey 2（老王深夜手机抓蚁）—— v1 桌面端无法完整兑现该场景，移动适配后 Phase 2 兑现
- Journey 1（林女士 iPad 陪读）—— 横屏 iPad 接近桌面体验可部分兑现，竖屏 iPad / 手机延后
- 装备清单"截图分享到蚁友群"—— 桌面截图分享路径较弱，Phase 2 mobile 适配后强化
- PRD §Web App Specific Requirements 的"Mobile-first 设计原则"—— v1 反转为 Desktop-first，PRD 不强行重审

### Target Users（5 类情绪基调）

| 用户 | 场景 | 情绪基调 | UX 语言 |
|---|---|---|---|
| 林女士 + 小满 | 周日晚 8 点亲子陪读（桌面 / iPad 横屏） | 温暖、好奇、冒险 | 立体绘本 + 微动效 |
| 老王（新手） | 5 月底深夜抓蚁（v1 桌面预演 + 凭记忆操作） | 紧张、专注、决策压力 | 专业工具 + 高信息密度 + 决策路径清晰 |
| 阿木（进阶） | 周六上午咖啡馆（桌面 / 笔记本）查特殊属 | 挑剔、寻找信任 | 学术资料库 + 慷慨留白 + 严格对齐 |
| 偶然访客 | 搜"红火蚁咬了怎么办"（桌面） | 慌张、3 秒走人 | 急救卡 + 关键信息首屏 + 警示色 |
| AI 入口尝试者 | 任何时候点开"AI 识蚁"（桌面） | 好奇、玩心 | 未来主义实验区 + 动效暗示 |

**核心 UX 张力：** 一个站点要兼容五种情绪基调（同一桌面端内）。本规范的所有决策围绕"如何在不分裂体验的前提下覆盖五种语言"展开。

### Key Design Challenges

**1. 双层文案的视觉同居（FR2）** —— 儿童版叙事与专业版参数同页并存，需要修辞与视觉节奏的双重设计。

**2. 入侵种警示的色彩冲突（FR6 + 蚂蚁主题色）** —— 主品牌色"蚁腹橙红"与入侵警示"血橙红"必须语义分明：主品牌偏暖、警示偏饱和，配合图标 + 文字 badge 形成三重区隔，符合 NFR-A5（不依赖颜色单独传达）。

**3. 中文字体呼吸感** —— 中文笔画密度天然高，需要 line-height 1.7–1.8 + letter-spacing 0.02em 的呼吸调整；学名 italic Inter 与中文混排须独立控字号比例。

**4. 桌面端大屏的留白与节奏** —— v1 桌面优先意味着 1280px+ 大屏是 first-class 画布，不是"放大版手机"。需要利用大屏做视觉震撼的物种大图、宽松栏宽、Hero section 等桌面专属语言。

**5. 进阶玩家的信任感（Journey 3）** —— 信任感由字体层级简洁、参数严格对齐、慷慨负空间共同长出，不是文案说服。

**6. 工具页桌面交互模式** —— 婚飞日历 / 装备清单 / Quiz 在桌面上不再是"指尖滑动"，而是"鼠标点选 + 键盘可达"。需要重新设计为 hover state + cursor pointer + keyboard shortcuts 友好。

### Design Opportunities

**A. 物种页"双层文案"做对** = 中文蚁圈第一个"老少咸宜"的图鉴。
**B. 桌面大屏的物种页震撼** = 利用大屏做接近 AntWeb / iNaturalist 桌面版的视觉冲击力。
**C. 入侵种警示"严肃但克制"** = 信任感锚点。
**D. AI 占位页"未来感"** = 差异化锚点 4 真正成立——桌面端可以做更复杂的动效与交互暗示。

## Core User Experience

### Defining Experience：物种页是宇宙中心

**The ONE thing：** 用户在物种页一站式获得"识—养—查—逛"全链路信息。

**支撑论据：** 5 个 PRD Journey 全部以物种页为终点或起点：

- 林女士陪小满 → 物种页（儿童版 + Quiz）
- 老王深夜抓蚁 → 婚飞日历 → 物种页（饲养参数）→ 装备清单
- 阿木进阶查询 → 物种页（专业版）
- AI 入口识别 → 跳转物种页
- 偶然访客 SEO → 落地物种页

物种页的 UX 质量 = 全站的 UX 质量上限。其它所有页面（首页、工具、AI 入口、长文）都在为物种页服务、引流到物种页、或被物种页引流。

### Platform Strategy

**v1 平台：桌面端 Web（Desktop-only）**

- 主要画布：1280px+（lg / xl Tailwind 断点）
- 输入方式：鼠标 hover + click + 键盘 tab
- sm / md 断点仅做"能看不难看"兜底，不专门优化
- 移动端完整体验 = Phase 2 工作项

**渲染策略（继承自 Architecture）：**

- 所有内容页（物种 / 长文）= SSG 构建期渲染，零客户端 JS 阻塞首屏
- 交互工具（婚飞日历 / 装备清单 / Quiz / AI 上传）= React island，按需 hydrate
- 结果：物种页首屏渲染 < 500ms（CDN 命中）

### Effortless Interactions（应做到"无须思考"的 5 处）

**1. 物种页双层文案切换**
用户从儿童版滚到专业版（或反之）应是**单一手势 / 单点击**完成。零确认弹窗、零跳转、零状态丢失。具体形式（折叠 / Tab / 滚动分层 / 平铺）在 Step 9 决策。

**2. 入侵种警示自动出现**
站主在 markdown frontmatter 写 `is_invasive: true`，警示 badge 自动渲染、饲养模块自动隐藏。**用户和站主都不需要二次操作。**

**3. 物种页 ↔ 工具页双向跳转**
物种页底部"想抓这个属？生成清单"一键跳到装备清单生成器并预选；清单生成器顶部"返回弓背蚁页"一键回。**用户不需要在工具里再选一次物种。**

**4. 中文 + 学名双关键词搜索**
用户输入"弓背"或 "Camponotus" 都能命中。无须用户记得"中文还是英文"。

**5. AI 占位页"演示模式"提示但不打断**
顶部小条 + 结果页底注。**用户上传 → loading → 看结果 → 跳物种页**全流程不弹窗、不二次确认。

### Critical Success Moments（决定成败的 5 个瞬间）

| 时刻 | 用户 | 成功 = | 失败 = |
|---|---|---|---|
| 首屏第一秒 | 林女士 | 看到双轨入口卡 + 决定继续 | 看到普通博客感 → 关掉 |
| 婚飞日历落地 | 老王 | 一眼看到本月本省可抓种 + 难度标签 | 看到一堆数据表无重点 → 回贴吧 |
| 物种页专业版 | 阿木 | 参数严格对齐 + 字体讲究 → 信任 | 参数堆叠混乱 + 字体随便 → 不信 |
| AI 入口落地 | 任意访客 | 上传 → loading 动效优雅 → mock 结果有范 | 上传 → 假返回突兀 → 觉得是"半成品" |
| 入侵种页面首屏 | 偶然访客 | 警示明显 + "怎么办"信息直给 | 警示藏在折叠区 → 慌张离开 |

### Experience Principles（指导后续所有 UX 决策的 4 条原则）

**1. 物种页优先（Species Page Primacy）**
所有 UX 决策的最高仲裁标准是"它会让物种页更好吗？"如不会，质疑该决策的必要性。

**2. 信息密度可控（Density on Demand）**
双层文案、折叠面板、按需 hover 等机制服务"老少咸宜"。**默认呈现最克制的信息，让用户主动展开**。

**3. 工具即决策（Tools Are Decisions）**
婚飞日历、装备清单生成器等工具的输出必须**立即可指导行动**——不是"参考一下"，而是"按这个做就对了"。

**4. 诚实优于热闹（Honesty over Spectacle）**
不夸大物种数据、不假数据填空白、不对 v1 mock 假装是真模型、不为视觉炫技牺牲信息可读性。视觉震撼必须服务真信息。

## Desired Emotional Response

### Primary Emotional Goals

**核心情绪：** 「被认真对待的安心感」

无论你是 8 岁的小满、深夜紧张的老王、挑剔的阿木、还是慌张的偶然访客——这个站让你感觉到 **"我被认真看待了，这里的人懂我要找什么"**。这是中文蚁圈里没有任何站给到的体验（贴吧太草根、ants-china 太老、英文站太冷漠、AntsCanada 太美式）。

**配套情绪（视觉层面）：** 看到时心里咯噔一下的视觉惊喜。

- 不是"哇好酷炫"的喧闹冲击
- 是"哦原来蚂蚁站可以这样做"的内行感叹
- 视觉震撼必须服务真信息（呼应 Experience Principle 4「诚实优于热闹」）

### Emotional Journey Mapping（5 类用户的情绪弧）

| 时刻 | 林女士 / 小满 | 老王 | 阿木 | 偶然访客 | AI 尝试者 |
|---|---|---|---|---|---|
| **首屏发现** | 好奇（"哎这个不像广告"） | 专注（"今晚行不行"） | 戒备 | 慌张 | 玩心 |
| **核心交互** | 温暖（陪读节奏感） | 安心（"被支持"） | 信任建立中 | 安全（被引导） | 期待 |
| **完成任务** | 成就（"我也学会了！"） | 决断（"出门"） | 信任落定 | 释放（"看明白了"） | 期待感留存 |
| **再次回访** | 像家长口袋里的"权威答案"参考 | 工具型回头客 | 内容深度的"中文唯一选择" | 通常不回访（科普轨补给） | 期待真模型上线 |

### Micro-Emotions（4 对二选一，本站坚定选前者）

| 选 | 弃 | 为什么 |
|---|---|---|
| **Trust** | Skepticism | 进阶玩家的信任 = 站的护城河 |
| **Confidence** | Confusion | 双层文案 + 默认克制信息 = 用户随时知道自己在哪 |
| **Delight**（惊喜） | 仅 Satisfaction | 微动效、徽章、蚁后大图 = 超越"够用"的小亮点 |
| **Calm** | Anxiety | 慷慨留白、字体呼吸、不连环弹窗 = 找信息时不焦虑 |

### Design Implications（情绪 → UX 决策映射）

| 想要的情绪 | UX 决策 |
|---|---|
| 信任 / 被认真对待 | 慷慨留白 + 参数严格对齐 + 字体层级简洁（≤ 4 级）+ 中文笔画呼吸感 |
| 视觉惊喜 | 物种页 Hero 大图 + 微动效（hover state / Quiz 徽章弹出 / AI loading 渐变）+ 桌面大屏专属版式 |
| 安心（不焦虑） | 入侵种警示直给 + 装备清单输出"这就够了"语气 + AI 入口"演示模式"标得清清楚楚 |
| 温暖（科普轨） | 物种"她是这个家的妈妈"式拟人化 + 圆角 + 暖色 + 微插画点缀 |
| 专业（饲养轨 / 进阶） | 等宽字体的参数表 + 严格表格对齐 + 学名 italic Inter 处理 + 不卖萌 |

### Emotional Design Principles（指导后续视觉与交互的 4 条原则）

**1. Mind the Density（信息密度有节奏）**
默认呈现最克制的信息层，让用户主动展开。窒息感是信任的反面。

**2. Honest Visual Spectacle（诚实的视觉震撼）**
视觉冲击必须有内容支撑：物种大图必须是真活蚁照、动效必须服务交互反馈、Hero section 必须传递真主张。**禁止纯装饰用图、禁止假数据填空白。**

**3. Two Voices, One Stage（两种语调，一个舞台）**
科普轨温暖 vs 饲养轨专业，但同一站点必须有共同的视觉骨架（配色、字体、间距 token），让两种语调显得"是一家人"。

**4. Restraint over Excitement（克制优于亢奋）**
不要弹窗、不要红绿促销色、不要"再不抢就没了"语气、不要营销 CTA。本站气质 = 安静的专业。

## UX Pattern Analysis & Inspiration

### Inspiring Products Analysis

**蚂蚁圈内（已知优秀实践）：**

| 站 | 学什么 | 为什么 |
|---|---|---|
| **AntWeb** (antweb.org) | 标本三视图等距并排 + 比例尺 + 严肃学术感 | 物种页 Hero 区参考；信任感来自布局严谨 |
| **AntWiki** (antwiki.org) | 物种页结构化字段（分类 / 分布 / 行为）模板 | 我们的物种页字段化思路直接借鉴 |
| **antmaps.org** | 左侧多维筛选 + 右侧大地图 + 即时反馈 | 中国省级分布地图直接参考 |
| **antkeeping.info** | 婚飞表（月份 × 物种）+ 真实尺寸对比器 | 婚飞日历 UX 参照（虽然我们是中国版） |
| **iNaturalist** | 观察记录卡（大图 + 学名 italic + 缩略地图） | 物种网格卡片样式 |

**蚂蚁圈外（现代内容站典范，对标视觉品质）：**

| 站 | 学什么 | 为什么 |
|---|---|---|
| **stripe.com** | Hero section 大主张 + 微渐变动效 + 内容呼吸感 | 首页双轨入口卡的视觉野心 |
| **vercel.com** | 字体层级极简（≤ 4 级）+ 暗黑模式优雅 | 字体规范借鉴（v1 不做 dark mode） |
| **linear.app** | 信息密度高但不窒息 + 圆角 + 微交互 | 工具页 UX 的克制感参考 |
| **notion.so** | 中文 / 拉丁混排呼吸感 + 留白慷慨 | typography 直接参考 |
| **少数派 sspai.com** | 中文内容站典范，字体 / 行距 / 段落处理 | 中文长文排版 + 物种页文案区参考 |
| **Apple Today at Apple** | 卡片式课程介绍，老少咸宜 | 双轨入口卡设计参考 |

### Transferable UX Patterns

**导航与发现：**

- **首页 Hero + 双轨入口卡**（参考 Apple Today at Apple）—— 桌面端双卡并排，每卡含温度感主张 + 视觉锚定图
- **左筛右图 / 左筛右网格**（参考 antmaps.org）—— 中国省级分布地图、物种图鉴网格、婚飞日历都用此模式
- **Sticky 顶部双关键词搜索**（参考 Linear cmd+k）—— 输入"弓背"或 "Camponotus" 都即时高亮匹配

**物种页（核心场景）：**

- **AntWeb 标本三视图 → 改为活蚁三视图**（科普轨用活蚁，饲养轨可加标本图作辅助）
- **AntWiki 字段化分布表**（食性 / 栖息 / 婚飞月份 / 巢型等结构化）
- **iNaturalist 物种卡缩略图**（用于物种网格 + 搜索结果列表）

**工具页：**

- **antkeeping.info 婚飞表（按月）+ 中国地图叠加**（婚飞日历核心交互）
- **Linear 多步骤工具流**（装备清单生成器：选种 → 调整 → 输出）
- **Notion 内嵌 Quiz 卡片样式**（Quiz 模块视觉参考）

**视觉与微交互：**

- **Stripe 渐变 Hero 动效**（AI 入口页"演示模式"的未来感）
- **Linear hover state 微妙变化**（物种卡 / 工具按钮的反馈）
- **Vercel 字体层级极简**（≤ 4 级标题层）

**字体与排版：**

- **Notion / 少数派的中文排版**（line-height 1.7+ / letter-spacing 0.02em / 段间距慷慨）
- **iNaturalist 学名 italic Inter 处理**（中拉混排专业感）

### Anti-Patterns to Avoid

| 反例 | 为什么避开 | 我们的反向选择 |
|---|---|---|
| 小红书 / 抖音瀑布流 + 霓虹色彩 + emoji 标题 | 反"克制"原则；信息密度差但视觉拥挤 | 留白慷慨 + 单一主色 + 不用 emoji |
| ants-china.com 的老旧表格 + 默认字体 + 1990s 边框 | 反"被认真对待"原则；自动失去信任 | 字体认真选 + 表格严格对齐 + 圆角 + 现代留白 |
| 百度蚂蚁贴吧的 UGC 杂乱 + 楼层结构 | 反"专业感"原则 | 站主精选 + 编辑制内容 + 不开放 UGC |
| 营销站大 CTA + 倒计时 + "限时优惠" | 反"诚实优于热闹"原则 | 不卖货 + 不催购 + 不 FOMO |
| 半透明 modal + 多层弹窗 + cookie banner 套娃 | 反"calm > anxiety"原则 | 不用弹窗（v1 不收 PII 也无须 cookie banner）；提示用顶部小条 |
| 视频自动播放 + 自动滚动 hero | 反"用户主导"原则；注意力被劫持 | 所有动效仅在 hover / click / scroll 触发 |
| 假数据填空白页面（"敬请期待 / 暂无数据"+ 空灰图） | 反"诚实"原则 | 暂未收录的物种直接不上线，不放空壳页 |
| 小卡片堆叠 + "了解更多" + "查看全部"重复 CTA | 反"信息密度可控"原则 | 一个区块一个意图，CTA 不重复 |

### Design Inspiration Strategy

**What to Adopt（直接借鉴）：**

- AntWeb 物种 Hero 三视图 → 我们的物种页头部
- antmaps.org 左筛右图布局 → 中国省级分布地图、物种网格
- Notion / 少数派中文 typography → 全站中文字体规范
- Stripe Hero 微渐变 → AI 入口页动效
- Linear 字体层级与 hover state → 工具页交互

**What to Adapt（借鉴 + 改造）：**

- iNaturalist 观察卡 → 改为"物种卡"（无用户上传，仅站主精选）
- antkeeping.info 婚飞表 → 改为中国版（省份 × 月份双维度）
- Apple Today at Apple 双卡入口 → 改为蚂蚁科普轨 / 饲养轨入口

**What to Avoid（明确不学）：**

- 小红书 / 抖音的视觉密度与色彩
- ants-china 的老旧字体与表格
- 营销站的 CTA 重复与 FOMO 语气
- 弹窗、自动播放、假数据空壳页

### Visual Reference Stack

实施阶段可直接打开对照的关键页面：

- AntWeb: <https://www.antweb.org/specimen.do?name=casent0103226>（标本三视图典范）
- AntWiki: <https://www.antwiki.org/wiki/Camponotus>（属页结构化字段）
- antmaps.org: <https://antmaps.org>（筛选 + 地图布局）
- antkeeping.info: <https://antkeeping.info/en/calendar>（婚飞表）
- iNaturalist: <https://www.inaturalist.org/taxa/47336>（物种卡 + 观察网格）
- 少数派: <https://sspai.com>（中文 typography）
- Linear: <https://linear.app>（信息密度 + 微交互）
- Stripe: <https://stripe.com>（Hero + 微动效）

## Design System Foundation

### Design System Choice

**已定（继承自 Architecture）：** **Tailwind v4 + shadcn/ui + 自定义蚂蚁主题色 + Lucide React 图标**

- **类型：** Themeable System（最佳平衡：shadcn 提供 a11y-first production 视觉，Tailwind 提供完全的定制空间）
- **集成方式：** shadcn copy-paste 模式（不引入 npm 依赖膨胀）
- **图标：** Lucide React（与 shadcn 默认搭配；线性图标，符合"克制"基调）

### Rationale for Selection

- **视觉品质：** shadcn/ui 是 2026 年视觉效果最现代的开源组件库，Vercel / Linear / Stripe 等顶级 SaaS 同源审美
- **a11y-first：** 内置键盘可达 + ARIA + focus 管理，直接满足 NFR-A 系列
- **不重不轻：** 比 Material Design / Ant Design 更克制，比纯 Tailwind 手搓快得多
- **教学价值：** copy-paste 模式让站主能逐组件理解 / 修改，符合教学价值 NFR
- **Tailwind v4：** 性能预算友好（NFR-P5），按需 CSS 输出

### 蚂蚁主题色（Color Tokens）

**核心调色板：3 主色 + 1 警示 + 1 中性灰**

#### 1. Primary · 蚁腹橙红（Mantis Amber）

主品牌色，用于按钮、链接、强调信息、Hero 渐变。

```css
--mantis-50:  #FFF7ED;   /* 极浅，hover background */
--mantis-100: #FFEDD5;
--mantis-200: #FED7AA;
--mantis-300: #FDBA74;
--mantis-400: #FB923C;
--mantis-500: #F97316;   /* base */
--mantis-600: #EA580C;   /* primary action / 链接 */
--mantis-700: #C2410C;   /* hover */
--mantis-800: #9A3412;
--mantis-900: #7C2D12;
--mantis-950: #431407;
```

#### 2. Secondary · 苔藓绿（Moss Green）

科普轨情绪色，用于自然 / 共生 / 栖息相关的主题、行为长文 tag。

```css
--moss-50:  #F0FDF4;
--moss-100: #DCFCE7;
--moss-200: #BBF7D0;
--moss-300: #86EFAC;
--moss-400: #4ADE80;
--moss-500: #22C55E;
--moss-600: #16A34A;   /* base */
--moss-700: #15803D;
--moss-800: #166534;
--moss-900: #14532D;
--moss-950: #052E16;
```

#### 3. Tertiary · 土棕（Soil Brown）

中性暖背景、卡片 border、表格分隔线、次要文字。

```css
--soil-50:  #FAF7F2;   /* page background warm */
--soil-100: #F5F0E6;
--soil-200: #E8DECC;
--soil-300: #D4C2A0;
--soil-400: #B59770;
--soil-500: #8C6E45;   /* base */
--soil-600: #6E5435;
--soil-700: #553F28;
--soil-800: #3D2D1C;
--soil-900: #261C12;
```

#### 4. Warning · 血橙红 / Vermillion（入侵种警示专用）

与 Mantis Amber **明确区分**：饱和度更高、偏冷、视觉冲击更强。**只用于入侵种警示，不用于其它任何场景。**

```css
--invasive-50:  #FEF2F2;
--invasive-100: #FEE2E2;
--invasive-500: #DC2626;
--invasive-600: #B91C1C;   /* badge background */
--invasive-700: #991B1B;
--invasive-foreground: #FFFFFF;   /* badge text，确保 4.5:1 对比度 */
```

> **设计纪律：** 任何非入侵种相关的 UI 元素禁止使用 Vermillion 色系。这条由 ESLint plugin 或 PR review 强制（`--invasive-*` 仅出现在 `InvasiveBadge.astro` 与相关组件）。

#### 5. Neutral · 暖灰（Warm Gray）

文字主色、border、background。**用 Tailwind v4 内置 stone 调色板**（暖灰，与土棕协同）。

```css
--gray-50:  #FAFAF9;
--gray-100: #F5F5F4;
--gray-200: #E7E5E4;   /* border 默认 */
--gray-300: #D6D3D1;
--gray-400: #A8A29E;   /* muted text */
--gray-500: #78716C;   /* secondary text */
--gray-600: #57534E;
--gray-700: #44403C;   /* primary text */
--gray-800: #292524;   /* heading */
--gray-900: #1C1917;
```

#### 6. Semantic Colors（shadcn 默认 + 我们的语义映射）

**Light theme（默认）：**

```css
:root {
  /* shadcn semantic tokens 映射到我们的色板 */
  --background: var(--soil-50);             /* 页面底色，比纯白暖 */
  --foreground: var(--gray-800);            /* 主要文字 */
  --card: #FFFFFF;                          /* 卡片底色，比页面更亮 */
  --card-foreground: var(--gray-800);
  --primary: var(--mantis-600);             /* 按钮 / 链接 */
  --primary-foreground: #FFFFFF;
  --secondary: var(--moss-600);
  --secondary-foreground: #FFFFFF;
  --accent: var(--soil-200);                /* 微强调 chip */
  --accent-foreground: var(--gray-800);
  --muted: var(--gray-100);                 /* 次要 background */
  --muted-foreground: var(--gray-500);
  --border: var(--gray-200);
  --input: var(--gray-200);
  --ring: var(--mantis-500);                /* focus ring */
  --destructive: var(--invasive-600);       /* 仅用于"删除"等危险操作（v1 用不到）*/
  --destructive-foreground: #FFFFFF;
}
```

**Dark theme：**

```css
.dark {
  /* 暖色调 dark mode（不是纯黑，是"森林之夜"） */
  --background: #1A1612;                    /* 暖深棕黑（接近土棕 950 + 灰）*/
  --foreground: var(--soil-100);            /* 暖白文字 */
  --card: #25201A;                          /* 卡片略亮于背景 */
  --card-foreground: var(--soil-100);
  --primary: var(--mantis-400);             /* dark mode 主色提亮，确保对比度 */
  --primary-foreground: var(--mantis-950);
  --secondary: var(--moss-400);
  --secondary-foreground: var(--moss-950);
  --accent: #3D3327;                        /* 暖深棕作微强调 */
  --accent-foreground: var(--soil-100);
  --muted: #2A241D;
  --muted-foreground: var(--soil-300);      /* 比 light 稍亮的 muted */
  --border: #3D3327;
  --input: #3D3327;
  --ring: var(--mantis-400);
  --destructive: #EF4444;                   /* dark 下入侵警示稍降饱和 */
  --destructive-foreground: #FFFFFF;
}
```

> **Dark mode 设计纪律：**
>
> - 不用纯黑 `#000000`（OLED 上锐利，但 UI 元素易显单调）；用**暖深棕黑** `#1A1612` 维持"森林感"
> - 物种活蚁照片在 dark 下用 `mix-blend-mode: normal` + 略微降亮（`brightness: 0.92`），避免画面过曝
> - **入侵警示 badge** 在 dark 下使用相同强度（`#EF4444` + 白字），保证警示不被吞没
> - 切换实现：用 CSS `@media (prefers-color-scheme: dark)` 跟随系统，**同时**提供手动切换 toggle（顶部导航栏右侧 sun/moon icon），用户偏好存 `localStorage`

### Typography

**字体栈：**

```css
/* 中文系统字体栈：优先苹果 SF / 微软雅黑 / 思源黑体 */
font-family-zh: ui-sans-serif, "PingFang SC", "Microsoft YaHei", "Source Han Sans CN", "Noto Sans CJK SC", system-ui, sans-serif;

/* 拉丁 / 学名 / 数字：Inter（可选 web font，但优先 system） */
font-family-latin: "Inter", ui-sans-serif, system-ui, sans-serif;

/* 等宽（参数表 / 代码）：JetBrains Mono / 系统 mono */
font-family-mono: "JetBrains Mono", ui-monospace, "SF Mono", monospace;
```

**字号层级（最多 4 级 + 3 辅助）：**

| Token | rem | px | 用途 |
|---|---|---|---|
| `text-display` | 3rem | 48px | 首页 Hero 大标题 |
| `text-h1` | 2.25rem | 36px | 页面标题（物种名、长文标题） |
| `text-h2` | 1.5rem | 24px | section 标题 |
| `text-h3` | 1.25rem | 20px | 卡片 / 子区块 |
| `text-body` | 1rem | 16px | 正文 |
| `text-small` | 0.875rem | 14px | 表格行、注释、metadata |
| `text-xs` | 0.75rem | 12px | 仅限 chip / badge 文字、面包屑、图片 caption、表格行 metadata、版权脚注 |

> **`text-xs` 使用纪律：** **禁止用于正文段落 / 标题 / 任何阅读型内容** —— 中文 12px 阅读疲劳极快。仅限超短文本（≤ 8 个汉字）+ 用户不需"读"只需"扫"的辅助信息。
>
> **NFR-A4 对比度合规：** 12px 属"small text"分类，必须满足 4.5:1 对比度（body 同档），不能用低对比的 muted 色。

**Line-height & Letter-spacing（中文呼吸）：**

```css
/* 中文段落 */
.text-body-zh    { line-height: 1.75; letter-spacing: 0.015em; }
.text-h1-zh      { line-height: 1.4;  letter-spacing: 0; }
.text-display-zh { line-height: 1.2;  letter-spacing: -0.02em; }

/* 拉丁 / 学名 */
.text-body-latin { line-height: 1.6;  letter-spacing: 0; }
.text-latin-italic { font-style: italic; font-family: var(--font-family-latin); }
```

**字重（最多 4 级）：**

- `font-normal` (400) — 正文默认
- `font-medium` (500) — 微强调（如 metadata 标签）
- `font-semibold` (600) — 标题、按钮、subheading
- `font-bold` (700) — 仅 Hero display

### Spacing Scale

**沿用 Tailwind 默认 4px base，关键间距别名：**

| Token | 值 | 典型用途 |
|---|---|---|
| `gap-2` (8px) | 紧密 | 卡片内 chip 间距 |
| `gap-4` (16px) | 标准 | 列表项之间 |
| `gap-6` (24px) | 段落 | 段落与段落 |
| `gap-8` (32px) | 卡片内 padding | shadcn Card 默认 |
| `gap-12` (48px) | section 内子区块 | 物种页"基本信息 / 饲养参数"之间 |
| `gap-24` (96px) | section 之间 | 物种页 Hero / Content / Quiz 三大块之间 |

**Container max-width（桌面端 first-class）：**

```css
.container-narrow  { max-width: 768px; }   /* 长文阅读宽度 */
.container-base    { max-width: 1280px; }  /* 物种页 / 工具页主容器 */
.container-wide    { max-width: 1440px; }  /* Hero / 全宽展示 */
```

### Radius

| Token | 值 | 用途 |
|---|---|---|
| `rounded-md` | 6px | Badge、tag、chip |
| `rounded-lg` | 8px | Button、Input、Select |
| `rounded-xl` | 12px | Card、Modal panel |
| `rounded-2xl` | 16px | Hero / 物种大图卡 |
| `rounded-full` | 9999px | Avatar、徽章圆形头像 |

> **纪律：** **不用 rounded-3xl 及更大圆角**——避免"小红书圆胖卡片"感。

### Shadow

```css
/* 克制 shadow，避免厚重浮层感 */
--shadow-sm: 0 1px 2px 0 rgba(0,0,0,0.04);
--shadow-base: 0 1px 3px 0 rgba(0,0,0,0.05), 0 1px 2px -1px rgba(0,0,0,0.04);
--shadow-md: 0 4px 6px -1px rgba(0,0,0,0.07), 0 2px 4px -2px rgba(0,0,0,0.04);
--shadow-lg: 0 10px 15px -3px rgba(0,0,0,0.08), 0 4px 6px -4px rgba(0,0,0,0.04);
--shadow-card-hover: 0 8px 24px -4px rgba(154,52,18,0.10);   /* 暖橙色阴影 */
```

### Motion

```css
--duration-fast: 150ms;     /* hover state, link 颜色 */
--duration-base: 250ms;     /* button transform, card lift */
--duration-slow: 400ms;     /* page entrance, AI loading 渐变 */
--ease-out: cubic-bezier(0.16, 1, 0.3, 1);     /* 默认 */
--ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
```

**关键动效约束（呼应 anti-pattern "不自动播放"）：**

- 所有动效仅由 hover / click / scroll 触发
- 单次动效 ≤ 400ms（不让用户等）
- 不做循环动画（除 loading spinner）
- `prefers-reduced-motion` 媒体查询：用户启用后所有 transition → 0ms

### Click / Touch Target（v1 桌面优先）

| 场景 | 最小尺寸 | 备注 |
|---|---|---|
| 桌面鼠标 click | ≥ 24×24px | v1 主目标 |
| 桌面键盘 focus | 同上 + visible focus ring (2px) | NFR-A3 |
| Tap（Phase 2 mobile） | ≥ 44×44px | v1 不优化 |

### Focus Ring（a11y 必备）

```css
/* 全局 focus-visible 规则 */
:focus-visible {
  outline: 2px solid var(--mantis-500);
  outline-offset: 2px;
  border-radius: var(--radius-md);
}
```

### Implementation Approach

**Tailwind v4 配置（`web/tailwind.config.ts` 摘要）：**

```ts
export default {
  theme: {
    colors: {
      mantis: { /* 上述 50-950 */ },
      moss: { /* 上述 50-950 */ },
      soil: { /* 上述 50-900 */ },
      invasive: { /* 上述 50-700 */ },
      gray: 'colors.stone', // Tailwind 内置 stone（暖灰）
      // shadcn semantic
      background: 'var(--background)',
      foreground: 'var(--foreground)',
      primary: 'var(--primary)',
      // ... 其它 semantic
    },
    fontFamily: {
      zh: ['ui-sans-serif', 'PingFang SC', /* ... */],
      latin: ['Inter', 'ui-sans-serif'],
      mono: ['JetBrains Mono', 'ui-monospace'],
    },
    fontSize: {
      'display': ['3rem', { lineHeight: '1.2', letterSpacing: '-0.02em' }],
      'h1': ['2.25rem', { lineHeight: '1.4' }],
      'h2': ['1.5rem',  { lineHeight: '1.5' }],
      'h3': ['1.25rem', { lineHeight: '1.6' }],
      'body': ['1rem',  { lineHeight: '1.75', letterSpacing: '0.015em' }],
      'small': ['0.875rem', { lineHeight: '1.6' }],
      'xs': ['0.75rem', { lineHeight: '1.5', letterSpacing: '0.02em' }],   // chip / caption / 脚注专用
    },
    extend: {
      // dark mode 配置
      darkMode: 'class',  // 通过 .dark class 切换，配合 prefers-color-scheme 自动适配
    },
    borderRadius: {
      'md': '6px',
      'lg': '8px',
      'xl': '12px',
      '2xl': '16px',
    },
    boxShadow: {
      'sm': 'var(--shadow-sm)',
      'base': 'var(--shadow-base)',
      'md': 'var(--shadow-md)',
      'lg': 'var(--shadow-lg)',
      'card-hover': 'var(--shadow-card-hover)',
    },
  },
}
```

### Customization Strategy

**shadcn 组件 copy 策略：**

- **直接 copy 不改：** Button、Input、Label、Badge、Skeleton（基础原子）
- **copy 后改主题色：** Card、Alert、Tabs、Accordion、Tooltip（继承 mantis / soil token）
- **重度定制：** Quiz 题卡、AI 上传 dropzone、装备清单 print-friendly 输出（基于 shadcn 但视觉差异大）
- **完全自建：** 物种页 Hero 三视图、双层文案切换组件、入侵种 InvasiveBadge、婚飞日历日历视图（shadcn 没有原型）

**自建组件清单（v1 范围）：**

```
web/src/components/
├── InvasiveBadge.astro              # 自建
├── DualLayerContent.astro            # 自建（双层文案切换）
├── DifficultyRating.astro            # 自建（1–5 蚂蚁图标星级）
├── SpeciesHero.astro                 # 自建（三视图 + 蚁后/工蚁尺寸对比）
├── SpeciesCard.astro                 # shadcn Card 加主题色
├── ExternalResourcesAggregator.astro # shadcn Card + List 组合
├── ThemeToggle.tsx                   # 自建（sun/moon 切换 + localStorage 偏好持久化）

web/src/islands/
├── MatingFlightCalendar.tsx          # 自建（日历视图 + 省份切换）
├── EquipmentChecklist.tsx            # shadcn Form + 自建输出页
├── Quiz.tsx                          # shadcn Card + 自建答题流
├── AiUploader.tsx                    # 自建 dropzone + shadcn Skeleton
└── ChinaProvinceMap.tsx              # 自建（SVG 中国地图 + hover）
```

### Dark Mode 实施附录

**切换机制：**

1. 默认行为：跟随系统 `prefers-color-scheme`
2. 手动覆盖：导航栏右侧 ThemeToggle（sun / moon icon）
3. 偏好持久化：`localStorage["theme"]` = `"light" | "dark" | "system"`
4. SSR 友好：在 `<head>` 内联一段 inline script 在首屏渲染前应用 theme，避免 FOUC（flash of unstyled content）

**Dark mode 视觉品质标准：**

| 维度 | 标准 |
|---|---|
| 对比度 | dark 下文字 / 背景对比度 ≥ 4.5:1（NFR-A4） |
| 物种照片 | 自动加 `brightness: 0.92` filter，避免过曝刺眼 |
| 入侵警示 | 强度不降，确保 dark 下警示同样醒目 |
| 微动效 | dark 下不变化，与 light 同 timing |
| 渐变色（如 AI 入口 Hero） | dark 下从冷蓝 → 暖橙微调，避免冷光过强 |

**Dark mode v1 不做：**

- 不做 dark 模式专属插画 / icon 变体（用通用单色 SVG）
- 不做"自动黄昏过渡"（用户切换时直接切换，不渐变 fade）
- 不针对每张物种照片单独做 dark 适配（统一 brightness 滤镜兜底）

> **设计成本提示：** Dark mode 引入会让 UI 实施约增加 15–20% 工作量（每个组件需在 dark 下验证 + 调整）。但对"视觉品质"和"现代感"加成显著，符合用户视觉优先指令。

## Defining Core Experience

### The Defining Interaction：物种页的"30 秒读懂、1 分钟决策"

**The ONE moment：** 用户落地物种页后，**30 秒内**得到"这是什么"的答案、**1 分钟内**得到"我能拿它怎么办"的答案。

如果某个物种页让用户做不到这两件事 → 全站价值垮塌。如果做得到 → 全站价值在那一刻立住。

**用户对外描述的方式：**
- 林女士："那个蚂蚁站，物种页打开就是大图配一句话，孩子能看懂，下面还能看到家长版深度说明。"
- 老王："直接给你列婚飞期 + 巢型 + 食物 + 难度，一目了然。"
- 阿木："专业版字段全，外部资料还有站主精选链接。"

如果三类用户都用同一个物种页就能产生上述描述 → defining experience 成立。

### User Mental Model

**用户对"物种页"的预期心智模型来自他们用过的相似产品：**

| 来源 | 心智惯性 | 我们的对策 |
|---|---|---|
| AntWiki | 学术维基风：目录在左、内容在右、跳着读 | **采用左侧 sticky 锚点导航 + 右侧主内容**（继承熟悉感）|
| iNaturalist | 物种卡：大图主导、metadata 次要 | **物种页 Hero 大图 + 三视图**（继承熟悉感）|
| 百度蚂蚁贴吧 | 楼层结构、信息碎片、需要"翻"才能找 | **故意反对**——结构化字段直给，零翻找 |
| antkeeping.info | 表格式饲养参数 | **采用结构化参数表**（继承熟悉感），但加叙事层 |
| 维基百科 | 学术中文风，但常常翻译生硬 | **故意反对**——文案温度感优先，专业版才学术 |

**我们独特的心智模型：「杂志文章 + 字段表」**

既能从头读到尾（科普轨家长 / 偶然访客），也能跳读字段（饲养轨进阶玩家）。默认呈现"叙事 + 视觉"，提供"参数表"按需展开。这是中文蚁圈第一次。

### Success Criteria

| 维度 | 成功 = | 测量方法 |
|---|---|---|
| 信息可达 | 30 秒内用户能回答"这是什么蚂蚁？" | 自测 + 实施期可用性测试（v1 上线后） |
| 决策能力 | 1 分钟内用户能回答"这能/不能养？怎么养？" | 同上 |
| 入侵种安全 | 入侵种页打开 5 秒内警示进入用户视野 | 上线前 checklist + Lighthouse 测试 |
| 信任建立 | 进阶玩家滚到底不离开（说明信任建立） | 上线后行为观察（v1 无埋点；靠主观反馈） |
| 跳转转化 | 物种页 → 装备清单 / 婚飞日历的链路无缝（< 1s） | Lighthouse INP < 200ms |
| 双轨满意 | 同一物种页家长 + 进阶玩家都觉得"这是给我的" | 主观反馈 |

### Novel vs Established Patterns

| 元素 | 类型 | 处理 |
|---|---|---|
| 物种 Hero 三视图 | Established（AntWeb 风） | 直接采用，加桌面大屏视觉 |
| 字段化参数表 | Established（AntWiki / antkeeping.info） | 直接采用，配中文呼吸感 typography |
| 左侧 sticky 锚点导航 | Established（学术 wiki / Notion） | 直接采用 |
| 双层文案切换 | **Novel**（中文蚁圈首例） | **本工作流 Step 9 决策具体形式** |
| 物种页 ↔ 工具页双向跳转 | Novel（中文蚁圈首例） | 物种页底部嵌入"为这个属生成清单"CTA |
| 入侵种自动隐藏饲养 UI | Novel（学术站不做、饲养站不愿做） | shadcn Alert + 隐藏逻辑 |

**Novel 模式的用户教育策略：**

- 双层文案切换：在物种页第一次访问时给一个 **2 秒短暂 tooltip**（"点击切换专业版"），关闭后用 cookie 记住不再提示
- 物种 → 工具跳转：CTA 按钮文案够直白（"想抓弓背蚁？我帮你列清单"），无需教育

### Experience Mechanics（物种页交互详解）

**1. Initiation（用户如何到达）：**

| 入口 | 期待 | 落地状态 |
|---|---|---|
| Google / 百度 SEO 来路 | 看到搜索词对应物种 | 滚动到 Hero，标题高亮搜索词 |
| 站内搜索 | 中文 / 学名输入命中 | 直接落地物种页顶部 |
| 婚飞日历跳转 | 看到当月可抓种详情 | 落地物种页 + 自动滚到"饲养版"标签 |
| AI 识别跳转 | 看到"AI 识别可能是这个" | 落地物种页 + 顶部小条提示"来自 AI 识别" |
| 长文相关链接 | 上下文跳转 | 落地物种页顶部 |

**2. Interaction（用户在页面上做什么）：**

```
[Hero Section]
├── 中文名 H1（如"弓背蚁属"）
├── 学名 italic Inter（Camponotus）
├── 完整分类树小字（动物界 / 节肢动物门 / 昆虫纲 / 膜翅目 / 蚁科 / 蚁亚科）
├── 入侵种 Badge（仅入侵种）
└── 三视图大图（活蚁优先；标本图在"专业版"标签下）

[Navigation Sticky 左侧]
├── 基本信息（默认）
├── 形态识别
├── 分布与栖息
├── 行为
├── 饲养参数（饲养轨）/ 隐藏（入侵种）
├── 新手陷阱（饲养轨）/ 隐藏（入侵种）
├── 外部资料聚合
└── 相关物种

[Main Content 右侧]
├── 默认视图：儿童版叙事
│   "她是这个家的妈妈，会活 15 年。她生下所有的孩子……"
├── 切换：专业版（双层文案具体形式 Step 9 决策）
├── 视觉对比图（蚁后 vs 工蚁实际尺寸）
├── 结构化参数表（饲养版下显示）
├── 新手陷阱清单
└── CTA 区域
    ├── "想抓这个属？我帮你列清单"（→ 装备清单生成器）
    └── "看 5 月哪些蚁在飞"（→ 婚飞日历）
```

**3. Feedback（系统给用户的反馈）：**

| 用户动作 | 系统反馈 |
|---|---|
| 滚动浏览 | 左侧 sticky 锚点高亮当前 section（自动同步） |
| Hover 物种照片 | 微微放大（scale 1.02）+ 阴影加深 |
| Hover CTA 按钮 | 颜色加深（mantis-600 → mantis-700）+ shadow lift |
| 切换双层文案 | 平滑过渡（duration-base 250ms） |
| 点击外部资料链接 | 新标签页打开 + 链接旁有 external icon |
| 跳转工具页 | 渐入过渡，不刷整页 |

**4. Completion（用户如何"完成"）：**

物种页没有显式的"完成"——用户的成功状态有 4 种：
- **离开（满意）：** 看完后关闭标签 → 浏览器书签 / 心里记住网址
- **跳转工具：** 通过底部 CTA 跳到装备清单 / 婚飞日历
- **跳转其它物种：** 通过"相关物种"区域跳到下一个属
- **跳转长文：** 通过文中链接跳到行为科普长文

**反模式：** 不放"返回首页"的大按钮（用户会用浏览器后退）；不放"分享到微信"的浮动按钮（这个站不靠 viral，靠 SEO + 工具型 retention）。

## Visual Design Foundation

> 本节提炼视觉决策的**战略原则**与**accessibility 合规策略**。具体 token（颜色 / 字号 / spacing / radius）已在 §Design System Foundation 落地，此处不重复。

### Color Strategy（用色战略，非 token 列表）

**主色情绪定位：暖色系自然主义。**

3 主色（蚁腹橙红 + 苔藓绿 + 土棕）共同构成"森林 / 草地 / 土壤"的栖息地隐喻——这是蚂蚁真实生活的世界，不是科技蓝、不是营销红。

**用色纪律（执行层）：**

| 色 | 唯一适用场景 | 禁止场景 |
|---|---|---|
| Mantis Amber（橙红） | 主按钮、链接、品牌强调、Hero 渐变 | 不用于 metadata、不用于 hover 反馈以外的"动态" |
| Moss Green（苔藓绿） | 自然 / 共生 / 栖息长文 tag、success 状态 | 不用于按钮（避免与"成功"语义混淆）|
| Soil Brown（土棕） | 页面 background、卡片 border、表格分隔线 | 不用于强调 |
| Vermillion（血橙红） | **仅入侵种警示**（badge / 隔离区 / 关闭警示按钮） | **任何其它场景禁用** |
| Warm Gray (Stone) | 文字主色、border、muted background | — |

**色彩语义溢出风险**（已在 token 设计阶段处理）：
- Mantis vs Vermillion 的"红色冲突" → 通过饱和度 + 暖度区分（Mantis 偏暖偏低饱和；Vermillion 偏冷偏高饱和）
- Moss Green vs success state → 全局 success 用 Moss-600，但单独的 success badge 加 ✓ icon 强化语义

### Typography Strategy（字体战略）

**两套字体栈，一种气质：**

| 用途 | 字体栈 | 气质目标 |
|---|---|---|
| 中文主体 | 中文系统字体栈（PingFang / 微软雅黑 / 思源黑体） | 信任、专业、不浮夸 |
| 拉丁 / 学名 / 数字 | Inter（系统兜底 ui-sans-serif） | 现代、克制、可读 |
| 等宽（参数表 / 代码块） | JetBrains Mono / 系统 mono | 工程感、对齐严格 |

**为什么不引入 Web Font：**
- 性能预算约束（NFR-P5 单页 JS bundle ≤ 100KB）
- 中文 web font 体积过大（一个完整的中文字体动辄 5MB+）
- 系统字体栈在 2026 年所有现代浏览器渲染品质已足够好
- 减少 CLS 风险（NFR-P4 < 0.1）

**字体权重克制使用：**
- 仅 4 种权重（400/500/600/700），不引入 light（300）和 black（900）
- 中文加粗用 `font-semibold (600)` 而非 `font-bold (700)`，避免"字胡"

### Layout Principle（桌面大屏 first-class）

**1. Desktop-first Grid System**

- 主容器宽度：`container-base` 1280px（带 max-width）
- 长文阅读宽度：`container-narrow` 768px（保持每行 18–22 中文字符）
- Hero / 全宽展示：`container-wide` 1440px

**2. Generous Whitespace（慷慨负空间）**

- section 间距 `gap-24` (96px) 是默认，section 内子区块 `gap-12` (48px)
- 卡片内 padding `gap-8` (32px) — 比 shadcn 默认 24px 略宽
- 这条直接服务"信任感"——拥挤 = 信任崩塌

**3. Asymmetric Hero（不对称 Hero）**

- 物种页 Hero 三视图：等距并排（对称）
- 首页 Hero：双轨入口卡用**不对称比例 60/40**（饲养轨更大，符合 Sally Party Mode "默认进饲养轨"主张）

**4. Sticky 导航（不浮动）**

- 顶部 Header sticky，但**不做"向下滚动隐藏 / 向上滚动显示"** 的花活——干扰用户预期
- 物种页左侧 sticky 锚点导航，固定可见

**5. 不做 Hero Carousel / 自动轮播**

- 营销站常用，但反"Restraint over Excitement"原则
- 双轨入口卡静态展示，用户主动选择

### Accessibility Considerations

**目标合规等级：** Lighthouse Accessibility ≥ 90 + WCAG 2.1 AA 核心条款（NFR-A1, A2）

**关键合规决策：**

| 维度 | 实施 | 验证 |
|---|---|---|
| 色彩对比度 | 正文 ≥ 4.5:1 / 大字号 ≥ 3:1 / `text-xs` ≥ 4.5:1（small text 档） | 设计阶段对比度工具 + axe-core CI |
| 焦点可见 | `:focus-visible` 全局 2px outline + 2px offset | 手工键盘测试 + Lighthouse |
| 键盘可达 | 所有交互元素 Tab / Enter / Space 可达 | axe-core + 手工 tab 走查 |
| 语义化 HTML | `<article> / <section> / <nav> / <figure>` 正确使用 | Lighthouse |
| 图片 alt | 所有 `<img>` 有 alt；活蚁图描述形态特征；装饰图 `alt=""` | 上线前 checklist |
| 入侵种警示 | badge 含图标 + 文字标签 + 颜色三重传达（NFR-A5） | 设计审查 |
| 表单标签 | `<label>` 与 `<input>` 通过 `htmlFor` 关联 | shadcn Form 默认遵守 |
| 屏幕阅读器 | 仅做基础语义层（不深度优化） | v1 不做完整 SR 测试 |
| Reduced motion | `prefers-reduced-motion: reduce` → 所有 transition → 0ms | CSS 媒体查询 |
| 暗色模式对比度 | dark 下文字对比度同 light 标准 ≥ 4.5:1 | 设计阶段对比度工具（dark token） |

**v1 不做的 a11y 项（与 PRD 一致）：**
- 屏幕阅读器深度优化（仅基础语义层）
- 手语视频 / 字幕
- 文字转语音
- 高对比度专用模式（dark mode 已部分覆盖此需求）
- 老年/低视力专用 UI 切换

### Visual Voice Summary（视觉气质一句话总结）

> **暖色自然主义 + 学术专业骨架 + shadcn 现代外衣 + 中文呼吸感 + dark mode "森林之夜"。**

任何后续视觉提案如背离这条总结，需在本工作流回头修订。

## Design Direction Decision

本节落定 PRD 留给 UX 阶段的 **4 个关键决策**。所有决策已在用户审阅 ASCII 草图后确认，写入本文档作为后续实施 binding。

### Decision 1：FR2 物种页双层文案 = Tab 切换

**最终方案：** 顶部 Tab `[ 儿童版 ● ] [ 专业版 ○ ]`，点击切换。

**布局：**

```
┌────────────────────────────┐
│ 弓背蚁属 Camponotus        │
├────────────────────────────┤
│ [ 儿童版 ● ] [ 专业版 ○ ]  │ ← Tab（默认儿童版）
├────────────────────────────┤
│ "她是这个家的妈妈，         │
│  会活 15 年。"             │
│ [蚁后大图]                 │
│ ……                         │
└────────────────────────────┘
```

**实施细节：**

- 默认状态：进入物种页 = 儿童版（亲和力优先）
- 例外：从婚飞日历 / 装备清单跳入 = 默认专业版（饲养场景）
- 例外：入侵种页面无 Tab（统一用警示版文案，不分双层）
- Tab 切换无页面刷新，仅切换主内容区域（islands hydrate）
- 切换状态不持久化（每次访问都从默认 reset，避免状态混乱）
- Tab 实现：shadcn Tabs 组件 + 自定义颜色（active 用 mantis-600）
- 首次访问：可加 2 秒短暂 tooltip 提示"点击切换专业版"，关闭后用 cookie 记住不再提示
- 键盘可达：Tab 键聚焦后 Enter / Space 切换；左右箭头切换标签

**为什么不选其它三个：**

- 滚动分层 → 用户必须读完儿童版才看专业版，对进阶玩家是干扰
- 折叠面板 → 太多折叠 → 信息可发现性差，破坏"杂志文章"心智模型
- 同页平铺左右栏 → 视线分裂，且竖向阅读体验下两栏对齐难处理

### Decision 2：FR17 首页双轨入口 = 不对称 60/40，饲养轨更大居左

**最终方案：** 双卡并排，饲养轨 60% 宽度居左，科普轨 40% 宽度居右。

**布局：**

```
┌──────────────────────────────────────┐
│ Hero: 中文蚁迷的「识养查逛」全链路   │
├──────────────────────────────────────┤
│ ╭────────────────╮  ╭──────────╮    │
│ │ 我想养蚂蚁     │  │ 带孩子   │    │
│ │ [蚁后大图]     │  │ 第一次   │    │
│ │ 婚飞日历···    │  │ 认识蚂蚁 │    │
│ │ 装备清单···    │  │ [小图]   │    │
│ │   进入  →      │  │ 看图鉴 → │    │
│ ╰────────────────╯  ╰──────────╯    │
│      60%                 40%         │
└──────────────────────────────────────┘
```

**实施细节：**

- 容器：`container-wide` 1440px max
- 双卡 grid：`grid-cols-12 gap-12` → 饲养卡 `col-span-7`，科普卡 `col-span-5`（实际比例 ~58/42，视觉接近 60/40）
- 饲养卡内容：Hero 蚁后大图 + 副标题 + 3 行工具速览（婚飞日历 / 装备清单 / 物种图鉴）+ 大 CTA 按钮
- 科普卡内容：手绘风蚂蚁插画小图 + 副标题 + "看图鉴 →" 链接
- 两卡都 hover 时整卡微 lift（`shadow-card-hover` + 上移 2px）
- dark mode：两卡背景换为 `--card` token，蚁后大图自动 brightness 0.92

**Sally Party Mode 主张落地：** 饲养轨默认引导（默认进饲养），科普轨"显眼但次级"——通过 60/40 视觉权重实现。

### Decision 3：FR6 入侵种警示 = 顶部全宽 banner（最强可见性）

**最终方案：** 入侵种物种页**整页顶部**一道血橙红 (`--invasive-600`) 全宽横条，含警示图标 + 法律合规文案，**不可关闭**。

**布局：**

```
┌──────────────────────────────────────┐
│ ⚠ 国家公布的入侵物种，禁止饲养与放归 │ ← 全宽 banner
├──────────────────────────────────────┤
│ Header (logo / 搜索)                 │
├──────────────────────────────────────┤
│ 红火蚁                               │
│ Solenopsis invicta                   │
│ [入侵种 Badge]                       │
│ [Hero 三视图]                        │
│ (饲养相关 UI 已自动隐藏)             │
└──────────────────────────────────────┘
```

**实施细节：**

- Banner 高度：48px（足够醒目但不占太多首屏）
- 文字颜色：`#FFFFFF`，字号 `text-body` (16px)，`font-semibold`
- 图标：Lucide `AlertTriangle`，左对齐
- 文案：默认 "国家公布的入侵物种，禁止饲养与放归"；可由站主在物种 Markdown frontmatter 自定义
- **不可关闭** —— 没有 X 按钮，没有 dismiss
- 入侵种 Badge inline 在物种名旁也保留（双重传达）
- 饲养相关 UI 模块（难度 / 巢型 / 装备清单 / 温湿度等）整体隐藏，呼应 FR7
- a11y：banner 用 `<div role="alert" aria-live="polite">` 标记，screen reader 进入页面立即播报
- dark mode：banner 颜色不降饱和（继续用 `--invasive-600`），保持警示强度
- **NFR-A5 三重传达落地：** ① 颜色 (血橙红) ② 图标 (AlertTriangle) ③ 文字 ("入侵物种、禁止饲养")

### Decision 4：FR23 AI 占位页"演示模式"提示 = 顶部 sticky 横条 + 结果页底注

**最终方案：** 双重不打断的提示。

**布局：**

```
┌──────────────────────────────────────┐
│ ⓘ 演示模式：模型训练中，结果仅供参考 │ ← Sticky 黄横条
├──────────────────────────────────────┤
│ AI 识蚁                              │
│                                      │
│ ╭─ 上传图片 ─────────╮              │
│ │  [+]  拖拽或点击   │              │
│ ╰────────────────────╯              │
│                                      │
│ ━━━━━ 结果页 ━━━━━                  │
│ [识别结果卡片]                       │
│ Top-3 候选属                         │
│                                      │
│ ─────────────────────────────────── │
│ * 本结果由 AI 模型生成，仅供参考   │ ← 结果页底注
└──────────────────────────────────────┘
```

**实施细节：**

- 顶部 sticky 横条：高度 36px（比入侵警示矮，因为不是法律警示）
- 颜色：暖黄 `#F4C430` 背景 + `--gray-800` 文字（友好提示色，非警示色）
- 图标：Lucide `Info`，左对齐
- 文案：默认 "演示模式：模型训练中，结果仅供参考"；可在 mock 阶段后切换到 "实测模式：模型版本 v1.2.0" 等
- 出现页面：仅 `/ai/identify` 与 `/ai/count` 两个页面（其它页面无此横条）
- 横条在结果页继续 sticky（用户随时知道自己在演示模式下）
- 结果页底注：所有 AI 结果卡片下方一行 `text-xs` 注释 "本结果由 AI 模型生成，仅供参考，不能作为生物分类的最终依据"
- 未来真模型上线时：横条改为 "实测模式" 或下线；底注保留作为长期免责声明
- 不弹 toast / 不弹 modal —— 用户上传后直接看 mock 结果，零点击中断

### 总结：4 个决策的设计意图（可读性附录）

| Decision | 设计意图 | 用户感受 |
|---|---|---|
| 物种页 Tab | 让两类用户都能"我选我的"，无认知负担 | "切换很快、信息很清楚" |
| 双轨入口 60/40 | 默认引导饲养（retention 锚点）+ 科普显眼但不抢戏 | "我想养蚂蚁的话直接点大的就行" |
| 入侵警示全宽 banner | 法律合规第一、用户安全第一 | "我看到了，知道这不能养" |
| AI 演示提示双重 | 让用户感知"未来这里有 AI"，但永远诚实是 mock | "未来感、但不被忽悠" |

## User Journey Flows

PRD 已定义 5 个 Journey 的叙事场景。本节用 **Mermaid 流程图** 画出每个 Journey 的具体 UX 机制——结合 Step 9 锁定的双层文案 Tab、双轨 60/40 入口、入侵警示 banner、AI 演示提示。

### Journey 1：林女士陪小满（科普轨亲子陪读）

```mermaid
flowchart TD
    A[Google 搜"蚂蚁科普 儿童"] --> B[首页 Hero]
    B --> C{看到双轨入口卡}
    C -->|点科普轨小卡 40%| D[物种图鉴网格]
    D --> E[选 红火蚁卡]
    E --> F[红火蚁页]
    F --> G[顶部全宽 banner 警示<br/>'入侵物种，禁止饲养']
    G --> H[家长松气：'这站不是养殖站']
    H --> I[退回网格选 弓背蚁]
    I --> J[弓背蚁页 - 儿童版默认 Tab]
    J --> K[Hero 大图 + '她是这个家的妈妈']
    K --> L[滚到 Quiz 区]
    L --> M[小满做 3 题]
    M --> N{答对？}
    N -->|是| O[金色蚂蚁徽章 弹出]
    N -->|否| P[反馈正确答案 + 鼓励]
    P --> M
    O --> Q[小满兴奋: '我也要给爷爷做']
    Q --> R[林女士关掉 + 收藏网址]

    style F fill:#FEE2E2
    style G fill:#FEE2E2
    style J fill:#FFEDD5
    style O fill:#FFEDD5
```

**关键 UX 点：**
- C → D：科普轨小卡 hover 时整卡 lift（视觉反馈"这是可点的"）
- F → G：入侵警示在物种页打开瞬间已渲染（构建期 SSG），无 flash
- J：默认进儿童版 Tab（不是从婚飞日历跳来的，无饲养场景）
- L → O：Quiz 用 React island，徽章弹出用 framer-motion-style 微动效（duration-base 250ms）
- Q：徽章可截图分享（无后端持久化，符合 v1 无用户系统）

### Journey 2：老王婚飞抓蚁（饲养轨深夜决策）

```mermaid
flowchart TD
    A[搜"婚飞"或"今晚浙江婚飞"] --> B[婚飞日历页]
    B --> C[左筛右图布局<br/>左: 省份 + 月份选择]
    C --> D[选 浙江 + 5月]
    D --> E[右侧列出 4 个可抓种<br/>含难度标签 + 推荐度]
    E --> F[选 弓背蚁 ★★★ 新手友好]
    F --> G[弓背蚁物种页 - 默认饲养版 Tab]
    G --> H[Hero 三视图 + 蚁后/工蚁尺寸对比]
    H --> I[滚到 饲养参数表]
    I --> J[滚到 新手陷阱清单]
    J --> K[底部 CTA: '想抓这个属？我帮你列清单 →']
    K --> L[装备清单生成器 - 已预选弓背蚁]
    L --> M[输出装备清单<br/>试管巢/温湿度计/食物等]
    M --> N[截图发蚁友群]
    N --> O[出门抓蚁]
    O --> P[凌晨抓到 → 第二天回查'第一周怎么喂']

    style B fill:#F0FDF4
    style G fill:#FFEDD5
    style L fill:#FFEDD5
    style M fill:#FAF7F2
```

**关键 UX 点：**
- B → C：进入婚飞日历**默认显示用户上次选择**（cookie 缓存省份），新用户默认全国概览
- F → G：从婚飞日历跳入物种页 → **默认饲养版 Tab**（场景检测，覆盖默认儿童版）
- G：URL 参数 `?from=mating-flight` 触发 default Tab 切换
- K → L：跳转用 Astro view transition（视觉过渡），物种 ID 通过 URL query 传入
- M：装备清单输出页**无 sticky header**（截图友好），底部带蚂蚁科普网站 logo + 网址（隐式宣传）
- 截图后用户可能直接关掉 → 第二天通过浏览器历史 / Google 再回访

### Journey 3：阿木进阶玩家（饲养轨深度查询）

```mermaid
flowchart TD
    A[搜"盲切叶蚁 中文 饲养"] --> B[落地 盲切叶蚁物种页]
    B --> C{Tab 默认状态}
    C -->|关键: 来自外部搜索<br/>无场景上下文| D[默认儿童版]
    D --> E[阿木手动切换到专业版]
    E --> F[看完整饲养参数<br/>温度/湿度/巢型/婚飞期/食性]
    F --> G[看到难度 ★★★★★ + 警告<br/>'建议至少 1 年其他属经验']
    G --> H[滚到 新手陷阱清单<br/>叶片无农药/真菌室湿度等]
    H --> I[滚到 外部资料聚合]
    I --> J[点击 站主整理的中文圈讨论合集 外链]
    J --> K[新标签页打开]
    K --> L[阿木关闭原页面<br/>但记住了网址<br/>下次想试这属第一个查这里]

    style B fill:#FFEDD5
    style E fill:#FFEDD5
    style G fill:#FFEDD5
    style I fill:#F0FDF4
```

**关键 UX 点：**
- B → C → D：阿木来自外部搜索，**无明确场景上下文**，默认儿童版（保守选择）
- D → E：阿木自己切换到专业版——这里 **2 秒首次访问 tooltip 教育**触发（第一次访问站点时提示"点击切换专业版"）
- F：专业版参数表用等宽字体 + 严格对齐（信任感的视觉来源）
- G：难度 ★★★★★ 用 InvasiveBadge 同款警示色（vermillion）→ **冲突！** 这里需要 design system 例外：5 星难度用 `--mantis-700`（警告但不入侵警示），不用 vermillion
- I → J：外部资料链接用 shadcn `<a target="_blank" rel="noopener noreferrer">` + 外部 icon
- L：成功标志不是"购买"或"分享"，而是"信任建立 + 记住网址"（无埋点可测，靠主观判断）

### Journey 4：AI 入口体验（v1 mock）

```mermaid
flowchart TD
    A[导航点 AI 识蚁] --> B[/ai/identify 页]
    B --> C[顶部 sticky 黄横条<br/>'演示模式：模型训练中']
    C --> D[Hero 上传 dropzone]
    D --> E{用户上传图片}
    E -->|文件 < 10MB + 格式 OK| F[显示 loading skeleton<br/>2-3 秒模拟推理]
    E -->|文件 > 10MB| G[Toast 错误<br/>'图片超 10MB 限制']
    G --> D
    E -->|格式不支持| H[Toast 错误<br/>'仅支持 JPG/PNG/WebP']
    H --> D
    F --> I[显示 mock 结果<br/>Top-3 候选属]
    I --> J[结果页底注<br/>'本结果由 AI 生成，仅供参考']
    J --> K{用户操作}
    K -->|点击 Top-1 候选| L[跳转到对应物种页]
    K -->|点击重新上传| D
    K -->|关闭页面| M[结束]
    L --> N[物种页顶部小条<br/>'来自 AI 识别']

    style C fill:#FEF3C7
    style F fill:#FFEDD5
    style I fill:#FFEDD5
    style J fill:#FAF7F2
```

**关键 UX 点：**
- C：sticky 横条**全程可见**，包括上传中和结果页
- F：loading skeleton **2-3 秒延迟**（mock 故意模拟，营造"真在推理"感觉）—— 用户感知"哦还真在跑模型"
- I：结果卡片用 shadcn Card + mantis 主题色 hover
- J：底注用 `text-xs` muted color，永远存在
- N：物种页顶部小条仅在从 AI 跳转时显示（URL 参数 `?from=ai-identify`），24h cookie 后不再显示
- 错误 (G/H)：用 shadcn Toast（非阻塞），不影响重新上传

### Journey 5：偶然访客（SEO 来路 + 入侵警示）

```mermaid
flowchart TD
    A[搜'红火蚁咬了怎么办'] --> B[Google 结果第一]
    B --> C[落地 红火蚁物种页]
    C --> D[**首屏即看到顶部全宽 banner**<br/>血橙红 + '入侵物种，禁止饲养']
    D --> E[Hero: 红火蚁中文名 + 学名<br/>+ inline 入侵 Badge]
    E --> F[滚到 形态识别 + 危害描述]
    F --> G{用户行动}
    G -->|点击 '咬伤后处理' 链接| H[跳到 行为科普长文<br/>'被红火蚁咬了怎么办']
    G -->|看完离开| I[关闭，结束]
    H --> J[长文阅读]
    J --> I

    style D fill:#FEE2E2
    style E fill:#FEE2E2
```

**关键 UX 点：**
- D：入侵警示 banner 在 SSG 构建期已渲染，无 flash
- E：红火蚁页面**没有饲养版 Tab**（FR7 自动隐藏所有饲养 UI）
- F：物种页内容针对入侵种**前置危害描述 + 处理建议**，不只列出生物学信息
- G → H：长文链接用站内跳转（保持站内深度）
- 偶然访客转化率不重要，但**警示触达率必须 100%**（Step 7 Success Criteria 已锁）

### Journey Patterns（5 个 Journey 提取的通用模式）

**1. Tab 默认状态智能化（场景驱动）**

| 来源 | 默认 Tab |
|---|---|
| 直接搜索 / 站内导航 | 儿童版（亲和力优先） |
| 婚飞日历跳入 | 饲养版（饲养场景） |
| 装备清单生成器跳入 | 饲养版（饲养场景） |
| AI 识别跳入 | 儿童版（用户可能是新手） |
| 入侵种页 | 无 Tab（统一警示版文案） |

**2. URL 参数语义化**

- `?from=mating-flight`、`?from=ai-identify`、`?from=equipment-list` —— 用于场景上下文传递
- 不存数据，仅做 UI 状态切换

**3. 页面跳转用 Astro View Transitions**

- 物种页 ↔ 工具页跳转保留页面感（不是粗暴整页刷新）
- 同物种内 Tab 切换无跳转（仅 island 内 state 切换）

**4. 工具输出截图友好**

- 装备清单生成器输出页：无 sticky header / footer
- AI 识别结果可单独保存（用户右键 → 截图）
- 底部带 logo + 网址（隐式宣传）

**5. 错误处理统一 Toast，不弹窗**

- 文件超大、格式错、网络错——一律 shadcn Toast
- 致命错误（如 fixture 加载失败）→ shadcn Alert 卡片占位

### Flow Optimization Principles

**1. 减少决策疲劳**
每个页面用户的"下一步"应该只有 1-2 个明显选项，不让用户陷入"我应该点哪个"。

**2. 进度可见**
即使 Quiz 这种短流程也要显示"第 1/3 题"。AI loading 用 skeleton 而非 spinner（让用户感知进展）。

**3. 错误不打断**
所有错误用 Toast，不用 modal。用户可以继续操作或修正，无须先关闭警告。

**4. 保留浏览器原生行为**
后退键、收藏、新标签页打开外链——一切按浏览器原生预期工作。**不劫持后退**、**不阻止收藏**、**不强制弹新窗口**。

**5. 跳转不刷新整页**
Astro View Transitions 保持上下文连续感，特别是物种页 ↔ 工具页跨链路。

## Component Strategy

### Design System Coverage Analysis

**shadcn/ui 已有可直接采用（v1 用到的）：**

| 组件 | 用途 | 改动 |
|---|---|---|
| Button | 全站 CTA、跳转、操作 | 加主题色 mantis |
| Input | 搜索框、清单生成器输入 | 加 mantis focus ring |
| Label | 表单标签 | 直接用 |
| Badge | 物种 tag、难度标签、AI 候选 rank | 加多 variant（mantis / moss / soil / vermillion） |
| Card | 物种卡、Quiz 卡、AI 结果卡 | 加 mantis hover shadow |
| Skeleton | AI loading、图片占位 | 直接用 |
| Toast | 错误提示、成功反馈 | 直接用（含 dark mode） |
| Alert | 入侵警示卡片、AI 演示提示卡（备用方案） | 加 vermillion variant |
| Tabs | 物种页双层文案切换 | **关键组件**，加主题色 + 自定义 active 态 |
| Accordion | 长文 TOC、可选折叠面板 | 直接用 |
| Tooltip | 首次访问双层文案提示、外链 hint | 直接用 |
| Dialog（Modal） | 极少用 —— 仅 Quiz 完成"通关庆祝"备选 | v1 可能不用 |
| Sheet | 移动端抽屉 —— **v1 desktop-only 不做** | — |
| Select | 婚飞日历省份选择 | 加 mantis |
| Separator | 表格分隔线 | 加 soil-200 颜色 |

**v1 不引入：** Dropdown Menu 复杂、Command 命令面板、Calendar（婚飞用自建）、Date Picker（无表单需要）、Form 复杂校验。

### Custom Component Specifications（v1 必建 13 个）

#### 1. `InvasiveBanner`（顶部全宽警示横条）

| 维度 | 规范 |
|---|---|
| Purpose | 入侵种物种页顶部全宽警示，最强可见性（FR6 + FR34 + NFR-A5） |
| 类型 | Astro 组件（静态） |
| 位置 | 物种页 `<body>` 第一个子元素，在 Header 之上 |
| 高度 | 48px |
| 颜色 | bg `--invasive-600` / text `#FFFFFF` / icon AlertTriangle |
| 状态 | 仅 default（不可关闭，无 hover / disabled） |
| 文案 | 默认 "国家公布的入侵物种，禁止饲养与放归"，可由 frontmatter override |
| a11y | `<div role="alert" aria-live="polite">`，screen reader 进入立即播报 |
| 触发条件 | 物种数据 `is_invasive: true` |
| Dark mode | 颜色不降饱和（保持警示强度） |

#### 2. `InvasiveBadge`（inline 入侵种标签）

| 维度 | 规范 |
|---|---|
| Purpose | 物种名旁的红色 pill，与 Banner 双重传达 |
| 类型 | Astro 组件 |
| 大小 | `text-small` (14px) + `px-3 py-1` + `rounded-md` |
| 颜色 | bg `--invasive-100` / text `--invasive-700` / border `--invasive-300` |
| 内容 | "⚠ 入侵种"（图标 + 文字）|
| a11y | `aria-label="入侵物种警示"` |

#### 3. `DualLayerContent`（双层文案 Tab 容器）

| 维度 | 规范 |
|---|---|
| Purpose | FR2 物种页双层文案切换（儿童版 / 专业版） |
| 类型 | React island（用 shadcn Tabs 基础） |
| 默认 Tab | URL 参数驱动（`?from=mating-flight` → 专业版；其它 → 儿童版） |
| Tab 样式 | `[ 儿童版 ● ] [ 专业版 ○ ]` 风格，active 用 mantis-600 下划线 + 加粗 |
| 切换 | 平滑过渡 250ms，无页面刷新 |
| 状态 | default / active / hover / focus |
| a11y | shadcn Tabs 自带 ARIA（`role="tablist"` 等）；左右箭头切换 |
| 例外 | 入侵种页**不渲染** `DualLayerContent`，统一警示版文案 |
| 首次访问教育 | 配合 `DualLayerTooltip` 子组件，首次访问 2 秒 tooltip 提示，cookie `dual_layer_seen=true` 后不再显示 |

#### 4. `DifficultyRating`（1–5 难度评级）

| 维度 | 规范 |
|---|---|
| Purpose | 物种饲养难度可视化（FR3） |
| 类型 | Astro 组件 |
| 视觉 | 5 个蚂蚁图标（Lucide Bug 或自定义 SVG），亮起 = 当前难度 |
| 颜色 | 1-2 星 `--moss-600`（容易，绿色）；3 星 `--soil-500`（中等）；4-5 星 `--mantis-700`（困难，警告但非入侵警示） |
| 文案 | "难度 ★★★ 中等"（图标 + 文字标签） |
| a11y | `aria-label="饲养难度 3 颗星，中等"` |

#### 5. `SpeciesHero`（物种页头部三视图）

| 维度 | 规范 |
|---|---|
| Purpose | 物种页 Hero 区，包含中文名 / 学名 / 三视图大图 / 比例尺（FR1, FR4） |
| 类型 | Astro 组件 |
| 布局 | 上：标题 + Badge；中：三视图等距并排（`grid-cols-3`），每图带角度标签（头/侧/背）；下：比例尺（mm 标识） |
| 字体 | 中文名 `text-h1` + 学名 italic Inter `text-h2 muted` + 分类树 `text-xs` |
| 视觉对比图 | 蚁后 vs 工蚁实际尺寸对比（独立小区块，可独立 hover） |
| Dark mode | 三视图自动 brightness 0.92 |
| a11y | 每张图 alt 描述形态特征 |

#### 6. `SpeciesCard`（物种网格卡片）

| 维度 | 规范 |
|---|---|
| Purpose | 物种图鉴网格中的单个物种卡 |
| 类型 | Astro 组件（基于 shadcn Card） |
| 视觉 | 活蚁照片 16:9 + 中文名 + 学名 italic + 一句温度感介绍（如"树洞里的木匠") |
| Hover | scale 1.02 + shadow-card-hover + cursor pointer |
| 入侵种 | 卡片角标加红色 InvasiveBadge mini 版 |
| 链接 | 整卡 `<a>` 包裹，跳转 `/species/{slug}` |

#### 7. `ExternalResourcesAggregator`（外部资料聚合）

| 维度 | 规范 |
|---|---|
| Purpose | 物种页底部站主精选外链（FR5） |
| 类型 | Astro 组件（基于 shadcn Card + List） |
| 视觉 | 标题 "外部资料聚合" + 链接列表，每条带外链 icon (Lucide ExternalLink) |
| 链接 | `<a target="_blank" rel="noopener noreferrer">` |
| a11y | 外链 `aria-label="新窗口打开"` |

#### 8. `MatingFlightCalendar`（婚飞日历，核心工具）

| 维度 | 规范 |
|---|---|
| Purpose | FR8 婚飞日历，省份 × 月份双维度筛选 |
| 类型 | React island（自建） |
| 布局 | 左：省份 select + 月份 select；右：可抓种网格（含难度 + 推荐度 tag） |
| 状态持久化 | 用户上次选择存 cookie，下次访问预填 |
| 数据源 | `web/src/data/mating-flight.json` |
| 跳转 | 点击物种 → `/species/{slug}?from=mating-flight` |
| a11y | select 用 shadcn Select；网格内每物种是 `<a>` 可 tab |
| 空状态 | "本省 5 月暂无可抓种"（不假数据） |

#### 9. `EquipmentChecklist`（装备清单生成器，核心工具）

| 维度 | 规范 |
|---|---|
| Purpose | FR10 装备清单输出，截图友好 |
| 类型 | React island |
| 输入 | 物种 select（默认从 URL 参数 `?species=camponotus` 预选） |
| 输出 | 巢型 / 温湿度计 / 食物 / 湿度棉 / 工具等清单卡片，每项含"这是什么"问号 tooltip |
| 截图友好 | 输出页**无 sticky header / footer**，底部品牌 logo + 网址 |
| 状态 | initial / generated / error |
| a11y | 表单 `<label htmlFor>` 关联，输出区 `aria-live="polite"` |

#### 10. `Quiz`（小问答 + 徽章）

| 维度 | 规范 |
|---|---|
| Purpose | FR14 物种页底部小问答 |
| 类型 | React island |
| 题型 | 单选（v1 仅支持，v1.x 可加多选） |
| 反馈 | 答完即时反馈对错；答对继续 / 答错允许重试 |
| 进度 | 顶部 "1/3" 进度指示 |
| 完成 | 答完所有题弹 `Badge` 组件（金色蚂蚁），可截图 |
| 持久化 | 无（v1 无用户系统，徽章仅截图） |
| a11y | 题目 `<fieldset>` 包裹，选项 radio button |

#### 11. `AiUploader`（AI 上传 dropzone）

| 维度 | 规范 |
|---|---|
| Purpose | FR21/22 AI 识别 / 计数图片上传 |
| 类型 | React island |
| 状态 | idle / dragOver / uploading / success / error |
| 视觉 | dropzone 虚线边框 + Lucide Upload icon + "拖拽或点击上传" |
| 限制 | ≤ 10MB，仅 JPG/PNG/WebP（前端先校验） |
| Loading | shadcn Skeleton 模拟 2-3 秒推理 |
| 错误 | 文件超大 / 格式错 → shadcn Toast |
| a11y | `<input type="file">` 隐藏，dropzone `tabIndex=0` 键盘可达；空格键打开文件选择 |

#### 12. `AiDemoBanner`（AI 演示模式 sticky 横条）

| 维度 | 规范 |
|---|---|
| Purpose | FR23 AI 占位页全程 sticky 黄色横条 |
| 类型 | Astro 组件（static） |
| 位置 | `/ai/identify` 与 `/ai/count` 页面顶部 sticky |
| 高度 | 36px |
| 颜色 | bg `#F4C430` / text `--gray-800` / icon Info |
| 内容 | "ⓘ 演示模式：模型训练中，结果仅供参考" |
| 不可关闭 | 与 InvasiveBanner 一样，无 X |
| 文案可配 | 未来真模型上线时改为 "实测模式：模型 v1.2" |

#### 13. `ChinaProvinceMap`（中国省级分布地图）

| 维度 | 规范 |
|---|---|
| Purpose | FR19 中国省级分布地图，点选跳转 |
| 类型 | React island（自建 SVG） |
| 数据源 | 标准中国行政区 SVG（含港澳台）+ 物种分布数据 |
| 交互 | hover 省份 → 显示该省常见种 tooltip；点击 → 跳转 `/species?province=zhejiang` 列表 |
| 视觉 | 默认 stone-200 填充；hover mantis-300；选中 mantis-500 |
| a11y | SVG `<title>` 每省份；键盘可 tab 遍历 |

#### 14. `ThemeToggle`（dark mode 切换 sun/moon）

| 维度 | 规范 |
|---|---|
| Purpose | dark mode 切换按钮 |
| 类型 | React island（用 shadcn Button + Lucide Sun/Moon） |
| 位置 | 顶部 Header 右侧 |
| 状态 | light / dark / system（三态切换） |
| 持久化 | localStorage `theme = "light" | "dark" | "system"` |
| SSR 友好 | 内联 script 在首屏渲染前应用 theme（避免 FOUC） |
| a11y | `aria-label="切换主题"` + tooltip 显示当前模式 |

### Component Implementation Strategy

**实现优先级（按 Story 顺序）：**

| Phase | 组件 | 依赖 |
|---|---|---|
| **基础（Story 1–3）** | `ThemeToggle`、`Header`、`Footer`、shadcn 基础（Button/Card/Badge/Input） | 设计系统初始化 |
| **物种页（Story 4–6）** | `SpeciesHero`、`InvasiveBanner`、`InvasiveBadge`、`DifficultyRating`、`DualLayerContent`、`SpeciesCard`、`ExternalResourcesAggregator` | Astro Content Collections schema |
| **AI（Story 7–8）** | `AiDemoBanner`、`AiUploader` | AI service mock 接口 |
| **工具（Story 9–11）** | `MatingFlightCalendar`、`EquipmentChecklist`、`Quiz`、`ChinaProvinceMap` | 静态 JSON 数据 |
| **抛光（Story 12+）** | 所有组件 dark mode 验证 + a11y axe-core 通过 + Lighthouse CI | 全部完成后 |

### Component Library Documentation Strategy

**v1 不做：**

- Storybook（增加 build 复杂度，对单人项目过度）
- 组件 unit tests（`*.test.tsx` 仅核心 island 写：MatingFlightCalendar, EquipmentChecklist, Quiz, AiUploader 4 个）
- 组件文档站

**v1 必做：**

- 组件 README.md 在 `web/src/components/README.md` 一份说明命名 / 用法约定
- 关键组件 props TypeScript 类型严格定义（`Props` interface 导出）
- shadcn 组件 copy-paste 时保留原 `components.json` 注释（便于追溯版本）

## UX Consistency Patterns

定义全站交互一致性规范，确保实施期"任何 AI agent / 站主写新页面都按相同方式处理"。

### 1. Button Hierarchy

**4 种按钮等级（最多 4 种，避免视觉混乱）：**

| 等级 | 用途 | 视觉 | 何时使用 |
|---|---|---|---|
| **Primary** | 关键 CTA（"生成清单" / "上传图片" / "进入饲养轨"） | bg `--mantis-600` + 白字 + shadow-md | 每页最多 1 个 |
| **Secondary** | 次要操作（"返回物种页" / "重新上传"） | border `--mantis-600` + text `--mantis-600` + bg transparent | 每页 ≤ 3 个 |
| **Tertiary / Ghost** | 边缘操作（"取消" / 顶部 nav 链接） | text only `--gray-700` + hover bg `--gray-100` | 不限 |
| **Destructive** | 危险操作（v1 几乎不用） | bg `--invasive-600` + 白字 | **仅入侵种警示场景**，避免与 Primary 红色冲突 |

**统一规范：**
- 所有按钮 `rounded-lg` (8px)、`px-4 py-2`、`text-body`、`font-semibold`
- Hover：颜色加深一档（`--mantis-700`） + `transition-base`
- Active（按下）：颜色再加深 + scale 0.98
- Disabled：`opacity-50` + `cursor-not-allowed`
- Loading：内嵌 Lucide Loader2 spinner + 文字变 "处理中…"

### 2. Feedback Patterns（4 种反馈层级）

| 层级 | 触发 | 视觉 | 持续 |
|---|---|---|---|
| **Toast**（瞬时） | 操作成功 / 错误 / 上传失败 | shadcn Toast 右上角弹出 | 自动消失 4 秒 |
| **Inline Alert**（持续） | 表单字段错误 / 静态警示 | 表单字段下方红字 / 卡片内 Alert | 直到用户操作 |
| **Banner**（页面级） | 入侵种警示 / AI 演示模式 | 顶部全宽横条 | 不可关闭 |
| **Tooltip**（hover-only） | 按钮说明 / 图标含义 | shadcn Tooltip 浮出 | hover 时 |

**纪律：**
- **不用浏览器原生 alert / confirm / prompt** —— 体验割裂
- **不用 modal 做 toast** —— 阻塞用户
- 错误信息**永远友好**（不写"系统错误 500"，写"图片上传失败，请重试"）

### 3. Form Patterns

**结构（v1 表单极少，仅装备清单生成器 + 婚飞日历筛选）：**

```
[Label]              ← 标签在 input 上方，左对齐，text-small
[Input field]        ← shadcn Input，rounded-lg
[Help text]          ← 灰字 text-xs，可选
[Error inline]       ← 红字 text-xs，仅校验失败时
```

**规范：**
- 所有 Label 与 Input 通过 `htmlFor` 关联（NFR-A 强要求）
- 必填字段标 `*` 红色
- 校验时机：blur 后立即校验（不在输入时打扰）
- 提交按钮 disabled 直到所有必填字段有效
- 错误聚焦：提交失败时光标自动跳到第一个错误字段

### 4. Navigation Patterns

**Header（全站统一）：**

```
┌──────────────────────────────────────────────────────────┐
│ 蚂蚁科普网站 logo │ 物种 工具 长文 AI │  [搜索] [☀/🌙] │
└──────────────────────────────────────────────────────────┘
   sticky 顶部，背景 var(--background)，下边框 var(--border)
```

- Header sticky 但不做"向下滚动隐藏"花活
- Logo 链接首页
- 主导航 4 项最多（物种 / 工具 / 长文 / AI）；不做下拉菜单
- 搜索框：cmd+K (Mac) / ctrl+K (Windows) 快捷键打开（参考 Linear）
- ThemeToggle 在最右侧

**物种页内左侧 sticky 导航：**

```
┌─────────────────┐
│ 基本信息   ●    │ ← 高亮当前 section（auto sync）
│ 形态识别        │
│ 分布与栖息      │
│ 行为            │
│ 饲养参数        │
│ 新手陷阱        │
│ 外部资料        │
│ 相关物种        │
└─────────────────┘
```

- 滚动浏览时自动高亮当前 section
- 点击锚点平滑滚动（`scroll-behavior: smooth`）
- 入侵种页隐藏 "饲养参数" / "新手陷阱"

**Breadcrumbs（面包屑）：**

- 物种页：首页 / 物种 / 弓背蚁
- 工具页：首页 / 工具 / 婚飞日历
- 用 `text-xs muted` + Lucide ChevronRight 分隔

**外链：**

- 永远 `target="_blank" rel="noopener noreferrer"`
- 文字旁加 Lucide ExternalLink icon (12px)
- a11y `aria-label="新窗口打开"`

### 5. Modal & Overlay Patterns

**v1 几乎不用 Modal。** 仅以下场景考虑：

| 场景 | v1 是否用 Modal | 替代方案 |
|---|---|---|
| 错误提示 | ❌ | Toast |
| 确认操作 | ❌ | 按钮直接执行（v1 无危险操作） |
| Quiz 通关庆祝 | 🟡 备选 | 也可页面内 inline 弹徽章 |
| 图片放大查看 | ✅ | shadcn Dialog（仅物种 Hero 三视图大图查看） |
| Cookie banner | ❌ | 不需要（无 PII / 无 cookie 持久化）|

**Modal 视觉规范（如使用）：**

- 半透明黑色遮罩 `bg-black/40`
- modal 卡片 `rounded-2xl` + `shadow-lg` + `bg-card`
- ESC 键关闭、点击遮罩关闭、右上角 X 关闭三种方式
- focus trap（focus 锁定在 modal 内）

### 6. Loading & Empty States

**Loading 状态（按速度分）：**

| 场景 | 样式 | 时长 |
|---|---|---|
| 即时（< 200ms） | 不显示 loading | — |
| 短（< 1s） | 按钮内 spinner | 实际时长 |
| 中（1-3s） | shadcn Skeleton 占位 | AI mock 故意 2-3s |
| 长（> 3s，v1 用不到） | Skeleton + 进度提示 | — |

**Empty 状态（每个用 inline，不用 modal）：**

| 场景 | 文案 | 设计 |
|---|---|---|
| 婚飞日历空 | "本省 5 月暂无可抓种" + 推荐切换月份 | shadcn Alert 中性色 |
| 搜索无结果 | "没找到 xxx" + 推荐相关物种 | inline message |
| 物种页"相关物种"空 | 不显示该 section（不放占位） | — |
| 站内未收录物种 | 不上线（参考 anti-pattern） | — |

### 7. Search Patterns

**全局搜索（cmd+K / 顶部框）：**

- 触发：cmd+K (Mac) / ctrl+K (Windows)，或点击顶部搜索框
- 实现：shadcn Command 组件
- 输入：中文 / 学名双关键词命中
- 即时反馈：输入后 200ms debounce 显示匹配结果
- 结果分组：物种 / 长文 / 工具
- 键盘可达：上下箭头选择、Enter 跳转、ESC 关闭
- 空状态："没找到，试试 弓背蚁 / Camponotus"

**物种图鉴页面内筛选：**

- 左侧筛选面板：分类 / 难度 / 是否入侵种 / 婚飞月份
- 选择即时筛选（无需"应用"按钮）
- 顶部显示"显示 12 / 50 个物种"

### 8. Hover & Focus Patterns

**Hover（仅桌面）：**

| 元素 | Hover 反馈 |
|---|---|
| 文字链接 | 颜色加深 `--mantis-700` + 下划线 |
| 按钮 | bg 颜色加深 + shadow lift |
| 卡片（物种卡 / Quiz 卡） | scale 1.02 + shadow-card-hover |
| 物种照片 | scale 1.05（轻微）+ overlay 提示"点击查看大图" |
| 外部链接 | 同文字链接 + cursor pointer |

**Focus（键盘可达必备）：**

- 全局 `:focus-visible` 规则：`outline 2px solid var(--ring)` + `outline-offset 2px`
- 不允许 `outline: none`（除非替换为可见 focus 效果）
- Tab 顺序：Header → 主内容 → Footer，逻辑流畅

### 9. Animation & Motion Patterns

**触发原则：**

- 仅 hover / click / scroll 触发
- **禁止自动播放**（无 carousel / 无 loop animation 除 spinner）
- 用户启用 `prefers-reduced-motion: reduce` → 所有 transition → 0ms

**Duration 标准：**

| Token | 值 | 用途 |
|---|---|---|
| fast | 150ms | hover 颜色 / 链接颜色 |
| base | 250ms | 按钮 transform / 卡片 lift / Tab 切换 |
| slow | 400ms | 页面过渡 / AI loading 渐变 |

**关键动效场景：**

- Astro View Transitions（页面跳转）
- shadcn Tabs 切换淡入淡出
- Toast 滑入右上角 + 淡出
- Quiz 答对徽章弹出（scale 0 → 1 + opacity 0 → 1）
- AI loading skeleton shimmer 效果

### 10. Error Recovery Patterns

**错误分级处理：**

| 错误类型 | 表现 | 用户操作 |
|---|---|---|
| 表单字段错误 | inline 红字 | 修改字段 |
| 网络请求失败 | Toast | "重试" 按钮 |
| AI 上传超大 | Toast | 重新选择文件 |
| 文件格式错 | Toast | 同上 |
| 服务器 5xx（未来真模型） | shadcn Alert 卡 + 兜底文案 | 跳走或刷新 |
| Mock fixture 缺失（开发期） | 控制台 console.error + Sentry 上报 | 站主修复 |

**反模式：**

- ❌ 错误用 modal 弹（阻塞）
- ❌ 错误信息暴露技术细节（"Network Error: ECONNREFUSED"）
- ❌ 错误后清空用户已输入内容（粗暴）
- ❌ 重定向到 /error 错误页（保持上下文）

### 11. Cross-cutting Pattern Reminders（跨切面提醒）

| 跨切面 | 规范 |
|---|---|
| **暗色模式** | 每个组件须在 dark 下验证；icon 用 `currentColor` 自动适配 |
| **a11y 焦点环** | 每个可交互元素必须有可见 focus state |
| **触摸目标** | v1 桌面 ≥ 24px；Phase 2 mobile 升 ≥ 44px |
| **中文呼吸感** | 所有正文 line-height 1.7+ / letter-spacing 0.015em+ |
| **跳转方式** | 内部 `<a>` 走 Astro view transitions；外部 `target="_blank"` |

## Responsive Design & Accessibility

### Responsive Strategy（v1 桌面优先）

> v1 决策：**Desktop-only**（用户 2026-05-11 锁定，移动适配延后 Phase 2）。本节定义 v1 的桌面优先策略 + 移动端最低兜底 + Phase 2 mobile 重设计的预留位。

#### v1 Desktop Strategy（first-class）

**主画布：1280px–1920px。**

| 维度 | 设计 |
|---|---|
| 主容器 | `container-base` 1280px max-width |
| 长文阅读 | `container-narrow` 768px（每行 18–22 中文字符） |
| Hero / 全宽 | `container-wide` 1440px |
| 物种页布局 | 左 sticky 锚点导航 240px + 右主内容 1040px |
| 婚飞日历 | 左筛选 320px + 右物种网格 960px |
| 装备清单生成器 | 单列 768px max-width（截图友好） |
| AI 上传页 | 单列居中 600px max-width |
| 双轨入口卡 | 60/40 比例并排 |
| Header | sticky，宽度 100% |

**桌面专属能力（充分利用大屏）：**

- 物种 Hero 三视图等距并排（移动端会堆叠）
- 左侧 sticky 导航全程可见
- 中国省级分布地图大尺寸渲染
- 双层文案 Tab 紧凑排列
- 鼠标 hover 反馈丰富（card lift / 图片放大）

#### v1 Mobile Fallback（最低兜底）

**目标：sm / md 断点（< 1024px）能看不难看，不专门优化。**

| 维度 | v1 处理 |
|---|---|
| 布局 | Tailwind 默认响应式（grid → block 堆叠） |
| Header | 主导航折叠为 hamburger（shadcn Sheet 但 v1 不深度优化） |
| 物种页 sticky 导航 | 隐藏（移动端不显示左侧 nav，依赖锚点跳转） |
| 双轨入口卡 | 竖向堆叠 |
| 婚飞日历 | 筛选 + 网格上下堆叠 |
| 字体 | 整体不变（中文桌面字号在移动端也基本可读） |
| 触摸目标 | 默认 24×24px 桌面尺寸（**不升 44×44**——这是 Phase 2 工作） |
| Lighthouse mobile | 不阻断上线（v1 仅强求 desktop ≥ 85/90） |
| 图片 | 用 srcset 响应式但不专门做 mobile 切换 |

**用户体验承诺（v1 mobile）：** 可读、可访问、不白屏；但**不流畅、不优化、不推荐**。Phase 2 mobile 重设计前，移动端访问的用户会被"看着够用但不顺手"的体验。

#### Phase 2 Mobile Roadmap（v1 不做，留位）

- Mobile-first 重设计（375px 起为 first-class）
- 触摸目标全面升 44×44px
- 移动端 sticky 导航重设计（底部 tab bar 备选）
- 物种页 Hero 三视图改竖向 swipe gallery
- 婚飞日历移动端体验（手指滑动月份切换）
- 装备清单输出页移动端长截图体验强化（Journey 2 老王场景的核心兑现）
- AI 上传支持移动端拍照（getUserMedia 接入）
- 移动端 Lighthouse Performance ≥ 85 + a11y ≥ 90 全面合规
- 触发条件：v1 上线后看真实大量手机用户访问反馈

### Breakpoint Strategy

**采用 Tailwind v4 默认断点 + v1 仅 lg / xl first-class：**

| 断点 | 宽度 | v1 处理 |
|---|---|---|
| `sm` | 640px+ | 兜底（不专门优化） |
| `md` | 768px+ | 兜底 |
| `lg` | 1024px+ | **first-class**（v1 主设计断点） |
| `xl` | 1280px+ | **first-class**（v1 主设计断点） |
| `2xl` | 1536px+ | 自适应（沿用 xl 设计 + max-width 限制） |

**设计原则：**

- v1 所有页面在 `lg` (1024px) 与 `xl` (1280px) 必须像素完美
- `sm` / `md` 用 Tailwind 默认响应式 utility（如 `grid-cols-1 lg:grid-cols-2`）做最低兜底
- `2xl`+ 通过 `max-width` 容器限制，不允许内容无限拉宽

### Accessibility Strategy

**目标：** Lighthouse Accessibility ≥ 90 + 大致 WCAG 2.1 AA 核心条款（NFR-A1, A2 已锁）。

#### Compliance Levels

| 级别 | v1 状态 | 说明 |
|---|---|---|
| **WCAG 2.1 A**（基础） | ✅ 全合规 | 法律最低门槛 |
| **WCAG 2.1 AA**（推荐） | ✅ 核心条款合规 | 行业标准 |
| **WCAG 2.1 AAA**（极高） | ❌ 不强求 | 个人项目精力上限 |

#### Key Accessibility Decisions

**1. Color Contrast（NFR-A4）**

| 文字 | 最低对比度 | 验证 |
|---|---|---|
| 正文 (text-body) | 4.5:1 | axe-core CI |
| 大字号 (text-h1, text-display) | 3:1 | axe-core CI |
| 小字号 (text-xs, text-small) | 4.5:1（small text 档） | axe-core CI |
| Disabled state | 不强求（按 WCAG 不计入） | — |
| dark mode 同标准 | 4.5:1 | dark token 设计阶段验证 |

**2. Keyboard Navigation（NFR-A3）**

- 所有交互元素必须 Tab 可达
- Tab 顺序逻辑：Header → 主内容 → Footer
- Focus state 全局可见：`:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px }`
- Skip link：页面顶部隐藏的"跳到主内容"链接（Tab 第一个可见，Enter 跳转 `#main`）
- Modal 内 focus trap（焦点不能 tab 出 modal）
- Esc 关闭 modal / dropdown / 搜索面板

**3. Screen Reader（v1 仅基础语义层）**

- 语义化 HTML（`<article>`, `<nav>`, `<main>`, `<section>`, `<figure>`）
- 所有图片有 `alt`（活蚁图描述形态特征，装饰图 `alt=""`）
- 入侵警示 `<div role="alert" aria-live="polite">`
- AI 结果区 `<div aria-live="polite">`（异步更新时通知）
- 表单 `<label htmlFor>` 关联 `<input>`
- 按钮 `aria-label` 描述操作（特别是仅 icon 的按钮，如 ThemeToggle）
- **不做：** 完整 SR 测试（v1 范围外，VoiceOver/NVDA 实测留 Phase 2）

**4. Color & Visual Independence（NFR-A5）**

- 入侵种警示：颜色 + 图标 + 文字三重传达
- 难度评级：星数 + 文字标签 ("难度 3 颗星")
- 错误状态：红色 + 图标 + 文字
- Tab active 状态：颜色 + 下划线 + font-weight
- 链接：颜色 + 下划线（hover 时）

**5. Motion & Reduced Motion**

- `prefers-reduced-motion: reduce` 媒体查询：所有 transition → 0ms
- 不做循环动画（除 spinner）
- 不自动播放视频 / 音频

**6. Click / Touch Target**

- 桌面 click：最小 24×24px（v1 桌面优先）
- 桌面键盘 focus：同上 + visible focus ring
- 触摸 tap：v1 不优化（Phase 2 升 44×44）

#### Accessibility Anti-Patterns（明确禁止）

- ❌ `outline: none` 不替换为可见 focus 效果
- ❌ 仅用颜色传达信息（如绿色 = 成功，红色 = 错误，无图标无文字）
- ❌ Placeholder 替代 Label（`<input placeholder="姓名">` 无 label）
- ❌ 自动播放音频 / 视频
- ❌ 闪烁动画（< 3Hz 闪烁可能诱发癫痫）
- ❌ 过度使用 ARIA（语义 HTML 优先，ARIA 仅在必要时增补）
- ❌ Tab 顺序混乱（`tabindex="100"` 等强制顺序滥用）

### Testing Strategy

**v1 必做：**

| 测试 | 工具 | 频率 |
|---|---|---|
| Lighthouse CI | GitHub Actions | 每次 PR |
| axe-core 自动 a11y 扫描 | 集成到 CI | 每次 PR |
| 颜色对比度校验 | Tailwind colors + 设计阶段 Stark 等工具 | 设计期 + 上线前 |
| 键盘 Tab 走查 | 手工 | 上线前 |
| 浏览器兼容性 | 手工抽查 Chrome / Safari / Firefox / Edge 当前及前一稳定版 | 上线前 |

**v1 不做（Phase 2 留位）：**

- 真实屏幕阅读器测试（VoiceOver / NVDA / JAWS）
- 真实移动设备测试（iOS 14+ / Android Chrome）
- 色盲模拟测试（自动化 axe-core 已部分覆盖）
- 用户测试（含残障用户）
- 性能压测（v1 无并发预期）

### Implementation Guidelines

**响应式开发：**

- 用 Tailwind utility 而非自写媒体查询（保持 v1 简单）
- 单位：rem 优先，px 次之，避免 vh 用于固定布局（移动端浏览器地址栏问题）
- 图片：`<img srcset>` 自动 srcset + `loading="lazy"` lazy load
- v1 不做客户端 JS 检测设备类型（`window.innerWidth` 等），完全靠 CSS

**a11y 开发：**

- 优先语义 HTML，ARIA 增补
- 所有 React island 内交互元素 Tab 可达
- shadcn 组件原生 a11y 不破坏（不擅自删除 ARIA 属性）
- 自建组件参考 shadcn 同类组件 a11y 实现
- 焦点管理：modal / dropdown 打开时焦点进入第一个可交互元素，关闭时焦点回到触发元素

**dark mode 实施：**

- CSS 变量切换（`.dark` class 触发）
- 关键元素 dark 下视觉验证（特别是入侵警示 banner / AI 演示横条）
- 物种照片自动 `brightness 0.92` filter
- 不做 dark 专属插画

**性能 + a11y 平衡：**

- 不引入额外 JS 实现 a11y（用 HTML / CSS 原生）
- shadcn 组件按需 copy（不全量引入）
- 单页 JS bundle 监控 ≤ 100KB gzip（NFR-P5）


