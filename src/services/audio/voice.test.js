import { describe, expect, it } from 'vitest'
import {
  formatVoiceLabel,
  isGoogleFemaleVoice,
  pickBestVoice,
  prepareSpeechText,
  rankVoices,
  voiceScore,
} from './voice.js'

const voices = [
  {
    name: 'Microsoft Daniel - Portuguese (Brazil)',
    lang: 'pt-BR',
    localService: true,
    default: true,
  },
  {
    name: 'Microsoft Maria - Portuguese (Brazil)',
    lang: 'pt-BR',
    localService: true,
  },
  {
    name: 'Microsoft Francisca Online (Natural) - Portuguese (Brazil)',
    lang: 'pt-BR',
    localService: false,
  },
  {
    name: 'Joana',
    lang: 'pt-PT',
    localService: true,
  },
  {
    name: 'English (United States)',
    lang: 'en-US',
    localService: true,
  },
]

describe('preparo do texto falado', () => {
  it('remove emoji, corrige espaços e fecha a frase com calma', () => {
    expect(prepareSpeechText('Oi, 😊 Samuel!!!   Tudo bem ?')).toBe('Oi, Samuel! Tudo bem?')
    expect(prepareSpeechText('Vamos brincar')).toBe('Vamos brincar.')
  })

  it('não inventa fala quando só existem emojis', () => {
    expect(prepareSpeechText('  🦕✨  ')).toBe('')
    expect(prepareSpeechText('')).toBe('')
    expect(prepareSpeechText(null)).toBe('')
  })

  it('preserva números decimais e horários', () => {
    expect(prepareSpeechText('São 10:30 e 1,5 kg')).toBe('São 10:30 e 1,5 kg.')
    expect(prepareSpeechText('Oi,Sr.João')).toBe('Oi, Sr. João.')
  })
})

describe('escolha da voz', () => {
  it('prefere português do Brasil e vozes locais com timbre acolhedor', () => {
    const ranked = rankVoices(voices)
    expect(ranked[0].name).toContain('Maria')
    expect(ranked.map((voice) => voice.lang)).not.toContain('en-US')
    expect(ranked.findIndex((voice) => voice.lang === 'pt-BR')).toBeLessThan(
      ranked.findIndex((voice) => voice.lang === 'pt-PT'),
    )
  })

  it('respeita a voz escolhida pela família, mesmo que outra tenha pontuação maior', () => {
    const chosen = 'Microsoft Daniel - Portuguese (Brazil)'
    expect(pickBestVoice(voices, chosen).name).toBe(chosen)
    expect(rankVoices(voices, chosen)[0].name).toBe(chosen)
  })

  it('recorre à melhor voz automática quando a escolhida sumiu do aparelho', () => {
    expect(pickBestVoice(voices, 'Voz que não existe').name).toContain('Maria')
  })

  it('devolve null quando não há nenhuma voz em português', () => {
    const onlyEnglish = voices.filter((voice) => voice.lang.startsWith('en'))
    expect(pickBestVoice(onlyEnglish)).toBeNull()
    expect(rankVoices(null)).toEqual([])
  })

  it('penaliza sintetizadores reconhecidamente robóticos', () => {
    const espeak = { name: 'eSpeak Portuguese (Brazil)', lang: 'pt-BR', localService: true }
    expect(voiceScore(espeak)).toBeLessThan(voiceScore(voices[1]))
  })
})

describe('rótulos de voz', () => {
  it('encurta nomes do sistema e indica voz natural ou online', () => {
    expect(formatVoiceLabel(voices[1])).toBe('Maria')
    expect(formatVoiceLabel(voices[2])).toBe('Francisca · natural · online')
  })

  it('traduz o nome do Google e tolera voz ausente', () => {
    expect(
      formatVoiceLabel({
        name: 'Google português do Brasil',
        lang: 'pt-BR',
        localService: false,
      }),
    ).toBe('Google (Brasil) · feminina · online')
    expect(formatVoiceLabel(null)).toBe('')
  })

  it('reconhece as vozes femininas do Google apenas em português', () => {
    const googleBr = {
      name: 'Google português do Brasil',
      lang: 'pt_BR',
      localService: false,
    }
    const googlePt = {
      name: 'Google português de Portugal',
      lang: 'pt-PT',
      localService: false,
    }
    const googleEnglish = {
      name: 'Google US English',
      lang: 'en-US',
      localService: false,
    }

    expect(isGoogleFemaleVoice(googleBr)).toBe(true)
    expect(isGoogleFemaleVoice(googlePt)).toBe(true)
    expect(isGoogleFemaleVoice(googleEnglish)).toBe(false)
    expect(isGoogleFemaleVoice(voices[1])).toBe(false)
    expect(isGoogleFemaleVoice(null)).toBe(false)
  })
})
