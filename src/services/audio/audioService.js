/**
 * Serviço central de áudio.
 * - Fala em pt-BR com a Web Speech API (se disponível).
 * - Efeitos e instrumentos sintetizados com WebAudio (sem arquivos externos).
 * - Arquivos locais opcionais podem ser reproduzidos por `playAudioFile`.
 * - Nunca propaga erros: navegador sem suporte apenas fica em silêncio.
 */

import { clamp } from '../../utils/format.js'
import { frequencyForNote } from '../../data/music.js'
import {
  formatVoiceLabel,
  pickBestVoice,
  prepareSpeechText,
  rankVoices,
} from './voice.js'
import { isPiperVoice } from './piper/constants.js'
import { piperEngine } from './piper/piperEngine.js'

// Uma cadência levemente mais calma e um tom sem exagero deixam a narração
// mais acolhedora e menos robótica, mesmo com as vozes locais do sistema.
const SPEECH_RATE_FACTOR = 0.96
const SPEECH_PITCH = 1

class AudioService {
  constructor() {
    this.settings = {
      sound: true,
      voice: true,
      music: false,
      voiceRate: 1,
      voiceName: '',
    }
    this.ctx = null
    this.master = null
    this.voices = []
    this.unlocked = false
    this.currentAudio = null
    this.melodyTimers = []
    this.musicTimer = null
    this.musicStep = 0
    this.noiseBuffer = null
    this.onVisibilityChange = null
    this.speechToken = 0
    this.speechAudio = null
    this.speechUrl = null

    if (typeof window !== 'undefined') {
      this.loadVoices()
      if (window.speechSynthesis) {
        window.speechSynthesis.addEventListener?.('voiceschanged', () => this.loadVoices())
      }
      if (typeof document !== 'undefined') {
        this.onVisibilityChange = () => {
          if (document.hidden) {
            this.stopBackgroundMusic()
            this.stopMelody()
            this.stopSpeech()
          } else if (this.settings.music && this.settings.sound) {
            this.startBackgroundMusic()
          }
        }
        document.addEventListener('visibilitychange', this.onVisibilityChange)
      }
    }
  }

