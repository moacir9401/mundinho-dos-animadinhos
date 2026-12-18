import { sample, shuffle } from '../../utils/random.js'

/**
 * Mundo do Corpo
 * Partes do corpo (com posições na figura) e combinados de espaço pessoal.
 * O objetivo é nomear, reconhecer e cuidar do próprio corpo e dos amigos.
 */

export const BODY_PARTS = [
  {
    id: 'cabeca',
    label: 'Cabeça',
    emoji: '🙂',
    color: '#ffd23f',
    question: 'Onde está a cabeça?',
    speech: 'Cabeça! A cabeça fica no alto do corpo.',
    hotspot: { left: 31.5, top: 2.5, width: 37, height: 26.5 },
  },
  {
    id: 'olhos',
    label: 'Olhos',
    emoji: '👀',
    color: '#3a86ff',
    question: 'Onde estão os olhos?',
    speech: 'Olhos! Com os olhos a gente vê as coisas.',
    hotspot: { left: 40, top: 13, width: 20, height: 5.5 },
  },
  {
    id: 'nariz',
    label: 'Nariz',
    emoji: '👃',
    color: '#ff8c42',
    question: 'Onde está o nariz?',
    speech: 'Nariz! Com o nariz a gente sente o cheirinho.',
    hotspot: { left: 46, top: 16.5, width: 8, height: 4.5 },
  },
  {
    id: 'boca',
    label: 'Boca',
    emoji: '👄',
    color: '#e05a6d',
    question: 'Onde está a boca?',
    speech: 'Boca! Com a boca a gente fala e sorri.',
    hotspot: { left: 42, top: 21, width: 16, height: 5 },
  },
  {
    id: 'orelha',
    label: 'Orelha',
    emoji: '👂',
    color: '#b06ab3',
    question: 'Onde está a orelha?',
    speech: 'Orelha! Com a orelha a gente escuta os sons.',
    hotspot: { left: 26, top: 14, width: 8, height: 7.5 },
  },
  {
    id: 'braco',
    label: 'Braço',
    emoji: '💪',
    color: '#2ec4a6',
    question: 'Onde está o braço?',
    speech: 'Braço! O braço ajuda a abraçar e pegar as coisas.',
    hotspot: { left: 14, top: 33, width: 19, height: 17 },
  },
  {
    id: 'mao',
    label: 'Mão',
    emoji: '✋',
    color: '#f2b705',
    question: 'Onde está a mão?',
    speech: 'Mão! Com as mãos a gente toca, desenha e dá tchau.',
    hotspot: { left: 12, top: 49.5, width: 15, height: 9.5 },
  },
  {
    id: 'barriga',
    label: 'Barriga',
    emoji: '🫃',
    color: '#ff7ac6',
    question: 'Onde está a barriga?',
    speech: 'Barriga! É na barriga que fica o nosso umbigo.',
    hotspot: { left: 34, top: 38, width: 32, height: 21 },
  },
  {
    id: 'perna',
    label: 'Perna',
    emoji: '🦵',
    color: '#6f9f3d',
    question: 'Onde está a perna?',
    speech: 'Perna! As pernas ajudam a andar e correr.',
    hotspot: { left: 37, top: 63, width: 12, height: 18 },
  },
  {
    id: 'pe',
    label: 'Pé',
    emoji: '🦶',
    color: '#8b6ce8',
    question: 'Onde está o pé?',
    speech: 'Pé! Os pés ficam no chão e calçam o tênis.',
    hotspot: { left: 33, top: 82, width: 18, height: 8 },
  },
]

export const BODY_PARTS_BY_ID = Object.fromEntries(BODY_PARTS.map((part) => [part.id, part]))

export const BODY_QUIZ_ROUNDS = 6

/** Sorteia algumas partes do corpo para a criança apontar na figura. */
export function buildBodyQuizRounds(random = Math.random) {
  return sample(BODY_PARTS, BODY_QUIZ_ROUNDS, random).map((part, index) => ({
    id: `${part.id}-${index}`,
    partId: part.id,
    label: part.label,
    question: part.question,
    speech: `${part.question} Toque na figura.`,
    color: part.color,
  }))
}

