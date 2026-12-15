import { describe, expect, it } from 'vitest'
import {
  TOTAL_RIDDLE_ROUNDS,
  TOTAL_SENTENCE_ROUNDS,
  buildRiddleRounds,
  buildSentenceRounds,
  isSentenceComplete,
  nextToken,
  sentenceText,
} from './readingGame.js'
import { seededRandom } from '../../test-utils/random.js'

describe('mundo da leitura: montar frases', () => {
  it('sorteia frases diferentes e embaralha todas as palavras', () => {
    const rounds = buildSentenceRounds(TOTAL_SENTENCE_ROUNDS, seededRandom(31))
    expect(rounds).toHaveLength(TOTAL_SENTENCE_ROUNDS)
    expect(new Set(rounds.map((round) => round.sentence.id)).size).toBe(TOTAL_SENTENCE_ROUNDS)

    for (const round of rounds) {
      expect(round.tokens).toHaveLength(round.sentence.words.length)
      expect(round.tokens.map((token) => token.word).sort()).toEqual(
        [...round.sentence.words].sort(),
      )
      expect(new Set(round.tokens.map((token) => token.id)).size).toBe(round.tokens.length)
      expect(round.tokens.map((token) => token.position).sort((a, b) => a - b)).toEqual(
        round.sentence.words.map((_, index) => index),
      )
    }
  })

  it('monta o texto da frase com ponto final', () => {
    const [round] = buildSentenceRounds(1, seededRandom(37))
    expect(sentenceText(round.sentence)).toBe(`${round.sentence.words.join(' ')}.`)
  })

  it('sabe qual é a próxima palavra e quando a frase terminou', () => {
    const [round] = buildSentenceRounds(1, seededRandom(41))
    const expected = round.tokens.find((token) => token.position === 0)
    expect(nextToken(round, 0)).toEqual(expected)
    expect(isSentenceComplete(round, round.sentence.words.length - 1)).toBe(false)
    expect(isSentenceComplete(round, round.sentence.words.length)).toBe(true)
  })
})

describe('mundo da leitura: leia e adivinhe', () => {
  it('sorteia pistas diferentes com três opções e a resposta certa', () => {
    const rounds = buildRiddleRounds(TOTAL_RIDDLE_ROUNDS, seededRandom(43))
    expect(rounds).toHaveLength(TOTAL_RIDDLE_ROUNDS)
    expect(new Set(rounds.map((round) => round.riddle.id)).size).toBe(TOTAL_RIDDLE_ROUNDS)

    for (const round of rounds) {
      expect(round.options).toHaveLength(3)
      expect(new Set(round.options.map((option) => option.id)).size).toBe(3)
      expect(round.options.some((option) => option.id === round.riddle.answerId)).toBe(true)
      expect(['o', 'a']).toContain(round.riddle.answerArticle)
      expect(round.speech).toContain(round.riddle.clue)
    }
  })
})
