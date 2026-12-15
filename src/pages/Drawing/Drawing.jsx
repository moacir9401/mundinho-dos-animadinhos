import { useCallback, useEffect, useRef, useState } from 'react'
import { Eraser, Undo2, Trash2, Save, Images, X, Volume2, Check } from 'lucide-react'
import { useApp } from '../../app/AppProvider.jsx'
import { useStartWorld } from '../../hooks/useStartWorld.js'
import { useNarration } from '../../hooks/useNarration.js'
import { useTimeouts } from '../../hooks/useTimeouts.js'
import { audioService } from '../../services/audio/audioService.js'
import { COLORS } from '../../data/colors.js'
import {
  BRUSH_SIZES,
  DRAWING_TEMPLATES,
  drawPath,
  positionFromEvent,
} from '../../utils/canvas.js'
import TopBar from '../../components/layout/TopBar.jsx'
import './Drawing.css'

const CANVAS_WIDTH = 1024
const CANVAS_HEIGHT = 768
const MAX_HISTORY = 12
const MAX_DRAWINGS_TO_KEEP = 15

const PALETTE = [
  ...COLORS.map((color) => ({ hex: color.hex, name: color.name })),
  { hex: '#111827', name: 'Preto' },
  { hex: '#8b5e3c', name: 'Marrom' },
  { hex: '#ff7ac6', name: 'Rosa' },
]

function hasVisibleInk(canvas) {
  try {
    const context = canvas.getContext('2d')
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
    for (let index = 3; index < data.length; index += 4) {
      if (data[index] > 8) return true
    }
    return false
  } catch {
    return true
  }
}

