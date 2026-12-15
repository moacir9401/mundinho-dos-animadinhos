import { RHYMES, RIDDLES, SENTENCES, STORIES, WORD_MATCHES } from '../../data/reading.js'
import { shuffle } from '../../utils/random.js'

export const TOTAL_SENTENCE_ROUNDS = 3
export const TOTAL_RIDDLE_ROUNDS = 4
export const TOTAL_RHYME_ROUNDS = 5
export const TOTAL_WORD_ROUNDS = 5
export const TOTAL_STORY_ROUNDS = 2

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
    color: riddle.color,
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

export function buildRhymeRound(rhyme, index = 0, random = Math.random) {
  return {
    id: `rima-${index}-${rhyme.id}`,
    rhyme,
    color: rhyme.color,
    options: shuffle(rhyme.options, random),
    prompt: `Qual palavra rima com ${rhyme.word}?`,
    speech: `Leia a palavra ${rhyme.word}. Qual palavra rima com ${rhyme.word}?`,
  }
}

/** Sorteia palavras diferentes para as rimas da partida. */
export function buildRhymeRounds(count = TOTAL_RHYME_ROUNDS, random = Math.random) {
  const total = Math.max(1, Math.min(count, RHYMES.length))
  return shuffle(RHYMES, random)
    .slice(0, total)
    .map((rhyme, index) => buildRhymeRound(rhyme, index, random))
}

export function buildWordRound(match, index = 0, random = Math.random) {
  return {
    id: `palavra-${index}-${match.id}`,
    match,
    color: match.color,
    options: shuffle(match.options, random),
    prompt: 'Leia as palavras e escolha a que combina com a figura.',
    speech: 'Olhe a figura. Leia as palavras e escolha a que combina.',
  }
}

/** Sorteia figuras diferentes para a partida inteira. */
export function buildWordRounds(count = TOTAL_WORD_ROUNDS, random = Math.random) {
  const total = Math.max(1, Math.min(count, WORD_MATCHES.length))
  return shuffle(WORD_MATCHES, random)
    .slice(0, total)
    .map((match, index) => buildWordRound(match, index, random))
}

export function buildStoryRound(story, index = 0, random = Math.random) {
  return {
    id: `historia-${index}-${story.id}`,
    story,
    color: story.color,
    options: shuffle(story.question.options, random),
    prompt: 'Leia a historinha com calma.',
    speech: story.pages[0]?.text ?? '',
  }
}

/** Sorteia historinhas diferentes para a partida inteira. */
export function buildStoryRounds(count = TOTAL_STORY_ROUNDS, random = Math.random) {
  const total = Math.max(1, Math.min(count, STORIES.length))
  return shuffle(STORIES, random)
    .slice(0, total)
    .map((story, index) => buildStoryRound(story, index, random))
}

export function isSentenceComplete(round, placedCount) {
  return Boolean(round) && placedCount >= round.sentence.words.length
}

export function nextToken(round, placedCount) {
  if (!round || !Array.isArray(round.tokens)) return null
  return round.tokens.find((token) => token.position === placedCount) ?? null
}
