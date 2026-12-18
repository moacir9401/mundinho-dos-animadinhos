import { describe, expect, it } from 'vitest'
import {
  BREATHING_CYCLES,
  BREATHING_PHASES,
  CALM_SCENARIOS,
  FEELINGS,
  FEELING_PROMPTS,
  buildCalmScenarioRounds,
  buildFeelingRounds,
} from './calmGame.js'
import { seededRandom } from '../../test-utils/random.js'

describe('rostinhos', () => {
  it('tem sentimentos únicos e cenas com a resposta certa', () => {
    expect(new Set(FEELINGS.map((feeling) => feeling.id)).size).toBe(FEELINGS.length)

    const rounds = buildFeelingRounds(seededRandom(67))
    expect(rounds).toHaveLength(FEELING_PROMPTS.length)

    for (const round of rounds) {
      expect(round.options).toHaveLength(3)
      expect(round.options.some((option) => option.id === round.correctId)).toBe(true)
      expect(new Set(round.options.map((option) => option.id)).size).toBe(3)
      expect(FEELINGS.some((feeling) => feeling.id === round.answerId)).toBe(true)
      expect(round.successSpeech.length).toBeGreaterThan(0)
    }
  })
})

describe('quando fico agitado', () => {
  it('monta cenas com duas escolhas e a atitude calma como certa', () => {
    const rounds = buildCalmScenarioRounds(seededRandom(71))
    expect(rounds).toHaveLength(CALM_SCENARIOS.length)

    for (const round of rounds) {
      expect(round.options).toHaveLength(2)
      expect(round.options.some((option) => option.id === round.correctId)).toBe(true)
      expect(new Set(round.options.map((option) => option.id)).size).toBe(2)
      expect(round.hintMessage.length).toBeGreaterThan(0)
    }
  })
})

describe('respire com o Coala', () => {
  it('tem três respirações com inspiração e expiração cronometradas', () => {
    expect(BREATHING_CYCLES).toBe(3)
    expect(BREATHING_PHASES.in.durationMs).toBeGreaterThan(0)
    expect(BREATHING_PHASES.out.durationMs).toBeGreaterThan(0)
    expect(BREATHING_PHASES.in.text).toContain('Inspira')
    expect(BREATHING_PHASES.out.text).toContain('Expira')
  })
})