export default function Drawing() {
  const {
    progress,
    saveDrawing,
    finishWorld,
    awardStars,
    isWorldCompleted,
  } = useApp()
  useStartWorld('pintura')
  const { later } = useTimeouts()
  const templateCanvasRef = useRef(null)
  const canvasRef = useRef(null)
  const drawStateRef = useRef(false)
  const lastPointRef = useRef(null)
  const historyRef = useRef([])
  const savedSinceStrokeRef = useRef(false)

  const [color, setColor] = useState('#ef476f')
  const [brush, setBrush] = useState(BRUSH_SIZES[1].size)
  const [eraser, setEraser] = useState(false)
  const [templateId, setTemplateId] = useState('livre')
  const [pendingTemplate, setPendingTemplate] = useState(null)
  const [historyCount, setHistoryCount] = useState(0)
  const [hasInk, setHasInk] = useState(false)
  const [notice, setNotice] = useState(null)
  const [galleryOpen, setGalleryOpen] = useState(false)
  const noticeTimer = useRef(null)

  useNarration('Mundo da pintura! Desenhe com o dedinho e escolha uma cor.', { delay: 500 })

  const showNotice = useCallback(
    (message, tone = 'info') => {
      setNotice({ message, tone, id: Date.now() })
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current)
      noticeTimer.current = window.setTimeout(() => setNotice(null), 2600)
    },
    [],
  )

  useEffect(
    () => () => {
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current)
      audioService.stopSpeech()
    },
    [],
  )

  const paintTemplate = useCallback((id) => {
    const canvas = templateCanvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    context.save()
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
    context.restore()
    const template = DRAWING_TEMPLATES.find((item) => item.id === id)
    if (template?.draw) {
      context.save()
      template.draw(context, CANVAS_WIDTH, CANVAS_HEIGHT)
      context.restore()
    }
  }, [])

  const clearDrawingCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.getContext('2d').clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
    historyRef.current = []
    setHistoryCount(0)
    setHasInk(false)
    savedSinceStrokeRef.current = false
  }, [])

  // Ao montar/trocar de molde, redesenha o contorno e começa uma folha limpa.
  useEffect(() => {
    paintTemplate(templateId)
    clearDrawingCanvas()
  }, [templateId, paintTemplate, clearDrawingCanvas])

  const pushHistory = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    try {
      const snapshot = canvas.toDataURL('image/png')
      historyRef.current.push(snapshot)
      if (historyRef.current.length > MAX_HISTORY) historyRef.current.shift()
      setHistoryCount(historyRef.current.length)
    } catch {
      /* sem histórico não impede de desenhar */
    }
  }

  const startStroke = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const canvas = canvasRef.current
    if (!canvas) return
    event.preventDefault()
    try {
      canvas.setPointerCapture(event.pointerId)
    } catch {
      /* ignora */
    }
    pushHistory()
    drawStateRef.current = true
    const point = positionFromEvent(canvas, event)
    lastPointRef.current = point
    const context = canvas.getContext('2d')
    context.save()
    context.globalCompositeOperation = eraser ? 'destination-out' : 'source-over'
    context.fillStyle = color
    context.beginPath()
    context.arc(point.x, point.y, brush / 2, 0, Math.PI * 2)
    context.fill()
    context.restore()
    setHasInk(true)
    savedSinceStrokeRef.current = false
  }

  const moveStroke = (event) => {
    if (!drawStateRef.current) return
    const canvas = canvasRef.current
    if (!canvas) return
    event.preventDefault()
    const point = positionFromEvent(canvas, event)
    const context = canvas.getContext('2d')
    context.save()
    context.globalCompositeOperation = eraser ? 'destination-out' : 'source-over'
    drawPath(context, lastPointRef.current ?? point, point, {
      color,
      size: brush,
      isEraser: false,
    })
    context.restore()
    lastPointRef.current = point
    savedSinceStrokeRef.current = false
  }

  const endStroke = (event) => {
    if (!drawStateRef.current) return
    drawStateRef.current = false
    lastPointRef.current = null
    try {
      canvasRef.current?.releasePointerCapture(event.pointerId)
    } catch {
      /* ignora */
    }
  }

  const undo = () => {
    if (!historyRef.current.length) return
    const snapshot = historyRef.current.pop()
    setHistoryCount(historyRef.current.length)
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    audioService.playSfx('swoosh')
    savedSinceStrokeRef.current = false
    try {
      const image = new Image()
      image.onload = () => {
        context.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
        context.drawImage(image, 0, 0)
        setHasInk(hasVisibleInk(canvas))
      }
      image.src = snapshot
    } catch {
      context.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
      setHasInk(false)
    }
  }

  const clearAll = () => {
    if (hasInk) pushHistory()
    const canvas = canvasRef.current
    if (canvas) canvas.getContext('2d').clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
    setHasInk(false)
    savedSinceStrokeRef.current = false
    audioService.playSfx('swoosh')
    audioService.speak('Tudo limpinho! Agora você pode desenhar de novo.')
    showNotice('Tela limpa! Você pode desenhar de novo.')
  }

  const chooseColor = (item) => {
    setColor(item.hex)
    setEraser(false)
    audioService.playSfx('tap')
    audioService.speak(item.name)
  }

  const chooseBrush = (item) => {
    setBrush(item.size)
    setEraser(false)
    audioService.playSfx('tap')
    audioService.speak(`Pincel ${item.label.toLowerCase()}`)
  }

  const toggleEraser = () => {
    setEraser((previous) => !previous)
    audioService.playSfx('tap')
    audioService.speak(eraser ? 'Pincel de volta!' : 'Borracha!')
  }

  const applyTemplate = (nextTemplateId) => {
    const template = DRAWING_TEMPLATES.find((item) => item.id === nextTemplateId)
    setPendingTemplate(null)
    setTemplateId(nextTemplateId)
    audioService.playSfx('pop')
    audioService.speak(`Desenho de ${template?.name.toLowerCase() ?? 'livre'}!`)
    showNotice(`Novo desenho: ${template?.name ?? 'Livre'}`)
  }

  const requestTemplate = (nextTemplateId) => {
    if (nextTemplateId === templateId) return
    audioService.playSfx('tap')
    if (hasInk) {
      setPendingTemplate(nextTemplateId)
      audioService.speak('Quer começar um desenho novo?')
      return
    }
    applyTemplate(nextTemplateId)
  }

  const exportComposite = () => {
    const drawingCanvas = canvasRef.current
    const templateCanvas = templateCanvasRef.current
    if (!drawingCanvas || !templateCanvas) return null
    const output = document.createElement('canvas')
    const scale = 800 / CANVAS_WIDTH
    output.width = 800
    output.height = Math.round(CANVAS_HEIGHT * scale)
    const context = output.getContext('2d')
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, output.width, output.height)
    context.drawImage(templateCanvas, 0, 0, output.width, output.height)
    context.drawImage(drawingCanvas, 0, 0, output.width, output.height)
    try {
      return output.toDataURL('image/jpeg', 0.74)
    } catch {
      return null
    }
  }

  const save = () => {
    const canvas = canvasRef.current
    if (!canvas || !hasVisibleInk(canvas)) {
      showNotice('Desenhe algo primeiro!')
      audioService.speak('Desenhe algo primeiro e depois toque em salvar!')
      audioService.playSfx('wrong')
      return
    }
    if (savedSinceStrokeRef.current) {
      showNotice('Este desenho já está guardado!')
      audioService.speak('Este desenho já está guardado!')
      return
    }
    const dataUrl = exportComposite()
    if (!dataUrl) {
      showNotice('Não consegui guardar. Tente de novo.')
      return
    }
    saveDrawing(dataUrl, templateId)
    if (!isWorldCompleted('pintura')) {
      finishWorld('pintura', 2)
    } else {
      awardStars(1)
    }
    savedSinceStrokeRef.current = true
    audioService.playSfx('save')
    audioService.speak('Desenho guardado! Que lindo!')
    showNotice('Desenho guardado no Mundinho!', 'success')
  }

  const drawings = progress.drawings.slice(0, MAX_DRAWINGS_TO_KEEP)
  const selectedTemplate = DRAWING_TEMPLATES.find((item) => item.id === templateId)

  return (
    <div className="game-page drawing-page" style={{ '--world-light': '#ffe5f5' }}>
      <TopBar title="Mundo da Pintura" emoji="🖍️" backTo="/mundos" />
      <div className="game-content drawing-content">
        <div className="drawing-hint">
          <span className="drawing-hint__star" aria-hidden="true">⭐</span>
          <p>
            Desenhe com o dedinho! <span aria-hidden="true">✏️</span>
          </p>
          <button
            type="button"
            className="drawing-hint__speak"
            onClick={() => audioService.speak('Desenhe com o dedinho! Escolha uma cor e capriche.')}
            aria-label="Ouvir a instrução"
          >
            <Volume2 size={20} strokeWidth={2.5} />
          </button>
        </div>

        <div className="drawing-palette" role="group" aria-label="Escolher uma cor">
          {PALETTE.map((item) => (
            <button
              key={item.hex}
              type="button"
              className={`paint-swatch ${color === item.hex && !eraser ? 'is-active' : ''}`.trim()}
              style={{ '--swatch': item.hex }}
              onClick={() => chooseColor(item)}
              aria-label={`Cor ${item.name}`}
              aria-pressed={color === item.hex && !eraser}
            />
          ))}
          <button
            type="button"
            className={`paint-eraser ${eraser ? 'is-active' : ''}`.trim()}
            onClick={toggleEraser}
            aria-label="Borracha"
            aria-pressed={eraser}
          >
            <Eraser size={22} strokeWidth={2.4} />
          </button>
        </div>

        <div className="drawing-tools">
          <div className="brush-sizes" role="group" aria-label="Tamanho do pincel">
            {BRUSH_SIZES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`brush-size ${brush === item.size && !eraser ? 'is-active' : ''}`.trim()}
                onClick={() => chooseBrush(item)}
                aria-label={`Pincel ${item.label}`}
                aria-pressed={brush === item.size && !eraser}
                title={item.label}
              >
                <span style={{ width: item.size * 0.55, height: item.size * 0.55 }} />
              </button>
            ))}
          </div>

          <span className="drawing-tools__divider" aria-hidden="true" />

          <button
            type="button"
            className="drawing-tool"
            onClick={undo}
            disabled={!historyCount}
            aria-label="Desfazer último traço"
          >
            <Undo2 size={21} strokeWidth={2.4} />
            <span>Desfazer</span>
          </button>

          <button type="button" className="drawing-tool" onClick={clearAll} aria-label="Limpar a tela">
            <Trash2 size={21} strokeWidth={2.4} />
            <span>Limpar</span>
          </button>

          <button type="button" className="btn btn--primary drawing-save" onClick={save}>
            <Save size={21} strokeWidth={2.5} aria-hidden="true" />
            Salvar
          </button>

          <button
            type="button"
            className="drawing-tool drawing-gallery-button"
            onClick={() => {
              audioService.playSfx('tap')
              setGalleryOpen(true)
            }}
            aria-label={`Meus desenhos guardados: ${drawings.length}`}
          >
            <Images size={21} strokeWidth={2.4} />
            <span>{drawings.length}</span>
          </button>
        </div>

        <div className="drawing-canvas-wrap">
          <canvas
            ref={templateCanvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="drawing-canvas drawing-canvas--template"
            aria-hidden="true"
          />
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="drawing-canvas drawing-canvas--paint"
            onPointerDown={startStroke}
            onPointerMove={moveStroke}
            onPointerUp={endStroke}
            onPointerCancel={endStroke}
            onPointerLeave={endStroke}
            onContextMenu={(event) => event.preventDefault()}
            aria-label="Folha de desenho. Desenhe com o dedo ou o mouse."
            role="img"
          />
        </div>

        <div className="drawing-templates" aria-label="Desenhos para colorir">
          <span className="drawing-templates__label">Para colorir:</span>
          {DRAWING_TEMPLATES.map((template) => (
            <button
              key={template.id}
              type="button"
              className={`template-chip ${templateId === template.id ? 'is-active' : ''}`.trim()}
              onClick={() => requestTemplate(template.id)}
              aria-pressed={templateId === template.id}
              aria-label={`Desenho para colorir: ${template.name}`}
            >
              <span aria-hidden="true">{template.emoji}</span>
              {template.name}
            </button>
          ))}
        </div>

        {notice ? (
          <div className={`drawing-notice drawing-notice--${notice.tone}`} role="status">
            {notice.tone === 'success' ? <Check size={18} strokeWidth={3} aria-hidden="true" /> : null}
            {notice.message}
          </div>
        ) : null}
      </div>

      {galleryOpen ? (
        <div className="drawing-modal" role="dialog" aria-modal="true" aria-labelledby="drawing-gallery-title">
          <div className="drawing-modal__backdrop" onClick={() => setGalleryOpen(false)} aria-hidden="true" />
          <div className="drawing-modal__card drawing-gallery">
            <button
              type="button"
              className="drawing-modal__close"
              onClick={() => setGalleryOpen(false)}
              aria-label="Fechar galeria"
            >
              <X size={24} strokeWidth={2.6} />
            </button>
            <h2 id="drawing-gallery-title">Meus desenhos</h2>
            <p className="drawing-gallery__subtitle">Guardados com carinho neste aparelho.</p>
            {drawings.length ? (
              <div className="drawing-gallery__grid">
                {drawings.map((drawing) => (
                  <figure key={drawing.id} className="drawing-gallery__item">
                    <img src={drawing.dataUrl} alt={`Desenho salvo em ${new Date(drawing.createdAt).toLocaleDateString('pt-BR')}`} />
                    <figcaption>
                      {drawing.template === 'livre'
                        ? 'Desenho livre'
                        : DRAWING_TEMPLATES.find((template) => template.id === drawing.template)?.name ?? 'Desenho'}
                    </figcaption>
                  </figure>
                ))}
              </div>
            ) : (
              <div className="drawing-gallery__empty">
                <span aria-hidden="true">🖼️</span>
                <p>Nenhum desenho guardado ainda.</p>
                <small>Desenhe e toque em Salvar!</small>
              </div>
            )}
            <button
              type="button"
              className="btn btn--soft"
              onClick={() => setGalleryOpen(false)}
            >
              Voltar a pintar
            </button>
          </div>
        </div>
      ) : null}

      {pendingTemplate ? (
        <div className="drawing-modal" role="dialog" aria-modal="true" aria-labelledby="new-drawing-title">
          <div className="drawing-modal__backdrop" onClick={() => setPendingTemplate(null)} aria-hidden="true" />
          <div className="drawing-modal__card drawing-confirm">
            <span className="drawing-confirm__emoji" aria-hidden="true">
              {DRAWING_TEMPLATES.find((template) => template.id === pendingTemplate)?.emoji ?? '✨'}
            </span>
            <h2 id="new-drawing-title">Começar um desenho novo?</h2>
            <p>O desenho atual ainda não foi salvo.</p>
            <div className="drawing-confirm__actions">
              <button type="button" className="btn btn--primary" onClick={() => applyTemplate(pendingTemplate)}>
                Sim, novo desenho
              </button>
              <button type="button" className="btn btn--soft" onClick={() => setPendingTemplate(null)}>
                Continuar pintando
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
