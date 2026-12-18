import { useEffect, useRef } from 'react'

/**
 * Chama `onNudge` quando a criança passa um tempo sem tocar nem teclar.
 * O silêncio é reiniciado a cada interação; nunca interrompe a brincadeira.
 */
export function useIdleNudge(onNudge, { delay = 15000, enabled = true } = {}) {
  const callback = useRef(onNudge)
  callback.current = onNudge

  useEffect(() => {
    if (!enabled) return undefined
    let timer = null
    const reset = () => {
      if (timer) window.clearTimeout(timer)
      timer = window.setTimeout(() => callback.current?.(), delay)
    }
    reset()
    const events = ['pointerdown', 'keydown', 'touchstart']
    events.forEach((event) => window.addEventListener(event, reset, { passive: true }))
    return () => {
      if (timer) window.clearTimeout(timer)
      events.forEach((event) => window.removeEventListener(event, reset))
    }
  }, [delay, enabled])
}
