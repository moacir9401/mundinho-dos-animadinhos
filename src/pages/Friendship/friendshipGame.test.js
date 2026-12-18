import { describe, expect, it } from 'vitest'
import {
  FRIENDSHIP_RULES,
  FRIENDSHIP_SCENARIOS,
  buildFriendshipRounds,
} from './friendshipGame.js'
import { seededRandom } from '../../test-utils/random.js'

describe('o que é certo?', () => {
  it('embaralha todos os cenários sem perder nenhum', () => {
    const rounds = buildFriendshipRounds(seededRandom(31))
    expect(rounds).toHaveLength(FRIENDSHIP_SCENARIOS.length)
    expect(rounds.map((round) => round.answerId).sort()).toEqual(
      FRIENDSHIP_SCENARIOS.map((scenario) => scenario.answerId).sort(),
    )
  })

  it('mantém a resposta certa entre as duas opções', () => {
    const rounds = buildFriendshipRounds(seededRandom(37))

    for (const round of rounds) {
      expect(round.options).toHaveLength(2)
      expect(round.options.some((option) => option.id === round.correctId)).toBe(true)
      expect(new Set(round.options.map((option) => option.id)).size).toBe(2)
      expect(round.correctId).toBe(round.answerId)
    }
  })

  it('nunca premia uma atitude agressiva', () => {
    const aggressive = ['empurrar', 'puxar', 'derrubar', 'interromper', 'rir', 'zoar', 'emburrar']
    for (const round of FRIENDSHIP_SCENARIOS) {
      expect(aggressive).not.toContain(round.answerId)
    }
  })
})

describe('combinados da turma', () => {
  it('tem combinados únicos e com fala', () => {
    expect(FRIENDSHIP_RULES.length).toBeGreaterThanOrEqual(4)
    expect(new Set(FRIENDSHIP_RULES.map((rule) => rule.id)).size).toBe(FRIENDSHIP_RULES.length)
    expect(FRIENDSHIP_RULES.every((rule) => rule.speech.length > 0)).toBe(true)
  })
})
