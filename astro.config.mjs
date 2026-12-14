import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.MICHEL_SITE || 'https://bursh2025.github.io',
  base: process.env.MICHEL_BASE ?? '/michel-minsk',
  trailingSlash: 'always',
  output: 'static',
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'never' },
});
