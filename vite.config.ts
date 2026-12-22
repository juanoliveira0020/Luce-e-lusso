import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const repo = process.env.GITHUB_REPOSITORY?.split('/')[1];

export default defineConfig({
  base: repo ? `/${repo}/` : '/luce-e-lusso/',
  plugins: [react()],
  build: {
    target: ['es2019', 'chrome80', 'safari13', 'firefox78'],
    chunkSizeWarningLimit: 600,
  },
});
