import { useEffect, useRef, useState } from 'react'

const FOCUSABLE_SELECTOR = [
  'button:not([disabled])',
  'a[href]',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[role="button"]',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

const DEAD_ZONE = 0.38
const REPEAT_DELAY = 170
const FIRST_DELAY = 380

function isVisible(element) {
  if (!element || !element.getBoundingClientRect) return false
  const rect = element.getBoundingClientRect()
  if (rect.width < 2 || rect.height < 2) return false
  const style = window.getComputedStyle(element)
  return style.visibility !== 'hidden' && style.display !== 'none'
}

function focusableElements() {
  return [...document.querySelectorAll(FOCUSABLE_SELECTOR)].filter(isVisible)
}

function firstFocusable(items) {
  const content = document.querySelector('main, .game-content, .home__main')
  if (content) {
    const preferred = items.find((item) => content.contains(item))
    if (preferred) return preferred
  }
  return items[0]
}

function isEditable(target) {
  if (!target || !(target instanceof HTMLElement)) return false
  if (target.isContentEditable) return true
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

/**
 * Move o foco para o elemento visível mais próximo na direção pedida.
 * Funciona igual para teclado (setas) e para o direcional do controle.
 */
function moveFocus(direction) {
  const items = focusableElements()
  if (!items.length) return false

  const active = document.activeElement
  if (!active || !items.includes(active)) {
    firstFocusable(items).focus({ preventScroll: true })
    return true
  }

  const current = active.getBoundingClientRect()
  const originX = current.left + current.width / 2
  const originY = current.top + current.height / 2
  let target = null
  let targetScore = Number.POSITIVE_INFINITY

  for (const item of items) {
    if (item === active) continue
    const rect = item.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const dx = x - originX
    const dy = y - originY

    let primary
    let secondary
    if (direction === 'left') {
      if (dx > -8) continue
      primary = -dx
      secondary = Math.abs(dy)
    } else if (direction === 'right') {
      if (dx < 8) continue
      primary = dx
      secondary = Math.abs(dy)
    } else if (direction === 'up') {
      if (dy > -8) continue
      primary = -dy
      secondary = Math.abs(dx)
    } else {
      if (dy < 8) continue
      primary = dy
      secondary = Math.abs(dx)
    }

    const score = primary + secondary * 1.8
    if (score < targetScore) {
      targetScore = score
      target = item
    }
  }

  if (!target) return false
  target.focus({ preventScroll: true })
  target.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  return true
}

function clickFocused() {
  const active = document.activeElement
  if (!active || active === document.body) return false
  if (!active.matches('button, a[href], [role="button"], input, select, textarea')) return false
  active.click()
  return true
}

/**
 * Suporte a controle Xbox/gamepad e às setas do teclado.
 * - D-pad/analog esquerdo: move o foco entre os botões.
 * - A/Enter: ativa o botão focado (Enter é nativo do navegador).
 * - B: chama `onBack` (o TopBar usa para voltar).
 *
 * Não usa APIs específicas de extensão e não depende de eventos inexistentes:
 * o estado do controle é lido a cada quadro, como manda a Gamepad API.
 */
export function useGamepad({ onSelect, onBack } = {}) {
  const [gamepadIndex, setGamepadIndex] = useState(-1)
  const [lastDirection, setLastDirection] = useState('none')
  const [isNavigating, setIsNavigating] = useState(false)
  const indexRef = useRef(-1)
  const handlersRef = useRef({ onSelect, onBack })
  const flashTimer = useRef(null)

  useEffect(() => {
    handlersRef.current = { onSelect, onBack }
  }, [onSelect, onBack])

  useEffect(() => {
    const flash = (direction) => {
      if (direction) setLastDirection(direction)
      setIsNavigating(true)
      if (flashTimer.current) window.clearTimeout(flashTimer.current)
      flashTimer.current = window.setTimeout(() => setIsNavigating(false), 180)
    }

    const activate = () => {
      const handled = handlersRef.current.onSelect ? handlersRef.current.onSelect() : false
      if (handled === false || handled === undefined) clickFocused()
      flash('select')
    }

    // --- Teclado: setas movem o foco, igual ao direcional do controle. ---
    const onKeyDown = (event) => {
      if (isEditable(event.target) || event.altKey || event.ctrlKey || event.metaKey) return
      if (event.key === 'Escape' && handlersRef.current.onBack) {
        event.preventDefault()
        handlersRef.current.onBack()
        flash('back')
        return
      }
      const directions = {
        ArrowUp: 'up',
        ArrowDown: 'down',
        ArrowLeft: 'left',
        ArrowRight: 'right',
      }
      const direction = directions[event.key]
      if (!direction) return
      if (moveFocus(direction)) event.preventDefault()
    }

    window.addEventListener('keydown', onKeyDown)

    // --- Gamepad: leitura a cada quadro, com repetição suave. ---
    let frame = 0
    let currentDirection = 'none'
    let nextRepeatAt = 0
    let lastPadIndex = -2
    const pressedButtons = new Set()

    const setPad = (index) => {
      if (indexRef.current === index) return
      indexRef.current = index
      setGamepadIndex(index)
    }

    const poll = (time) => {
      frame = window.requestAnimationFrame(poll)

      const pads = (() => {
        try {
          return typeof navigator.getGamepads === 'function'
            ? Array.from(navigator.getGamepads())
            : []
        } catch {
          return []
        }
      })()
      const pad = pads.find((item) => item && item.connected) ?? null

      if (!pad) {
        if (lastPadIndex !== -1) {
          lastPadIndex = -1
          pressedButtons.clear()
          currentDirection = 'none'
          setPad(-1)
          setLastDirection('none')
        }
        return
      }

      if (pad.index !== lastPadIndex) {
        lastPadIndex = pad.index
        pressedButtons.clear()
        currentDirection = 'none'
        setPad(pad.index)
      }

      const pressed = (index) => Boolean(pad.buttons[index]?.pressed)
      const justPressed = (index) => pressed(index) && !pressedButtons.has(index)

      if (justPressed(0)) activate()
      if (justPressed(9)) activate()
      if (justPressed(1)) {
        handlersRef.current.onBack?.()
        flash('back')
      }

      let direction = 'none'
      if (pressed(12)) direction = 'up'
      else if (pressed(13)) direction = 'down'
      else if (pressed(14)) direction = 'left'
      else if (pressed(15)) direction = 'right'
      else {
        const x = pad.axes[0] ?? 0
        const y = pad.axes[1] ?? 0
        if (Math.abs(x) > DEAD_ZONE || Math.abs(y) > DEAD_ZONE) {
          direction = Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : (y > 0 ? 'down' : 'up')
        }
      }

      if (direction !== 'none') {
        if (direction !== currentDirection) {
          currentDirection = direction
          nextRepeatAt = time + FIRST_DELAY
          if (moveFocus(direction)) flash(direction)
        } else if (time >= nextRepeatAt) {
          nextRepeatAt = time + REPEAT_DELAY
          if (moveFocus(direction)) flash(direction)
        }
      } else {
        currentDirection = 'none'
      }

      for (let index = 0; index < pad.buttons.length; index += 1) {
        if (pad.buttons[index]?.pressed) pressedButtons.add(index)
        else pressedButtons.delete(index)
      }
    }

    frame = window.requestAnimationFrame(poll)

    const onConnected = () => setLastDirection('none')
    window.addEventListener('gamepadconnected', onConnected)
    window.addEventListener('gamepaddisconnected', onConnected)

    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('gamepadconnected', onConnected)
      window.removeEventListener('gamepaddisconnected', onConnected)
      if (flashTimer.current) window.clearTimeout(flashTimer.current)
    }
  }, [])

  return {
    gamepadIndex,
    lastDirection,
    isNavigating,
  }
}
