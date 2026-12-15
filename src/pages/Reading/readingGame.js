import { RIDDLES, SENTENCES } from '../../data/reading.js'
import { shuffle } from '../../utils/random.js'

export const TOTAL_SENTENCE_ROUNDS = 3
export const TOTAL_RIDDLE_ROUNDS = 4

export function sentenceText(sentence) {
  if (!sentence || !Array.isArray(sentence.words) || sentence.words.length === 0) return ''
  return `${sentence.words.join(' ')}.`
}

/** Prepara as palavras embaralhadas de uma frase, com posição e id únicos. */
export function buildSentenceRound(sentence, index = 0, random = Math.random) {
  const words = Array.isArray(sentence?.words) ? sentence.words : []
  const tokens = shuffle(
    words.map((word, position) => ({
      id: `${sentence.id}-${position}`,
      word,
      position,
    })),
    random,
  )

  return {
    id: `frase-${index}-${sentence.id}`,
    sentence,
    tokens,
    text: sentenceText(sentence),
    prompt: 'Monte a frase',
    speech: `${sentenceText(sentence)} Monte a frase, palavra por palavra!`,
  }
}

/** Sorteia frases diferentes para a partida inteira. */
export function buildSentenceRounds(count = TOTAL_SENTENCE_ROUNDS, random = Math.random) {
  const total = Math.max(1, Math.min(count, SENTENCES.length))
  return shuffle(SENTENCES, random)
    .slice(0, total)
    .map((sentence, index) => buildSentenceRound(sentence, index, random))
}

export function buildRiddleRound(riddle, index = 0, random = Math.random) {
  return {
    id: `adivinha-${index}-${riddle.id}`,
    riddle,
    options: shuffle(riddle.options, random),
    prompt: 'Leia a pista e adivinhe: quem sou eu?',
    speech: `${riddle.clue} Quem sou eu?`,
  }
}

/** Sorteia pistas diferentes para a partida inteira. */
export function buildRiddleRounds(count = TOTAL_RIDDLE_ROUNDS, random = Math.random) {
  const total = Math.max(1, Math.min(count, RIDDLES.length))
  return shuffle(RIDDLES, random)
    .slice(0, total)
    .map((riddle, index) => buildRiddleRound(riddle, index, random))
}

export function isSentenceComplete(round, placedCount) {
  return Boolean(round) && placedCount >= round.sentence.words.length
}

export function nextToken(round, placedCount) {
  if (!round || !Array.isArray(round.tokens)) return null
  return round.tokens.find((token) => token.position === placedCount) ?? null
}
