import { ANIMALS } from '../../data/animals.js'
import { sample, shuffle } from '../../utils/random.js'

export const MEMORY_LEVELS = [
  { id: 0, pairs: 3, label: 'Fácil' },
  { id: 1, pairs: 4, label: 'Mais pares' },
  { id: 2, pairs: 6, label: 'Desafio' },
]

export function buildMemoryDeck(pairs = 3, random = Math.random) {
  const chosen = sample(ANIMALS, pairs, random)
  const cards = chosen.flatMap((animal) => [
    { id: `${animal.id}-a`, animalId: animal.id, animal },
    { id: `${animal.id}-b`, animalId: animal.id, animal },
  ])
  return shuffle(cards, random)
}