export const BODY_SPACE_SCENARIOS = [
  {
    id: 'sentado',
    title: 'O amigo está sentado no chão',
    sceneEmoji: '🧒🧸',
    prompt: 'O amigo está sentado no chão. O que fazemos?',
    speech: 'O amigo está sentado no chão. O que fazemos? Sento do lado com as mãos no colo ou pulo em cima dele?',
    answerId: 'sentar',
    options: [
      { id: 'sentar', emoji: '🧘', label: 'Sento do lado, com as mãos no colo' },
      { id: 'pular', emoji: '😱', label: 'Pulo em cima do amigo' },
    ],
    successMessage: 'Isso! Cada um tem o seu espacinho.',
    successSpeech: 'Isso! Cada um tem o seu espacinho. Sentar do lado é respeitoso.',
    retryMessage: 'Pular em cima do amigo machuca. Tente sentar do lado.',
    hintMessage: 'Olha a escolha de cuidado: sentar do lado, com as mãos no colo!',
  },
  {
    id: 'roupa',
    title: 'Quero brincar com o amigo',
    sceneEmoji: '🧒👕',
    prompt: 'Quero chamar o amigo para brincar. O que fazemos?',
    speech: 'Quero chamar o amigo para brincar. O que fazemos? Falo com calma ou puxo a roupa dele?',
    answerId: 'falar',
    options: [
      { id: 'falar', emoji: '💬', label: 'Falo com calma: posso brincar?' },
      { id: 'puxar', emoji: '😠', label: 'Puxo a roupa dele' },
    ],
    successMessage: 'Muito bem! Falar com calma é melhor do que puxar.',
    successSpeech: 'Muito bem! Falar com calma é melhor do que puxar a roupa do amigo.',
    retryMessage: 'Puxar a roupa atrapalha o amigo. Tente falar com calma.',
    hintMessage: 'Olha a escolha gentil: falar com calma!',
  },
  {
    id: 'correr',
    title: 'Vontade de correr',
    sceneEmoji: '🏃💨',
    prompt: 'Estou com vontade de correr. Onde corremos?',
    speech: 'Estou com vontade de correr. Onde corremos? No pátio, com cuidado, ou pela sala esbarrando nos amigos?',
    answerId: 'patio',
    options: [
      { id: 'patio', emoji: '🌳', label: 'Corro no pátio, com cuidado' },
      { id: 'sala', emoji: '💥', label: 'Corro pela sala e esbarro nos amigos' },
    ],
    successMessage: 'Isso! Correr no pátio com cuidado é seguro.',
    successSpeech: 'Isso! Correr no pátio com cuidado é seguro para todos.',
    retryMessage: 'Correr pela sala pode machucar os amigos. Tente correr no pátio.',
    hintMessage: 'Olha a escolha segura: correr no pátio, com cuidado!',
  },
  {
    id: 'braco',
    title: 'O amigo está pertinho',
    sceneEmoji: '🧒↔️🧒',
    prompt: 'O amigo está perto de mim. O que fazemos?',
    speech: 'O amigo está perto de mim. O que fazemos? Fico no meu espacinho ou seguro o braço dele?',
    answerId: 'espaco',
    options: [
      { id: 'espaco', emoji: '🙌', label: 'Fico no meu espacinho' },
      { id: 'segurar', emoji: '✋', label: 'Seguro o braço dele' },
    ],
    successMessage: 'Muito bem! Respeitar o espaço do amigo é cuidar.',
    successSpeech: 'Muito bem! Respeitar o espaço do amigo é cuidar dos amigos.',
    retryMessage: 'Segurar o braço pode incomodar. Tente ficar no seu espacinho.',
    hintMessage: 'Olha a escolha de cuidado: ficar no meu espacinho!',
  },
  {
    id: 'pular',
    title: 'Meu corpo quer se mexer',
    sceneEmoji: '🦘🧸',
    prompt: 'Estou agitado e quero pular. O que fazemos?',
    speech: 'Estou agitado e quero pular. O que fazemos? Pulo no tapete ou pulo em cima dos amigos?',
    answerId: 'tapete',
    options: [
      { id: 'tapete', emoji: '🤸', label: 'Pulo no tapete ou aperto uma almofada' },
      { id: 'amigos', emoji: '😱', label: 'Pulo em cima dos amigos' },
    ],
    successMessage: 'Isso! Mexer o corpo no lugar certo é legal.',
    successSpeech: 'Isso! Mexer o corpo no tapete ou apertar uma almofada é legal e seguro.',
    retryMessage: 'Pular em cima dos amigos machuca. Tente pular no tapete.',
    hintMessage: 'Olha a escolha segura: pular no tapete ou apertar uma almofada!',
  },
  {
    id: 'brinquedo',
    title: 'O brinquedo na mão do amigo',
    sceneEmoji: '🧸✋',
    prompt: 'O amigo está com um brinquedo. O que fazemos?',
    speech: 'O amigo está com um brinquedo. O que fazemos? Espero e peço com jeitinho ou tiro o brinquedo da mão dele?',
    answerId: 'esperar',
    options: [
      { id: 'esperar', emoji: '💛', label: 'Espero e peço com jeitinho' },
      { id: 'tirar', emoji: '😠', label: 'Tiro o brinquedo da mão dele' },
    ],
    successMessage: 'Muito bem! Pedir com jeitinho é brincar junto.',
    successSpeech: 'Muito bem! Esperar e pedir com jeitinho é brincar junto.',
    retryMessage: 'Tirar o brinquedo da mão do amigo não é legal. Tente pedir com jeitinho.',
    hintMessage: 'Olha a escolha de amigo: esperar e pedir com jeitinho!',
  },
]

/** Embaralha as cenas e as atitudes de espaço pessoal. */
export function buildBodySpaceRounds(random = Math.random) {
  return shuffle(BODY_SPACE_SCENARIOS, random).map((scenario, index) => ({
    ...scenario,
    id: `${scenario.id}-${index}`,
    options: shuffle(scenario.options, random),
    correctId: scenario.answerId,
    color: '#0e9f8f',
  }))
}
