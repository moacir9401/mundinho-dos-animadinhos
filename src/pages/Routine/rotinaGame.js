import { shuffle } from '../../utils/random.js'

/**
 * Mundo da Rotina
 * 1) Rotinas em passos: lanche, atividade, guardar brinquedos e se vestir.
 * 2) Ouvir e fazer: cumprir uma instrução de um ou dois passos na ordem.
 */

export const ROUTINES = [
  {
    id: 'lanche',
    title: 'Hora do lanche',
    emoji: '🍎',
    color: '#d97706',
    speech: 'Vamos aprender a rotina do lanche, um passo de cada vez.',
    steps: [
      { id: 'sentar', label: 'Sentar na cadeira', emoji: '🪑', speech: 'Primeiro, sento na cadeira.' },
      { id: 'abrir', label: 'Abrir o lanche', emoji: '🍱', speech: 'Depois, abro o lanche.' },
      { id: 'comer', label: 'Comer com calma', emoji: '🍎', speech: 'Agora, como com calma, sentado na cadeira.' },
      { id: 'guardar', label: 'Guardar a lancheira', emoji: '🎒', speech: 'Por fim, guardo a lancheira.' },
    ],
  },
  {
    id: 'atividade',
    title: 'Hora da atividade',
    emoji: '✏️',
    color: '#1f8aad',
    speech: 'Vamos aprender a rotina da atividade, passo a passo.',
    steps: [
      { id: 'sentar', label: 'Sentar na cadeira', emoji: '🪑', speech: 'Primeiro, sento na cadeira.' },
      { id: 'escutar', label: 'Escutar a professora', emoji: '👂', speech: 'Depois, escuto a professora com atenção.' },
      { id: 'fazer', label: 'Fazer a atividade', emoji: '✏️', speech: 'Agora, faço a atividade com calma.' },
      { id: 'guardar', label: 'Guardar o material', emoji: '🎒', speech: 'Por fim, guardo o material.' },
    ],
  },
  {
    id: 'brinquedos',
    title: 'Guardar os brinquedos',
    emoji: '🧸',
    color: '#6f9f3d',
    speech: 'Vamos aprender a guardar os brinquedos.',
    steps: [
      { id: 'ouvir', label: 'Ouvir o sinal', emoji: '🎵', speech: 'Primeiro, ouço o sinal.' },
      { id: 'guardar', label: 'Guardar os brinquedos', emoji: '🧸', speech: 'Depois, guardo os brinquedos.' },
      { id: 'caixa', label: 'Guardar a caixa', emoji: '📦', speech: 'Agora, guardo a caixa no lugar.' },
      { id: 'lavar', label: 'Lavar as mãos', emoji: '🧼', speech: 'Por fim, lavo as mãos.' },
    ],
  },
  {
    id: 'vestir',
    title: 'Me vestir sozinho',
    emoji: '👕',
    color: '#b0489a',
    speech: 'Vamos aprender a me vestir sozinho, com calma.',
    steps: [
      { id: 'calca', label: 'Vestir a calça', emoji: '👖', speech: 'Primeiro, visto a calça.' },
      { id: 'camiseta', label: 'Vestir a camiseta', emoji: '👕', speech: 'Depois, visto a camiseta.' },
      { id: 'tenis', label: 'Calçar o tênis', emoji: '👟', speech: 'Agora, calço o tênis.' },
      { id: 'pronto', label: 'Ficar pronto', emoji: '🌟', speech: 'Por fim, fico pronto. Se precisar, peço ajuda.' },
    ],
  },
]

/** Embaralha os passos de cada rotina para a criança escolher a ordem. */
export function buildRoutineRounds(random = Math.random) {
  return ROUTINES.map((routine) => ({
    ...routine,
    options: shuffle(routine.steps, random),
  }))
}

export function nextRoutineStep(routine, placedCount) {
  if (!Array.isArray(routine?.steps)) return null
  return routine.steps[placedCount] ?? null
}

export function isNextRoutineStep(routine, placedCount, stepId) {
  return nextRoutineStep(routine, placedCount)?.id === stepId
}

export function isRoutineComplete(routine, placedCount) {
  return Array.isArray(routine?.steps) && placedCount >= routine.steps.length
}

export const COMMAND_ITEMS = [
  { id: 'bola', label: 'Bola', emoji: '⚽', command: 'na bola' },
  { id: 'gato', label: 'Gato', emoji: '🐱', command: 'no gato' },
  { id: 'flor', label: 'Flor', emoji: '🌸', command: 'na flor' },
  { id: 'carro', label: 'Carro', emoji: '🚗', command: 'no carro' },
  { id: 'livro', label: 'Livro', emoji: '📖', command: 'no livro' },
  { id: 'cachorro', label: 'Cachorro', emoji: '🐶', command: 'no cachorro' },
  { id: 'maca', label: 'Maçã', emoji: '🍎', command: 'na maçã' },
  { id: 'pato', label: 'Pato', emoji: '🦆', command: 'no pato' },
  { id: 'estrela', label: 'Estrela', emoji: '⭐', command: 'na estrela' },
  { id: 'sapo', label: 'Sapo', emoji: '🐸', command: 'no sapo' },
]

export const COMMAND_ITEMS_BY_ID = Object.fromEntries(COMMAND_ITEMS.map((item) => [item.id, item]))

const COMMAND_ROUND_DEFS = [
  { id: 'um-passo', stepIds: ['bola'], boardIds: ['bola', 'gato', 'flor', 'carro'] },
  { id: 'dois-passos-1', stepIds: ['flor', 'carro'], boardIds: ['flor', 'carro', 'livro', 'sapo'] },
  { id: 'dois-passos-2', stepIds: ['livro', 'cachorro'], boardIds: ['livro', 'cachorro', 'maca', 'estrela'] },
  { id: 'dois-passos-3', stepIds: ['maca', 'pato'], boardIds: ['maca', 'pato', 'bola', 'sapo'] },
]

function buildInstruction(steps) {
  if (steps.length === 1) return `Toque ${steps[0].command}.`
  return `Toque ${steps[0].command}. Depois, toque ${steps[1].command}.`
}

/** Monta as rodadas de "Ouça e faça", embaralhando as figuras do tabuleiro. */
export function buildCommandRounds(random = Math.random) {
  return COMMAND_ROUND_DEFS.map((definition, index) => {
    const steps = definition.stepIds.map((id) => COMMAND_ITEMS_BY_ID[id])
    const instruction = buildInstruction(steps)
    const tiles = shuffle(
      definition.boardIds.map((id) => COMMAND_ITEMS_BY_ID[id]),
      random,
    )
    return {
      id: `${definition.id}-${index}`,
      steps,
      tiles,
      instruction,
      speech: `Escuta com atenção: ${instruction}`,
      color: index % 2 === 0 ? '#5c8a3c' : '#1f8aad',
    }
  })
}

export function nextCommandStep(round, placedCount) {
  if (!Array.isArray(round?.steps)) return null
  return round.steps[placedCount] ?? null
}

export function isNextCommandStep(round, placedCount, tileId) {
  return nextCommandStep(round, placedCount)?.id === tileId
}

export function isCommandRoundComplete(round, placedCount) {
  return Array.isArray(round?.steps) && placedCount >= round.steps.length
}
