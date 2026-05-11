// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  // Story 1.2 临时占位（@astrojs/sitemap 强制要求）；Story 1.8 Vercel 部署后替换为真 URL。
  site: 'https://example.com',

  vite: {
    plugins: [tailwindcss()]
  },

  integrations: [react(), sitemap()]
});