/**
 * Conteúdo do Mundo da Leitura.
 * Frases curtas, com palavras do dia a dia, para a criança montar e ler.
 * As pistas usam frases simples e uma resposta entre três figuras.
 */

export const SENTENCES = [
  {
    id: 'gato-leite',
    words: ['O', 'gato', 'bebe', 'leite'],
    emoji: '🐱🥛',
    color: '#ff8c42',
  },
  {
    id: 'bola-azul',
    words: ['A', 'bola', 'é', 'azul'],
    emoji: '⚽🔵',
    color: '#3a86ff',
  },
  {
    id: 'sol-ceu',
    words: ['O', 'sol', 'brilha', 'no', 'céu'],
    emoji: '☀️',
    color: '#ffb703',
  },
  {
    id: 'abelha-mel',
    words: ['A', 'abelha', 'faz', 'mel'],
    emoji: '🐝🍯',
    color: '#d6a700',
  },
  {
    id: 'pato-lago',
    words: ['O', 'pato', 'nada', 'no', 'lago'],
    emoji: '🦆💦',
    color: '#26b5d8',
  },
  {
    id: 'coruja-livro',
    words: ['A', 'coruja', 'lê', 'um', 'livro'],
    emoji: '🦉📖',
    color: '#9b5de5',
  },
  {
    id: 'cachorro-parque',
    words: ['O', 'cachorro', 'corre', 'no', 'parque'],
    emoji: '🐶🌳',
    color: '#2ec4a6',
  },
  {
    id: 'lua-noite',
    words: ['A', 'lua', 'aparece', 'à', 'noite'],
    emoji: '🌙✨',
    color: '#5b6ee1',
  },
  {
    id: 'menino-maca',
    words: ['O', 'menino', 'come', 'uma', 'maçã'],
    emoji: '👦🍎',
    color: '#ef476f',
  },
  {
    id: 'flor-amarela',
    words: ['A', 'flor', 'é', 'amarela'],
    emoji: '🌻💛',
    color: '#f2b705',
  },
  {
    id: 'trem-trilhos',
    words: ['O', 'trem', 'vai', 'pelos', 'trilhos'],
    emoji: '🚂',
    color: '#e05252',
  },
  {
    id: 'chuva-jardim',
    words: ['A', 'chuva', 'molha', 'o', 'jardim'],
    emoji: '🌧️🌷',
    color: '#6bb7e8',
  },
]

