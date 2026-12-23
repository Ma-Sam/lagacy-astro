import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://ma-sam.github.io',
  base: '/lagacy-astro/',
  output: 'static',
  srcDir: './',
  trailingSlash: 'always',
  vite: { plugins: [tailwindcss()] },
  prefetch: { defaultStrategy: 'hover' },
});
