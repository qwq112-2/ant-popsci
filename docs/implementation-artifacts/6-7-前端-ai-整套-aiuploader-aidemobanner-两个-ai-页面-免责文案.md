# Story 6.7: 前端 AI 整套 — AiUploader + AiDemoBanner + 2 AI 页 + 免责文案（UX-DR11/12 + FR23/27）

Status: review

> 单一目标：用户在 /ai/identify 与 /ai/count 体验 AI 演示，全程"演示模式"提示横条 + 标准化免责文案 + 强制 ≥ 2s skeleton（去真实推理感）。

## AC 全过

1. **AiDemoBanner**：sticky 36px 高（顶部紧贴 Header sticky-top-14）+ yellow-400 背景 + 深色字 + role=note + aria-label "演示模式提示"，**仅** /ai/identify 与 /ai/count 渲染（通过 BaseLayout slot=banner 注入）
2. **AiDemoBanner 不可关闭**：v1 简化（站主默认不需要 dismiss）
3. **AiUploader 通用组件**：dropzone + label/input file 模式（键盘可达）+ 文件预览缩略图 + "开始识别"/"开始计数" 按钮 + render-prop 解耦结果展示
4. **强制最少 2s skeleton（UX-DR11）**：响应回来后用 `setTimeout(MIN_LOADING_MS - elapsed)` 补足；skeleton 卡显式标"演示模式 · 强制最少 2 秒模拟感"
5. **错误处理（v1 inline 不用 Toast）**：友好中文文案 — 413 → 图片太大 / 415 → 类型不支持 / 403 → 域名未授权 / 429 → "请 N 秒后重试" / 422 → 业务错误 / network → "无法连接"
6. **/ai/identify 结果**：Top-3 候选 — 中文名 + 学名（italic）+ confidence 进度条 vermillion-700 + tabular-nums % 数；底部 request_id + model_version 调试信息
7. **/ai/count 结果**：count 大数字（display）+ 原图叠加 SVG boxes（半透明 vermillion 矩形 + confidence 标注）+ 底部 request_id；imgRef 监听 onload 拿 naturalWidth/Height 做坐标系
8. **AiDisclaimer (FR27 标准化文案)**：两页底部相同标题 "免责说明（FR27）" + body "本页 AI 推理结果由静态 fixture 生成..." + id="ai-disclaimer" 给 banner 锚点跳转
9. **Header 主导航**：AI 演示拆为 "AI 识别" + "AI 计数" 两入口
10. **客户端调端点**：fetch(`${PUBLIC_AI_API_BASE}/ai/v1/...`, { method: POST, body: formData, credentials: 'omit' })
11. **键盘可达**：dropzone label htmlFor input file，Tab 焦点环可见

## File List
- web/src/components/ai/ai-demo-banner.astro (NEW)
- web/src/components/ai/ai-disclaimer.astro (NEW)
- web/src/components/ai/ai-uploader.tsx (NEW — 通用 dropzone + skeleton + error + render-prop)
- web/src/components/ai/identify-uploader.tsx (NEW — 包装 + Top-3 渲染)
- web/src/components/ai/count-uploader.tsx (NEW — 包装 + count + SVG box overlay)
- web/src/pages/ai/identify.astro (NEW)
- web/src/pages/ai/count.astro (NEW)
- web/src/components/header.astro (UPDATE — AI 入口拆 2)

## Dev Notes
- v1 不用 shadcn Toast 减少依赖；inline 错误 div role=alert 替代
- AiUploader 用泛型 + render-prop（`<AiUploader<T> renderResult={(r) => ...} />`）解耦结果展示，identify/count 两包装薄壳
- 失败 fallback 防御：MIN_LOADING_MS 仅在请求成功时补；失败立即显 error，不延迟用户
- SVG box overlay：viewBox 用图片 naturalWidth/Height + preserveAspectRatio="none" 自动撑满 img；坐标系来自 fixture 像素
- v1 桌面优先（项目 memory）：dropzone + 鼠标拖拽为主；移动端拖拽不工作时点击 fallback 已支持

## Change Log
| Date | Change | Author |
|---|---|---|
| 2026-05-11 | Story 6.7 实施完成 → review；Epic 6 收口 🎉 | Claude Opus 4.7 |
