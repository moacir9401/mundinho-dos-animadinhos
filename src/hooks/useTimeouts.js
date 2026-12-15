import { useCallback, useEffect, useRef } from 'react'

/** Timeouts seguros: cancela tudo ao desmontar a tela. */
export function useTimeouts() {
  const timers = useRef(new Set())

  useEffect(
    () => () => {
      timers.current.forEach((timer) => window.clearTimeout(timer))
      timers.current.clear()
    },
    [],
  )

  const later = useCallback((callback, delay = 0) => {
    const timer = window.setTimeout(() => {
      timers.current.delete(timer)
      callback()
    }, delay)
    timers.current.add(timer)
    return timer
  }, [])

  const clearAll = useCallback(() => {
    timers.current.forEach((timer) => window.clearTimeout(timer))
    timers.current.clear()
  }, [])

  return { later, clearAll }
}
