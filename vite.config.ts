import { defineConfig } from 'vite';

// Relative base so the build works on GitHub Pages and in any sub-folder.
export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900,
  },
});
