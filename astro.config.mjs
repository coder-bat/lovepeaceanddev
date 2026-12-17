import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://lovepeaceand.dev',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
});
