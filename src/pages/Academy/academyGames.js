import { CHARACTERS } from '../../data/characters.js'
import { LETTERS } from '../../data/letters.js'
import { NUMBER_SETS } from '../../data/numbers.js'
import { shuffle, sample } from '../../utils/random.js'

/**
 * Lógica pura dos jogos da Academia dos Animadinhos.
 * Nada aqui toca no DOM: os componentes visuais apenas montam e reagem a estes
 * dados, o que permite testar as regras sem navegador.
 */

/* ============================== OFICINA ================================== */

export const WORKSHOP_LEVELS = {
  1: {
    id: 'oficina-1',
    title: 'Torre grande',
    speech: 'Vamos montar uma torre. Arraste os blocos grandes para a torre.',
    free: true,
    blocks: [
      { id: 'bloco-vermelho', label: 'vermelho', color: '#e05252', dark: '#a82f2f', width: 92 },
      { id: 'bloco-azul', label: 'azul', color: '#3a86ff', dark: '#1f5fc7', width: 92 },
      { id: 'bloco-amarelo', label: 'amarelo', color: '#f2b705', dark: '#b58a00', width: 92 },
    ],
  },
  2: {
    id: 'oficina-2',
    title: 'Torre colorida',
    speech: 'Agora siga as cores da torre. Arraste o bloco da cor certa.',
    free: false,
    sequence: ['bloco-vermelho', 'bloco-azul', 'bloco-amarelo', 'bloco-verde'],
    blocks: [
      { id: 'bloco-vermelho', label: 'vermelho', color: '#e05252', dark: '#a82f2f', width: 82 },
      { id: 'bloco-azul', label: 'azul', color: '#3a86ff', dark: '#1f5fc7', width: 82 },
      { id: 'bloco-amarelo', label: 'amarelo', color: '#f2b705', dark: '#b58a00', width: 82 },
      { id: 'bloco-verde', label: 'verde', color: '#2e9e5b', dark: '#1c6e3d', width: 82 },
    ],
  },
  3: {
    id: 'oficina-3',
    title: 'Torre do desafio',
    speech: 'Última torre! Olhe o modelo e coloque cada bloco no lugar.',
    free: false,
    sequence: ['bloco-azul', 'bloco-vermelho', 'bloco-verde', 'bloco-amarelo', 'bloco-rosa'],
    blocks: [
      { id: 'bloco-azul', label: 'azul', color: '#3a86ff', dark: '#1f5fc7', width: 74 },
      { id: 'bloco-vermelho', label: 'vermelho', color: '#e05252', dark: '#a82f2f', width: 74 },
      { id: 'bloco-verde', label: 'verde', color: '#2e9e5b', dark: '#1c6e3d', width: 74 },
      { id: 'bloco-amarelo', label: 'amarelo', color: '#f2b705', dark: '#b58a00', width: 74 },
      { id: 'bloco-rosa', label: 'rosa', color: '#ff7ac6', dark: '#c93a92', width: 74 },
    ],
  },
}

export function buildWorkshopRound(level = 1) {
  const config = WORKSHOP_LEVELS[level] ?? WORKSHOP_LEVELS[1]
  return {
    ...config,
    placedTarget: config.sequence ?? config.blocks.map((block) => block.id),
  }
}

export function nextWorkshopBlock(round, placedIds = []) {
  if (!round?.blocks) return null
  if (round.free) {
    return round.blocks.find((block) => !placedIds.includes(block.id)) ?? null
  }
  const nextId = round.sequence?.[placedIds.length] ?? null
  return round.blocks.find((block) => block.id === nextId) ?? null
}

export function canPlaceWorkshopBlock(round, placedIds, blockId) {
  if (!round?.blocks || placedIds.includes(blockId)) return false
  if (round.free) return round.blocks.some((block) => block.id === blockId)
  return nextWorkshopBlock(round, placedIds)?.id === blockId
}

export function isWorkshopComplete(round, placedIds = []) {
  return Boolean(round?.blocks) && placedIds.length >= round.blocks.length
}

/* ============================== ENCONTRE ================================= */

const ENCONTRE_CHARACTER_IDS = ['dino', 'coelhinha', 'corujinha', 'cachorrinho', 'pintinho', 'coala', 'monstrinho']

function characterPool() {
  return CHARACTERS.filter((character) => ENCONTRE_CHARACTER_IDS.includes(character.id))
}

