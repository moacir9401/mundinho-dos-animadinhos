import { sample, shuffle } from '../../utils/random.js'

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
