import { COLORS } from '../data/colors.js'

/**
 * Desenha os moldes de colorir no canvas.
 * Cada molde é uma função que recebe (ctx, width, height) e desenha contornos.
 */

function stroke(ctx, lineWidth = 10) {
  ctx.strokeStyle = '#3d3a5c'
  ctx.lineWidth = lineWidth
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.stroke()
}

function circle(ctx, x, y, r) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
}

function drawStar(ctx, cx, cy, outer, inner, points = 5, rotation = -Math.PI / 2) {
  ctx.beginPath()
  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? outer : inner
    const angle = rotation + (i * Math.PI) / points
    const x = cx + Math.cos(angle) * radius
    const y = cy + Math.sin(angle) * radius
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
}

export const DRAWING_TEMPLATES = [
  {
    id: 'livre',
    name: 'Desenho livre',
    emoji: '✨',
    draw: null,
  },
  {
    id: 'estrela',
    name: 'Estrela',
    emoji: '⭐',
    draw(ctx, w, h) {
      const cx = w / 2
      const cy = h / 2 + 10
      drawStar(ctx, cx, cy, Math.min(w, h) * 0.36, Math.min(w, h) * 0.16)
      stroke(ctx, 12)
      // bochechas e olhos para deixar fofo
      ctx.fillStyle = '#3d3a5c'
      circle(ctx, cx - 55, cy - 20, 13)
      ctx.fill()
      circle(ctx, cx + 55, cy - 20, 13)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(cx, cy + 5, 45, 0.2 * Math.PI, 0.8 * Math.PI)
      stroke(ctx, 9)
    },
  },
  {
    id: 'flor',
    name: 'Flor',
    emoji: '🌼',
    draw(ctx, w, h) {
      const cx = w / 2
      const cy = h * 0.42
      const petal = Math.min(w, h) * 0.13
      for (let i = 0; i < 6; i += 1) {
        const angle = (i * Math.PI) / 3
        circle(ctx, cx + Math.cos(angle) * petal * 1.6, cy + Math.sin(angle) * petal * 1.6, petal)
        stroke(ctx, 10)
      }
      circle(ctx, cx, cy, petal)
      stroke(ctx, 10)
      ctx.beginPath()
      ctx.moveTo(cx, cy + petal)
      ctx.quadraticCurveTo(cx + 30, cy + h * 0.22, cx, h * 0.87)
      stroke(ctx, 12)
      ctx.beginPath()
      ctx.ellipse(cx + 70, cy + h * 0.23, 65, 28, -0.35, 0, Math.PI * 2)
      stroke(ctx, 10)
    },
  },
  {
    id: 'peixe',
    name: 'Peixinho',
    emoji: '🐟',
    draw(ctx, w, h) {
      const cy = h * 0.5
      const cx = w * 0.46
      ctx.beginPath()
      ctx.ellipse(cx, cy, w * 0.27, h * 0.19, 0, 0, Math.PI * 2)
      stroke(ctx, 12)
      ctx.beginPath()
      ctx.moveTo(cx + w * 0.24, cy)
      ctx.lineTo(cx + w * 0.39, cy - h * 0.15)
      ctx.lineTo(cx + w * 0.39, cy + h * 0.15)
      ctx.closePath()
      stroke(ctx, 12)
      circle(ctx, cx - w * 0.1, cy - h * 0.03, 12)
      ctx.fillStyle = '#3d3a5c'
      ctx.fill()
      ctx.beginPath()
      ctx.arc(cx - w * 0.02, cy + h * 0.03, 40, 0.15 * Math.PI, 0.7 * Math.PI)
      stroke(ctx, 8)
      // bolhas
      for (let i = 0; i < 3; i += 1) {
        circle(ctx, w * 0.8 + i * 34, h * 0.26 - i * 40, 12 + i * 5)
        stroke(ctx, 7)
      }
    },
  },
  {
    id: 'casinha',
    name: 'Casinha',
    emoji: '🏠',
    draw(ctx, w, h) {
      const cx = w / 2
      ctx.beginPath()
      ctx.rect(cx - 180, h * 0.4, 360, h * 0.4)
      stroke(ctx, 12)
      ctx.beginPath()
      ctx.moveTo(cx - 235, h * 0.4)
      ctx.lineTo(cx, h * 0.16)
      ctx.lineTo(cx + 235, h * 0.4)
      ctx.closePath()
      stroke(ctx, 12)
      ctx.beginPath()
      ctx.rect(cx - 55, h * 0.58, 110, h * 0.22)
      stroke(ctx, 11)
      circle(ctx, cx + 34, h * 0.69, 7)
      ctx.fillStyle = '#3d3a5c'
      ctx.fill()
      ctx.beginPath()
      ctx.rect(cx + 90, h * 0.48, 80, 80)
      stroke(ctx, 10)
      ctx.beginPath()
      ctx.moveTo(cx + 130, h * 0.48)
      ctx.lineTo(cx + 130, h * 0.59)
      ctx.moveTo(cx + 90, h * 0.54)
      ctx.lineTo(cx + 170, h * 0.54)
      stroke(ctx, 7)
      // sol
      circle(ctx, w * 0.83, h * 0.18, 42)
      stroke(ctx, 9)
      for (let i = 0; i < 8; i += 1) {
        const angle = (i * Math.PI) / 4
        ctx.beginPath()
        ctx.moveTo(w * 0.83 + Math.cos(angle) * 55, h * 0.18 + Math.sin(angle) * 55)
        ctx.lineTo(w * 0.83 + Math.cos(angle) * 80, h * 0.18 + Math.sin(angle) * 80)
        stroke(ctx, 8)
      }
      // grama
      ctx.beginPath()
      ctx.moveTo(60, h * 0.86)
      ctx.quadraticCurveTo(w / 2, h * 0.79, w - 60, h * 0.86)
      stroke(ctx, 10)
    },
  },
  {
    id: 'gatinho',
    name: 'Gatinho',
    emoji: '🐱',
    draw(ctx, w, h) {
      const cx = w / 2
      const cy = h * 0.5
      const r = Math.min(w, h) * 0.24
      // orelhas
      ctx.beginPath()
      ctx.moveTo(cx - r * 0.85, cy - r * 0.55)
      ctx.lineTo(cx - r * 0.95, cy - r * 1.45)
      ctx.lineTo(cx - r * 0.2, cy - r * 0.9)
      ctx.closePath()
      stroke(ctx, 11)
      ctx.beginPath()
      ctx.moveTo(cx + r * 0.85, cy - r * 0.55)
      ctx.lineTo(cx + r * 0.95, cy - r * 1.45)
      ctx.lineTo(cx + r * 0.2, cy - r * 0.9)
      ctx.closePath()
      stroke(ctx, 11)
      // rosto
      circle(ctx, cx, cy, r)
      stroke(ctx, 12)
      // olhos
      ctx.fillStyle = '#3d3a5c'
      circle(ctx, cx - r * 0.32, cy - r * 0.12, 14)
      ctx.fill()
      circle(ctx, cx + r * 0.32, cy - r * 0.12, 14)
      ctx.fill()
      // nariz
      ctx.beginPath()
      ctx.moveTo(cx, cy + r * 0.05)
      ctx.lineTo(cx - 14, cy + r * 0.22)
      ctx.lineTo(cx + 14, cy + r * 0.22)
      ctx.closePath()
      stroke(ctx, 8)
      // boca
      ctx.beginPath()
      ctx.moveTo(cx, cy + r * 0.22)
      ctx.lineTo(cx, cy + r * 0.36)
      ctx.moveTo(cx, cy + r * 0.36)
      ctx.quadraticCurveTo(cx - 28, cy + r * 0.55, cx - 45, cy + r * 0.38)
      ctx.moveTo(cx, cy + r * 0.36)
      ctx.quadraticCurveTo(cx + 28, cy + r * 0.55, cx + 45, cy + r * 0.38)
      stroke(ctx, 7)
      // bigodes
      for (const side of [-1, 1]) {
        for (const dy of [-18, 0, 18]) {
          ctx.beginPath()
          ctx.moveTo(cx + side * r * 0.35, cy + r * 0.2 + dy * 0.5)
          ctx.lineTo(cx + side * r * 1.15, cy + r * 0.1 + dy)
          stroke(ctx, 6)
        }
      }
    },
  },
  {
    id: 'cachorrinho',
    name: 'Cachorrinho',
    emoji: '🐶',
    draw(ctx, w, h) {
      const cx = w / 2
      const cy = h * 0.5
      const r = Math.min(w, h) * 0.24
      // orelhas caídas
      ctx.beginPath()
      ctx.ellipse(cx - r * 1.05, cy - r * 0.05, r * 0.32, r * 0.62, -0.2, 0, Math.PI * 2)
      stroke(ctx, 11)
      ctx.beginPath()
      ctx.ellipse(cx + r * 1.05, cy - r * 0.05, r * 0.32, r * 0.62, 0.2, 0, Math.PI * 2)
      stroke(ctx, 11)
      // rosto
      circle(ctx, cx, cy, r)
      stroke(ctx, 12)
      // mancha do olho
      ctx.beginPath()
      ctx.ellipse(cx - r * 0.32, cy - r * 0.1, r * 0.26, r * 0.2, -0.2, 0, Math.PI * 2)
      stroke(ctx, 8)
      // olhos
      ctx.fillStyle = '#3d3a5c'
      circle(ctx, cx - r * 0.32, cy - r * 0.12, 13)
      ctx.fill()
      circle(ctx, cx + r * 0.32, cy - r * 0.12, 13)
      ctx.fill()
      // focinho
      ctx.beginPath()
      ctx.ellipse(cx, cy + r * 0.28, r * 0.38, r * 0.28, 0, 0, Math.PI * 2)
      stroke(ctx, 9)
      // nariz
      ctx.fillStyle = '#3d3a5c'
      ctx.beginPath()
      ctx.ellipse(cx, cy + r * 0.18, 18, 13, 0, 0, Math.PI * 2)
      ctx.fill()
      // boca
      ctx.beginPath()
      ctx.moveTo(cx, cy + r * 0.31)
      ctx.lineTo(cx, cy + r * 0.45)
      ctx.arc(cx - 18, cy + r * 0.45, 18, 0, Math.PI)
      ctx.moveTo(cx, cy + r * 0.45)
      ctx.arc(cx + 18, cy + r * 0.45, 18, 0, Math.PI)
      stroke(ctx, 7)
      // lingua
      ctx.beginPath()
      ctx.ellipse(cx, cy + r * 0.68, 16, 24, 0, 0, Math.PI)
      stroke(ctx, 7)
    },
  },
  {
    id: 'borboleta',
    name: 'Borboleta',
    emoji: '🦋',
    draw(ctx, w, h) {
      const cx = w / 2
      const cy = h * 0.5
      // corpo
      ctx.beginPath()
      ctx.ellipse(cx, cy, 28, 120, 0, 0, Math.PI * 2)
      stroke(ctx, 11)
      // cabeça
      circle(ctx, cx, cy - 140, 32)
      stroke(ctx, 10)
      // antenas
      ctx.beginPath()
      ctx.moveTo(cx - 12, cy - 168)
      ctx.quadraticCurveTo(cx - 60, cy - 230, cx - 80, cy - 250)
      ctx.moveTo(cx + 12, cy - 168)
      ctx.quadraticCurveTo(cx + 60, cy - 230, cx + 80, cy - 250)
      stroke(ctx, 7)
      circle(ctx, cx - 80, cy - 252, 8)
      ctx.fillStyle = '#3d3a5c'
      ctx.fill()
      circle(ctx, cx + 80, cy - 252, 8)
      ctx.fill()
      // asas superiores
      ctx.beginPath()
      ctx.ellipse(cx - 150, cy - 70, 130, 95, -0.35, 0, Math.PI * 2)
      stroke(ctx, 11)
      ctx.beginPath()
      ctx.ellipse(cx + 150, cy - 70, 130, 95, 0.35, 0, Math.PI * 2)
      stroke(ctx, 11)
      // asas inferiores
      ctx.beginPath()
      ctx.ellipse(cx - 125, cy + 90, 100, 80, 0.35, 0, Math.PI * 2)
      stroke(ctx, 11)
      ctx.beginPath()
      ctx.ellipse(cx + 125, cy + 90, 100, 80, -0.35, 0, Math.PI * 2)
      stroke(ctx, 11)
      // detalhes das asas
      circle(ctx, cx - 150, cy - 80, 34)
      stroke(ctx, 8)
      circle(ctx, cx + 150, cy - 80, 34)
      stroke(ctx, 8)
      circle(ctx, cx - 120, cy + 95, 26)
      stroke(ctx, 8)
      circle(ctx, cx + 120, cy + 95, 26)
      stroke(ctx, 8)
    },
  },
  {
    id: 'coelhinho',
    name: 'Coelhinho',
    emoji: '🐰',
    draw(ctx, w, h) {
      const cx = w / 2
      const cy = h * 0.56
      const r = Math.min(w, h) * 0.22
      // orelhas compridas
      ctx.beginPath()
      ctx.ellipse(cx - r * 0.45, cy - r * 1.75, r * 0.28, r * 0.95, -0.12, 0, Math.PI * 2)
      stroke(ctx, 11)
      ctx.beginPath()
      ctx.ellipse(cx - r * 0.45, cy - r * 1.75, r * 0.14, r * 0.62, -0.12, 0, Math.PI * 2)
      stroke(ctx, 7)
      ctx.beginPath()
      ctx.ellipse(cx + r * 0.45, cy - r * 1.75, r * 0.28, r * 0.95, 0.12, 0, Math.PI * 2)
      stroke(ctx, 11)
      ctx.beginPath()
      ctx.ellipse(cx + r * 0.45, cy - r * 1.75, r * 0.14, r * 0.62, 0.12, 0, Math.PI * 2)
      stroke(ctx, 7)
      // rosto
      circle(ctx, cx, cy, r)
      stroke(ctx, 12)
      // bochechas
      circle(ctx, cx - r * 0.62, cy + r * 0.1, r * 0.18)
      stroke(ctx, 6)
      circle(ctx, cx + r * 0.62, cy + r * 0.1, r * 0.18)
      stroke(ctx, 6)
      // olhos
      ctx.fillStyle = '#3d3a5c'
      circle(ctx, cx - r * 0.32, cy - r * 0.12, 13)
      ctx.fill()
      circle(ctx, cx + r * 0.32, cy - r * 0.12, 13)
      ctx.fill()
      // nariz
      ctx.beginPath()
      ctx.ellipse(cx, cy + r * 0.12, 14, 10, 0, 0, Math.PI * 2)
      stroke(ctx, 7)
      // boca
      ctx.beginPath()
      ctx.moveTo(cx, cy + r * 0.22)
      ctx.lineTo(cx, cy + r * 0.38)
      ctx.moveTo(cx - 22, cy + r * 0.42)
      ctx.quadraticCurveTo(cx, cy + r * 0.55, cx + 22, cy + r * 0.42)
      stroke(ctx, 7)
      // dentinhos
      ctx.beginPath()
      ctx.rect(cx - 14, cy + r * 0.38, 14, 22)
      ctx.rect(cx, cy + r * 0.38, 14, 22)
      stroke(ctx, 6)
    },
  },
  {
    id: 'passarinho',
    name: 'Passarinho',
    emoji: '🐦',
    draw(ctx, w, h) {
      const cx = w * 0.48
      const cy = h * 0.52
      // corpo
      ctx.beginPath()
      ctx.ellipse(cx, cy, w * 0.22, h * 0.2, -0.1, 0, Math.PI * 2)
      stroke(ctx, 12)
      // cabeça
      circle(ctx, cx + w * 0.16, cy - h * 0.18, w * 0.11)
      stroke(ctx, 11)
      // olho
      ctx.fillStyle = '#3d3a5c'
      circle(ctx, cx + w * 0.2, cy - h * 0.2, 12)
      ctx.fill()
      // bico
      ctx.beginPath()
      ctx.moveTo(cx + w * 0.26, cy - h * 0.2)
      ctx.lineTo(cx + w * 0.36, cy - h * 0.16)
      ctx.lineTo(cx + w * 0.26, cy - h * 0.12)
      ctx.closePath()
      stroke(ctx, 9)
      // asa
      ctx.beginPath()
      ctx.ellipse(cx - w * 0.04, cy + h * 0.02, w * 0.13, h * 0.09, -0.2, 0, Math.PI * 2)
      stroke(ctx, 10)
      ctx.beginPath()
      ctx.moveTo(cx - w * 0.1, cy)
      ctx.lineTo(cx + w * 0.04, cy + h * 0.06)
      ctx.moveTo(cx - w * 0.06, cy + h * 0.04)
      ctx.lineTo(cx + w * 0.06, cy + h * 0.1)
      stroke(ctx, 6)
      // cauda
      ctx.beginPath()
      ctx.moveTo(cx - w * 0.2, cy - h * 0.02)
      ctx.lineTo(cx - w * 0.36, cy - h * 0.1)
      ctx.moveTo(cx - w * 0.22, cy + h * 0.03)
      ctx.lineTo(cx - w * 0.38, cy + h * 0.02)
      ctx.moveTo(cx - w * 0.2, cy + h * 0.08)
      ctx.lineTo(cx - w * 0.35, cy + h * 0.14)
      stroke(ctx, 9)
      // patinhas
      ctx.beginPath()
      ctx.moveTo(cx - w * 0.03, cy + h * 0.18)
      ctx.lineTo(cx - w * 0.05, cy + h * 0.3)
      ctx.lineTo(cx - w * 0.1, cy + h * 0.33)
      ctx.moveTo(cx - w * 0.05, cy + h * 0.3)
      ctx.lineTo(cx - w * 0.02, cy + h * 0.34)
      ctx.moveTo(cx + w * 0.07, cy + h * 0.19)
      ctx.lineTo(cx + w * 0.09, cy + h * 0.3)
      ctx.lineTo(cx + w * 0.04, cy + h * 0.33)
      ctx.moveTo(cx + w * 0.09, cy + h * 0.3)
      ctx.lineTo(cx + w * 0.12, cy + h * 0.34)
      stroke(ctx, 8)
      // galho
      ctx.beginPath()
      ctx.moveTo(w * 0.08, h * 0.84)
      ctx.quadraticCurveTo(w * 0.5, h * 0.8, w * 0.92, h * 0.84)
      stroke(ctx, 10)
    },
  },
]

export const DRAWING_COLORS = [
  ...COLORS.map((color) => color.hex),
  '#ff7ac6',
  '#8b5e3c',
  '#111827',
  '#ffffff',
]

export const BRUSH_SIZES = [
  { id: 'pequeno', label: 'Pequeno', size: 8 },
  { id: 'medio', label: 'Médio', size: 18 },
  { id: 'grande', label: 'Grande', size: 36 },
]

/**
 * Cria o pincel pronto para desenhar com ponteiro (dedo, mouse ou caneta).
 */
export function drawPath(ctx, from, to, { color, size, isEraser }) {
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.lineWidth = size
  ctx.strokeStyle = isEraser ? '#ffffff' : color
  if (isEraser) ctx.globalCompositeOperation = 'source-over'
  ctx.beginPath()
  ctx.moveTo(from.x, from.y)
  ctx.lineTo(to.x, to.y)
  ctx.stroke()
  ctx.restore()
}

export function positionFromEvent(canvas, event) {
  const rect = canvas.getBoundingClientRect()
  const scaleX = canvas.width / rect.width
  const scaleY = canvas.height / rect.height
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  }
}