export function buildEncontreRounds(level = 1, random = Math.random) {
  const pool = characterPool()
  const optionCount = level === 1 ? 2 : level === 2 ? 3 : 4
  const roundCount = 4
  const rounds = []

  for (let index = 0; index < roundCount; index += 1) {
    const useDifferent = level >= 2 && index === roundCount - 1
    const target = sample(pool, 1, random)[0]

    if (!useDifferent) {
      const distractors = sample(
        pool.filter((character) => character.id !== target.id),
        Math.max(1, optionCount - 1),
        random,
      )
      const options = shuffle(
        [
          { ...target, id: `${target.id}-alvo`, characterId: target.id, isTarget: true },
          ...distractors.map((character) => ({
            ...character,
            id: `${character.id}-${index}`,
            characterId: character.id,
            isTarget: false,
          })),
        ],
        random,
      )
      rounds.push({
        id: `encontre-${index}`,
        kind: 'same',
        target,
        options,
        correctId: `${target.id}-alvo`,
        prompt: 'Encontre o amigo igual.',
        speech: `Encontre o ${target.name}.`,
        color: '#5b6ee1',
      })
      continue
    }

    const different = sample(
      pool.filter((character) => character.id !== target.id),
      1,
      random,
    )[0]
    const copies = Array.from({ length: optionCount - 1 }, (_, copyIndex) => ({
      ...target,
      id: `${target.id}-copia-${copyIndex}`,
      characterId: target.id,
      isTarget: false,
    }))
    const options = shuffle(
      [
        ...copies,
        {
          ...different,
          id: `${different.id}-diferente`,
          characterId: different.id,
          isTarget: true,
        },
      ],
      random,
    )
    rounds.push({
      id: `encontre-${index}`,
      kind: 'different',
      target,
      options,
      correctId: `${different.id}-diferente`,
      prompt: 'Qual amigo é diferente?',
      speech: 'Um amigo é diferente dos outros. Qual é?',
      color: '#5b6ee1',
    })
  }

  return rounds
}

/* =============================== CAMINHO ================================= */

export const PATH_LEVELS = [
  {
    id: 'caminho-1',
    title: 'Caminho da casa',
    speech: 'Coloque o dedo no ponto verde e leve o Dino até a casa.',
    d: 'M 70 300 L 530 300',
    waypoints: [
      { x: 70, y: 300 },
      { x: 190, y: 300 },
      { x: 310, y: 300 },
      { x: 430, y: 300 },
      { x: 530, y: 300 },
    ],
    scenery: [
      { emoji: '🌳', x: 130, y: 250 },
      { emoji: '🌼', x: 350, y: 250 },
      { emoji: '☁️', x: 260, y: 70 },
      { emoji: '🏠', x: 545, y: 275 },
    ],
    color: '#2ec4a6',
  },
  {
    id: 'caminho-2',
    title: 'Caminho da floresta',
    speech: 'Agora o caminho faz curvas. Passe o dedo com calma até a casa.',
    d: 'M 70 300 C 120 140, 260 120, 340 220 S 470 300, 530 150',
    waypoints: [
      { x: 70, y: 300 },
      { x: 150, y: 205 },
      { x: 260, y: 150 },
      { x: 360, y: 220 },
      { x: 460, y: 275 },
      { x: 530, y: 150 },
    ],
    scenery: [
      { emoji: '🌲', x: 110, y: 250 },
      { emoji: '🌲', x: 300, y: 90 },
      { emoji: '🦋', x: 410, y: 140 },
      { emoji: '☀️', x: 530, y: 55 },
      { emoji: '🏠', x: 555, y: 130 },
    ],
    color: '#3a86ff',
  },
  {
    id: 'caminho-3',
    title: 'Caminho da montanha',
    speech: 'O caminho sobe e desce. Leve o Dino até a casa com cuidado.',
    d: 'M 70 300 L 160 130 L 280 280 L 400 120 L 530 250',
    waypoints: [
      { x: 70, y: 300 },
      { x: 160, y: 130 },
      { x: 280, y: 280 },
      { x: 400, y: 120 },
      { x: 530, y: 250 },
    ],
    scenery: [
      { emoji: '⛰️', x: 150, y: 90 },
      { emoji: '🌲', x: 330, y: 90 },
      { emoji: '🪨', x: 300, y: 300 },
      { emoji: '🌈', x: 240, y: 55 },
      { emoji: '🏠', x: 555, y: 235 },
    ],
    color: '#e07a1f',
  },
]

export function getPathLevel(level = 1) {
  return PATH_LEVELS[Math.min(PATH_LEVELS.length - 1, Math.max(0, level - 1))]
}

export function nextPathWaypoint(path, reachedCount = 1) {
  return path?.waypoints?.[reachedCount] ?? null
}

export function isPathComplete(path, reachedCount = 1) {
  return Boolean(path?.waypoints) && reachedCount >= path.waypoints.length
}

export function distanceToWaypoint(x, y, waypoint) {
  if (!waypoint) return Number.POSITIVE_INFINITY
  return Math.hypot(x - waypoint.x, y - waypoint.y)
}

/* ============================= CONVERSANDO =============================== */

