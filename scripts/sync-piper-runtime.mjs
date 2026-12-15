/**
 * Copia o motor WASM do Piper e do ONNX Runtime para `public/piper`.
 *
 * Os binários vêm das dependências (npm install) e não ficam versionados no
 * projeto. Roda automaticamente antes de `npm run dev` e `npm run build`.
 */

import { copyFile, mkdir, stat } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

const FILES = [
  {
    from: 'node_modules/@diffusionstudio/piper-wasm/build/piper_phonemize.data',
    to: 'public/piper/piper_phonemize.data',
    bytes: 18_077_249,
  },
  {
    from: 'node_modules/@diffusionstudio/piper-wasm/build/piper_phonemize.wasm',
    to: 'public/piper/piper_phonemize.wasm',
    bytes: 635_212,
  },
  {
    from: 'node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm',
    to: 'public/piper/ort-wasm-simd-threaded.wasm',
    bytes: 11_210_254,
  },
  {
    // Renomeado para .js: import dinâmico de .mjs pode ser recusado por
    // hospedagens que servem o arquivo com MIME genérico.
    from: 'node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs',
    to: 'public/piper/ort-wasm-simd-threaded.js',
    bytes: 20_856,
  },
]

await mkdir(resolve(root, 'public/piper'), { recursive: true })

for (const file of FILES) {
  const source = resolve(root, file.from)
  const target = resolve(root, file.to)

  let sourceSize
  try {
    sourceSize = (await stat(source)).size
  } catch {
    console.error(`[piper] Arquivo ausente: ${file.from}. Rode npm install.`)
    process.exitCode = 1
    continue
  }

  if (sourceSize !== file.bytes) {
    console.warn(`[piper] Tamanho inesperado em ${file.from}: ${sourceSize} bytes.`)
  }

  let targetSize = 0
  try {
    targetSize = (await stat(target)).size
  } catch {
    /* ainda não existe */
  }

  if (targetSize === sourceSize) continue

  await copyFile(source, target)
  console.log(`[piper] ${file.to} pronto (${sourceSize} bytes).`)
}

if (!process.exitCode) console.log('[piper] Motor de voz pronto em public/piper.')
