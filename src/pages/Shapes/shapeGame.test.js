import { describe, expect, it } from 'vitest'
import { TOTAL_SHAPE_ROUNDS, buildFitRound, buildShapeRound } from './shapeGame.js'
import { seededRandom } from '../../test-utils/random.js'

describe('rodadas do mundo das formas', () => {
  it('gera cinco rodadas com três formas diferentes e a certa presente', () => {
    const random = seededRandom(29)
    for (let index = 0; index < TOTAL_SHAPE_ROUNDS; index += 1) {
      const round = buildShapeRound(index, random)
      expect(round.options).toHaveLength(3)
      expect(round.options.some((shape) => shape.id === round.targetId)).toBe(true)
      expect(new Set(round.options.map((shape) => shape.id)).size).toBe(3)
    }
  })

  it('alterna entre encontrar e achar a forma igual', () => {
    const random = seededRandom(31)
    const types = Array.from({ length: TOTAL_SHAPE_ROUNDS }, (_, index) => buildShapeRound(index, random).type)
    expect(types).toEqual(['find', 'match', 'find', 'match', 'find'])
  })
})

describe('encaixe de formas', () => {
  it('embaralha as mesmas quatro formas nos buracos e nas peças', () => {
    const round = buildFitRound(seededRandom(37))
    expect(round.slots).toHaveLength(4)
    expect(round.pieces).toHaveLength(4)
    expect(round.slots.map((shape) => shape.id).sort()).toEqual(
      round.pieces.map((shape) => shape.id).sort(),
    )
  })
})
