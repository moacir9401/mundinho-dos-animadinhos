import { useCallback, useEffect, useRef, useState } from 'react'
import { Lock } from 'lucide-react'

/**
 * Abertura da área dos pais: exige segurar o botão por 3 segundos.
 */
export default function HoldToOpen({ onComplete, label = 'Para os pais', className = '' }) {
  const [holding, setHolding] = useState(false)
  const [percent, setPercent] = useState(0)
  const timerRef = useRef(null)
  const intervalRef = useRef(null)
  const holdRef = useRef(false)

  const clear = useCallback(() => {
    holdRef.current = false
    setHolding(false)
    setPercent(0)
    if (timerRef.current) window.clearTimeout(timerRef.current)
    if (intervalRef.current) window.clearInterval(intervalRef.current)
    timerRef.current = null
    intervalRef.current = null
  }, [])

  useEffect(() => clear, [clear])

  const start = (event) => {
    if (event?.type === 'keydown' && event.key !== 'Enter' && event.key !== ' ') return
    event?.preventDefault?.()
    if (holdRef.current) return
    holdRef.current = true
    setHolding(true)
    const startedAt = Date.now()
    intervalRef.current = window.setInterval(() => {
      const value = Math.min(100, ((Date.now() - startedAt) / 3000) * 100)
      setPercent(value)
    }, 80)
    timerRef.current = window.setTimeout(() => {
      clear()
      try {
        navigator.vibrate?.(25)
      } catch {
        /* ignora */
      }
      onComplete?.()
    }, 3000)
  }

  const stop = (event) => {
    if (event?.type === 'keyup') event.preventDefault?.()
    if (timerRef.current) clear()
  }

  return (
    <button
      type="button"
      className={`hold-button ${holding ? 'is-holding' : ''} ${className}`.trim()}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={start}
      onKeyUp={stop}
      onContextMenu={(event) => event.preventDefault()}
      aria-label={`${label}. Segure por 3 segundos para abrir.`}
    >
      <span className="hold-button__fill" style={{ width: `${percent}%` }} aria-hidden="true" />
      <span className="hold-button__content">
        <Lock size={16} strokeWidth={2.6} aria-hidden="true" />
        <span>{holding ? 'Continue segurando…' : label}</span>
      </span>
    </button>
  )
}
