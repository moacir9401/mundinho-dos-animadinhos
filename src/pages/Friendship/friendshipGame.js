import { shuffle } from '../../utils/random.js'

/**
 * Mundo da Amizade
 * Escolhas gentis para brincar junto, sem puxar nem atrapalhar os amigos.
 */

export const FRIENDSHIP_SCENARIOS = [
  {
    id: 'escorregador',
    title: 'A fila do escorregador',
    sceneEmoji: '🛝🐰',
    prompt: 'O amigo está na frente no escorregador. O que fazemos?',
    speech: 'O amigo está na frente no escorregador. O que fazemos? Espero a minha vez ou empurro o amigo?',
    answerId: 'esperar',
    options: [
      { id: 'esperar', emoji: '🙋', label: 'Espero a minha vez' },
      { id: 'empurrar', emoji: '😠', label: 'Empurro o amigo' },
    ],
    successMessage: 'Isso! Esperar a vez é brincar com carinho.',
    successSpeech: 'Muito bem! Esperar a vez é brincar com carinho.',
    retryMessage: 'Ops! Empurrar deixa o amigo triste. Tente outra vez.',
    hintMessage: 'Olha a escolha com carinho: esperar a vez!',
  },
  {
    id: 'carrinho',
    title: 'O carrinho do amigo',
    sceneEmoji: '🚗🧒',
    prompt: 'O amigo está brincando com o carrinho. O que fazemos?',
    speech: 'O amigo está brincando com o carrinho. O que fazemos? Peço com carinho ou puxo o carrinho?',
    answerId: 'pedir',
    options: [
      { id: 'pedir', emoji: '💛', label: 'Peço com carinho' },
      { id: 'puxar', emoji: '😠', label: 'Puxo o carrinho' },
    ],
    successMessage: 'Muito bem! Pedir com carinho é melhor do que puxar.',
    successSpeech: 'Muito bem! Pedir com carinho é melhor do que puxar.',
    retryMessage: 'Puxar o brinquedo pode machucar. Tente pedir com carinho.',
    hintMessage: 'Olha a escolha gentil: pedir com carinho!',
  },
  {
    id: 'torre',
    title: 'A torre de blocos',
    sceneEmoji: '🧱🐻',
    prompt: 'O amigo está montando uma torre. O que fazemos?',
    speech: 'O amigo está montando uma torre. O que fazemos? Ajudo a montar ou derrubo a torre?',
    answerId: 'ajudar',
    options: [
      { id: 'ajudar', emoji: '🧱', label: 'Ajudo a montar' },
      { id: 'derrubar', emoji: '💥', label: 'Derrubo a torre' },
    ],
    successMessage: 'Isso! Ajudar a montar deixa a brincadeira mais divertida.',
    successSpeech: 'Isso! Ajudar a montar deixa a brincadeira mais divertida.',
    retryMessage: 'Derrubar a torre atrapalha o amigo. Tente ajudar.',
    hintMessage: 'Olha a escolha de amigo: ajudar a montar!',
  },
  {
    id: 'escutar',
    title: 'A hora de escutar',
    sceneEmoji: '🗣️👂',
    prompt: 'A professora está falando. O que fazemos?',
    speech: 'A professora está falando. O que fazemos? Escuto com atenção ou falo por cima?',
    answerId: 'escutar',
    options: [
      { id: 'escutar', emoji: '👂', label: 'Escuto com atenção' },
      { id: 'interromper', emoji: '🗣️', label: 'Falo por cima' },
    ],
    successMessage: 'Muito bem! Escutar com atenção é ser um bom amigo.',
    successSpeech: 'Muito bem! Escutar com atenção é ser um bom amigo.',
    retryMessage: 'Falar por cima atrapalha. Tente escutar primeiro.',
    hintMessage: 'Olha a escolha de amigo: escutar com atenção!',
  },
  {
    id: 'amigo-triste',
    title: 'O amigo caiu',
    sceneEmoji: '🧒🩹',
    prompt: 'O amigo caiu e ficou triste. O que fazemos?',
    speech: 'O amigo caiu e ficou triste. O que fazemos? Ajudo o amigo ou rio dele?',
    answerId: 'ajudar',
    options: [
      { id: 'ajudar', emoji: '🤝', label: 'Ajudo o amigo' },
      { id: 'rir', emoji: '😂', label: 'Rio do amigo' },
    ],
    successMessage: 'Isso! Ajudar o amigo deixa o coração quentinho.',
    successSpeech: 'Isso! Ajudar o amigo deixa o coração quentinho.',
    retryMessage: 'Rir de quem caiu deixa o amigo mais triste. Tente ajudar.',
    hintMessage: 'Olha a escolha de amigo: ajudar!',
  },
  {
    id: 'nao',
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
    hintMessage: 'Olha a escolha de amigo: respeitar o não!',
  },
  {
    id: 'errou',
    title: 'O amigo errou',
    sceneEmoji: '⚽🧒',
    prompt: 'O amigo errou o gol. O que fazemos?',
    speech: 'O amigo errou o gol. O que fazemos? Tudo bem, tenta de novo, ou fico emburrado e saio?',
    answerId: 'incentivar',
    options: [
      { id: 'incentivar', emoji: '💛', label: 'Tudo bem, tenta de novo!' },
      { id: 'emburrar', emoji: '😞', label: 'Fico emburrado e saio' },
    ],
    successMessage: 'Isso! Incentivar o amigo faz a brincadeira ficar melhor.',
    successSpeech: 'Isso! Incentivar o amigo faz a brincadeira ficar melhor.',
    retryMessage: 'Ficar emburrado deixa o amigo triste. Tente incentivar.',
    hintMessage: 'Olha a escolha de amigo: incentivar!',
  },
]

export const FRIENDSHIP_RULES = [
  {
    id: 'esperar',
    emoji: '⏳',
    title: 'Esperar a vez',
    text: 'Cada amigo brinca na sua vez.',
    speech: 'Combinado número um: esperar a vez. Cada amigo brinca na sua vez.',
  },
  {
    id: 'pedir',
    emoji: '💛',
    title: 'Pedir com carinho',
    text: 'Em vez de puxar, a gente pede.',
    speech: 'Combinado número dois: pedir com carinho. Em vez de puxar, a gente pede.',
  },
  {
    id: 'cuidar',
    emoji: '🤝',
    title: 'Cuidar dos amigos',
    text: 'Sem empurrar, puxar ou bater.',
    speech: 'Combinado número três: cuidar dos amigos. Sem empurrar, puxar ou bater.',
  },
  {
    id: 'ouvir',
    emoji: '👂',
    title: 'Ouvir o não',
    text: 'Se o amigo não quiser, tudo bem.',
    speech: 'Combinado número quatro: ouvir o não. Se o amigo não quiser, tudo bem.',
  },
  {
    id: 'dividir',
    emoji: '🧸',
    title: 'Dividir os brinquedos',
    text: 'Brincar junto é mais divertido.',
    speech: 'Combinado número cinco: dividir os brinquedos. Brincar junto é mais divertido.',
  },
]

/** Embaralha os cenários e as duas atitudes de cada um. */
export function buildFriendshipRounds(random = Math.random) {
  return shuffle(FRIENDSHIP_SCENARIOS, random).map((scenario, index) => ({
    ...scenario,
    id: `${scenario.id}-${index}`,
    options: shuffle(scenario.options, random),
    correctId: scenario.answerId,
    color: '#e05a6d',
  }))
}
