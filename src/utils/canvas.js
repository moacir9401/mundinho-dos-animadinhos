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