export const RIDDLES = [
  {
    id: 'gato',
    clue: 'Sou pequeno, faço miau e gosto de leite.',
    answerId: 'gato',
    answerArticle: 'o',
    color: '#ff8c42',
    options: [
      { id: 'gato', label: 'Gato', emoji: '🐱' },
      { id: 'cachorro', label: 'Cachorro', emoji: '🐶' },
      { id: 'pato', label: 'Pato', emoji: '🦆' },
    ],
  },
  {
    id: 'sol',
    clue: 'Sou amarelo, redondo e brilho no céu de dia.',
    answerId: 'sol',
    answerArticle: 'o',
    color: '#ffb703',
    options: [
      { id: 'sol', label: 'Sol', emoji: '☀️' },
      { id: 'lua', label: 'Lua', emoji: '🌙' },
      { id: 'estrela', label: 'Estrela', emoji: '⭐' },
    ],
  },
  {
    id: 'borboleta',
    clue: 'Tenho asas grandes e coloridas. Antes eu era uma lagarta.',
    answerId: 'borboleta',
    answerArticle: 'a',
    color: '#ff7ac6',
    options: [
      { id: 'borboleta', label: 'Borboleta', emoji: '🦋' },
      { id: 'abelha', label: 'Abelha', emoji: '🐝' },
      { id: 'passarinho', label: 'Passarinho', emoji: '🐦' },
    ],
  },
  {
    id: 'elefante',
    clue: 'Sou grande, cinza e tenho uma tromba comprida.',
    answerId: 'elefante',
    answerArticle: 'o',
    color: '#9aa0b5',
    options: [
      { id: 'elefante', label: 'Elefante', emoji: '🐘' },
      { id: 'girafa', label: 'Girafa', emoji: '🦒' },
      { id: 'leao', label: 'Leão', emoji: '🦁' },
    ],
  },
  {
    id: 'golfinho',
    clue: 'Vivo no mar, tenho nadadeiras e não sou peixe.',
    answerId: 'golfinho',
    answerArticle: 'o',
    color: '#26b5d8',
    options: [
      { id: 'golfinho', label: 'Golfinho', emoji: '🐬' },
      { id: 'tubarao', label: 'Tubarão', emoji: '🦈' },
      { id: 'polvo', label: 'Polvo', emoji: '🐙' },
    ],
  },
  {
    id: 'sapo',
    clue: 'Sou verde, pulo e gosto de comer insetos.',
    answerId: 'sapo',
    answerArticle: 'o',
    color: '#2e9e5b',
    options: [
      { id: 'sapo', label: 'Sapo', emoji: '🐸' },
      { id: 'coelho', label: 'Coelho', emoji: '🐰' },
      { id: 'tartaruga', label: 'Tartaruga', emoji: '🐢' },
    ],
  },
  {
    id: 'leao',
    clue: 'Tenho uma juba e sou o rei da floresta.',
    answerId: 'leao',
    answerArticle: 'o',
    color: '#c98b3f',
    options: [
      { id: 'leao', label: 'Leão', emoji: '🦁' },
      { id: 'tigre', label: 'Tigre', emoji: '🐯' },
      { id: 'macaco', label: 'Macaco', emoji: '🐵' },
    ],
  },
  {
    id: 'coelho',
    clue: 'Sou branco, fofo e gosto de cenoura.',
    answerId: 'coelho',
    answerArticle: 'o',
    color: '#b0a8c9',
    options: [
      { id: 'coelho', label: 'Coelho', emoji: '🐰' },
      { id: 'rato', label: 'Rato', emoji: '🐭' },
      { id: 'ovelha', label: 'Ovelha', emoji: '🐑' },
    ],
  },
  {
    id: 'tartaruga',
    clue: 'Tenho um casco duro, quatro patas e ando bem devagar.',
    answerId: 'tartaruga',
    answerArticle: 'a',
    color: '#2e9e5b',
    options: [
      { id: 'tartaruga', label: 'Tartaruga', emoji: '🐢' },
      { id: 'caracol', label: 'Caracol', emoji: '🐌' },
      { id: 'caranguejo', label: 'Caranguejo', emoji: '🦀' },
    ],
  },
  {
    id: 'cobra',
    clue: 'Sou comprida, não tenho pernas e subo nas árvores.',
    answerId: 'cobra',
    answerArticle: 'a',
    color: '#7aa32a',
    options: [
      { id: 'cobra', label: 'Cobra', emoji: '🐍' },
      { id: 'minhoca', label: 'Minhoca', emoji: '🪱' },
      { id: 'lagarto', label: 'Lagarto', emoji: '🦎' },
    ],
  },
  {
    id: 'banana',
    clue: 'Sou uma fruta amarela e os macacos me adoram.',
    answerId: 'banana',
    answerArticle: 'a',
    color: '#e8c26a',
    options: [
      { id: 'banana', label: 'Banana', emoji: '🍌' },
      { id: 'maca', label: 'Maçã', emoji: '🍎' },
      { id: 'uva', label: 'Uva', emoji: '🍇' },
    ],
  },
  {
    id: 'carro',
    clue: 'Tenho quatro rodas, um volante e levo a família para passear.',
    answerId: 'carro',
    answerArticle: 'o',
    color: '#ef476f',
    options: [
      { id: 'carro', label: 'Carro', emoji: '🚗' },
      { id: 'bicicleta', label: 'Bicicleta', emoji: '🚲' },
      { id: 'trem', label: 'Trem', emoji: '🚂' },
    ],
  },
]
