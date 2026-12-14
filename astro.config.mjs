import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.SITE_URL || 'https://www.dominik-helleberg.de',
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
});
