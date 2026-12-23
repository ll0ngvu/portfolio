import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://ll0ngvu.github.io',
  base: '/portfolio',
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  server: { host: true },
});
