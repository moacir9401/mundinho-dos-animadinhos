/**
 * ACADEMIA DOS ANIMADINHOS
 * -----------------------
 * Metadados dos jogos da Academia. Cada jogo é um módulo independente em
 * `src/pages/Academy/games`, mas todos compartilham a mesma entrada, o mesmo
 * sistema de níveis e o mesmo progresso local.
 */

export const ACADEMY_LEVELS = [
  {
    id: 1,
    label: 'Fácil',
    emoji: '🌱',
    description: 'Poucos elementos, bem grandes.',
  },
  {
    id: 2,
    label: 'Médio',
    emoji: '🌿',
    description: 'Mais elementos e uma sequência.',
  },
  {
    id: 3,
    label: 'Desafio',
    emoji: '🌳',
    description: 'Duas ou três etapas de cada vez.',
  },
]

export const ACADEMY_CATEGORIES = [
  {
    id: 'atencao',
    title: 'Atenção e Memória',
    shortTitle: 'Atenção',
    emoji: '🧠',
    color: '#5b6ee1',
    colorDark: '#3543a8',
    light: '#e7eaff',
    description: 'Olhar com calma, lembrar e encontrar.',
  },
  {
    id: 'coordenacao',
    title: 'Coordenação Motora',
    shortTitle: 'Coordenação',
    emoji: '✋',
    color: '#e07a1f',
    colorDark: '#a15404',
    light: '#fff1dc',
    description: 'Mãos, dedos e movimentos com controle.',
  },
  {
    id: 'comunicacao',
    title: 'Comunicação e Linguagem',
    shortTitle: 'Comunicação',
    emoji: '💬',
    color: '#118ab2',
    colorDark: '#0b6482',
    light: '#e0f7ff',
    description: 'Ouvir, compreender e responder.',
  },
  {
    id: 'letras',
    title: 'Letras e Números',
    shortTitle: 'Letras',
    emoji: '🔤',
    color: '#b0489a',
    colorDark: '#832e70',
    light: '#fbe6f5',
    description: 'Letras, sons, quantidades e sequências.',
  },
  {
    id: 'amizade',
    title: 'Amizade e Convivência',
    shortTitle: 'Amizade',
    emoji: '🤝',
    color: '#e05a6d',
    colorDark: '#ac2f43',
    light: '#ffe6ea',
    description: 'Brincar junto, dividir e cuidar.',
  },
  {
    id: 'autonomia',
    title: 'Autonomia e Rotina',
    shortTitle: 'Autonomia',
    emoji: '🧼',
    color: '#5c8a3c',
    colorDark: '#3d6424',
    light: '#eef8e2',
    description: 'Cuidar de si e dos próprios pertences.',
  },
]

