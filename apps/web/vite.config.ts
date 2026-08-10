import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const sharedSrc = path.resolve(rootDir, '../../packages/shared/src/index.ts');

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Use shared TypeScript source in Vite so named ESM exports work.
    // The published CJS dist (`export *`) often leaves named imports undefined
    // after Vite/esbuild prebundle — which broke Zod schemas at runtime.
    alias: {
      '@ms360/shared': sharedSrc,
    },
  },
  optimizeDeps: {
    exclude: ['@ms360/shared'],
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/socket.io': {
        target: 'http://localhost:3000',
        ws: true,
        changeOrigin: true,
      },
    },
  },
});
