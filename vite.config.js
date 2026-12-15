import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// O app é publicado em hospedagem estática (GitHub Pages, Netlify, etc.).
// base relativa permite abrir a build de qualquer subpasta.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
  },
  define: {
    __MUNDINHO_PORTABLE__: 'false',
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.js'],
  },
})
