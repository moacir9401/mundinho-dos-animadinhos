import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

const rootDir = path.dirname(fileURLToPath(import.meta.url))
const iconDir = path.join(rootDir, 'public', 'icons')

function iconDataUri(file, mime) {
  const bytes = fs.readFileSync(path.join(iconDir, file))
  return `data:${mime};base64,${bytes.toString('base64')}`
}

/** Remove referências a arquivos externos do index.html portátil. */
function portableHtml() {
  const favicon = iconDataUri('favicon.svg', 'image/svg+xml')
  const appleIcon = iconDataUri('icon-180.png', 'image/png')

  return {
    name: 'mundinho-portable-html',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        return html
          .replace(/<link rel="manifest"[^>]*>\s*/i, '')
          .replace(/href="\.\/icons\/favicon\.svg"/i, `href="${favicon}"`)
          .replace(/href="\.\/icons\/icon-180\.png"/i, `href="${appleIcon}"`)
      },
    },
  }
}

export default defineConfig({
  base: './',
  publicDir: false,
  define: {
    __MUNDINHO_PORTABLE__: 'true',
  },
  plugins: [react(), portableHtml(), viteSingleFile()],
  resolve: {
    alias: [
      {
        find: /^.*piperEngine\.js$/,
        replacement: path.join(rootDir, 'src', 'services', 'audio', 'piper', 'piperEngine.portable.js'),
      },
    ],
  },
  build: {
    outDir: 'dist-portable',
    assetsDir: 'assets',
    sourcemap: false,
  },
})
