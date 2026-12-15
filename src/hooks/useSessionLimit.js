import { useEffect, useMemo, useRef, useState } from 'react'

/**
 * Cronômetro de sessão para o "hora de descansar".
 * Só conta enquanto a aba está visível. O tempo é reiniciado ao liberar.
 */
export function useSessionLimit(minutes) {
  const [expired, setExpired] = useState(false)
  const startRef = useRef(Date.now())
  const accumulatedRef = useRef(0)

  useEffect(() => {
    setExpired(false)
    startRef.current = Date.now()
    accumulatedRef.current = 0
    if (!minutes || minutes <= 0) return undefined

    const interval = window.setInterval(() => {
      const elapsed = accumulatedRef.current + (Date.now() - startRef.current)
      if (elapsed >= minutes * 60_000) setExpired(true)
    }, 10_000)

    const onVisibility = () => {
      if (document.hidden) {
        accumulatedRef.current += Date.now() - startRef.current
      } else {
        startRef.current = Date.now()
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [minutes])

  const release = () => {
    startRef.current = Date.now()
    accumulatedRef.current = 0
    setExpired(false)
  }

  const remainingMinutes = useMemo(() => {
    if (!minutes) return null
    const elapsed = accumulatedRef.current + (Date.now() - startRef.current)
    return Math.max(0, Math.ceil((minutes * 60_000 - elapsed) / 60_000))
  }, [minutes, expired])

  return { expired, release, remainingMinutes }
}
