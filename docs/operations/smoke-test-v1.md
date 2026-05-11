# v1 上线 Smoke Test（Story 7.7 / 5 个 User Journey）

> 站主使用：上线前一次性走完 5 条 User Journey，每条记录通过 / 异常。

## 测试日期：____ / 测试人：____ / 站点版本（git hash）：____

## Journey 1：饲养轨新手

1. [ ] 首页 → 物种图鉴 → 选 "尼科巴弓背蚁"
2. [ ] 物种页 — 三视图 + 分类 + 形态识别清单 + dual_layer 儿童版/专业版 Tab 切换
3. [ ] 饲养参数表 — 难度 + 婚飞月份点阵 + 温湿度
4. [ ] 新手陷阱 ul
5. [ ] §相关工具 — 点 "查看尼科巴弓背蚁婚飞月份" → 婚飞日历高亮 + 物种卡 + 提示横条
6. [ ] 婚飞日历 — 选省份 → URL ?province= 同步 → cookie mf_province 设置
7. [ ] 物种页 → "为尼科巴弓背蚁生成入门装备清单" → 装备清单跳到 Step 2
8. [ ] Step 2 选巢型 → Step 3 输出页 → 底部"基于物种 X 推荐"链接回物种页

## Journey 2：科普轨学习者

1. [ ] 首页 → 长文列表 / 直接访问 /articles
2. [ ] 选 "蚂蚁觅食轨迹与信息素" 长文
3. [ ] 阅读正文 → 学术引用 url 可点
4. [ ] 长文页底部 Quiz "觅食" 主题（≥ 1 题）
5. [ ] 答题 → 即时反馈（绿对/红错 + ✓✗ 文字 + 解释段）
6. [ ] 答完 5 题全对 → 弹徽章 modal（圆形 vermillion + Bug icon + topic 名 + 日期 + 截图提示）
7. [ ] modal Esc 关闭 / 点遮罩关闭
8. [ ] 长文底部 §相关物种 → 跳到弓背蚁 / 多刺蚁物种页

## Journey 3：入侵种警示触发

1. [ ] Header 搜索 "红火蚁" → 点搜索结果
2. [ ] /species/solenopsis-invicta — 顶部全宽红色 InvasiveBanner 立即可见
3. [ ] 标题旁 InvasiveBadge "入侵种"
4. [ ] 左侧 sticky 锚点导航**无** "饲养参数" / "新手陷阱"
5. [ ] 主内容区**无** §饲养参数 / §新手陷阱 / §相关工具 / 体型对比图
6. [ ] §外部资料 — 农业农村部 + 12345 举报渠道
7. [ ] 重复对 /species/linepithema-humile + /species/wasmannia-auropunctata
8. [ ] 装备清单 /tools/equipment?species=solenopsis-invicta → 入侵种警示卡（拒绝生成）

## Journey 4：AI 演示体验

1. [ ] Header → "AI 识别" → /ai/identify
2. [ ] 顶部黄色 AiDemoBanner（sticky 36px，"⚠ 演示模式..."）
3. [ ] 拖图到 dropzone / 点击选图 → 缩略预览
4. [ ] 点 "开始识别" → skeleton ≥ 2s
5. [ ] 结果 — Top-3 候选 + confidence 进度条 + request_id 调试信息
6. [ ] 底部 §免责说明（FR27 标准化文案）
7. [ ] 切到 "AI 计数" → /ai/count → 同样 banner / dropzone / skeleton
8. [ ] count 大数字 + SVG box overlay 在原图上
9. [ ] 上传 > 5MB 图片 → 友好错误 "图片太大"
10. [ ] 上传非图片（如 .txt） → 友好错误 "请上传图片"

## Journey 5：站主内容更新（quasi 模拟）

1. [ ] 站主在 fixture 改一个物种字段 → `pnpm --filter web build` → 看错误信息（schema 报错）
2. [ ] 修改对 `is_invasive` 字段 → 触发 cross-ref 校验 fail（参考 Story 7.1 SOP）
3. [ ] 添加新长文 → /articles 列表自动出现
4. [ ] 修改 mating-flight.json 添加新条目 → 婚飞日历自动反映
5. [ ] git commit + push → CI 跑通（lint + test + build + Lighthouse + axe + ai pytest + openapi diff）→ Vercel + Railway 自动部署

## 异常记录

| Journey | 步骤 | 现象 | 严重度 | 处理 |
|---|---|---|---|---|
| | | | | |

## 通过判定

- ✅ 5 journey × 全步骤勾完 → smoke test 通过
- ❌ 任何 P0/P1 异常 → 阻塞上线，按异常记录 backlog 修复
