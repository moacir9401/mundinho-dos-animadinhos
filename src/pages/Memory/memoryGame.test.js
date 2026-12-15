import { describe, expect, it } from 'vitest'
import { MEMORY_LEVELS, buildMemoryDeck } from './memoryGame.js'
import { seededRandom } from '../../test-utils/random.js'

describe('baralho da memória', () => {
  it('cria dois cartões para cada par em todos os níveis', () => {
    for (const level of MEMORY_LEVELS) {
      const deck = buildMemoryDeck(level.pairs, seededRandom(41 + level.id))
      expect(deck).toHaveLength(level.pairs * 2)
      expect(new Set(deck.map((card) => card.id)).size).toBe(deck.length)

      const counts = deck.reduce((accumulator, card) => {
        accumulator[card.animalId] = (accumulator[card.animalId] ?? 0) + 1
        return accumulator
      }, {})
      expect(Object.keys(counts)).toHaveLength(level.pairs)
      expect(Object.values(counts).every((count) => count === 2)).toBe(true)
    }
  })

  it('mantém o objeto do animal em cada cartão', () => {
    const deck = buildMemoryDeck(3, seededRandom(43))
    for (const card of deck) {
      expect(card.animal).toBeTruthy()
      expect(card.animal.id).toBe(card.animalId)
    }
  })
})