const CONVERSANDO_SETS = [
  {
    id: 'bola',
    prompt: 'Onde está a bola?',
    speech: 'Onde está a bola? Toque na bola.',
    scene: '⚽🧸🚗',
    answerId: 'bola',
    options: [
      { id: 'bola', emoji: '⚽', label: 'Bola' },
      { id: 'urso', emoji: '🧸', label: 'Ursinho' },
      { id: 'carro', emoji: '🚗', label: 'Carro' },
      { id: 'flor', emoji: '🌸', label: 'Flor' },
    ],
  },
  {
    id: 'vaca',
    prompt: 'Qual animal faz muuu?',
    speech: 'Muuu! Qual animal faz muuu?',
    scene: '🐮🦆🐱',
    answerId: 'vaca',
    options: [
      { id: 'vaca', emoji: '🐮', label: 'Vaca' },
      { id: 'pato', emoji: '🦆', label: 'Pato' },
      { id: 'gato', emoji: '🐱', label: 'Gato' },
      { id: 'cachorro', emoji: '🐶', label: 'Cachorro' },
    ],
  },
  {
    id: 'mao',
    prompt: 'Onde está a mão?',
    speech: 'Onde está a mão? Toque na mão.',
    scene: '✋🦶👂',
    answerId: 'mao',
    options: [
      { id: 'mao', emoji: '✋', label: 'Mão' },
      { id: 'pe', emoji: '🦶', label: 'Pé' },
      { id: 'orelha', emoji: '👂', label: 'Orelha' },
      { id: 'nariz', emoji: '👃', label: 'Nariz' },
    ],
  },
  {
    id: 'gato-fome',
    prompt: 'O gato está com fome. O que ele quer?',
    speech: 'O gato está com fome. O que ele quer?',
    scene: '🐱🍽️',
    answerId: 'peixe',
    options: [
      { id: 'peixe', emoji: '🐟', label: 'Peixe' },
      { id: 'bola', emoji: '⚽', label: 'Bola' },
      { id: 'cama', emoji: '🛏️', label: 'Cama' },
      { id: 'sapato', emoji: '👟', label: 'Sapato' },
    ],
  },
  {
    id: 'chuva',
    prompt: 'Está chovendo. O que usamos?',
    speech: 'Está chovendo. O que usamos para não molhar?',
    scene: '🌧️🧒',
    answerId: 'guarda-chuva',
    options: [
      { id: 'guarda-chuva', emoji: '☂️', label: 'Guarda-chuva' },
      { id: 'oculos', emoji: '🕶️', label: 'Óculos' },
      { id: 'bolo', emoji: '🍰', label: 'Bolo' },
      { id: 'bola', emoji: '⚽', label: 'Bola' },
    ],
  },
  {
    id: 'banho',
    prompt: 'Hora do banho. O que usamos?',
    speech: 'Hora do banho. O que usamos para ficar limpinhos?',
    scene: '🛁🧒',
    answerId: 'sabonete',
    options: [
      { id: 'sabonete', emoji: '🧼', label: 'Sabonete' },
      { id: 'lapis', emoji: '✏️', label: 'Lápis' },
      { id: 'maca', emoji: '🍎', label: 'Maçã' },
      { id: 'carro', emoji: '🚗', label: 'Carro' },
    ],
  },
  {
    id: 'flor',
    prompt: 'Qual é a flor?',
    speech: 'Qual é a flor? Toque na flor.',
    scene: '🌸🌳🍎',
    answerId: 'flor',
    options: [
      { id: 'flor', emoji: '🌸', label: 'Flor' },
      { id: 'arvore', emoji: '🌳', label: 'Árvore' },
      { id: 'maca', emoji: '🍎', label: 'Maçã' },
      { id: 'sol', emoji: '☀️', label: 'Sol' },
    ],
  },
  {
    id: 'carro',
    prompt: 'Qual é o carro?',
    speech: 'Qual é o carro? Toque no carro.',
    scene: '🚗🚲✈️',
    answerId: 'carro',
    options: [
      { id: 'carro', emoji: '🚗', label: 'Carro' },
      { id: 'bicicleta', emoji: '🚲', label: 'Bicicleta' },
      { id: 'aviao', emoji: '✈️', label: 'Avião' },
      { id: 'trem', emoji: '🚂', label: 'Trem' },
    ],
  },
]

export function buildConversandoRounds(level = 1, random = Math.random) {
  const roundCount = level === 1 ? 3 : 4
  const optionCount = level === 3 ? 4 : 3
  const sets = sample(CONVERSANDO_SETS, roundCount, random)

  return sets.map((set, index) => {
    const correct = set.options.find((option) => option.id === set.answerId)
    const distractors = sample(
      set.options.filter((option) => option.id !== set.answerId),
      Math.max(1, optionCount - 1),
      random,
    )
    const options = shuffle([correct, ...distractors], random).map((option) => ({
      ...option,
      id: `${set.id}-${option.id}`,
    }))
    return {
      id: `${set.id}-${index}`,
      prompt: set.prompt,
      speech: set.speech,
      scene: set.scene,
      options,
      correctId: `${set.id}-${set.answerId}`,
      color: '#118ab2',
    }
  })
}

/* =============================== JUNTOS ================================== */

