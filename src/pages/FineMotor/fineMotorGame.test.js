import { describe, expect, it } from 'vitest'
import {
  LEGO_COLORS,
  LEGO_ROUNDS,
  PEG_CARDS,
  buildBlockRounds,
  buildLegoRounds,
  isBlockRoundComplete,
  isLegoRoundComplete,
  isNextBlock,
  isNextLegoColor,
  nextBlock,
  nextLegoColor,
} from './fineMotorGame.js'
import { seededRandom } from '../../test-utils/random.js'

describe('pregadores', () => {
  it('tem roupas únicas para prender no varal', () => {
    expect(PEG_CARDS).toHaveLength(4)
    expect(new Set(PEG_CARDS.map((card) => card.id)).size).toBe(4)
    for (const card of PEG_CARDS) {
      expect(card.label.length).toBeGreaterThan(0)
      expect(card.emoji.length).toBeGreaterThan(0)
    }
  })
})

describe('encaixe o Lego', () => {
  it('monta as torres embaralhando as cores disponíveis', () => {
    const rounds = buildLegoRounds(seededRandom(47))
    expect(rounds).toHaveLength(LEGO_ROUNDS.length)
    const palette = Object.keys(LEGO_COLORS)

    for (const round of rounds) {
      expect(round.sequence.length).toBe(4)
      expect(new Set(round.options).size).toBe(palette.length)
      for (const colorId of round.sequence) {
        expect(LEGO_COLORS[colorId]).toBeDefined()
        expect(round.options).toContain(colorId)
      }
    }
  })

  it('pede a cor certa em cada encaixe até completar', () => {
    const [round] = buildLegoRounds(seededRandom(53))
    expect(nextLegoColor(round, 0)).toBe(round.sequence[0])
    expect(isNextLegoColor(round, 0, round.sequence[0])).toBe(true)
    expect(isNextLegoColor(round, 0, round.sequence[1])).toBe(false)
    expect(isLegoRoundComplete(round, 3)).toBe(false)
    expect(isLegoRoundComplete(round, 4)).toBe(true)
    expect(nextLegoColor(round, 4)).toBeNull()
  })
})

describe('empilhe os blocos', () => {
  it('embaralha os blocos de cada torre mantendo todos', () => {
    const rounds = buildBlockRounds(seededRandom(59))
    expect(rounds).toHaveLength(2)

    for (const round of rounds) {
      expect(round.options).toHaveLength(4)
      expect(new Set(round.options.map((block) => block.id)).size).toBe(4)
      expect(round.blocks.map((block) => block.tier).sort()).toEqual([1, 2, 3, 4])
      expect(round.options.every((block) => block.sizeLabel.length > 0)).toBe(true)
    }
  })

  it('sempre pede o maior bloco que ainda não foi usado', () => {
    const [round] = buildBlockRounds(seededRandom(61))
    const first = nextBlock(round, [])
    expect(first.tier).toBe(4)
    expect(isNextBlock(round, [], first.id)).toBe(true)

    const second = nextBlock(round, [first.id])
    expect(second.tier).toBe(3)
    expect(isNextBlock(round, [first.id], second.id)).toBe(true)
    expect(isNextBlock(round, [first.id], first.id)).toBe(false)

    const allButOne = round.blocks.filter((block) => block.tier > 1).map((block) => block.id)
    expect(nextBlock(round, allButOne).tier).toBe(1)
    expect(isBlockRoundComplete(round, allButOne)).toBe(false)
    expect(isBlockRoundComplete(round, round.blocks.map((block) => block.id))).toBe(true)
  })
})
