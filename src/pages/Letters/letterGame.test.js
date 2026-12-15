import { describe, expect, it } from 'vitest'
import { TOTAL_LETTER_ROUNDS, buildLetterRound, letterSpeech } from './letterGame.js'
import { seededRandom } from '../../test-utils/random.js'

describe('rodadas do mundo das letras', () => {
  it('gera quatro rodadas com três letras diferentes e a certa presente', () => {
    const random = seededRandom(17)
    for (let index = 0; index < TOTAL_LETTER_ROUNDS; index += 1) {
      const round = buildLetterRound(index, random)
      expect(round.options).toHaveLength(3)
      expect(round.options.some((letter) => letter.letter === round.targetId)).toBe(true)
      expect(new Set(round.options.map((letter) => letter.letter)).size).toBe(3)
      if (round.type === 'find-word') {
        expect(round.speech).toContain(round.target.word)
      } else {
        expect(round.speech).toContain(round.target.name)
      }
    }
  })

  it('alterna entre procurar a letra e descobrir a letra inicial', () => {
    const random = seededRandom(19)
    const types = Array.from({ length: TOTAL_LETTER_ROUNDS }, (_, index) => buildLetterRound(index, random).type)
    expect(types).toEqual(['find-letter', 'find-word', 'find-letter', 'find-word'])
  })

  it('monta a fala com a palavra e o nome da letra', () => {
    const round = buildLetterRound(0, seededRandom(23))
    expect(letterSpeech(round.target)).toBe(`${round.target.word}! Letra ${round.target.name}!`)
  })
})