const JUNTOS_SCENARIOS = [
  {
    id: 'mesmo-brinquedo',
    title: 'O mesmo brinquedo',
    sceneEmoji: '🧸🧒🧒',
    prompt: 'Os dois querem o ursinho. O que fazemos?',
    speech: 'Os dois querem o ursinho. O que fazemos? Brincamos juntos ou puxamos o ursinho?',
    answerId: 'dividir',
    options: [
      { id: 'dividir', emoji: '🤝', label: 'Brincamos juntos' },
      { id: 'puxar', emoji: '😠', label: 'Puxo o ursinho' },
    ],
    successMessage: 'Isso! Brincar junto é mais divertido. O amigo ficou feliz!',
    successSpeech: 'Isso! Brincar junto é mais divertido. O amigo ficou feliz!',
    retryMessage: 'Puxar o brinquedo deixa o amigo triste. Tente dividir.',
    hintMessage: 'Olha a escolha gentil: brincar juntos!',
  },
  {
    id: 'blocos',
    title: 'Os blocos do amigo',
    sceneEmoji: '🧱🧒',
    prompt: 'O amigo está usando os blocos. O que fazemos?',
    speech: 'O amigo está usando os blocos. O que fazemos? Peço com carinho ou pego sem falar?',
    answerId: 'pedir',
    options: [
      { id: 'pedir', emoji: '💛', label: 'Peço com carinho' },
      { id: 'pegar', emoji: '😠', label: 'Pego sem falar' },
    ],
    successMessage: 'Muito bem! Pedir com carinho é brincar junto.',
    successSpeech: 'Muito bem! Pedir com carinho é brincar junto.',
    retryMessage: 'Pegar sem falar pode deixar o amigo triste. Tente pedir.',
    hintMessage: 'Olha a escolha gentil: pedir com carinho!',
  },
  {
    id: 'amigo-caiu',
    title: 'O amigo caiu',
    sceneEmoji: '🧒🩹',
    prompt: 'O amigo caiu e ficou triste. O que fazemos?',
    speech: 'O amigo caiu e ficou triste. O que fazemos? Ajudo ou rio?',
    answerId: 'ajudar',
    options: [
      { id: 'ajudar', emoji: '🤝', label: 'Ajudo o amigo' },
      { id: 'rir', emoji: '😂', label: 'Rio do amigo' },
    ],
    successMessage: 'Isso! Ajudar o amigo deixa o coração quentinho.',
    successSpeech: 'Isso! Ajudar o amigo deixa o coração quentinho.',
    retryMessage: 'Rir de quem caiu deixa o amigo mais triste. Tente ajudar.',
    hintMessage: 'Olha a escolha gentil: ajudar o amigo!',
  },
  {
    id: 'entrar-na-brincadeira',
    title: 'Quero brincar também',
    sceneEmoji: '🧒🧒🎈',
    prompt: 'Os amigos estão brincando. O que fazemos?',
    speech: 'Os amigos estão brincando. O que fazemos? Peço para entrar ou fico bravo?',
    answerId: 'pedir-para-entrar',
    options: [
      { id: 'pedir-para-entrar', emoji: '🙋', label: 'Peço para brincar' },
      { id: 'ficar-bravo', emoji: '😤', label: 'Fico bravo e saio' },
    ],
    successMessage: 'Muito bem! Pedir para brincar é uma boa ideia.',
    successSpeech: 'Muito bem! Pedir para brincar é uma boa ideia.',
    retryMessage: 'Ficar bravo deixa a brincadeira triste. Tente pedir para entrar.',
    hintMessage: 'Olha a escolha gentil: pedir para brincar!',
  },
  {
    id: 'guardar',
    title: 'Hora de guardar',
    sceneEmoji: '🧸🚗📦',
    prompt: 'A brincadeira terminou. O que fazemos?',
    speech: 'A brincadeira terminou. O que fazemos? Guardamos juntos ou deixamos tudo no chão?',
    answerId: 'guardar',
    options: [
      { id: 'guardar', emoji: '📦', label: 'Guardo com o amigo' },
      { id: 'deixar', emoji: '🙈', label: 'Deixo tudo no chão' },
    ],
    successMessage: 'Isso! Guardar junto deixa o espaço pronto para brincar de novo.',
    successSpeech: 'Isso! Guardar junto deixa o espaço pronto para brincar de novo.',
    retryMessage: 'Deixar tudo no chão atrapalha a próxima brincadeira. Tente guardar.',
    hintMessage: 'Olha a escolha gentil: guardar com o amigo!',
  },
  {
    id: 'abraco',
    title: 'O abraço',
    sceneEmoji: '🧒✋',
    prompt: 'O amigo não quer abraço agora. O que fazemos?',
    speech: 'O amigo não quer abraço agora. O que fazemos? Respeito o não ou puxo o amigo?',
    answerId: 'respeitar',
    options: [
      { id: 'respeitar', emoji: '👋', label: 'Respeito o não' },
      { id: 'puxar', emoji: '😠', label: 'Puxo o amigo' },
    ],
    successMessage: 'Muito bem! Respeitar o não do amigo é muito importante.',
    successSpeech: 'Muito bem! Respeitar o não do amigo é muito importante.',
    retryMessage: 'Puxar o amigo não é legal. Se ele não quer, tudo bem.',
    hintMessage: 'Olha a escolha gentil: respeitar o não!',
  },
  {
    id: 'emprestar',
    title: 'Emprestar o lápis',
    sceneEmoji: '✏️🧒',
    prompt: 'O amigo precisa de um lápis. O que fazemos?',
    speech: 'O amigo precisa de um lápis. O que fazemos? Empresto ou escondo?',
    answerId: 'emprestar',
    options: [
      { id: 'emprestar', emoji: '💛', label: 'Empresto o lápis' },
      { id: 'esconder', emoji: '🙈', label: 'Escondo o lápis' },
    ],
    successMessage: 'Isso! Emprestar ajuda o amigo a terminar a atividade.',
    successSpeech: 'Isso! Emprestar ajuda o amigo a terminar a atividade.',
    retryMessage: 'Esconder o lápis deixa o amigo sem material. Tente emprestar.',
    hintMessage: 'Olha a escolha gentil: emprestar o lápis!',
  },
]

export function buildJuntosRounds(level = 1, random = Math.random) {
  const roundCount = level === 1 ? 3 : 4
  const scenarios = sample(JUNTOS_SCENARIOS, roundCount, random)
  return scenarios.map((scenario, index) => ({
    ...scenario,
    id: `${scenario.id}-${index}`,
    options: shuffle(scenario.options, random),
    correctId: scenario.answerId,
    color: '#e05a6d',
  }))
}

