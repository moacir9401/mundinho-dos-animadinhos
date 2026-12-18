import { sample } from '../../utils/random.js'

/**
 * Mundo da Paciência
 * 1) Esperar a flor florescer antes de colher.
 * 2) Esperar a vez de cada amigo na fila.
 */

export const WAIT_ROUNDS = [
  {
    id: 'tulipa',
    waitMs: 2200,
    bud: '🌱',
    bloom: '🌷',
    label: 'tulipa',
    color: '#e05a6d',
    speech: 'Espere a tulipa florescer. Sem pressa.',
  },
  {
    id: 'girassol',
    waitMs: 3000,
    bud: '🌿',
    bloom: '🌻',
    label: 'girassol',
    color: '#d99b00',
    speech: 'Agora o girassol. Espere ele brilhar.',
  },
  {
    id: 'margarida',
    waitMs: 3800,
    bud: '🌱',
    bloom: '🌼',
    label: 'margarida',
    color: '#6f9f3d',
    speech: 'A margarida está crescendo. Espere com calma.',
  },
  {
    id: 'lotus',
    waitMs: 4600,
    bud: '🌿',
    bloom: '🪷',
    label: 'flor-de-lótus',
    color: '#b06ab3',
    speech: 'A última flor é a de lótus. Respire e espere.',
  },
]

export const TURN_FRIENDS = [
  { id: 'dino', name: 'Dino', emoji: '🦕' },
  { id: 'coelhinha', name: 'Coelhinha', emoji: '🐰' },
  { id: 'corujinha', name: 'Corujinha', emoji: '🦉' },
  { id: 'cachorrinho', name: 'Cachorrinho', emoji: '🐶' },
  { id: 'pintinho', name: 'Pintinho', emoji: '🐥' },
  { id: 'coala', name: 'Coala', emoji: '🐨' },
]

export const TURN_ROUNDS = 3

/** Três filas diferentes, cada uma com quatro amigos. */
export function buildTurnRounds(random = Math.random) {
  return Array.from({ length: TURN_ROUNDS }, (_, index) => {
    const queue = sample(TURN_FRIENDS, 4, random)
    return {
      id: `fila-${index}`,
      queue,
      speech: 'Vamos esperar a vez de cada amigo. Quem está na frente da fila?',
    }
  })
}

export function nextFriend(queue, servedCount) {
  if (!Array.isArray(queue)) return null
  return queue[servedCount] ?? null
}

export function isNextFriend(queue, servedCount, friendId) {
  return nextFriend(queue, servedCount)?.id === friendId
}

export function isQueueComplete(queue, servedCount) {
  return Array.isArray(queue) && servedCount >= queue.length
}
