import { describe, expect, it } from 'vitest'
import { TOTAL_NUMBER_ROUNDS, buildNumberRound } from './numberGame.js'
import { seededRandom } from '../../test-utils/random.js'

describe('rodadas do mundo dos números', () => {
  it('gera cinco rodadas com três opções únicas contendo a resposta', () => {
    const random = seededRandom(13)
    for (let index = 0; index < TOTAL_NUMBER_ROUNDS; index += 1) {
      const round = buildNumberRound(index, random)
      expect(round.count).toBeGreaterThanOrEqual(1)
      expect(round.count).toBeLessThanOrEqual(10)
      expect(round.objects).toHaveLength(round.count)
      expect(round.options).toHaveLength(3)
      expect(new Set(round.options).size).toBe(3)
      expect(round.options).toContain(round.count)
      expect(round.options.every((option) => option >= 1 && option <= 10)).toBe(true)
    }
  })

  it('coloca os objetos em colunas adequadas à quantidade', () => {
    const random = seededRandom(2)
    for (let index = 0; index < TOTAL_NUMBER_ROUNDS; index += 1) {
      const round = buildNumberRound(index, random)
      if (round.count === 1) expect(round.columns).toBe(1)
      else if (round.count <= 3) expect(round.columns).toBe(round.count)
      else if (round.count <= 6) expect(round.columns).toBe(3)
      else expect(round.columns).toBe(5)
    }
  })
})