/* =============================== HISTÓRIA ================================ */

const HISTORIA_STORIES = {
  2: [
    {
      id: 'bola',
      title: 'A bola',
      emoji: '⚽',
      color: '#e07a1f',
      scenes: [
        { id: 'achar', emoji: '🧒⚽', label: 'Achou a bola', speech: 'O Dino achou uma bola.' },
        { id: 'guardar', emoji: '📦⚽', label: 'Guardou a bola', speech: 'Depois, o Dino guardou a bola.' },
      ],
    },
    {
      id: 'flor',
      title: 'A flor',
      emoji: '🌸',
      color: '#b0489a',
      scenes: [
        { id: 'achar', emoji: '🧒🌸', label: 'Achou a flor', speech: 'A Coelhinha achou uma flor.' },
        { id: 'regar', emoji: '💧🌸', label: 'Regou a flor', speech: 'Depois, ela regou a flor.' },
      ],
    },
    {
      id: 'livro',
      title: 'O livro',
      emoji: '📖',
      color: '#118ab2',
      scenes: [
        { id: 'pegar', emoji: '🧒📖', label: 'Pegou o livro', speech: 'A Corujinha pegou um livro.' },
        { id: 'ler', emoji: '📖✨', label: 'Leu o livro', speech: 'Depois, ela leu o livro.' },
      ],
    },
  ],
  3: [
    {
      id: 'lanche',
      title: 'O lanche',
      emoji: '🍎',
      color: '#5c8a3c',
      scenes: [
        { id: 'sentar', emoji: '🪑🍎', label: 'Sentou para o lanche', speech: 'Primeiro, o Samuel sentou para o lanche.' },
        { id: 'comer', emoji: '😋🍎', label: 'Comeu a maçã', speech: 'Depois, ele comeu a maçã.' },
        { id: 'guardar', emoji: '🎒🍎', label: 'Guardou a lancheira', speech: 'Por fim, ele guardou a lancheira.' },
      ],
    },
    {
      id: 'banho',
      title: 'O banho',
      emoji: '🛁',
      color: '#3a86ff',
      scenes: [
        { id: 'tirar', emoji: '👕🛁', label: 'Tirou a roupa', speech: 'Primeiro, tirou a roupa para o banho.' },
        { id: 'lavar', emoji: '🧼🛁', label: 'Lavou o corpo', speech: 'Depois, lavou o corpo com sabonete.' },
        { id: 'secar', emoji: '🧻🛁', label: 'Secou com a toalha', speech: 'Por fim, secou com a toalha.' },
      ],
    },
    {
      id: 'desenho',
      title: 'O desenho',
      emoji: '🖍️',
      color: '#ff7ac6',
      scenes: [
        { id: 'pegar', emoji: '🖍️📄', label: 'Pegou o lápis', speech: 'Primeiro, a Coelhinha pegou o lápis.' },
        { id: 'desenhar', emoji: '🎨📄', label: 'Desenhou', speech: 'Depois, ela desenhou um sol.' },
        { id: 'guardar', emoji: '📦🖍️', label: 'Guardou o lápis', speech: 'Por fim, guardou o lápis.' },
      ],
    },
    {
      id: 'plantinha',
      title: 'A plantinha',
      emoji: '🌱',
      color: '#6f9f3d',
      scenes: [
        { id: 'semente', emoji: '🌰', label: 'Plantou a semente', speech: 'Primeiro, plantamos a semente.' },
        { id: 'regar', emoji: '💧🌱', label: 'Regou', speech: 'Depois, regamos com água.' },
        { id: 'flor', emoji: '🌻', label: 'Floresceu', speech: 'Por fim, a plantinha floresceu.' },
      ],
    },
    {
      id: 'passeio',
      title: 'O passeio',
      emoji: '👟',
      color: '#e07a1f',
      scenes: [
        { id: 'calcar', emoji: '👟🧒', label: 'Calçou os sapatos', speech: 'Primeiro, calçamos os sapatos.' },
        { id: 'brincar', emoji: '🛝😊', label: 'Brincou no parque', speech: 'Depois, brincamos no parque.' },
        { id: 'voltar', emoji: '🏠😊', label: 'Voltou para casa', speech: 'Por fim, voltamos para casa.' },
      ],
    },
    {
      id: 'bolo',
      title: 'O bolo',
      emoji: '🍰',
      color: '#b0489a',
      scenes: [
        { id: 'ingredientes', emoji: '🥣🥚', label: 'Separou os ingredientes', speech: 'Primeiro, separamos os ingredientes.' },
        { id: 'assar', emoji: '🎂🔥', label: 'Assou o bolo', speech: 'Depois, misturamos e levamos ao forno.' },
        { id: 'comer', emoji: '🍰😋', label: 'Comeu o bolo', speech: 'Por fim, comemos o bolo.' },
      ],
    },
  ],
}

