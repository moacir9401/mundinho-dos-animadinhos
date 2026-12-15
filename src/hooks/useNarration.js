import { useEffect } from 'react'
import { audioService } from '../services/audio/audioService.js'
import { useApp } from '../app/AppProvider.jsx'

/**
 * Hook de narração automática.
 * Fala quando o texto muda (e quando `enabled`), cancelando a fala anterior.
 */
export function useNarration(text, { delay = 420, enabled = true, interrupt = true, rate = 1 } = {}) {
  const { settings } = useApp()
  useEffect(() => {
    if (!enabled || !text || !settings.voice) return undefined
    const timer = window.setTimeout(() => {
      audioService.speak(text, { interrupt, rate })
    }, delay)
    return () => window.clearTimeout(timer)
  }, [text, enabled, delay, interrupt, rate, settings.voice])
}

export function useSpeak() {
  return (text, options) => audioService.speak(text, options)
}
