/**
 * Livros interativos do Mundinho.
 * Cada livro tem páginas para ler e momentos de toque para participar da história.
 */

export const BOOKS = [
  {
    id: 'dino-borboleta',
    title: 'O Dino e a Borboleta',
    cover: '🦋',
    color: '#3a86ff',
    light: '#e3edff',
    speech: 'O Dino e a Borboleta',
    pages: [
      {
        text: 'O Dino saiu para passear no jardim.',
        emoji: '🦕🌿',
        scene: 'jardim',
      },
      {
        text: 'De repente, uma borboleta azul voou pertinho dele.',
        emoji: '🦋',
        scene: 'borboleta',
        interaction: {
          prompt: 'Toque na cor da borboleta!',
          answerId: 'azul',
          options: [
            { id: 'azul', label: 'Azul', emoji: '🟦' },
            { id: 'amarelo', label: 'Amarelo', emoji: '🟨' },
            { id: 'vermelho', label: 'Vermelho', emoji: '🟥' },
          ],
        },
      },
      {
        text: 'A borboleta pousou numa flor bem cheirosa.',
        emoji: '🌸🦋',
        scene: 'flor',
      },
      {
        text: 'O Dino sorriu. Ele fez uma nova amiga!',
        emoji: '🦕💙',
        scene: 'amigos',
      },
    ],
    question: {
      text: 'Quem o Dino encontrou no jardim?',
      answerId: 'borboleta',
      options: [
        { id: 'borboleta', label: 'Borboleta', emoji: '🦋' },
        { id: 'cachorro', label: 'Cachorro', emoji: '🐶' },
        { id: 'peixe', label: 'Peixe', emoji: '🐟' },
      ],
    },
  },
  {
    id: 'coelhinha-piquenique',
    title: 'O Piquenique da Coelhinha',
    cover: '🧺',
    color: '#ff8c42',
    light: '#ffecdc',
    speech: 'O Piquenique da Coelhinha',
    pages: [
      {
        text: 'A Coelhinha preparou um piquenique bem gostoso.',
        emoji: '🐰🧺',
        scene: 'piquenique',
      },
      {
        text: 'Ela levou maçãs vermelhas para os amigos.',
        emoji: '🍎🍎🍎',
        scene: 'macas',
        interaction: {
          prompt: 'Quantas maçãs a Coelhinha levou?',
          answerId: '3',
          options: [
            { id: '2', label: '2', emoji: '2️⃣' },
            { id: '3', label: '3', emoji: '3️⃣' },
            { id: '5', label: '5', emoji: '5️⃣' },
          ],
        },
      },
      {
        text: 'O Dino e o Pintinho chegaram com muita alegria.',
        emoji: '🦕🐥',
        scene: 'amigos',
      },
      {
        text: 'Todo mundo comeu junto e deu risada. Que dia feliz!',
        emoji: '🌈🥰',
        scene: 'feliz',
      },
    ],
    question: {
      text: 'O que a Coelhinha preparou?',
      answerId: 'piquenique',
      options: [
        { id: 'piquenique', label: 'Piquenique', emoji: '🧺' },
        { id: 'castelo', label: 'Castelo', emoji: '🏰' },
        { id: 'carro', label: 'Carro', emoji: '🚗' },
      ],
    },
  },
  {
    id: 'corujinha-noite',
    title: 'A Noite Estrelada da Corujinha',
    cover: '🌙',
    color: '#5b6ee1',
    light: '#e7eaff',
    speech: 'A Noite Estrelada da Corujinha',
    pages: [
      {
        text: 'A Corujinha olhou para o céu bem escuro.',
        emoji: '🦉🌙',
        scene: 'noite',
      },
      {
        text: 'Ela viu uma estrela brilhando lá no alto.',
        emoji: '⭐',
        scene: 'estrela',
        interaction: {
          prompt: 'Onde a estrela estava?',
          answerId: 'ceu',
          options: [
            { id: 'ceu', label: 'No céu', emoji: '☁️' },
            { id: 'mar', label: 'No mar', emoji: '🌊' },
            { id: 'caixa', label: 'Na caixa', emoji: '📦' },
          ],
        },
      },
      {
        text: 'A lua apareceu e iluminou a floresta.',
        emoji: '🌕🌲',
        scene: 'lua',
      },
      {
        text: 'A Corujinha fez um pedido e dormiu tranquila.',
        emoji: '🦉💤',
        scene: 'dormir',
      },
    ],
    question: {
      text: 'O que apareceu para iluminar a floresta?',
      answerId: 'lua',
      options: [
        { id: 'lua', label: 'Lua', emoji: '🌕' },
        { id: 'bola', label: 'Bola', emoji: '⚽' },
        { id: 'sorvete', label: 'Sorvete', emoji: '🍦' },
      ],
    },
  },
]