export function buildHistoriaRounds(level = 1, random = Math.random) {
  const sceneCount = level === 1 ? 2 : 3
  const roundCount = level === 3 ? 4 : 3
  const stories = sample(HISTORIA_STORIES[sceneCount], roundCount, random)
  return stories.map((story, index) => ({
    id: `${story.id}-${index}`,
    title: story.title,
    emoji: story.emoji,
    color: story.color,
    speech: `Organize a história ${story.title}. O que acontece primeiro?`,
    steps: story.scenes,
    options: shuffle(story.scenes, random),
    completeSpeech: story.scenes.map((scene) => scene.speech).join(' '),
  }))
}

/* ============================ LETRAS E NÚMEROS =========================== */

function letterOptions(answer, pool, random) {
  const distractors = sample(
    pool.filter((letter) => letter !== answer),
    2,
    random,
  )
  return shuffle([answer, ...distractors], random).map((letter) => ({
    id: `letra-${letter}`,
    display: letter,
    label: `Letra ${letter}`,
  }))
}

function numberOptions(answer, random, max = 10) {
  const candidates = []
  let offset = 1
  while (candidates.length < 2 && offset <= max) {
    const below = answer - offset
    const above = answer + offset
    if (below >= 0) candidates.push(below)
    if (candidates.length < 2 && above <= max) candidates.push(above)
    offset += 1
  }
  const options = shuffle([answer, ...candidates.slice(0, 2)], random)
  return options.map((number) => ({
    id: `numero-${number}`,
    display: String(number),
    label: `Número ${number}`,
  }))
}

function initialRound(letterData, index, random) {
  const pool = LETTERS.map((item) => item.letter)
  return {
    id: `inicial-${index}`,
    type: 'initial',
    prompt: `Com qual letra começa ${letterData.word}?`,
    speech: `Com qual letra começa ${letterData.word}?`,
    card: { kind: 'initial', word: letterData.word, emoji: letterData.emoji },
    options: letterOptions(letterData.letter, pool, random),
    correctId: `letra-${letterData.letter}`,
    color: '#b0489a',
  }
}

function countRound(level, index, random) {
  const set = sample(NUMBER_SETS, 1, random)[0]
  const max = level === 1 ? 5 : level === 2 ? 6 : 8
  const count = Math.max(2, Math.min(max, 2 + Math.floor(random() * (max - 1))))
  return {
    id: `contar-${index}`,
    type: 'count',
    prompt: `Quantos ${set.name}?`,
    speech: `Quantos ${set.name}? Conte comigo.`,
    card: { kind: 'count', emoji: set.emoji, count, label: set.name },
    options: numberOptions(count, random, 10),
    correctId: `numero-${count}`,
    color: '#118ab2',
  }
}

const WORDS = [
  { word: 'BOLA', emoji: '⚽', missingIndex: 1, missing: 'O' },
  { word: 'GATO', emoji: '🐱', missingIndex: 2, missing: 'T' },
  { word: 'LUA', emoji: '🌙', missingIndex: 1, missing: 'U' },
  { word: 'PATO', emoji: '🦆', missingIndex: 1, missing: 'A' },
  { word: 'FLOR', emoji: '🌸', missingIndex: 2, missing: 'O' },
]

function wordRound(level, index, random) {
  const word = sample(WORDS, 1, random)[0]
  const pool = ['A', 'E', 'I', 'O', 'U', 'B', 'D', 'P', 'T', 'L']
  return {
    id: `palavra-${index}`,
    type: 'word',
    prompt: `Qual letra completa ${word.word}?`,
    speech: `Qual letra completa a palavra ${word.word}?`,
    card: {
      kind: 'word',
      word: word.word,
      missingIndex: word.missingIndex,
      emoji: word.emoji,
    },
    options: letterOptions(word.missing, pool, random),
    correctId: `letra-${word.missing}`,
    color: '#b0489a',
    level,
  }
}

function sequenceRound(level, index, random) {
  const start = 1 + Math.floor(random() * (level === 3 ? 6 : 5))
  const sequence = [start, start + 1, start + 2]
  const answer = start + 3
  return {
    id: `sequencia-${index}`,
    type: 'sequence',
    prompt: 'Qual número vem depois?',
    speech: `Olhe a sequência: ${sequence.join(', ')}. Qual número vem depois?`,
    card: { kind: 'sequence', numbers: sequence },
    options: numberOptions(answer, random, 10),
    correctId: `numero-${answer}`,
    color: '#3a86ff',
  }
}

function caseRound(index, random) {
  const pairs = [
    { upper: 'M', lower: 'm' },
    { upper: 'B', lower: 'b' },
    { upper: 'R', lower: 'r' },
    { upper: 'S', lower: 's' },
  ]
  const pair = sample(pairs, 1, random)[0]
  const pool = pairs.map((item) => item.lower)
  return {
    id: `maiuscula-${index}`,
    type: 'case',
    prompt: `Qual é a letra minúscula de ${pair.upper}?`,
    speech: `Qual é a letra minúscula de ${pair.upper}?`,
    card: { kind: 'letter', letter: pair.upper, case: 'minúscula' },
    options: letterOptions(pair.lower, pool, random),
    correctId: `letra-${pair.lower}`,
    color: '#5b6ee1',
  }
}

