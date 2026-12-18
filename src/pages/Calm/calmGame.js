import { shuffle } from '../../utils/random.js'

/**
 * Mundo da Calma
 * 1) Reconhecer sentimentos pelo rostinho e pela cena.
 * 2) Escolher atitudes que acalmam quando o corpo fica agitado.
 * 3) Respirar junto com o Coala (inspira e expira).
 */

export const FEELINGS = [
  { id: 'alegre', label: 'Alegre', lower: 'alegre', emoji: '😄', color: '#f2b705' },
  { id: 'triste', label: 'Triste', lower: 'triste', emoji: '😢', color: '#4a90d9' },
  { id: 'bravo', label: 'Bravo', lower: 'bravo', emoji: '😠', color: '#e05a6d' },
  { id: 'medo', label: 'Com medo', lower: 'com medo', emoji: '😨', color: '#8b6ce8' },
  { id: 'cansado', label: 'Cansado', lower: 'cansado', emoji: '😴', color: '#6f9f3d' },
  { id: 'calmo', label: 'Calmo', lower: 'calmo', emoji: '😌', color: '#2ec4a6' },
]

export const FEELINGS_BY_ID = Object.fromEntries(FEELINGS.map((feeling) => [feeling.id, feeling]))

export const FEELING_PROMPTS = [
  {
    id: 'alegre',
    sceneEmoji: '😄🎈',
    scene: 'O amigo está sorrindo e pulando de alegria.',
    prompt: 'Como o amigo está se sentindo?',
    answerId: 'alegre',
    optionIds: ['alegre', 'triste', 'bravo'],
  },
  {
    id: 'triste',
    sceneEmoji: '😢🧸',
    scene: 'O amigo perdeu o brinquedo e está chorando.',
    prompt: 'Como o amigo está se sentindo?',
    answerId: 'triste',
    optionIds: ['triste', 'alegre', 'bravo'],
  },
  {
    id: 'bravo',
    sceneEmoji: '😠💢',
    scene: 'O amigo está com o rosto vermelho e os punhos fechados.',
    prompt: 'Como o amigo está se sentindo?',
    answerId: 'bravo',
    optionIds: ['bravo', 'calmo', 'triste'],
  },
  {
    id: 'medo',
    sceneEmoji: '😨⛈️',
    scene: 'O amigo viu um trovão e se escondeu.',
    prompt: 'Como o amigo está se sentindo?',
    answerId: 'medo',
    optionIds: ['medo', 'alegre', 'bravo'],
  },
  {
    id: 'cansado',
    sceneEmoji: '😴🛏️',
    scene: 'O amigo está bocejando e esfregando os olhos.',
    prompt: 'Como o amigo está se sentindo?',
    answerId: 'cansado',
    optionIds: ['cansado', 'bravo', 'alegre'],
  },
  {
    id: 'calmo',
    sceneEmoji: '😌🌿',
    scene: 'O amigo respirou fundo e ficou tranquilo.',
    prompt: 'Como o amigo está se sentindo?',
    answerId: 'calmo',
    optionIds: ['calmo', 'medo', 'triste'],
  },
]

export function buildFeelingRounds(random = Math.random) {
  return shuffle(FEELING_PROMPTS, random).map((item, index) => {
    const feeling = FEELINGS_BY_ID[item.answerId]
    return {
      ...item,
      id: `${item.id}-${index}`,
      color: feeling.color,
      speech: `${item.scene} ${item.prompt}`,
      options: shuffle(item.optionIds, random).map((id) => ({ ...FEELINGS_BY_ID[id] })),
      correctId: item.answerId,
      successMessage: `Isso! O amigo está ${feeling.lower}!`,
      successSpeech: `Isso! O amigo está ${feeling.lower}.`,
      retryMessage: 'Quase! Olhe bem o rostinho e tente de novo.',
      hintMessage: `Olha o rostinho: o amigo está ${feeling.lower}!`,
    }
  })
}

