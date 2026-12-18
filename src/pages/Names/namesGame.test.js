import { describe, expect, it } from 'vitest'
import {
  CHILD_NAME,
  NAME_FRIENDS,
  NAME_LETTERS,
  buildInitialRounds,
  buildLetterNumberRounds,
  buildMyNameRounds,
  countFoundTargets,
  isLetterNumberRoundComplete,
  isTargetTile,
  letterNameOf,
} from './namesGame.js'
import { seededRandom } from '../../test-utils/random.js'

describe('meu nome', () => {
  it('tem as letras do nome Samuel', () => {
    expect(CHILD_NAME).toBe('Samuel')
    expect(NAME_LETTERS).toEqual(['S', 'a', 'm', 'u', 'e', 'l'])
  })

  it('monta as rodadas do nome e da letra inicial com a resposta certa', () => {
    const rounds = buildMyNameRounds(seededRandom(31))
    expect(rounds).toHaveLength(2)

    const nameRound = rounds.find((round) => round.type === 'name')
    expect(nameRound.options.some((option) => option.label === CHILD_NAME)).toBe(true)
    expect(nameRound.options).toHaveLength(3)
    expect(new Set(nameRound.options.map((option) => option.id)).size).toBe(3)

    const initialRound = rounds.find((round) => round.type === 'initial')
    expect(initialRound.correctId).toBe('S')
    expect(initialRound.options.some((option) => option.letter === 'S')).toBe(true)
    expect(initialRound.options).toHaveLength(3)
    expect(new Set(initialRound.options.map((option) => option.id)).size).toBe(3)
  })
})

describe('primeira letra dos amigos', () => {
  it('inclui a professora e amigos com letras iniciais corretas', () => {
    const rounds = buildInitialRounds(seededRandom(37))
    expect(rounds).toHaveLength(5)
    expect(rounds.some((round) => round.person.role === 'professora')).toBe(true)

    for (const round of rounds) {
      expect(round.correctId).toBe(round.person.name[0].toUpperCase())
      expect(round.options).toHaveLength(3)
      expect(round.options.some((option) => option.id === round.correctId)).toBe(true)
      expect(new Set(round.options.map((option) => option.id)).size).toBe(3)
      expect(round.prompt).toContain('Com qual letra começa')
    }
  })

  it('os nomes conhecidos têm iniciais variadas', () => {
    expect(NAME_FRIENDS.length).toBeGreaterThanOrEqual(10)
    expect(letterNameOf('S')).toBe('esse')
  })
})

describe('letra ou número', () => {
  it('monta quatro tabuleiros com 4 alvos e 5 distraidores', () => {
    const rounds = buildLetterNumberRounds(seededRandom(41))
    expect(rounds).toHaveLength(4)
    expect(rounds.map((round) => round.kind)).toEqual(['letter', 'number', 'letter', 'number'])

    for (const round of rounds) {
      expect(round.tiles).toHaveLength(9)
      expect(new Set(round.tiles.map((tile) => tile.id)).size).toBe(9)
      expect(round.tiles.filter((tile) => isTargetTile(round, tile))).toHaveLength(4)
      const expectedLetters = round.kind === 'letter' ? 4 : 5
      expect(round.tiles.filter((tile) => tile.kind === 'letter')).toHaveLength(expectedLetters)
      expect(round.tiles.filter((tile) => tile.kind === 'number')).toHaveLength(
        9 - expectedLetters,
      )
    }
  })

  it('conta só os alvos encontrados e detecta a conclusão', () => {
    const [round] = buildLetterNumberRounds(seededRandom(43))
    const targets = round.tiles.filter((tile) => isTargetTile(round, tile))
    const others = round.tiles.filter((tile) => !isTargetTile(round, tile))

    expect(countFoundTargets(round, [])).toBe(0)
    expect(countFoundTargets(round, [others[0].id])).toBe(0)
    expect(countFoundTargets(round, targets.slice(0, 2).map((tile) => tile.id))).toBe(2)
    expect(isLetterNumberRoundComplete(round, targets.slice(0, 3).map((tile) => tile.id))).toBe(false)
    expect(isLetterNumberRoundComplete(round, targets.map((tile) => tile.id))).toBe(true)
  })
})
