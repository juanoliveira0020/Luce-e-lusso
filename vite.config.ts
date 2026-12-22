import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// GitHub Pages serve o projeto em https://SEU_USUARIO.github.io/luce-e-lusso/
export default defineConfig({
  base: '/luce-e-lusso/',
  plugins: [react()],
  build: {
    target: ['es2019', 'chrome80', 'safari13', 'firefox78'],
    chunkSizeWarningLimit: 600,
  },
});