export function buildLetrasRounds(level = 1, random = Math.random) {
  const letters = shuffle(LETTERS, random)
  const rounds = []

  if (level === 1) {
    rounds.push(initialRound(letters[0], 0, random))
    rounds.push(countRound(level, 1, random))
    rounds.push(initialRound(letters[1], 2, random))
    rounds.push(caseRound(3, random))
    return rounds
  }

  if (level === 2) {
    rounds.push(initialRound(letters[0], 0, random))
    rounds.push(countRound(level, 1, random))
    rounds.push(wordRound(level, 2, random))
    rounds.push(sequenceRound(level, 3, random))
    return rounds
  }

  rounds.push(wordRound(level, 0, random))
  rounds.push(countRound(level, 1, random))
  rounds.push(caseRound(2, random))
  rounds.push(sequenceRound(level, 3, random))
  return rounds
}

/* ================================ CUIDAR ================================= */

const CUIDAR_ROUTINES = [
  {
    id: 'banheiro',
    title: 'Ir ao banheiro',
    emoji: '🚽',
    color: '#8b6ce8',
    speech: 'Vamos organizar os passos de ir ao banheiro com calma.',
    steps: [
      { id: 'avisar', emoji: '💬', label: 'Avisar', speech: 'Primeiro, aviso que preciso ir ao banheiro.' },
      { id: 'ir', emoji: '🚶', label: 'Ir até o banheiro', speech: 'Depois, vou até o banheiro.' },
      { id: 'sentar', emoji: '🚽', label: 'Sentar no penico', speech: 'Sento no penico com calma.' },
      { id: 'limpar', emoji: '🧻', label: 'Limpar com papel', speech: 'Limpo com papel.' },
      { id: 'descarga', emoji: '🚿', label: 'Dar descarga', speech: 'Dou descarga.' },
      { id: 'lavar', emoji: '🧼', label: 'Lavar as mãos', speech: 'Por fim, lavo as mãos.' },
    ],
  },
  {
    id: 'maos',
    title: 'Lavar as mãos',
    emoji: '🧼',
    color: '#118ab2',
    speech: 'Vamos organizar os passos de lavar as mãos.',
    steps: [
      { id: 'torneira', emoji: '🚰', label: 'Abrir a torneira', speech: 'Primeiro, abro a torneira.' },
      { id: 'molhar', emoji: '💧', label: 'Molhar as mãos', speech: 'Depois, molho as mãos.' },
      { id: 'sabonete', emoji: '🧼', label: 'Esfregar o sabonete', speech: 'Esfrego o sabonete.' },
      { id: 'enxaguar', emoji: '🚿', label: 'Enxaguar', speech: 'Enxaguo as mãos.' },
      { id: 'secar', emoji: '🧻', label: 'Secar com a toalha', speech: 'Por fim, seco com a toalha.' },
    ],
  },
  {
    id: 'dentes',
    title: 'Escovar os dentes',
    emoji: '🪥',
    color: '#3a86ff',
    speech: 'Vamos organizar os passos de escovar os dentes.',
    steps: [
      { id: 'pasta', emoji: '🪥', label: 'Colocar a pasta', speech: 'Primeiro, coloco a pasta na escova.' },
      { id: 'escovar', emoji: '🦷', label: 'Escovar os dentes', speech: 'Depois, escovo os dentes.' },
      { id: 'enxaguar', emoji: '💧', label: 'Enxaguar a boca', speech: 'Enxaguo a boca.' },
      { id: 'guardar', emoji: '🧴', label: 'Guardar a escova', speech: 'Por fim, guardo a escova.' },
    ],
  },
  {
    id: 'vestir',
    title: 'Vestir a roupa',
    emoji: '👕',
    color: '#e07a1f',
    speech: 'Vamos organizar os passos de vestir a roupa.',
    steps: [
      { id: 'calca', emoji: '👖', label: 'Vestir a calça', speech: 'Primeiro, visto a calça.' },
      { id: 'camiseta', emoji: '👕', label: 'Vestir a camiseta', speech: 'Depois, visto a camiseta.' },
      { id: 'meias', emoji: '🧦', label: 'Calçar as meias', speech: 'Calço as meias.' },
      { id: 'sapatos', emoji: '👟', label: 'Calçar os sapatos', speech: 'Por fim, calço os sapatos.' },
    ],
  },
  {
    id: 'brinquedos',
    title: 'Guardar os brinquedos',
    emoji: '📦',
    color: '#5c8a3c',
    speech: 'Vamos organizar os passos de guardar os brinquedos.',
    steps: [
      { id: 'escolher', emoji: '🧸', label: 'Escolher um brinquedo', speech: 'Primeiro, escolho um brinquedo.' },
      { id: 'caixa', emoji: '📦', label: 'Colocar na caixa', speech: 'Depois, coloco na caixa.' },
      { id: 'repetir', emoji: '🔁', label: 'Guardar os outros', speech: 'Repito com os outros brinquedos.' },
      { id: 'fechar', emoji: '✅', label: 'Fechar a caixa', speech: 'Por fim, fecho a caixa.' },
    ],
  },
  {
    id: 'sapatos',
    title: 'Calçar os sapatos',
    emoji: '👟',
    color: '#b0489a',
    speech: 'Vamos organizar os passos de calçar os sapatos.',
    steps: [
      { id: 'sentar', emoji: '🪑', label: 'Sentar', speech: 'Primeiro, sento para calçar.' },
      { id: 'pe', emoji: '🦶', label: 'Colocar o pé', speech: 'Depois, coloco o pé no sapato.' },
      { id: 'fechar', emoji: '🪢', label: 'Fechar o sapato', speech: 'Fecho o sapato.' },
      { id: 'outro', emoji: '👟', label: 'Calçar o outro', speech: 'Por fim, calço o outro sapato.' },
    ],
  },
]

