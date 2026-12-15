import { describe, expect, it } from 'vitest'
import {
  HIDE_SPOTS,
  PARTY_FRUITS,
  TOYS,
  TOY_BOXES,
  allToysPlaced,
  buildFruitRounds,
  buildHideRounds,
  buildToyOrder,
} from './adventureGame.js'
import { seededRandom } from '../../test-utils/random.js'

describe('esconde-esconde', () => {
  it('cria três rodadas com amigos e esconderijos diferentes', () => {
    const rounds = buildHideRounds(seededRandom(59))
    expect(rounds).toHaveLength(3)
    expect(new Set(rounds.map((round) => round.friendId)).size).toBe(3)
    expect(new Set(rounds.map((round) => round.spotId)).size).toBe(3)

    for (const round of rounds) {
      expect(round.options.some((spot) => spot.id === round.spotId)).toBe(true)
      expect(round.options).toHaveLength(HIDE_SPOTS.length)
      expect(new Set(round.options.map((spot) => spot.id)).size).toBe(HIDE_SPOTS.length)
    }
  })
})

describe('festa das frutas', () => {
  it('cria um pedido por amigo com a fruta certa entre as opções', () => {
    const rounds = buildFruitRounds(seededRandom(61))
    expect(rounds).toHaveLength(3)
    expect(new Set(rounds.map((round) => round.friendId)).size).toBe(3)

    for (const round of rounds) {
      expect(round.options).toHaveLength(4)
      expect(round.options.some((fruit) => fruit.id === round.fruit.id)).toBe(true)
      expect(new Set(round.options.map((fruit) => fruit.id)).size).toBe(4)
      expect(PARTY_FRUITS.some((fruit) => fruit.id === round.fruit.id)).toBe(true)
    }
  })
})

describe('casinha dos brinquedos', () => {
  it('embaralha todos os brinquedos sem perder nenhum', () => {
    const toys = buildToyOrder(seededRandom(67))
    expect(toys).toHaveLength(TOYS.length)
    expect(toys.map((toy) => toy.id).sort()).toEqual(TOYS.map((toy) => toy.id).sort())
  })

  it('cada brinquedo pertence a uma caixa existente', () => {
    for (const toy of TOYS) {
      expect(TOY_BOXES.some((box) => box.id === toy.boxId)).toBe(true)
    }
  })

  it('reconhece quando tudo foi guardado', () => {
    expect(allToysPlaced(TOYS.map((toy) => toy.id))).toBe(true)
    expect(allToysPlaced(TOYS.slice(0, 2).map((toy) => toy.id))).toBe(false)
  })
})
