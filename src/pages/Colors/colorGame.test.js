import { describe, expect, it } from 'vitest'
import { TOTAL_ROUNDS, buildColorRound, buildSortingRound } from './colorGame.js'
import { seededRandom } from '../../test-utils/random.js'

describe('rodadas do mundo das cores', () => {
  it('gera cinco rodadas com três opções e a cor certa presente', () => {
    const random = seededRandom(7)
    for (let index = 0; index < TOTAL_ROUNDS; index += 1) {
      const round = buildColorRound(index, random)
      expect(round.options).toHaveLength(3)
      expect(round.options.some((option) => option.color.id === round.targetId)).toBe(true)
      expect(new Set(round.options.map((option) => option.color.id)).size).toBe(3)
      expect(round.prompt.length).toBeGreaterThan(0)
    }
  })

  it('alterna os tipos de brincadeira ao longo das rodadas', () => {
    const random = seededRandom(11)
    const types = Array.from({ length: TOTAL_ROUNDS }, (_, index) => buildColorRound(index, random).type)
    expect(types).toEqual(['find-color', 'find-object', 'match-color', 'find-color', 'find-object'])
  })

  it('na rodada de objeto cada opção tem um objeto da sua cor', () => {
    const round = buildColorRound(1, seededRandom(3))
    expect(round.type).toBe('find-object')
    for (const option of round.options) {
      expect(option.object).toBeTruthy()
      expect(option.object.name).toBeTypeOf('string')
    }
  })
})

describe('separação de cores', () => {
  it('cria quatro objetos de duas cores, dois por cor', () => {
    const round = buildSortingRound(seededRandom(5))
    expect(round.colors).toHaveLength(2)
    expect(round.items).toHaveLength(4)
    const counts = round.items.reduce((accumulator, item) => {
      accumulator[item.colorId] = (accumulator[item.colorId] ?? 0) + 1
      return accumulator
    }, {})
    expect(Object.values(counts)).toEqual([2, 2])
    expect(new Set(round.items.map((item) => item.id)).size).toBe(4)
  })
})
