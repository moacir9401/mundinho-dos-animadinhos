import { describe, expect, it } from 'vitest'
import {
  BODY_PARTS,
  BODY_SPACE_SCENARIOS,
  buildBodyQuizRounds,
  buildBodySpaceRounds,
} from './corpoGame.js'
import { seededRandom } from '../../test-utils/random.js'

describe('partes do corpo', () => {
  it('tem partes únicas e com posições dentro da figura', () => {
    const ids = BODY_PARTS.map((part) => part.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(BODY_PARTS.length).toBeGreaterThanOrEqual(8)

    for (const part of BODY_PARTS) {
      expect(part.label.length).toBeGreaterThan(0)
      expect(part.question.toLowerCase()).toContain('onde')
      const { left, top, width, height } = part.hotspot
      expect(left).toBeGreaterThanOrEqual(0)
      expect(top).toBeGreaterThanOrEqual(0)
      expect(left + width).toBeLessThanOrEqual(100)
      expect(top + height).toBeLessThanOrEqual(100)
    }
  })

  it('sorteia rodadas do quiz sem repetir a parte na mesma brincadeira', () => {
    const rounds = buildBodyQuizRounds(seededRandom(23))
    expect(rounds).toHaveLength(6)
    expect(new Set(rounds.map((round) => round.partId)).size).toBe(rounds.length)
    for (const round of rounds) {
      expect(BODY_PARTS.some((part) => part.id === round.partId)).toBe(true)
      expect(round.speech.toLowerCase()).toContain(round.label.toLowerCase())
    }
  })
})

describe('meu espacinho', () => {
  it('monta cenas com duas atitudes e a resposta certa presente', () => {
    const rounds = buildBodySpaceRounds(seededRandom(29))
    expect(rounds).toHaveLength(BODY_SPACE_SCENARIOS.length)

    for (const round of rounds) {
      expect(round.options).toHaveLength(2)
      expect(round.options.some((option) => option.id === round.correctId)).toBe(true)
      expect(new Set(round.options.map((option) => option.id)).size).toBe(2)
    }
  })
})
