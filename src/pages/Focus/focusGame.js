import { shuffle } from '../../utils/random.js'

/**
 * Mundo da Concentração
 * Duas brincadeiras: achar a figura igual e caçar todas as figuras pedidas.
 * Os dados ficam aqui para que as regras possam ser testadas sem navegador.
 */

export const FOCUS_MATCH_SETS = [
  {
    id: 'gato',
    color: '#1f8aad',
    target: { id: 'gato', emoji: '🐱', label: 'Gato' },
    distractors: [
      { id: 'cachorro', emoji: '🐶', label: 'Cachorro' },
      { id: 'coelho', emoji: '🐰', label: 'Coelho' },
      { id: 'raposa', emoji: '🦊', label: 'Raposa' },
    ],
    speech: 'Olhe bem o gato. Encontre a figura igual.',
  },
  {
    id: 'cachorro',
    color: '#3a86ff',
    target: { id: 'cachorro', emoji: '🐶', label: 'Cachorro' },
    distractors: [
      { id: 'lobo', emoji: '🐺', label: 'Lobo' },
      { id: 'gato', emoji: '🐱', label: 'Gato' },
      { id: 'urso', emoji: '🐻', label: 'Urso' },
    ],
    speech: 'Olhe bem o cachorro. Encontre a figura igual.',
  },
  {
    id: 'girassol',
    color: '#d99b00',
    target: { id: 'girassol', emoji: '🌻', label: 'Girassol' },
    distractors: [
      { id: 'margarida', emoji: '🌼', label: 'Margarida' },
      { id: 'tulipa', emoji: '🌷', label: 'Tulipa' },
      { id: 'rosa', emoji: '🌹', label: 'Rosa' },
    ],
    speech: 'Olhe bem o girassol. Encontre a figura igual.',
  },
  {
    id: 'carro',
    color: '#e05a6d',
    target: { id: 'carro', emoji: '🚗', label: 'Carro' },
    distractors: [
      { id: 'jipe', emoji: '🚙', label: 'Jipe' },
      { id: 'taxi', emoji: '🚕', label: 'Táxi' },
      { id: 'onibus', emoji: '🚌', label: 'Ônibus' },
    ],
    speech: 'Olhe bem o carro. Encontre a figura igual.',
  },
  {
    id: 'estrela',
    color: '#d99b00',
    target: { id: 'estrela', emoji: '⭐', label: 'Estrela' },
    distractors: [
      { id: 'estrela-brilhante', emoji: '🌟', label: 'Estrela brilhante' },
      { id: 'brilho', emoji: '✨', label: 'Brilho' },
      { id: 'estrela-cadente', emoji: '💫', label: 'Estrela cadente' },
    ],
    speech: 'Olhe bem a estrela. Encontre a figura igual.',
  },
  {
    id: 'tartaruga',
    color: '#6f9f3d',
    target: { id: 'tartaruga', emoji: '🐢', label: 'Tartaruga' },
    distractors: [
      { id: 'sapo', emoji: '🐸', label: 'Sapo' },
      { id: 'jacare', emoji: '🐊', label: 'Jacaré' },
      { id: 'lagartixa', emoji: '🦎', label: 'Lagartixa' },
    ],
    speech: 'Olhe bem a tartaruga. Encontre a figura igual.',
  },
]

export const FOCUS_MATCH_ROUNDS = FOCUS_MATCH_SETS.length

/**
 * Cada rodada usa o alvo e alguns parecidos. As três primeiras rodadas têm
 * duas opções extras; as últimas têm três, para aumentar o desafio com calma.
 */
export function buildFocusMatchRounds(random = Math.random) {
  return FOCUS_MATCH_SETS.map((set, index) => {
    const extraCount = index < 3 ? 2 : 3
    return {
      id: `${set.id}-${index}`,
      target: set.target,
      options: shuffle([set.target, ...set.distractors.slice(0, extraCount)], random),
      correctId: set.target.id,
      color: set.color,
      prompt: 'Olhe bem a figura e toque na igual.',
      speech: set.speech,
    }
  })
}

