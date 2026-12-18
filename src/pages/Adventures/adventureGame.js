import { COLORS } from '../../data/colors.js'
import { SHAPES } from '../../data/shapes.js'
import { numberOptions, sample, shuffle } from '../../utils/random.js'

/* ------------------------------ ESCONDE-ESCONDE -------------------------- */

export const HIDE_FRIEND_IDS = ['dino', 'coelhinha', 'corujinha', 'cachorrinho', 'pintinho', 'coala']

export const HIDE_SPOTS = [
  { id: 'arvore', label: 'árvore', emoji: '🌳' },
  { id: 'arbusto', label: 'arbusto', emoji: '🌿' },
  { id: 'cogumelo', label: 'cogumelo', emoji: '🍄' },
  { id: 'pedra', label: 'pedra', emoji: '🪨' },
  { id: 'flores', label: 'flores', emoji: '🌷' },
]

/** Três rodadas: cada amiguinho se esconde em um canto da floresta. */
export function buildHideRounds(random = Math.random) {
  const friends = sample(HIDE_FRIEND_IDS, 3, random)
  const spots = shuffle(HIDE_SPOTS, random).slice(0, 3)
  return friends.map((friendId, index) => ({
    id: `${friendId}-${index}`,
    friendId,
    spotId: spots[index].id,
    options: shuffle(HIDE_SPOTS, random),
  }))
}

/* --------------------------------- FRUTAS -------------------------------- */

export const PARTY_FRUITS = [
  { id: 'morango', name: 'Morango', emoji: '🍓', color: '#ef476f' },
  { id: 'banana', name: 'Banana', emoji: '🍌', color: '#f2b705' },
  { id: 'maca', name: 'Maçã', emoji: '🍎', color: '#e63946' },
  { id: 'uva', name: 'Uva', emoji: '🍇', color: '#9b5de5' },
  { id: 'laranja', name: 'Laranja', emoji: '🍊', color: '#ff8c42' },
  { id: 'melancia', name: 'Melancia', emoji: '🍉', color: '#2ec4a6' },
]

export const PARTY_REQUESTS = [
  { id: 'coelhinha-morango', friendId: 'coelhinha', fruitId: 'morango' },
  { id: 'dino-banana', friendId: 'dino', fruitId: 'banana' },
  { id: 'pintinho-uva', friendId: 'pintinho', fruitId: 'uva' },
]

export function buildFruitRounds(random = Math.random) {
  return shuffle(PARTY_REQUESTS, random).map((request, index) => {
    const fruit = PARTY_FRUITS.find((item) => item.id === request.fruitId) ?? PARTY_FRUITS[0]
    const rest = shuffle(
      PARTY_FRUITS.filter((item) => item.id !== fruit.id),
      random,
    ).slice(0, 3)
    return {
      id: `${request.id}-${index}`,
      friendId: request.friendId,
      fruit,
      options: shuffle([fruit, ...rest], random),
    }
  })
}

/* --------------------------- CASINHA DOS BRINQUEDOS ----------------------- */

export const TOY_BOXES = [
  { id: 'pelucias', label: 'Pelúcias', emoji: '🧸', color: '#ff8c42', dark: '#c75f18' },
  { id: 'carrinhos', label: 'Carrinhos', emoji: '🚗', color: '#3a86ff', dark: '#1f5fc7' },
  { id: 'blocos', label: 'Blocos', emoji: '🧱', color: '#ef476f', dark: '#b5204a' },
  { id: 'bolas', label: 'Bolas', emoji: '⚽', color: '#2ec4a6', dark: '#13856f' },
]

export const TOYS = [
  { id: 'ursinho', name: 'Ursinho', emoji: '🧸', boxId: 'pelucias' },
  { id: 'carrinho', name: 'Carrinho', emoji: '🚙', boxId: 'carrinhos' },
  { id: 'bloco', name: 'Bloco', emoji: '🧱', boxId: 'blocos' },
  { id: 'bola', name: 'Bola', emoji: '⚽', boxId: 'bolas' },
]

export function buildToyOrder(random = Math.random) {
  return shuffle(TOYS, random)
}

