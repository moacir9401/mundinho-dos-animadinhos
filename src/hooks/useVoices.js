import { useEffect, useRef, useState } from 'react'
import { audioService } from '../services/audio/audioService.js'

// O Chrome costuma carregar as vozes do Google (online) depois das locais e,
// em alguns aparelhos, não dispara `voiceschanged` de novo. Algumas verificações
// extras fazem essas vozes aparecerem assim que o navegador as oferece.
const VOICE_POLL_MS = 500
const VOICE_POLL_ATTEMPTS = 60

function voiceSignature(voices) {
  return voices
    .map((voice) => `${voice.voiceURI || voice.name}|${voice.name}|${voice.lang}|${voice.localService}`)
    .join('::')
}

/**
 * Mantém a lista de vozes em português atualizada. Em alguns navegadores a
 * lista só chega depois do evento `voiceschanged`; a área dos pais acompanha.
 */
export function useVoices() {
  const [voices, setVoices] = useState(() => audioService.getVoiceChoices())
  const [automaticLabel, setAutomaticLabel] = useState(() => audioService.getAutomaticVoiceLabel())
  const signatureRef = useRef('')

  useEffect(() => {
    let stopped = false
    let attempts = 0
    let timer = null

    const refresh = () => {
      if (stopped) return
      audioService.loadVoices()
      const next = audioService.getVoiceChoices()
      const signature = voiceSignature(next)
      if (signature === signatureRef.current) return
      signatureRef.current = signature
      setVoices(next)
      setAutomaticLabel(audioService.getAutomaticVoiceLabel())
    }

    refresh()

    const synth = typeof window !== 'undefined' ? window.speechSynthesis : null
    synth?.addEventListener?.('voiceschanged', refresh)

    timer = window.setInterval(() => {
      attempts += 1
      refresh()
      if (attempts >= VOICE_POLL_ATTEMPTS) {
        window.clearInterval(timer)
        timer = null
      }
    }, VOICE_POLL_MS)

    const onGesture = () => refresh()
    const onVisibility = () => {
      if (!document.hidden) refresh()
    }

    window.addEventListener('focus', refresh)
    window.addEventListener('pointerdown', onGesture, { passive: true })
    window.addEventListener('keydown', onGesture)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      stopped = true
      if (timer !== null) window.clearInterval(timer)
      synth?.removeEventListener?.('voiceschanged', refresh)
      window.removeEventListener('focus', refresh)
      window.removeEventListener('pointerdown', onGesture)
      window.removeEventListener('keydown', onGesture)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return { voices, automaticLabel }
}
