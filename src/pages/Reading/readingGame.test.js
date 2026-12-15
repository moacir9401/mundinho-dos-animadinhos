import { describe, expect, it } from 'vitest'
import {
  TOTAL_RIDDLE_ROUNDS,
  TOTAL_RHYME_ROUNDS,
  TOTAL_SENTENCE_ROUNDS,
  TOTAL_STORY_ROUNDS,
  TOTAL_WORD_ROUNDS,
  buildRiddleRounds,
  buildRhymeRounds,
  buildSentenceRounds,
  buildStoryRounds,
  buildWordRounds,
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

describe('mundo da leitura: rimas divertidas', () => {
  it('sorteia palavras diferentes e três opções com uma rima certa', () => {
    const rounds = buildRhymeRounds(TOTAL_RHYME_ROUNDS, seededRandom(47))
    expect(rounds).toHaveLength(TOTAL_RHYME_ROUNDS)
    expect(new Set(rounds.map((round) => round.rhyme.id)).size).toBe(TOTAL_RHYME_ROUNDS)

    for (const round of rounds) {
      expect(round.options).toHaveLength(3)
      expect(new Set(round.options.map((option) => option.id)).size).toBe(3)
      expect(new Set(round.options.map((option) => option.label)).size).toBe(3)
      expect(round.options.some((option) => option.id === round.rhyme.answerId)).toBe(true)
      expect(round.speech).toContain(round.rhyme.word)
      expect(round.color).toBe(round.rhyme.color)
    }
  })
})

describe('mundo da leitura: ache a palavra', () => {
  it('sorteia figuras diferentes e a opção escrita igual à figura', () => {
    const rounds = buildWordRounds(TOTAL_WORD_ROUNDS, seededRandom(53))
    expect(rounds).toHaveLength(TOTAL_WORD_ROUNDS)
    expect(new Set(rounds.map((round) => round.match.id)).size).toBe(TOTAL_WORD_ROUNDS)

    for (const round of rounds) {
      expect(round.options).toHaveLength(3)
      expect(new Set(round.options.map((option) => option.id)).size).toBe(3)
      expect(round.options.some((option) => option.id === round.match.answerId)).toBe(true)
      const answer = round.options.find((option) => option.id === round.match.answerId)
      expect(answer.label).toBe(round.match.word)
      expect(round.speech).not.toContain(round.match.word)
    }
  })
})

describe('mundo da leitura: leia comigo', () => {
  it('sorteia historinhas diferentes com páginas e pergunta final', () => {
    const rounds = buildStoryRounds(TOTAL_STORY_ROUNDS, seededRandom(59))
    expect(rounds).toHaveLength(TOTAL_STORY_ROUNDS)
    expect(new Set(rounds.map((round) => round.story.id)).size).toBe(TOTAL_STORY_ROUNDS)

    for (const round of rounds) {
      const { story } = round
      expect(story.pages.length).toBeGreaterThanOrEqual(3)
      expect(story.pages.every((page) => page.text.trim().length > 0)).toBe(true)
      expect(round.speech).toBe(story.pages[0].text)
      expect(round.options).toHaveLength(3)
      expect(new Set(round.options.map((option) => option.id)).size).toBe(3)
      expect(round.options.some((option) => option.id === story.question.answerId)).toBe(true)
      expect(story.question.text.endsWith('?')).toBe(true)
    }
  })
})
