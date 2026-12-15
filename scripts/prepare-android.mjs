import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const source = path.join(root, 'dist-portable', 'index.html')
const bridge = path.join(root, 'android', 'tts', 'mundinho-tts-bridge.js')
const target = path.join(root, 'android', 'app', 'src', 'main', 'assets', 'index.html')

if (!fs.existsSync(source)) {
  console.error('Gere o HTML único primeiro: npm run build:portable')
  process.exit(1)
}

const html = fs.readFileSync(source, 'utf8')
const code = fs.readFileSync(bridge, 'utf8')

if (html.includes('MundinhoNativeTTS')) {
  console.error('O HTML já contém a ponte de voz; gere o portable novamente.')
  process.exit(1)
}

if (!html.includes('</head>')) {
  throw new Error('HTML portátil sem </head>')
}

if (/<script[^>]+src=/i.test(html) || /<link[^>]+rel=["']stylesheet["']/i.test(html)) {
  throw new Error('O HTML portátil ainda referencia arquivos externos; o APK precisa de tudo embutido.')
}

const injected = html.replace(
  '</head>',
  `    <!-- Mundinho: ponte de voz nativa do Android -->\n    <script>\n${code}\n    </script>\n  </head>`,
)

fs.mkdirSync(path.dirname(target), { recursive: true })
fs.writeFileSync(target, injected)
const megabytes = (fs.statSync(target).size / (1024 * 1024)).toFixed(2)
console.log(`HTML do APK pronto: ${path.relative(root, target)} (${megabytes} MB)`)
