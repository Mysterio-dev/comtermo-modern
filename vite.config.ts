import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Vite + React + Tailwind CSS v4 (плагин вместо postcss-конфига — единый пайплайн).
// base для production — подпуть GitHub Pages (`https://<user>.github.io/comtermo-modern/`),
// в dev-режиме остаётся корень `/`, чтобы локальная разработка не менялась.
export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? '/comtermo-modern/' : '/',
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    open: true,
  },
}));
