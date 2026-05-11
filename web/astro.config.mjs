// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import sentry from '@sentry/astro';

// https://astro.build/config
export default defineConfig({
  // Story 1.2 临时占位（@astrojs/sitemap 强制要求）；Story 1.8 Vercel 部署后替换为真 URL。
  site: 'https://example.com',

  vite: {
    plugins: [tailwindcss()]
  },

  integrations: [
    react(),
    sitemap(),
    // Story 1.8: Sentry 错误监控（DSN 由 Vercel 环境变量注入；空 DSN 时 init 静默 no-op）
    sentry({
      dsn: import.meta.env.PUBLIC_SENTRY_DSN,
      environment: import.meta.env.MODE,
      tracesSampleRate: 0.0,  // v1 不采集 perf trace 节省 Sentry 配额
    }),
  ]
});