import { describe, expect, it } from 'vitest'
import {
  BRIDGE_ROUNDS,
  HIDE_SPOTS,
  PARTY_FRUITS,
  PICNIC_COUNTS,
  PICNIC_SETS,
  ROCKET_SHAPES,
  TOYS,
  TOY_BOXES,
  allToysPlaced,
  buildBridgeRounds,
  buildFruitRounds,
  buildHideRounds,
  buildPicnicRounds,
  buildRocketRounds,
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

describe('ponte das cores', () => {
  it('cria três rodadas com a cor certa entre quatro pedras diferentes', () => {
    const rounds = buildBridgeRounds(seededRandom(71))
    expect(rounds).toHaveLength(BRIDGE_ROUNDS)
    expect(new Set(rounds.map((round) => round.color.id)).size).toBe(BRIDGE_ROUNDS)

    for (const round of rounds) {
      expect(round.options).toHaveLength(4)
      expect(new Set(round.options.map((color) => color.id)).size).toBe(4)
      expect(round.options.some((color) => color.id === round.color.id)).toBe(true)
      expect(round.prompt).toContain(round.adjective)
    }
  })
})

describe('foguete das formas', () => {
  it('cria três janelas com a forma certa entre três opções', () => {
    const rounds = buildRocketRounds(seededRandom(73))
    expect(rounds).toHaveLength(3)
    expect(new Set(rounds.map((round) => round.shape.id)).size).toBe(3)

    for (const round of rounds) {
      expect(round.options).toHaveLength(3)
      expect(new Set(round.options.map((shape) => shape.id)).size).toBe(3)
      expect(round.options.some((shape) => shape.id === round.shape.id)).toBe(true)
      expect(ROCKET_SHAPES.some((shape) => shape.id === round.shape.id)).toBe(true)
      expect(round.shape.id).not.toBe('retangulo')
    }
  })
})

describe('piquenique contado', () => {
  it('cria três contagens diferentes com o número certo entre as opções', () => {
    const rounds = buildPicnicRounds(seededRandom(79))
    expect(rounds).toHaveLength(3)
    expect(new Set(rounds.map((round) => round.count)).size).toBe(3)

    for (const round of rounds) {
      expect(PICNIC_COUNTS).toContain(round.count)
      expect(PICNIC_SETS.some((set) => set.id === round.set.id)).toBe(true)
      expect(round.prompt).toBe(round.set.question)
      expect(round.items).toHaveLength(round.count)
      expect(round.options).toHaveLength(3)
      expect(new Set(round.options).size).toBe(3)
      expect(round.options).toContain(round.count)
      expect(round.options.every((value) => value >= 1 && value <= 10)).toBe(true)
    }
  })
})
