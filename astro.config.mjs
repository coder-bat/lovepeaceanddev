import { defineConfig } from 'astro/config';
import sitemap from './src/components/seo/sitemap.mjs';

export default defineConfig({
  site: 'https://lovepeaceand.dev',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
  integrations: [sitemap()],
});
