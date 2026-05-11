# v1 上线 Production Checklist（Story 7.7）

> 站主使用：上线前最后一次过完整清单，全勾才公开发布。

## 测试日期：____ / 测试人：____ / 站点版本（git hash）：____

## 6 MUST 全部 ✓

- [ ] **物种页 + 双层文案**：物种页 dual_layer Tab 切换正常，3 物种 fixture 都过
- [ ] **入侵种警示完整闭环**：FR6+FR7+UX-DR1+UX-DR2 全过（参考 invasive-trigger-test.md）
- [ ] **婚飞日历**：省份×月份筛选，物种 highlight 高亮 + URL ?species=
- [ ] **装备清单生成器**：3 步表单 → 输出页 → 截图友好
- [ ] **AI 演示**：/ai/identify + /ai/count 全程 demo banner + skeleton + 结果 + 免责
- [ ] **行为科普长文 ≥ 5 篇**：5 篇覆盖 5 个 topic_tag，markdown render 正常

## 2 SHOULD 全部 ✓

- [ ] **Quiz 互动**：长文页 + 物种页底部，提交 / 反馈 / 5 题徽章
- [ ] **中国分布地图**：/map 中国省级分布渲染（Story 3.4）

## 平台 + 部署

- [ ] Vercel `https://<web-vercel-url>` 可访问，所有页面 200
- [ ] Railway `https://<ai-railway-url>/healthz` 200
- [ ] Railway `/redoc` 可访问
- [ ] Vercel env: `PUBLIC_SENTRY_DSN` + `PUBLIC_AI_API_BASE` 已配
- [ ] Railway env: `SENTRY_DSN` + `ENV=production` + `CORS_ORIGINS` + `ALLOWED_REFERRERS` + 限流变量 已配

## SEO + 站务

- [ ] 所有页面 `<title>` + meta description + og:image + canonical 正确
- [ ] /sitemap-index.xml 可访问
- [ ] /robots.txt 含 `Disallow: /api/*` （AI 端点不被索引）
- [ ] JsonLd 结构化数据（BiologicalSpecies / Article）在物种页 + 长文页

## 监控 + 错误观测

- [ ] Sentry 前端 dashboard 可见事件（Story 1.8 接入）
- [ ] Sentry 后端 dashboard 可见事件（Story 6.6 接入）
- [ ] 一次故意触发异常（dev 环境）能在 Sentry 看到 + 含 request_id

## CI/CD

- [ ] GitHub Actions: 最近 main 分支跑通 lint + tsc + vitest + build + Lighthouse + axe + ai pytest + openapi diff
- [ ] PR 失败阻塞 merge 已设置（仓库 settings → Branch protection rules）
- [ ] Lighthouse CI Perf 全绿（≥ 85）

## README + 文档

- [ ] README 含项目简介 / 部署链接 / 维护说明 / 法律声明 / 数据来源
- [ ] grep 仓库无 阻塞上线项的 TODO / FIXME / XXX
- [ ] `docs/operations/*` 模板齐全（perf / a11y / sec / content / reliability / smoke / out-of-scope）

## 法律 / 隐私

- [ ] FR27 AI 免责文案在 /ai/identify + /ai/count 底部
- [ ] 入侵种页含法律警示文字（"严禁个人饲养、运输、释放"）
- [ ] cookie 仅 mf_province + Vercel 平台技术 cookie（无追踪）

## 通过判定

- ✅ 全部勾完 → 公开发布
- ❌ 任何项不勾 → 阻塞上线，单独修复后重审

**站主公开发布签字**：____________________ 日期：____
