import { describe, expect, it } from 'vitest'
import {
  COMMAND_ITEMS,
  ROUTINES,
  buildCommandRounds,
  buildRoutineRounds,
  isCommandRoundComplete,
  isNextCommandStep,
  isNextRoutineStep,
  isRoutineComplete,
  nextCommandStep,
  nextRoutineStep,
} from './rotinaGame.js'
import { seededRandom } from '../../test-utils/random.js'

describe('minha rotina', () => {
  it('monta todas as rotinas com os passos embaralhados', () => {
    const rounds = buildRoutineRounds(seededRandom(73))
    expect(rounds).toHaveLength(ROUTINES.length)

    for (const round of rounds) {
      expect(round.steps.length).toBeGreaterThanOrEqual(4)
      expect(round.options).toHaveLength(round.steps.length)
      expect(new Set(round.options.map((step) => step.id)).size).toBe(round.steps.length)
      expect(new Set(round.steps.map((step) => step.id)).size).toBe(round.steps.length)
    }
  })

  it('indica o próximo passo e detecta a rotina completa', () => {
    const [round] = buildRoutineRounds(seededRandom(79))
    const [first, second] = round.steps

    expect(nextRoutineStep(round, 0).id).toBe(first.id)
    expect(isNextRoutineStep(round, 0, first.id)).toBe(true)
    expect(isNextRoutineStep(round, 0, second.id)).toBe(false)
    expect(isNextRoutineStep(round, 1, second.id)).toBe(true)
    expect(isRoutineComplete(round, round.steps.length - 1)).toBe(false)
    expect(isRoutineComplete(round, round.steps.length)).toBe(true)
    expect(nextRoutineStep(round, round.steps.length)).toBeNull()
  })
})

describe('ouça e faça', () => {
  it('monta instruções de um ou dois passos com tabuleiro embaralhado', () => {
    const rounds = buildCommandRounds(seededRandom(83))
    expect(rounds).toHaveLength(4)
    expect(rounds[0].steps).toHaveLength(1)
    expect(rounds.slice(1).every((round) => round.steps.length === 2)).toBe(true)

    for (const round of rounds) {
      expect(round.tiles).toHaveLength(4)
      expect(new Set(round.tiles.map((tile) => tile.id)).size).toBe(4)
      for (const step of round.steps) {
        expect(round.tiles.some((tile) => tile.id === step.id)).toBe(true)
        expect(round.instruction).toContain(step.command)
      }
      expect(round.speech).toContain('Escuta com atenção')
    }
  })

  it('confere a ordem dos passos e a conclusão da rodada', () => {
    const [, round] = buildCommandRounds(seededRandom(89))
    const [first, second] = round.steps
    const otherTile = round.tiles.find((tile) => tile.id !== first.id && tile.id !== second.id)

    expect(nextCommandStep(round, 0).id).toBe(first.id)
    expect(isNextCommandStep(round, 0, first.id)).toBe(true)
    expect(isNextCommandStep(round, 0, second.id)).toBe(false)
    expect(isNextCommandStep(round, 0, otherTile.id)).toBe(false)
    expect(isNextCommandStep(round, 1, second.id)).toBe(true)
    expect(isCommandRoundComplete(round, 1)).toBe(false)
    expect(isCommandRoundComplete(round, 2)).toBe(true)
    expect(nextCommandStep(round, 2)).toBeNull()
  })

  it('tem figuras e comandos únicos no catálogo', () => {
    expect(new Set(COMMAND_ITEMS.map((item) => item.id)).size).toBe(COMMAND_ITEMS.length)
    for (const item of COMMAND_ITEMS) {
      expect(item.command).toMatch(/^(na|no) /)
    }
  })
})
