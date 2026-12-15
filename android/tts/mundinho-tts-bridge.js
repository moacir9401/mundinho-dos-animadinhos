/**
 * Ponte de voz para o APK Android.
 *
 * O WebView do Android não oferece `speechSynthesis`; esta ponte usa o motor
 * de voz nativo do aparelho (Google TTS, Samsung TTS etc.) com a mesma
 * interface que o serviço de áudio do Mundinho já conhece.
 *
 * Este arquivo é embutido no HTML único durante `npm run android:prepare`.
 * No navegador comum ele não faz nada, porque `MundinhoNativeTTS` não existe.
 */
(function () {
  if (window.__mundinhoTtsInstalled) return
  const native = window.MundinhoNativeTTS
  if (!native) return

  const pending = new Map()
  let nextId = 0
  let cachedVoices = []
  let lastSignature = ''

  function emit(type) {
    const event = new Event(type)
    try {
      synth.dispatchEvent(event)
    } catch {
      /* ignora */
    }
    const handler = synth['on' + type]
    if (typeof handler === 'function') {
      try {
        handler.call(synth, event)
      } catch {
        /* ignora */
      }
    }
  }

  function emitUtterance(utterance, type) {
    let event
    try {
      event = new Event(type)
    } catch {
      event = { type }
    }
    try {
      utterance.dispatchEvent(event)
    } catch {
      /* ignora */
    }
    const handler = utterance['on' + type]
    if (typeof handler === 'function') {
      try {
        handler.call(utterance, event)
      } catch {
        /* ignora */
      }
    }
  }

  function readVoices() {
    try {
      const raw = JSON.parse(native.getVoices() || '[]')
      if (!Array.isArray(raw)) return []
      return raw
        .filter((voice) => voice && voice.name && voice.lang)
        .map((voice) => ({
          name: String(voice.name),
          lang: String(voice.lang),
          localService: Boolean(voice.localService),
          voiceURI: String(voice.voiceURI || voice.name),
          default: Boolean(voice.default),
        }))
    } catch {
      return []
    }
  }

  function refreshVoices(notify) {
    const next = readVoices()
    const signature = next
      .map((voice) => `${voice.voiceURI}|${voice.lang}|${voice.localService}`)
      .join('::')
    if (signature === lastSignature) return
    lastSignature = signature
    cachedVoices = next
    if (notify) emit('voiceschanged')
  }

  function finish(id, failed) {
    const utterance = pending.get(id)
    if (!utterance) return
    pending.delete(id)
    if (pending.size === 0) synth.speaking = false
    emitUtterance(utterance, failed ? 'error' : 'end')
  }

  class MundinhoUtterance extends EventTarget {
    constructor(text = '') {
      super()
      this.text = String(text)
      this.lang = 'pt-BR'
      this.voice = null
      this.volume = 1
      this.rate = 1
      this.pitch = 1
      this.onstart = null
      this.onend = null
      this.onerror = null
      this.onpause = null
      this.onresume = null
      this.onboundary = null
      this.onmark = null
    }
  }

  const synth = new EventTarget()
  synth.speaking = false
  synth.pending = false
  synth.paused = false
  synth.onvoiceschanged = null

  synth.getVoices = () => {
    refreshVoices(false)
    return cachedVoices.map((voice) => ({ ...voice }))
  }

  synth.speak = (utterance) => {
    if (!utterance || typeof utterance.text !== 'string') return
    const text = utterance.text.trim()
    if (!text) return
    const id = String(++nextId)
    pending.set(id, utterance)
    synth.speaking = true
    synth.pending = false
    emitUtterance(utterance, 'start')
    try {
      native.speak(
        id,
        text,
        utterance.lang || 'pt-BR',
        Number(utterance.rate) || 1,
        Number(utterance.pitch) || 1,
        utterance.voice && utterance.voice.voiceURI ? String(utterance.voice.voiceURI) : '',
        utterance.volume === undefined ? 1 : Number(utterance.volume),
      )
    } catch {
      finish(id, true)
    }
  }

  synth.cancel = () => {
    try {
      native.cancel()
    } catch {
      /* ignora */
    }
    for (const id of Array.from(pending.keys())) finish(id, true)
  }

  synth.pause = () => {
    if (!pending.size) return
    try {
      native.pause()
    } catch {
      /* ignora */
    }
    synth.paused = true
    emit('pause')
  }

  synth.resume = () => {
    if (!synth.paused) return
    try {
      native.resume()
    } catch {
      /* ignora */
    }
    synth.paused = false
    emit('resume')
  }

  window.__mundinhoSpeechFinish = (id, failed) => {
    finish(String(id), Boolean(failed))
  }

  // O motor de voz pode ficar pronto depois da página. Avisa a área dos pais
  // quando as vozes aparecerem, como o `voiceschanged` do navegador.
  refreshVoices(false)
  let attempts = 0
  const timer = window.setInterval(() => {
    attempts += 1
    refreshVoices(true)
    if (cachedVoices.length > 0 || attempts >= 60) window.clearInterval(timer)
  }, 500)
  if (cachedVoices.length > 0) {
    window.setTimeout(() => emit('voiceschanged'), 0)
  }

  try {
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      get: () => synth,
    })
  } catch {
    window.speechSynthesis = synth
  }
  window.SpeechSynthesisUtterance = MundinhoUtterance
  window.__mundinhoTtsInstalled = true
})()
