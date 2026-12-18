import { shuffle } from '../../utils/random.js'

/**
 * Mundo dos Dedinhos
 * 1) Pregadores: apertar para prender as roupas no varal.
 * 2) Encaixe o Lego: encaixar cada peça na ordem das cores.
 * 3) Empilhe os blocos: empilhar do maior para o menor.
 */

export const PEG_CARDS = [
  { id: 'meia', emoji: '🧦', label: 'meia', color: '#e05a6d', dark: '#ac2f43' },
  { id: 'camiseta', emoji: '👕', label: 'camiseta', color: '#3a86ff', dark: '#1f5fc7' },
  { id: 'calca', emoji: '👖', label: 'calça', color: '#6f9f3d', dark: '#4b7324' },
  { id: 'bone', emoji: '🧢', label: 'boné', color: '#f2b705', dark: '#b58a00' },
]

export const LEGO_COLORS = {
  vermelho: { id: 'vermelho', name: 'vermelho', hex: '#e05252', dark: '#a82f2f' },
  azul: { id: 'azul', name: 'azul', hex: '#3a86ff', dark: '#1f5fc7' },
  amarelo: { id: 'amarelo', name: 'amarelo', hex: '#f2b705', dark: '#b58a00' },
  verde: { id: 'verde', name: 'verde', hex: '#2e9e5b', dark: '#1c6e3d' },
}

export const LEGO_ROUNDS = [
  {
    id: 'torre-1',
    title: 'Torre colorida',
    speech: 'Vamos encaixar os Legos na ordem certa.',
    sequence: ['vermelho', 'azul', 'amarelo', 'verde'],
  },
  {
    id: 'torre-2',
    title: 'Torre do Dino',
    speech: 'Agora outra torre de Lego. Preste atenção na cor.',
    sequence: ['amarelo', 'amarelo', 'vermelho', 'verde'],
  },
  {
    id: 'torre-3',
    title: 'Torre arco-íris',
    speech: 'Última torre de Lego. Encaixe cada peça com calma.',
    sequence: ['azul', 'verde', 'amarelo', 'vermelho'],
  },
]

export function buildLegoRounds(random = Math.random) {
  const palette = Object.keys(LEGO_COLORS)
  return LEGO_ROUNDS.map((round) => ({
    ...round,
    options: shuffle(palette, random),
  }))
}

export function nextLegoColor(round, placedCount) {
  if (!Array.isArray(round?.sequence)) return null
  return round.sequence[placedCount] ?? null
}

export function isNextLegoColor(round, placedCount, colorId) {
  return nextLegoColor(round, placedCount) === colorId
}

export function isLegoRoundComplete(round, placedCount) {
  return Boolean(round?.sequence) && placedCount >= round.sequence.length
}

export const BLOCK_SIZE_LABELS = {
  4: 'maior',
  3: 'grande',
  2: 'médio',
  1: 'pequeno',
}

export const BLOCK_ROUNDS = [
  {
    id: 'torre-arco',
    title: 'Torre colorida',
    speech: 'Empilhe os blocos do maior para o menor. Toque no maior bloco.',
    blocks: [
      { id: 'big', tier: 4, width: 100, height: 36, color: '#e05252', dark: '#a82f2f' },
      { id: 'mid', tier: 3, width: 78, height: 33, color: '#f28f3b', dark: '#c96a12' },
      { id: 'small', tier: 2, width: 58, height: 30, color: '#f2b705', dark: '#b58a00' },
      { id: 'tiny', tier: 1, width: 40, height: 27, color: '#2e9e5b', dark: '#1c6e3d' },
    ],
  },
  {
    id: 'torre-azul',
    title: 'Torre azul',
    speech: 'Agora a torre azul. Empilhe do maior para o menor.',
    blocks: [
      { id: 'big', tier: 4, width: 100, height: 36, color: '#3a86ff', dark: '#1f5fc7' },
      { id: 'mid', tier: 3, width: 78, height: 33, color: '#4a90d9', dark: '#2b67a8' },
      { id: 'small', tier: 2, width: 58, height: 30, color: '#8b6ce8', dark: '#5c3fb8' },
      { id: 'tiny', tier: 1, width: 40, height: 27, color: '#b06ab3', dark: '#7d3f80' },
    ],
  },
]

/** Embaralha os blocos de cada torre para a criança escolher a ordem. */
export function buildBlockRounds(random = Math.random) {
  return BLOCK_ROUNDS.map((round) => {
    const blocks = round.blocks.map((block) => ({
      ...block,
      sizeLabel: BLOCK_SIZE_LABELS[block.tier] ?? 'bloco',
    }))
    return {
      ...round,
      blocks,
      options: shuffle(blocks, random),
    }
  })
}

export function nextBlock(round, placedIds) {
  if (!Array.isArray(round?.blocks)) return null
  const placed = new Set(placedIds)
  return (
    [...round.blocks]
      .filter((block) => !placed.has(block.id))
      .sort((a, b) => b.tier - a.tier)[0] ?? null
  )
}

export function isNextBlock(round, placedIds, blockId) {
  return nextBlock(round, placedIds)?.id === blockId
}

export function isBlockRoundComplete(round, placedIds) {
  return Boolean(round?.blocks) && placedIds.length >= round.blocks.length
}