  get speechSupported() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window
  }

  get soundSupported() {
    if (typeof window === 'undefined') return false
    return Boolean(window.AudioContext || window.webkitAudioContext)
  }

  loadVoices() {
    try {
      this.voices = window.speechSynthesis?.getVoices?.() ?? []
    } catch {
      this.voices = []
    }
  }

  pickVoice() {
    if (!this.voices.length) this.loadVoices()
    if (!this.voices.length) return null
    return pickBestVoice(this.voices, this.settings.voiceName)
  }

  /** Vozes em português disponíveis, da mais indicada para a menos indicada. */
  getVoiceChoices() {
    if (!this.voices.length) this.loadVoices()
    return rankVoices(this.voices)
  }

  /** Voz que o app usaria sem uma escolha manual da família. */
  getAutomaticVoice() {
    if (!this.voices.length) this.loadVoices()
    return pickBestVoice(this.voices)
  }

  getAutomaticVoiceLabel() {
    return formatVoiceLabel(this.getAutomaticVoice())
  }

  setSettings(next = {}) {
    const previous = this.settings
    this.settings = { ...previous, ...next }
    const voiceChanged =
      Object.prototype.hasOwnProperty.call(next, 'voiceName') && next.voiceName !== previous.voiceName
    const rateChanged =
      Object.prototype.hasOwnProperty.call(next, 'voiceRate') && next.voiceRate !== previous.voiceRate
    if (!this.settings.voice || voiceChanged || rateChanged) this.stopSpeech()
    if (!this.settings.sound || !this.settings.music) this.stopBackgroundMusic()
    if (this.settings.sound && this.settings.music && this.unlocked && (next.music === true || next.sound === true)) {
      this.startBackgroundMusic()
    }
    // A voz neural é carregada em segundo plano para a primeira frase do
    // Samuel não esperar o modelo. Se ainda não foi baixada, não faz nada.
    if (
      typeof window !== 'undefined' &&
      this.settings.voice &&
      isPiperVoice(this.settings.voiceName)
    ) {
      window.setTimeout(() => piperEngine.preload().catch(() => {}), 600)
    }
    return this.settings
  }

  /** Deve ser chamado em um gesto do usuário (clique/toque). */
  unlock() {
    this.unlocked = true
    this.ensureContext()
    if (this.settings.music && this.settings.sound) this.startBackgroundMusic()
  }

  ensureContext() {
    if (!this.soundSupported) return null
    try {
      if (!this.ctx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext
        this.ctx = new AudioContextClass()
        this.master = this.ctx.createGain()
        this.master.gain.value = 0.5
        this.master.connect(this.ctx.destination)
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {})
      }
      return this.ctx
    } catch {
      return null
    }
  }

  /* ---------------------------------- FALA --------------------------------- */

  speak(text, options = {}) {
    if (!this.settings.voice || !text) return false
    const clean = prepareSpeechText(text)
    if (!clean) return false

    // O Cadu é sintetizado no aparelho. Se o modelo ainda não estiver
    // disponível, a voz do sistema assume para a brincadeira não parar.
    if (isPiperVoice(this.settings.voiceName) && piperEngine.canSpeak()) {
      return this.speakWithPiper(clean, options)
    }
    return this.speakWithSystem(clean, options)
  }

  speakWithSystem(clean, options = {}) {
    if (!this.speechSupported) return false
    const { interrupt = true, rate = 1, pitch = SPEECH_PITCH, onEnd } = options
    try {
      const synth = window.speechSynthesis
      if (interrupt) synth.cancel()
      const utterance = new SpeechSynthesisUtterance(clean)
      utterance.lang = 'pt-BR'
      utterance.rate = clamp(this.settings.voiceRate * rate * SPEECH_RATE_FACTOR, 0.6, 1.5)
      utterance.pitch = clamp(pitch, 0.6, 1.8)
      utterance.volume = 1
      const voice = this.pickVoice()
      if (voice) {
        utterance.voice = voice
        utterance.lang = voice.lang || 'pt-BR'
      }
      if (onEnd) utterance.onend = onEnd
      utterance.onerror = () => {
        /* silêncio elegante */
      }
      synth.speak(utterance)
      return true
    } catch {
      return false
    }
  }

  speakWithPiper(clean, options = {}) {
    const { interrupt = true, rate = 1, onEnd } = options
    if (interrupt) this.stopSpeech()
    const token = ++this.speechToken
    const piperRate = clamp(this.settings.voiceRate * rate, 0.6, 1.6)

    piperEngine
      .speak(clean, piperRate)
      .then((blob) => {
        if (token !== this.speechToken || !this.settings.voice) return
        const played = this.playSpeechBlob(blob, {
          onEnd,
          onError: () => {
            // Se o navegador recusar o áudio (por exemplo, antes do primeiro
            // toque), a voz do aparelho cobre a frase.
            if (token === this.speechToken && this.settings.voice) {
              this.speakWithSystem(clean, { interrupt: false, rate, onEnd })
            }
          },
        })
        if (!played) this.speakWithSystem(clean, { interrupt: false, rate, onEnd })
      })
      .catch((error) => {
        if (token !== this.speechToken) return
        if (error?.code === 'CANCELLED') return
        // Se o worker falhar em uma frase, a voz do aparelho cobre o momento.
        this.speakWithSystem(clean, { interrupt: false, rate, onEnd })
      })
    return true
  }

  playSpeechBlob(blob, { onEnd, onError } = {}) {
    if (typeof window === 'undefined' || !blob) return false
    try {
      this.stopSpeechAudio()
      const url = URL.createObjectURL(blob)
      const audio = new window.Audio(url)
      audio.volume = 1
      audio.preload = 'auto'
      let cleaned = false
      const cleanup = () => {
        if (cleaned) return
        cleaned = true
        if (this.speechAudio === audio) {
          this.speechAudio = null
          this.speechUrl = null
        }
        URL.revokeObjectURL(url)
      }
      const finish = (callback) => {
        if (cleaned) return
        cleanup()
        callback?.()
      }
      audio.onended = () => finish(onEnd)
      audio.onerror = () => finish(onError)
      this.speechAudio = audio
      this.speechUrl = url
      const playPromise = audio.play()
      if (playPromise?.catch) playPromise.catch(() => finish(onError))
      return true
    } catch {
      return false
    }
  }

  stopSpeechAudio() {
    if (this.speechAudio) {
      try {
        this.speechAudio.pause()
        this.speechAudio.currentTime = 0
      } catch {
        /* ignora */
      }
      this.speechAudio = null
    }
    if (this.speechUrl) {
      try {
        URL.revokeObjectURL(this.speechUrl)
      } catch {
        /* ignora */
      }
      this.speechUrl = null
    }
  }

  stopSpeech() {
    this.speechToken += 1
    piperEngine.cancel()
    this.stopSpeechAudio()
    try {
      window.speechSynthesis?.cancel()
    } catch {
      /* ignora */
    }
  }

  /* -------------------------------- EFEITOS -------------------------------- */

  tone(frequency, { duration = 0.16, type = 'sine', volume = 0.16, delay = 0, attack = 0.01 } = {}) {
    if (!this.settings.sound) return
    const ctx = this.ensureContext()
    if (!ctx || !this.master) return
    try {
      const start = ctx.currentTime + delay
      const oscillator = ctx.createOscillator()
      const gain = ctx.createGain()
      oscillator.type = type
      oscillator.frequency.setValueAtTime(frequency, start)
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), start + attack)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
      oscillator.connect(gain)
      gain.connect(this.master)
      oscillator.start(start)
      oscillator.stop(start + duration + 0.03)
    } catch {
      /* áudio indisponível */
    }
  }

  sequence(notes, { step = 0.12, duration = 0.18, type = 'sine', volume = 0.14 } = {}) {
    notes.forEach((note, index) => {
      if (!note) return
      const frequency = typeof note === 'number' ? note : frequencyForNote(note)
      this.tone(frequency, { duration, type, volume, delay: index * step })
    })
  }

  playSfx(name) {
    if (!this.settings.sound) return
    switch (name) {
      case 'tap':
        this.tone(620, { duration: 0.08, type: 'sine', volume: 0.08 })
        break
      case 'pop':
        this.tone(880, { duration: 0.09, type: 'triangle', volume: 0.1 })
        break
      case 'success':
        this.sequence(['C5', 'E5', 'G5', 'C6'], { step: 0.08, duration: 0.22, type: 'triangle', volume: 0.13 })
        break
      case 'wrong':
        this.tone(330, { duration: 0.13, type: 'sine', volume: 0.09 })
        this.tone(294, { duration: 0.18, type: 'sine', volume: 0.08, delay: 0.12 })
        break
      case 'star':
        this.sequence(['C6', 'E6', 'G5'], { step: 0.09, duration: 0.2, type: 'sine', volume: 0.1 })
        break
      case 'flip':
        this.tone(520, { duration: 0.06, type: 'triangle', volume: 0.06 })
        break
      case 'match':
        this.sequence(['E5', 'A5'], { step: 0.09, duration: 0.24, type: 'sine', volume: 0.11 })
        break
      case 'win':
        this.sequence(['C5', 'E5', 'G5', 'C6', 'E6', 'G5', 'C6'], {
          step: 0.1,
          duration: 0.28,
          type: 'triangle',
          volume: 0.12,
        })
        break
      case 'count':
        this.tone(740, { duration: 0.09, type: 'triangle', volume: 0.08 })
        break
      case 'swoosh':
        this.tone(440, { duration: 0.16, type: 'sine', volume: 0.05 })
        break
      case 'save':
        this.sequence(['G5', 'C6'], { step: 0.1, duration: 0.3, type: 'triangle', volume: 0.1 })
        break
      default:
        this.tone(600, { duration: 0.08, type: 'sine', volume: 0.06 })
    }
  }

  /* ------------------------------- INSTRUMENTOS ---------------------------- */

  playInstrument(instrumentId, note) {
    if (!this.settings.sound) return
    const frequency = typeof note === 'number' ? note : frequencyForNote(note)
    if (instrumentId === 'tambor') {
      this.drum()
      return
    }
    if (instrumentId === 'piano') {
      this.tone(frequency, { duration: 0.55, type: 'triangle', volume: 0.18 })
      this.tone(frequency * 2, { duration: 0.3, type: 'sine', volume: 0.04 })
      return
    }
    // xilofone
    this.tone(frequency, { duration: 0.42, type: 'sine', volume: 0.17 })
    this.tone(frequency * 3.01, { duration: 0.13, type: 'sine', volume: 0.035 })
  }

  drum() {
    if (!this.settings.sound) return
    const ctx = this.ensureContext()
    if (!ctx || !this.master) return
    try {
      if (!this.noiseBuffer) {
        const size = Math.floor(ctx.sampleRate * 0.25)
        const buffer = ctx.createBuffer(1, size, ctx.sampleRate)
        const data = buffer.getChannelData(0)
        for (let i = 0; i < size; i += 1) data[i] = Math.random() * 2 - 1
        this.noiseBuffer = buffer
      }
      const source = ctx.createBufferSource()
      source.buffer = this.noiseBuffer
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 420
      const gain = ctx.createGain()
      const start = ctx.currentTime
      gain.gain.setValueAtTime(0.35, start)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.32)
      source.connect(filter)
      filter.connect(gain)
      gain.connect(this.master)
      source.start(start)
      source.stop(start + 0.34)
      this.tone(120, { duration: 0.18, type: 'sine', volume: 0.2 })
    } catch {
      /* áudio indisponível */
    }
  }

  /* --------------------------------- MELODIAS ------------------------------ */

  playMelody(notes, { tempo = 340, instrument = 'xilofone', onNote, onEnd } = {}) {
    this.stopMelody()
    if (!this.settings.sound) {
      onEnd?.()
      return () => {}
    }
    this.ensureContext()
    notes.forEach((note, index) => {
      const timer = window.setTimeout(() => {
        if (note) this.playInstrument(instrument, note)
        onNote?.(index, note)
      }, index * tempo)
      this.melodyTimers.push(timer)
    })
    const endTimer = window.setTimeout(
      () => {
        this.melodyTimers = []
        onEnd?.()
      },
      notes.length * tempo,
    )
    this.melodyTimers.push(endTimer)
    return () => this.stopMelody()
  }

  stopMelody() {
    if (typeof window === 'undefined') return
    this.melodyTimers.forEach((timer) => window.clearTimeout(timer))
    this.melodyTimers = []
  }

  /* ----------------------------- MÚSICA DE FUNDO --------------------------- */

  startBackgroundMusic() {
    if (typeof window === 'undefined') return
    if (!this.settings.sound || !this.settings.music || this.musicTimer) return
    if (typeof document !== 'undefined' && document.hidden) return
    if (!this.ensureContext()) return
    const melody = ['C5', 'E5', 'G5', 'E5', 'A4', 'C5', 'E5', 'D5']
    const playStep = () => {
      if (!this.settings.music || !this.settings.sound) {
        this.stopBackgroundMusic()
        return
      }
      const note = melody[this.musicStep % melody.length]
      this.musicStep += 1
      try {
        this.tone(frequencyForNote(note), { duration: 1.1, type: 'sine', volume: 0.022 })
        if (this.musicStep % 8 === 1) {
          this.tone(frequencyForNote('C4'), { duration: 1.8, type: 'sine', volume: 0.014 })
        }
      } catch {
        /* ignora */
      }
      this.musicTimer = window.setTimeout(playStep, 1200)
    }
    playStep()
  }

  stopBackgroundMusic() {
    if (typeof window === 'undefined') return
    if (this.musicTimer) window.clearTimeout(this.musicTimer)
    this.musicTimer = null
  }

  /* ------------------------------- ARQUIVOS -------------------------------- */

  playAudioFile(url, { onEnd, volume = 0.9 } = {}) {
    if (!url || typeof window === 'undefined') return false
    try {
      this.stopAudioFile()
      const audio = new window.Audio(url)
      audio.volume = volume
      audio.preload = 'auto'
      audio.onended = () => onEnd?.()
      audio.onerror = () => {
        this.currentAudio = null
        onEnd?.()
      }
      this.currentAudio = audio
      const playPromise = audio.play()
      if (playPromise?.catch) playPromise.catch(() => onEnd?.())
      return true
    } catch {
      return false
    }
  }

  stopAudioFile() {
    if (this.currentAudio) {
      try {
        this.currentAudio.pause()
        this.currentAudio.currentTime = 0
      } catch {
        /* ignora */
      }
      this.currentAudio = null
    }
  }

  stopAll() {
    this.stopSpeech()
    this.stopMelody()
    this.stopBackgroundMusic()
    this.stopAudioFile()
  }
}

export const audioService = new AudioService()
export default audioService