export const FOCUS_SEARCH_ROUNDS = [
  {
    id: 'estrelas',
    color: '#d99b00',
    target: { id: 'estrela', emoji: '⭐', label: 'Estrela', plural: 'estrelas', pluralPhrase: 'as estrelas' },
    distractors: [
      { emoji: '🌈', label: 'Arco-íris' },
      { emoji: '🍎', label: 'Maçã' },
      { emoji: '🐶', label: 'Cachorro' },
      { emoji: '🌸', label: 'Flor' },
      { emoji: '🚗', label: 'Carro' },
      { emoji: '🧸', label: 'Ursinho' },
    ],
    targetCount: 3,
    speech: 'Encontre todas as estrelas iguais.',
  },
  {
    id: 'pintinhos',
    color: '#d99b00',
    target: { id: 'pintinho', emoji: '🐥', label: 'Pintinho', plural: 'pintinhos', pluralPhrase: 'os pintinhos' },
    distractors: [
      { emoji: '🐣', label: 'Ovo' },
      { emoji: '🐔', label: 'Galinha' },
      { emoji: '🦆', label: 'Pato' },
      { emoji: '🐤', label: 'Pintinho de costas' },
      { emoji: '🦉', label: 'Coruja' },
      { emoji: '🐦', label: 'Pássaro' },
    ],
    targetCount: 4,
    speech: 'Encontre todos os pintinhos iguais.',
  },
  {
    id: 'carros',
    color: '#e05a6d',
    target: { id: 'carro', emoji: '🚗', label: 'Carro', plural: 'carros', pluralPhrase: 'os carros' },
    distractors: [
      { emoji: '🚙', label: 'Jipe' },
      { emoji: '🚕', label: 'Táxi' },
      { emoji: '🚌', label: 'Ônibus' },
      { emoji: '🚲', label: 'Bicicleta' },
      { emoji: '🚓', label: 'Carro de polícia' },
      { emoji: '🚑', label: 'Ambulância' },
    ],
    targetCount: 4,
    speech: 'Encontre todos os carros iguais.',
  },
  {
    id: 'flores',
    color: '#b06ab3',
    target: { id: 'tulipa', emoji: '🌷', label: 'Tulipa', plural: 'flores', pluralPhrase: 'as flores' },
    distractors: [
      { emoji: '🌻', label: 'Girassol' },
      { emoji: '🌼', label: 'Margarida' },
      { emoji: '🌺', label: 'Flor vermelha' },
      { emoji: '🌸', label: 'Flor rosa' },
      { emoji: '🌹', label: 'Rosa' },
      { emoji: '🪷', label: 'Lótus' },
    ],
    targetCount: 4,
    speech: 'Encontre todas as tulipas iguais.',
  },
  {
    id: 'borboletas',
    color: '#3a86ff',
    target: { id: 'borboleta', emoji: '🦋', label: 'Borboleta', plural: 'borboletas', pluralPhrase: 'as borboletas' },
    distractors: [
      { emoji: '🐝', label: 'Abelha' },
      { emoji: '🐞', label: 'Joaninha' },
      { emoji: '🐌', label: 'Caracol' },
      { emoji: '🐛', label: 'Lagarta' },
      { emoji: '🪰', label: 'Mosca' },
      { emoji: '🐜', label: 'Formiga' },
    ],
    targetCount: 4,
    speech: 'Encontre todas as borboletas iguais.',
  },
]

export const FOCUS_SEARCH_BOARD_SIZE = 9

/** Monta o tabuleiro com os alvos e os distraidores embaralhados. */
export function buildFocusSearchRounds(random = Math.random) {
  return FOCUS_SEARCH_ROUNDS.map((round, index) => {
    const targetCount = round.targetCount
    const distractorCount = FOCUS_SEARCH_BOARD_SIZE - targetCount
    const distractors = []
    for (let i = 0; i < distractorCount; i += 1) {
      distractors.push(round.distractors[i % round.distractors.length])
    }

    const tiles = [
      ...Array.from({ length: targetCount }, (_, tileIndex) => ({
        id: `${round.id}-alvo-${tileIndex}`,
        emoji: round.target.emoji,
        label: round.target.label,
        isTarget: true,
      })),
      ...distractors.map((item, tileIndex) => ({
        id: `${round.id}-outro-${tileIndex}`,
        emoji: item.emoji,
        label: item.label,
        isTarget: false,
      })),
    ]

    return {
      ...round,
      id: `${round.id}-${index}`,
      boardSize: FOCUS_SEARCH_BOARD_SIZE,
      tiles: shuffle(tiles, random),
    }
  })
}

export function countFoundTargets(round, foundIds) {
  if (!round) return 0
  const found = new Set(foundIds)
  return round.tiles.filter((tile) => tile.isTarget && found.has(tile.id)).length
}

export function isSearchRoundComplete(round, foundIds) {
  return countFoundTargets(round, foundIds) >= round.targetCount
}
