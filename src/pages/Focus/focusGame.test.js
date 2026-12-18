import { describe, expect, it } from 'vitest'
import {
  FOCUS_MATCH_SETS,
  FOCUS_SEARCH_ROUNDS,
  buildFocusMatchRounds,
  buildFocusSearchRounds,
  countFoundTargets,
  isSearchRoundComplete,
} from './focusGame.js'
import { seededRandom } from '../../test-utils/random.js'

describe('ache o igual', () => {
  it('cria uma rodada para cada conjunto de figuras', () => {
    const rounds = buildFocusMatchRounds(seededRandom(11))
    expect(rounds).toHaveLength(FOCUS_MATCH_SETS.length)

    for (const round of rounds) {
      expect(round.options.some((option) => option.id === round.correctId)).toBe(true)
      expect(new Set(round.options.map((option) => option.id)).size).toBe(round.options.length)
    }
  })

  it('aumenta as opções nas últimas rodadas', () => {
    const rounds = buildFocusMatchRounds(seededRandom(13))
    expect(rounds.slice(0, 3).every((round) => round.options.length === 3)).toBe(true)
    expect(rounds.slice(3).every((round) => round.options.length === 4)).toBe(true)
  })
})

describe('cace os iguais', () => {
  it('monta tabuleiros com a quantidade certa de alvos', () => {
    const rounds = buildFocusSearchRounds(seededRandom(17))
    expect(rounds).toHaveLength(FOCUS_SEARCH_ROUNDS.length)

    for (const round of rounds) {
      expect(round.tiles).toHaveLength(9)
      expect(round.tiles.filter((tile) => tile.isTarget)).toHaveLength(round.targetCount)
      expect(new Set(round.tiles.map((tile) => tile.id)).size).toBe(9)
      expect(round.target.pluralPhrase.length).toBeGreaterThan(0)
    }
  })

  it('conta só os alvos encontrados e detecta a conclusão', () => {
    const [round] = buildFocusSearchRounds(seededRandom(19))
    const targets = round.tiles.filter((tile) => tile.isTarget)
    const others = round.tiles.filter((tile) => !tile.isTarget)

    expect(countFoundTargets(round, [])).toBe(0)
    expect(countFoundTargets(round, [others[0].id])).toBe(0)
    expect(countFoundTargets(round, targets.map((tile) => tile.id))).toBe(round.targetCount)
    expect(isSearchRoundComplete(round, targets.map((tile) => tile.id))).toBe(true)
    expect(isSearchRoundComplete(round, targets.slice(0, -1).map((tile) => tile.id))).toBe(false)
  })
})