export function allToysPlaced(placedIds) {
  return TOYS.every((toy) => placedIds.includes(toy.id))
}

/* ----------------------------- PONTE DAS CORES --------------------------- */

export const BRIDGE_ROUNDS = 3

export const COLOR_ADJECTIVES = {
  vermelho: 'vermelha',
  azul: 'azul',
  amarelo: 'amarela',
  verde: 'verde',
  roxo: 'roxa',
  laranja: 'laranja',
}

/** Três pedras coloridas diferentes para o Coala atravessar o rio. */
export function buildBridgeRounds(random = Math.random) {
  const targets = sample(COLORS, BRIDGE_ROUNDS, random)
  return targets.map((color, index) => {
    const adjective = COLOR_ADJECTIVES[color.id] ?? color.name.toLowerCase()
    const others = COLORS.filter((item) => item.id !== color.id)
    return {
      id: `${color.id}-${index}`,
      color,
      adjective,
      prompt: `Pise na pedra ${adjective} para atravessar o rio!`,
      options: shuffle([color, ...sample(others, 3, random)], random),
    }
  })
}

/* ---------------------------- FOGUETE DAS FORMAS ------------------------- */

export const ROCKET_ROUNDS = 3

export const ROCKET_SHAPES = SHAPES.filter((shape) => shape.id !== 'retangulo')

/** A janela do foguete pede três formas diferentes, uma por rodada. */
export function buildRocketRounds(random = Math.random) {
  const targets = sample(ROCKET_SHAPES, ROCKET_ROUNDS, random)
  return targets.map((shape, index) => {
    const others = ROCKET_SHAPES.filter((item) => item.id !== shape.id)
    return {
      id: `${shape.id}-${index}`,
      shape,
      prompt: `A janela do foguete é ${shape.article} ${shape.name.toLowerCase()}. Encaixe a forma igual!`,
      options: shuffle([shape, ...sample(others, 2, random)], random),
    }
  })
}

/* ---------------------------- PIQUENIQUE CONTADO ------------------------- */

export const PICNIC_ROUNDS = 3
export const PICNIC_COUNTS = [2, 3, 4, 5]

export const PICNIC_SETS = [
  {
    id: 'macas',
    name: 'maçãs',
    singular: 'maçã',
    emoji: '🍎',
    color: '#ef476f',
    background: '#fff0f3',
    question: 'Quantas maçãs há no piquenique?',
  },
  {
    id: 'bananas',
    name: 'bananas',
    singular: 'banana',
    emoji: '🍌',
    color: '#e6b800',
    background: '#fffbe0',
    question: 'Quantas bananas há no piquenique?',
  },
  {
    id: 'morangos',
    name: 'morangos',
    singular: 'morango',
    emoji: '🍓',
    color: '#e63946',
    background: '#ffecef',
    question: 'Quantos morangos há no piquenique?',
  },
  {
    id: 'uvas',
    name: 'uvas',
    singular: 'uva',
    emoji: '🍇',
    color: '#9b5de5',
    background: '#f3ecff',
    question: 'Quantas uvas há no piquenique?',
  },
  {
    id: 'biscoitos',
    name: 'biscoitos',
    singular: 'biscoito',
    emoji: '🍪',
    color: '#b5651d',
    background: '#fdf1e3',
    question: 'Quantos biscoitos há no piquenique?',
  },
  {
    id: 'sanduiches',
    name: 'sanduíches',
    singular: 'sanduíche',
    emoji: '🥪',
    color: '#2ec4a6',
    background: '#e7fbf6',
    question: 'Quantos sanduíches há no piquenique?',
  },
]

/** Três contagens diferentes de comidinhas na toalha do piquenique. */
export function buildPicnicRounds(random = Math.random) {
  const counts = sample(PICNIC_COUNTS, PICNIC_ROUNDS, random)
  const sets = sample(PICNIC_SETS, PICNIC_ROUNDS, random)
  return counts.map((count, index) => {
    const set = sets[index]
    return {
      id: `${set.id}-${count}-${index}`,
      set,
      count,
      items: Array.from({ length: count }, (_, itemIndex) => itemIndex),
      options: numberOptions(count, random, 3, 1),
      prompt: set.question,
    }
  })
}