export const CALM_SCENARIOS = [
  {
    id: 'gritar',
    title: 'Vontade de gritar',
    sceneEmoji: '😱💥',
    prompt: 'Estou com vontade de gritar. O que posso fazer?',
    speech: 'Estou com vontade de gritar. O que posso fazer? Respiro fundo e peço ajuda ou grito bem alto?',
    answerId: 'respirar',
    options: [
      { id: 'respirar', emoji: '🌬️', label: 'Respiro fundo e peço ajuda' },
      { id: 'gritar', emoji: '😱', label: 'Grito bem alto' },
    ],
    successMessage: 'Isso! Respirar fundo e pedir ajuda acalma o coração.',
    successSpeech: 'Isso! Respirar fundo e pedir ajuda acalma o coração.',
    retryMessage: 'Gritar bem alto assusta os amigos. Tente respirar e pedir ajuda.',
    hintMessage: 'Olha a escolha que acalma: respirar fundo e pedir ajuda!',
  },
  {
    id: 'correr',
    title: 'Vontade de correr',
    sceneEmoji: '🏃💨',
    prompt: 'Estou muito agitado e quero correr. O que posso fazer?',
    speech: 'Estou muito agitado e quero correr. O que posso fazer? Vou para o tapete ou corro e esbarro nos amigos?',
    answerId: 'tapete',
    options: [
      { id: 'tapete', emoji: '🧸', label: 'Vou para o tapete ou aperto uma almofada' },
      { id: 'correr', emoji: '💥', label: 'Corro e esbarro nos amigos' },
    ],
    successMessage: 'Muito bem! Mexer o corpo com calma é seguro.',
    successSpeech: 'Muito bem! Mexer o corpo no tapete ou apertar uma almofada é seguro.',
    retryMessage: 'Correr e esbarrar pode machucar. Tente ir para o tapete.',
    hintMessage: 'Olha a escolha segura: ir para o tapete ou apertar uma almofada!',
  },
  {
    id: 'sentar',
    title: 'Hora de ficar sentado',
    sceneEmoji: '🪑✏️',
    prompt: 'Estou na atividade e não consigo ficar sentado. O que posso fazer?',
    speech: 'Estou na atividade e não consigo ficar sentado. O que posso fazer? Peço uma pausa e volto depois ou levanto e saio correndo?',
    answerId: 'pausa',
    options: [
      { id: 'pausa', emoji: '⏸️', label: 'Peço uma pausa e volto depois' },
      { id: 'sair', emoji: '🏃', label: 'Levanto e saio correndo' },
    ],
    successMessage: 'Isso! Pedir uma pausa ajuda a voltar com calma.',
    successSpeech: 'Isso! Pedir uma pausa ajuda a voltar com calma para a atividade.',
    retryMessage: 'Sair correndo atrapalha a atividade. Tente pedir uma pausa.',
    hintMessage: 'Olha a escolha que ajuda: pedir uma pausa e voltar depois!',
  },
  {
    id: 'brinquedo',
    title: 'O brinquedo que eu queria',
    sceneEmoji: '🧸😠',
    prompt: 'Um amigo pegou o brinquedo que eu queria. O que posso fazer?',
    speech: 'Um amigo pegou o brinquedo que eu queria. O que posso fazer? Respiro e peço com jeitinho ou grito e empurro o amigo?',
    answerId: 'calma',
    options: [
      { id: 'calma', emoji: '💛', label: 'Respiro e peço com jeitinho' },
      { id: 'empurrar', emoji: '😠', label: 'Grito e empurro o amigo' },
    ],
    successMessage: 'Muito bem! Respirar e pedir com jeitinho é melhor.',
    successSpeech: 'Muito bem! Respirar e pedir com jeitinho resolve com carinho.',
    retryMessage: 'Gritar e empurrar deixa o amigo triste. Tente respirar e pedir.',
    hintMessage: 'Olha a escolha de amigo: respirar e pedir com jeitinho!',
  },
  {
    id: 'barulho',
    title: 'Barulho incômodo',
    sceneEmoji: '🔊🙉',
    prompt: 'O barulho está me incomodando. O que posso fazer?',
    speech: 'O barulho está me incomodando. O que posso fazer? Tapo os ouvidos e peço ajuda ou grito para todos pararem?',
    answerId: 'ajuda',
    options: [
      { id: 'ajuda', emoji: '🤗', label: 'Tapo os ouvidos e peço ajuda' },
      { id: 'gritar', emoji: '😱', label: 'Grito para todos pararem' },
    ],
    successMessage: 'Isso! Pedir ajuda com calma é muito esperto.',
    successSpeech: 'Isso! Tapar os ouvidos e pedir ajuda com calma é muito esperto.',
    retryMessage: 'Gritar para todos aumenta o barulho. Tente pedir ajuda.',
    hintMessage: 'Olha a escolha que acalma: tapar os ouvidos e pedir ajuda!',
  },
  {
    id: 'mexer',
    title: 'Meu corpo quer se mexer',
    sceneEmoji: '🤸✨',
    prompt: 'Meu corpo quer pular e balançar os braços. O que podemos fazer?',
    speech: 'Meu corpo quer pular e balançar os braços. O que podemos fazer? Pular no tapete, com segurança, ou pular em cima dos amigos?',
    answerId: 'tapete',
    options: [
      { id: 'tapete', emoji: '🤸', label: 'Pulo no tapete, com segurança' },
      { id: 'amigos', emoji: '😱', label: 'Pulo em cima dos amigos' },
    ],
    successMessage: 'Muito bem! O corpo pode se mexer no lugar seguro.',
    successSpeech: 'Muito bem! O corpo pode pular e se mexer no tapete, com segurança.',
    retryMessage: 'Pular em cima dos amigos machuca. Tente pular no tapete.',
    hintMessage: 'Olha a escolha segura: pular no tapete!',
  },
]

export function buildCalmScenarioRounds(random = Math.random) {
  return shuffle(CALM_SCENARIOS, random).map((scenario, index) => ({
    ...scenario,
    id: `${scenario.id}-${index}`,
    color: '#4a90d9',
    options: shuffle(scenario.options, random),
    correctId: scenario.answerId,
  }))
}

export const BREATHING_CYCLES = 3

export const BREATHING_PHASES = {
  in: {
    id: 'in',
    text: 'Inspira... cheira a flor.',
    speech: 'Inspira... cheira a flor.',
    emoji: '🌸',
    durationMs: 3500,
  },
  out: {
    id: 'out',
    text: 'Expira... sopra a vela.',
    speech: 'Expira... sopra a vela.',
    emoji: '🕯️',
    durationMs: 4500,
  },
}