function stepsForLevel(steps, level) {
  if (level >= 3 || steps.length <= 3) return steps
  const count = level === 2 && steps.length >= 4 ? 4 : 3
  return steps.slice(0, count)
}

export function buildCuidarRounds(level = 1, random = Math.random) {
  const routines = sample(CUIDAR_ROUTINES, 3, random)
  return routines.map((routine, index) => {
    const steps = stepsForLevel(routine.steps, level)
    return {
      ...routine,
      id: `${routine.id}-${index}`,
      steps,
      options: shuffle(steps, random),
      completeSpeech: steps.map((step) => step.speech).join(' '),
    }
  })
}

/* ================================ MEMÓRIA ================================ */

export const ACADEMY_MEMORY_LEVELS = {
  1: { pairs: 3, columns: 3, label: 'Fácil' },
  2: { pairs: 4, columns: 4, label: 'Mais pares' },
  3: { pairs: 6, columns: 4, label: 'Desafio' },
}

export function buildAcademyMemoryDeck(level = 1, random = Math.random) {
  const config = ACADEMY_MEMORY_LEVELS[level] ?? ACADEMY_MEMORY_LEVELS[1]
  const chosen = sample(CHARACTERS, config.pairs, random)
  const cards = chosen.flatMap((character) => [
    { id: `${character.id}-a`, characterId: character.id, character },
    { id: `${character.id}-b`, characterId: character.id, character },
  ])
  return shuffle(cards, random)
}

/* ============================== CONQUISTAS =============================== */

const CONQUISTAS_STEPS = [
  {
    id: 'amigo',
    prompt: 'Quem vai brincar com você?',
    speech: 'Escolha um amigo para brincar.',
    options: [
      { id: 'dino', emoji: '🦕', label: 'Dino', reply: 'O Dino adora aventuras!', sceneEmoji: '🦕' },
      { id: 'coelhinha', emoji: '🐰', label: 'Coelhinha', reply: 'A Coelhinha trouxe tintas!', sceneEmoji: '🐰' },
      { id: 'coala', emoji: '🐨', label: 'Coala', reply: 'O Coala trouxe um abraço!', sceneEmoji: '🐨' },
    ],
  },
  {
    id: 'brinquedo',
    prompt: 'Qual brinquedo você quer?',
    speech: 'Escolha um brinquedo para a brincadeira.',
    options: [
      { id: 'bola', emoji: '⚽', label: 'Bola', reply: 'A bola quica bem alto!', sceneEmoji: '⚽' },
      { id: 'blocos', emoji: '🧱', label: 'Blocos', reply: 'Os blocos fazem uma torre!', sceneEmoji: '🧱' },
      { id: 'ursinho', emoji: '🧸', label: 'Ursinho', reply: 'O ursinho adora um abraço!', sceneEmoji: '🧸' },
    ],
  },
  {
    id: 'lanche',
    prompt: 'O que vamos comer?',
    speech: 'Escolha um lanche gostoso.',
    options: [
      { id: 'maca', emoji: '🍎', label: 'Maçã', reply: 'A maçã é crocante!', sceneEmoji: '🍎' },
      { id: 'banana', emoji: '🍌', label: 'Banana', reply: 'A banana é docinha!', sceneEmoji: '🍌' },
      { id: 'bolo', emoji: '🍰', label: 'Bolo', reply: 'O bolo é de comemorar!', sceneEmoji: '🍰' },
    ],
  },
  {
    id: 'roupa',
    prompt: 'Qual roupa você escolhe?',
    speech: 'Escolha uma roupa para a brincadeira.',
    options: [
      { id: 'camiseta', emoji: '👕', label: 'Camiseta', reply: 'A camiseta é confortável!', sceneEmoji: '👕' },
      { id: 'vestido', emoji: '👗', label: 'Vestido', reply: 'O vestido é colorido!', sceneEmoji: '👗' },
      { id: 'fantasia', emoji: '🦸', label: 'Fantasia', reply: 'A fantasia é de super-herói!', sceneEmoji: '🦸' },
    ],
  },
  {
    id: 'sono',
    prompt: 'Como o amigo vai dormir?',
    speech: 'Escolha como o amigo vai descansar.',
    options: [
      { id: 'historia', emoji: '📖', label: 'Uma história', reply: 'Uma história antes de dormir é gostoso!', sceneEmoji: '📖' },
      { id: 'musica', emoji: '🎵', label: 'Uma música', reply: 'Uma música bem calminha ajuda a dormir!', sceneEmoji: '🎵' },
      { id: 'abraco', emoji: '🤗', label: 'Um abraço', reply: 'Um abraço deixa tudo mais quentinho!', sceneEmoji: '🤗' },
    ],
  },
]

export function buildConquistasSteps(level = 1, random = Math.random) {
  const stepCount = level === 1 ? 3 : level === 2 ? 4 : 5
  const optionCount = level === 3 ? 3 : 2
  return CONQUISTAS_STEPS.slice(0, stepCount).map((step) => ({
    ...step,
    options: shuffle(step.options, random).slice(0, optionCount),
  }))
}