export const ACADEMY_GAMES = [
  {
    id: 'oficina',
    title: 'Oficina dos Animadinhos',
    shortTitle: 'Oficina',
    emoji: '🧱',
    sticker: '🧸',
    category: 'coordenacao',
    characterId: 'coelhinha',
    color: '#e07a1f',
    colorDark: '#a15404',
    light: '#fff1dc',
    description: 'Arraste blocos e construa torres com a turma.',
    speech: 'Oficina dos Animadinhos! Vamos construir uma torre?',
    skills: ['coordenação motora fina', 'pinça', 'noção de tamanho', 'planejamento'],
    demo: {
      speech: 'Olhe: pegue um bloco, leve até a torre e solte.',
      steps: [
        { emoji: '🧱', caption: 'Pegue um bloco.' },
        { emoji: '👉', caption: 'Leve até a torre.' },
        { emoji: '🏗️', caption: 'Solte e veja a torre crescer!' },
      ],
    },
    celebration: {
      emoji: '🏗️',
      title: 'Torre construída!',
      message: 'Você usou as mãos com cuidado e montou uma torre linda. Que oficina!',
    },
  },
  {
    id: 'encontre',
    title: 'Encontre o Animadinho',
    shortTitle: 'Encontre',
    emoji: '🔍',
    sticker: '🔎',
    category: 'atencao',
    characterId: 'cachorrinho',
    color: '#5b6ee1',
    colorDark: '#3543a8',
    light: '#e7eaff',
    description: 'Olhe o amigo modelo e ache o igual.',
    speech: 'Encontre o Animadinho! Olhe bem e procure o amigo igual.',
    skills: ['atenção visual', 'discriminação visual', 'concentração', 'memória de trabalho'],
    demo: {
      speech: 'Olhe o amigo modelo, procure o igual e toque nele.',
      steps: [
        { emoji: '👀', caption: 'Olhe o amigo modelo.' },
        { emoji: '🔍', caption: 'Procure o amigo igual.' },
        { emoji: '🎉', caption: 'Toque nele!' },
      ],
    },
    celebration: {
      emoji: '🔍',
      title: 'Olhos atentos!',
      message: 'Você encontrou cada amigo igual. Que concentração!',
    },
  },
  {
    id: 'caminho',
    title: 'Caminho dos Animadinhos',
    shortTitle: 'Caminho',
    emoji: '🛤️',
    sticker: '🏠',
    category: 'coordenacao',
    characterId: 'dino',
    color: '#e07a1f',
    colorDark: '#a15404',
    light: '#fff1dc',
    description: 'Passe o dedo pelo caminho e leve o Dino para casa.',
    speech: 'Caminho dos Animadinhos! Leve o Dino até a casa dele.',
    skills: ['controle do traço', 'coordenação motora', 'planejamento', 'atenção'],
    demo: {
      speech: 'Coloque o dedo no começo, passe pelo caminho e chegue até a casa.',
      steps: [
        { emoji: '👆', caption: 'Comece no ponto verde.' },
        { emoji: '〰️', caption: 'Passe o dedo pelo caminho.' },
        { emoji: '🏠', caption: 'Leve o Dino até a casa.' },
      ],
    },
    celebration: {
      emoji: '🏠',
      title: 'Chegou em casa!',
      message: 'O Dino chegou! Você controlou o dedinho pelo caminho inteiro.',
    },
  },
  {
    id: 'conversando',
    title: 'Conversando com os Animadinhos',
    shortTitle: 'Conversando',
    emoji: '💬',
    sticker: '💬',
    category: 'comunicacao',
    characterId: 'corujinha',
    color: '#118ab2',
    colorDark: '#0b6482',
    light: '#e0f7ff',
    description: 'Ouça a pergunta e toque na figura certa.',
    speech: 'Conversando com os Animadinhos! Ouça a pergunta e toque na figura.',
    skills: ['compreensão oral', 'vocabulário', 'nomeação', 'atenção'],
    demo: {
      speech: 'Ouça a pergunta, olhe as figuras e toque na certa.',
      steps: [
        { emoji: '👂', caption: 'Ouça a pergunta.' },
        { emoji: '🖼️', caption: 'Olhe as figuras.' },
        { emoji: '👆', caption: 'Toque na figura certa.' },
      ],
    },
    celebration: {
      emoji: '💬',
      title: 'Conversa boa!',
      message: 'Você ouviu, entendeu e respondeu. Os Animadinhos adoraram conversar!',
    },
  },
  {
    id: 'juntos',
    title: 'Brincando Juntos',
    shortTitle: 'Brincando',
    emoji: '🤝',
    sticker: '💛',
    category: 'amizade',
    characterId: 'dino',
    color: '#e05a6d',
    colorDark: '#ac2f43',
    light: '#ffe6ea',
    description: 'Escolha atitudes gentis nas histórias da turma.',
    speech: 'Brincando Juntos! Vamos escolher atitudes gentis com os amigos.',
    skills: ['habilidades sociais', 'empatia', 'compartilhar', 'resolução de conflitos'],
    demo: {
      speech: 'Veja a cena, escolha a atitude gentil e veja o amigo feliz.',
      steps: [
        { emoji: '🧸', caption: 'Veja a cena.' },
        { emoji: '💛', caption: 'Escolha a atitude gentil.' },
        { emoji: '😊', caption: 'Veja o amigo feliz.' },
      ],
    },
    celebration: {
      emoji: '🤝',
      title: 'Amigo gentil!',
      message: 'Você escolheu brincar junto, dividir e cuidar. Os amigos ficaram felizes!',
    },
  },
  {
    id: 'historia',
    title: 'Organize a História',
    shortTitle: 'História',
    emoji: '📖',
    sticker: '📚',
    category: 'comunicacao',
    characterId: 'corujinha',
    color: '#118ab2',
    colorDark: '#0b6482',
    light: '#e0f7ff',
    description: 'Coloque as cenas na ordem certa e ouça a história.',
    speech: 'Organize a História! Coloque as cenas na ordem, do começo ao fim.',
    skills: ['sequência lógica', 'compreensão de narrativa', 'memória', 'linguagem'],
    demo: {
      speech: 'Olhe as cenas, toque primeiro no começo e depois no fim.',
      steps: [
        { emoji: '🖼️', caption: 'Olhe as cenas.' },
        { emoji: '1️⃣', caption: 'Toque no que acontece primeiro.' },
        { emoji: '3️⃣', caption: 'Depois, no que acontece no fim.' },
      ],
    },
    celebration: {
      emoji: '📖',
      title: 'História em ordem!',
      message: 'Você organizou cada história do começo ao fim. Que contador!',
    },
  },
  {
    id: 'letras-numeros',
    title: 'Letras e Números',
    shortTitle: 'Letras',
    emoji: '🔤',
    sticker: '🔤',
    category: 'letras',
    characterId: 'corujinha',
    color: '#b0489a',
    colorDark: '#832e70',
    light: '#fbe6f5',
    description: 'Letras iniciais, palavras, quantidades e sequências.',
    speech: 'Letras e Números! Vamos brincar com letras, palavras e quantidades.',
    skills: ['consciência fonológica', 'letra inicial', 'contagem', 'sequência numérica'],
    demo: {
      speech: 'Olhe a letra, a palavra ou a quantidade e toque na resposta.',
      steps: [
        { emoji: '🔤', caption: 'Olhe a letra ou o número.' },
        { emoji: '👆', caption: 'Toque na resposta.' },
        { emoji: '🌟', caption: 'Ganhe estrelinhas!' },
      ],
    },
    celebration: {
      emoji: '🔤',
      title: 'Letras e números!',
      message: 'Você reconheceu letras, contou e completou sequências. Que esperto!',
    },
  },
  {
    id: 'cuidar',
    title: 'Hora de Cuidar',
    shortTitle: 'Cuidar',
    emoji: '🧼',
    sticker: '🧼',
    category: 'autonomia',
    characterId: 'pintinho',
    color: '#5c8a3c',
    colorDark: '#3d6424',
    light: '#eef8e2',
    description: 'Organize os passos de cuidar do corpo e dos pertences.',
    speech: 'Hora de Cuidar! Vamos colocar cada passo da rotina na ordem.',
    skills: ['autonomia', 'rotina', 'sequência de passos', 'cuidado de si'],
    demo: {
      speech: 'Veja o primeiro passo, toque no próximo e complete a rotina.',
      steps: [
        { emoji: '🧼', caption: 'Veja o primeiro passo.' },
        { emoji: '👆', caption: 'Toque no próximo.' },
        { emoji: '✅', caption: 'Complete a rotina.' },
      ],
    },
    celebration: {
      emoji: '🧼',
      title: 'Cuidado completo!',
      message: 'Você organizou cada passo de cuidar de si. Que autonomia!',
    },
  },
  {
    id: 'memoria',
    title: 'Memória dos Animadinhos',
    shortTitle: 'Memória',
    emoji: '🃏',
    sticker: '🃏',
    category: 'atencao',
    characterId: 'cachorrinho',
    color: '#5b6ee1',
    colorDark: '#3543a8',
    light: '#e7eaff',
    description: 'Vire as cartas e encontre os pares de amigos.',
    speech: 'Memória dos Animadinhos! Vire duas cartas e encontre os pares.',
    skills: ['memória visual', 'atenção', 'concentração', 'estratégia'],
    demo: {
      speech: 'Vire duas cartas, lembre onde estão e encontre os pares.',
      steps: [
        { emoji: '🃏', caption: 'Vire duas cartas.' },
        { emoji: '👀', caption: 'Lembre onde estão.' },
        { emoji: '🎉', caption: 'Ache os pares!' },
      ],
    },
    celebration: {
      emoji: '🧠',
      title: 'Memória de ouro!',
      message: 'Você encontrou todos os pares dos Animadinhos. Que memória!',
    },
  },
  {
    id: 'conquistas',
    title: 'Pequenas Conquistas',
    shortTitle: 'Conquistas',
    emoji: '🌟',
    sticker: '🌟',
    category: 'autonomia',
    characterId: 'coala',
    color: '#5c8a3c',
    colorDark: '#3d6424',
    light: '#eef8e2',
    description: 'Escolha o amigo, o brinquedo e monte a própria brincadeira.',
    speech: 'Pequenas Conquistas! Escolha seus amigos e monte uma brincadeira.',
    skills: ['autonomia', 'tomada de decisão', 'planejamento', 'criatividade'],
    demo: {
      speech: 'Escolha um amigo, escolha o que fazer e veja a cena ficar pronta.',
      steps: [
        { emoji: '🌟', caption: 'Escolha um amigo.' },
        { emoji: '🧸', caption: 'Escolha o que fazer.' },
        { emoji: '😊', caption: 'Veja a cena ficar pronta.' },
      ],
    },
    celebration: {
      emoji: '🌟',
      title: 'Sua escolha!',
      message: 'Você escolheu, criou e montou a sua brincadeira. Que orgulho!',
    },
  },
]

export const ACADEMY_GAMES_BY_ID = Object.fromEntries(
  ACADEMY_GAMES.map((game) => [game.id, game]),
)

export const ACADEMY_CATEGORIES_BY_ID = Object.fromEntries(
  ACADEMY_CATEGORIES.map((category) => [category.id, category]),
)

export function getAcademyGame(id) {
  return Object.prototype.hasOwnProperty.call(ACADEMY_GAMES_BY_ID, id)
    ? ACADEMY_GAMES_BY_ID[id]
    : null
}

export function getAcademyCategory(id) {
  return Object.prototype.hasOwnProperty.call(ACADEMY_CATEGORIES_BY_ID, id)
    ? ACADEMY_CATEGORIES_BY_ID[id]
    : null
}

export function gamesForCategory(categoryId) {
  return ACADEMY_GAMES.filter((game) => game.category === categoryId)
}

export function getAcademyLevel(level) {
  return ACADEMY_LEVELS.find((item) => item.id === level) ?? ACADEMY_LEVELS[0]
}
