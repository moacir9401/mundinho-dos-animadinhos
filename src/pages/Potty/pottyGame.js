import { shuffle } from '../../utils/random.js'

/**
 * Mundo do Desfralde
 * Uma historinha acolhedora e a rotina do penico em passos.
 * A ideia é ensinar com calma, sem vergonha e sem pressão.
 */

export const POTTY_STORY = {
  id: 'penico-do-pintinho',
  title: 'O penico do Pintinho',
  cover: '🐥',
  color: '#8b6ce8',
  light: '#eee9ff',
  speech: 'O penico do Pintinho',
  pages: [
    {
      text: 'O Pintinho estava brincando quando a barriga fez cócegas.',
      emoji: '🐥🎈',
    },
    {
      text: 'Ele avisou: — Xixi chegando! E correu para o penico.',
      emoji: '🐥💬🚽',
      interaction: {
        prompt: 'Para onde o Pintinho correu?',
        answerId: 'penico',
        options: [
          { id: 'penico', label: 'Penico', emoji: '🚽' },
          { id: 'cama', label: 'Cama', emoji: '🛏️' },
          { id: 'parque', label: 'Parque', emoji: '🛝' },
        ],
      },
    },
    {
      text: 'Sentou com calma, baixou a roupa e fez xixi no penico.',
      emoji: '🐥🚽',
    },
    {
      text: 'Depois, limpou com papel e vestiu a roupa de novo.',
      emoji: '🧻👖',
      interaction: {
        prompt: 'O que usamos para limpar?',
        answerId: 'papel',
        options: [
          { id: 'papel', label: 'Papel', emoji: '🧻' },
          { id: 'brinquedo', label: 'Brinquedo', emoji: '🧸' },
          { id: 'escova', label: 'Escova', emoji: '🪥' },
        ],
      },
    },
    {
      text: 'Deu descarga e lavou as mãos com sabonete.',
      emoji: '🚽🧼',
    },
    {
      text: 'Se escapar um pouquinho, tudo bem! A gente tenta de novo com calma.',
      emoji: '🌟💛',
    },
  ],
  question: {
    text: 'O que fazemos quando a barriga avisa?',
    answerId: 'penico',
    options: [
      { id: 'penico', label: 'Ir ao penico', emoji: '🚽' },
      { id: 'brincar', label: 'Continuar brincando', emoji: '🧸' },
      { id: 'esconder', label: 'Esconder', emoji: '🙈' },
    ],
  },
}

export const POTTY_ROUTINES = [
  {
    id: 'xixi',
    title: 'Xixi no penico',
    emoji: '🚽',
    color: '#8b6ce8',
    speech: 'Vamos fazer xixi no penico, um passo de cada vez.',
    steps: [
      { id: 'avisar', label: 'Avisar', emoji: '💬', speech: 'Primeiro, aviso: xixi!' },
      { id: 'sentar', label: 'Sentar no penico', emoji: '🚽', speech: 'Depois, sento no penico com calma.' },
      { id: 'limpar', label: 'Limpar com papel', emoji: '🧻', speech: 'Agora, limpo com papel.' },
      { id: 'lavar', label: 'Lavar as mãos', emoji: '🧼', speech: 'Por fim, lavo as mãos.' },
    ],
  },
  {
    id: 'coco',
    title: 'Cocô no penico',
    emoji: '🧻',
    color: '#b06ab3',
    speech: 'Vamos fazer cocô no penico com calma.',
    steps: [
      { id: 'avisar', label: 'Avisar', emoji: '💬', speech: 'Primeiro, aviso: cocô!' },
      { id: 'sentar', label: 'Sentar no penico', emoji: '🚽', speech: 'Depois, sento no penico e espero.' },
      { id: 'limpar', label: 'Limpar com papel', emoji: '🧻', speech: 'Agora, limpo com papel.' },
      { id: 'descarga', label: 'Dar descarga', emoji: '🚿', speech: 'Depois, dou descarga.' },
      { id: 'lavar', label: 'Lavar as mãos', emoji: '🧼', speech: 'Por fim, lavo as mãos.' },
    ],
  },
  {
    id: 'maos',
    title: 'Lavar as mãos',
    emoji: '🧼',
    color: '#1f8aad',
    speech: 'Vamos lavar as mãos direitinho.',
    steps: [
      { id: 'torneira', label: 'Abrir a torneira', emoji: '🚰', speech: 'Primeiro, abro a torneira.' },
      { id: 'molhar', label: 'Molhar as mãos', emoji: '💧', speech: 'Depois, molho as mãos.' },
      { id: 'sabonete', label: 'Esfregar o sabonete', emoji: '🧼', speech: 'Agora, esfrego o sabonete.' },
      { id: 'secar', label: 'Secar com a toalha', emoji: '🧻', speech: 'Por fim, seco com a toalha.' },
    ],
  },
]

/** Embaralha os passos de cada rotina para a criança escolher a ordem. */
export function buildRoutineRounds(random = Math.random) {
  return POTTY_ROUTINES.map((routine) => ({
    ...routine,
    options: shuffle(routine.steps, random),
  }))
}

export function nextRoutineStep(routine, placedCount) {
  if (!routine?.steps) return null
  return routine.steps[placedCount] ?? null
}

export function isNextRoutineStep(routine, placedCount, stepId) {
  return nextRoutineStep(routine, placedCount)?.id === stepId
}

export function isRoutineComplete(routine, placedCount) {
  return Boolean(routine?.steps) && placedCount >= routine.steps.length
}

export function getPageInteraction(page) {
  if (!page?.interaction) return null
  const interaction = page.interaction
  if (!interaction.prompt || !interaction.answerId || !Array.isArray(interaction.options)) return null
  return interaction
}

export function isInteractionCorrect(interaction, optionId) {
  return Boolean(interaction) && interaction.answerId === optionId
}
