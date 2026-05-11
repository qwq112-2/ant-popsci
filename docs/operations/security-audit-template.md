# Security 验收审计（Story 7.4 / FR29 + NFR Security 6 项）

> 站主使用：上线前复制为 `security-audit-{YYYY-MM-DD}.md` 并填实测数据。

## 测试日期：____ / 测试人：____ / 站点版本（git hash）：____

## 6 项门禁

| # | 项目 | 验证 | 状态 |
|---|---|---|---|
| 1 | 无 PII / 无第三方分析 SDK | grep 全仓 | |
| 2 | Cookie 仅技术必要 | DevTools 抽查 | |
| 3 | HTTPS + HSTS | curl -I 验证 | |
| 4 | AI 限流 + Referrer | curl 端到端测 | |
| 5 | 不暴露内部信息 | 故意触发异常 | |
| 6 | OWASP Top 10 基础 | 7 项检查 | |

## 1. 第三方 SDK 回扫

```bash
# 整仓 grep（应 0 命中）
grep -r --include='*.ts' --include='*.tsx' --include='*.js' --include='*.jsx' --include='*.astro' \
  -E '(googletagmanager|google-analytics|hotjar|mixpanel|amplitude|umami|baidu|cnzz|matomo|clarity|tongji|hm.baidu)' \
  web/src ai/app

# package.json 依赖审计
grep -E '"(ga|mixpanel|amplitude|hotjar|gtag)' web/package.json

# pnpm audit 跑一次
pnpm audit --prod | head -20

# uv lock 依赖审计
cd ai && uv tree | head
```

记录：grep 命中行数 = ____（应 = 0）

## 2. Cookie 审计

DevTools → Application → Cookies → 访问全站典型页面，应仅看到：

- [ ] `mf_province` （婚飞日历省份记忆，自定义业务 cookie，OK）
- [ ] Vercel 平台技术 cookie（如 `_vercel_jwt` 仅 preview 环境，OK）
- [ ] **不应**看到任何身份 / 会话 / 广告 / 分析 cookie

## 3. HTTPS + HSTS 验证

```bash
curl -sI https://<web-vercel-url>/ | grep -iE 'strict-transport-security'
# 期望: strict-transport-security: max-age=...; includeSubDomains

curl -sI https://<ai-railway-url>/healthz | grep -iE 'strict-transport-security'
# 期望: 同上
```

## 4. AI 限流 + Referrer 端到端

```bash
# 4a. 无 Referrer → 期望 403
curl -X POST https://<ai-railway-url>/ai/v1/identify \
  -F image=@tests/sample.png
# 期望: 403 + {"error":"forbidden_referrer"}

# 4b. 错误 Referrer → 期望 403
curl -X POST https://<ai-railway-url>/ai/v1/identify \
  -H 'Referer: https://malicious.example' \
  -F image=@tests/sample.png
# 期望: 403 + {"error":"forbidden_referrer"}

# 4c. 连续 11 次（正确 Referrer） → 第 11 次应 429
for i in {1..11}; do
  curl -s -o /dev/null -w "%{http_code} " -X POST \
    -H 'Referer: https://<web-vercel-url>' \
    -F image=@tests/sample.png \
    https://<ai-railway-url>/ai/v1/identify
done
# 期望: 200 200 200 200 200 200 200 200 200 200 429
```

## 5. 不暴露内部信息

```bash
# 故意触发 invalid multipart → 不应看到 stack
curl -X POST https://<ai-railway-url>/ai/v1/identify \
  -H 'Referer: https://<web-vercel-url>' \
  -d 'invalid garbage'
# 响应 body 应为简洁 JSON {error: ..., request_id: ...}，**不含**文件路径 / line number / Python traceback
```

## 6. OWASP Top 10 基础

| 项 | 状态 | 验证 |
|---|---|---|
| A01 Broken Access Control | | AI 端点用 Referrer 检查；其他都是公开静态页 |
| A02 Crypto | | HTTPS only（Vercel + Railway 强制） |
| A03 Injection | | 无 SQL/ORM；input 仅 multipart 文件 + MIME 检查 |
| A05 Misconfig | | CORS 严格白名单（CORS_ORIGINS env） |
| A06 Vulnerable Components | | `pnpm audit` 0 critical + `uv lock` 0 critical |
| A07 Auth | | v1 无 auth, N/A |
| A09 Logging | | 结构化 JSON + Sentry 前后端均接入 |

## 通过判定

- ✅ 6 项门禁全过 + 第三方 SDK 0 命中 + cookie 仅业务 + 4xx/5xx 不漏 stack → 验收通过
- ❌ 任一项不通过 → 阻塞上线
