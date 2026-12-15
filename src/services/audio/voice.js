/**
 * Regras puras de voz: preparo do texto e escolha da voz mais adequada.
 * Nada aqui depende do navegador, então estas regras podem ser testadas no Node.
 */

const PT_BR = /^pt-br$/i
const PT = /^pt(?:-|$)/i
const NATURAL = /natural|neural|premium|enhanced|wavenet|studio/i
const GOOGLE = /google/i
const PLEASANT_NAME =
  /\b(luciana|francisca|maria|ana|joana|helo[ií]sa|vit[oó]ria|thalita|th[aá]lia|marina|beatriz|camila|manuela|isabela|luiza|l[uú]cia)\b/i
const LOW_QUALITY = /espeak|festival|flite|pico|mbrola|robot/i

export function normalizeLang(lang) {
  return String(lang ?? '')
    .replace('_', '-')
    .trim()
    .toLowerCase()
}

/**
 * As vozes do Google em português (Brasil e Portugal) são femininas. Elas
 * costumam ser carregadas depois das vozes locais e precisam de internet.
 */
export function isGoogleFemaleVoice(voice) {
  if (!voice) return false
  return /^google\b/i.test(String(voice.name ?? '')) && PT.test(normalizeLang(voice.lang))
}

/**
 * Deixa a frase mais confortável para a síntese: sem emoji, com espaçamento
 * correto e com um ponto final para a voz descer com calma no fim.
 */
export function prepareSpeechText(text) {
  let clean = String(text ?? '')
    .replace(/\p{Extended_Pictographic}|\p{Emoji_Modifier}/gu, ' ')
    .replace(/[\uFE0F\u200D]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  if (!clean) return ''

  clean = clean
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/[,.;:!?](?=[\p{L}\p{N}])/gu, (punctuation, offset, value) => {
      const before = value[offset - 1] ?? ''
      const after = value[offset + 1] ?? ''
      // Não separa números decimais nem horários (1,5 / 10:30).
      if (/\d/.test(before) && /\d/.test(after)) return punctuation
      return `${punctuation} `
    })
    .replace(/([!?])\1+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()

  if (/[\p{L}\p{N}]$/u.test(clean)) clean += '.'
  return clean
}

/** Quanto maior, mais indicada para narrar em português do Brasil. */
export function voiceScore(voice) {
  if (!voice) return Number.NEGATIVE_INFINITY
  const lang = normalizeLang(voice.lang)
  if (!PT.test(lang)) return Number.NEGATIVE_INFINITY

  let score = PT_BR.test(lang) ? 1000 : 500
  if (voice.localService) score += 180
  if (NATURAL.test(voice.name)) score += 160
  if (GOOGLE.test(voice.name)) score += 120
  if (PLEASANT_NAME.test(voice.name)) score += 80
  if (LOW_QUALITY.test(voice.name)) score -= 300
  if (voice.default) score += 5
  return score
}

/**
 * Ordena apenas vozes em português. A voz escolhida pela família ganha sempre;
 * depois vêm as vozes locais e as de timbre mais natural.
 */
export function rankVoices(voices, selectedName = '') {
  if (!Array.isArray(voices)) return []

  const seen = new Set()
  const list = []
  for (const voice of voices) {
    if (!voice || typeof voice.name !== 'string' || !voice.name) continue
    if (voiceScore(voice) === Number.NEGATIVE_INFINITY) continue
    const key = `${voice.voiceURI || voice.name}|${voice.lang || ''}`
    if (seen.has(key)) continue
    seen.add(key)
    list.push(voice)
  }

  return list.sort((a, b) => {
    const aSelected = selectedName && a.name === selectedName ? 1 : 0
    const bSelected = selectedName && b.name === selectedName ? 1 : 0
    return (
      bSelected - aSelected ||
      voiceScore(b) - voiceScore(a) ||
      String(a.name).localeCompare(String(b.name), 'pt-BR')
    )
  })
}

export function pickBestVoice(voices, selectedName = '') {
  return rankVoices(voices, selectedName)[0] ?? null
}

/** Nome curto e amigável para o seletor da área dos pais. */
export function formatVoiceLabel(voice) {
  if (!voice) return ''
  const raw = String(voice.name || voice.voiceURI || 'Voz do aparelho')
  let clean = raw
    .replace(/^Microsoft\s+/i, '')
    .replace(/\s*[-–—]\s*Portuguese\s*\(Brazil\)\s*$/i, '')
    .replace(/\s*[-–—]\s*Português\s*\(Brasil\)\s*$/i, '')
    .replace(/\s*[-–—]\s*Portuguese\s*\(Portugal\)\s*$/i, '')
    .replace(/^Google portugu[eê]s do Brasil$/i, 'Google (Brasil)')
    .replace(/\s+Online\s*\(Natural\)/i, '')
    .replace(/\s*\((?:Natural|Neural)\)/i, '')
    .replace(/\s+/g, ' ')
    .trim()

  if (!clean) clean = raw
  const tags = []
  if (isGoogleFemaleVoice(voice)) tags.push('feminina')
  if (NATURAL.test(raw)) tags.push('natural')
  if (voice.localService === false) tags.push('online')
  return tags.length ? `${clean} · ${tags.join(' · ')}` : clean
}
