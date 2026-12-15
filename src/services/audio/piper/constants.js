/**
 * Voz neural opcional do Mundinho: Cadu, do Piper.
 *
 * O modelo é baixado só quando a família pede, na área dos pais, e fica no
 * Cache Storage. O texto nunca é enviado para a internet: a síntese acontece
 * dentro deste aparelho. O motor WASM acompanha o app e só é buscado quando a
 * voz é usada (depois o service worker mantém tudo disponível offline).
 */

export const PIPER_VOICE_ID = 'piper:pt_BR-cadu-medium'
export const PIPER_VOICE_LABEL = 'Cadu · voz neural Piper'
export const PIPER_MODEL_CACHE = 'mundinho-voz-cadu-v1'

export const PIPER_MODEL_URL =
  'https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/cadu/medium/pt_BR-cadu-medium.onnx'
export const PIPER_MODEL_BYTES = 63_221_984

/** O que a família baixa ao ativar o Cadu (só o modelo; o motor vem no app). */
export const PIPER_TOTAL_BYTES = PIPER_MODEL_BYTES

export const PIPER_RATE_MIN = 0.6
export const PIPER_RATE_MAX = 1.6

export function isPiperVoice(value) {
  return value === PIPER_VOICE_ID
}

/** O Piper usa `length_scale`: maior = fala mais devagar. */
export function piperLengthScale(rate) {
  const value = Number(rate)
  const safe = Number.isFinite(value) ? Math.min(PIPER_RATE_MAX, Math.max(PIPER_RATE_MIN, value)) : 1
  return 1 / safe
}

export function formatBytes(bytes, { approximate = false } = {}) {
  const value = Number(bytes)
  if (!Number.isFinite(value) || value <= 0) return approximate ? '≈ 0 MB' : '0 MB'
  const mb = value / 1_000_000
  const rounded = mb >= 10 ? Math.round(mb) : Math.round(mb * 10) / 10
  return `${approximate ? '≈ ' : ''}${rounded} MB`
}
