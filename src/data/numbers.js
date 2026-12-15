export const NUMBER_WORDS = [
  'zero',
  'um',
  'dois',
  'três',
  'quatro',
  'cinco',
  'seis',
  'sete',
  'oito',
  'nove',
  'dez',
]

export const NUMBER_SETS = [
  {
    id: 'macas',
    name: 'maçãs',
    singular: 'maçã',
    emoji: '🍎',
    color: '#ef476f',
    background: '#fff0f3',
  },
  {
    id: 'bananas',
    name: 'bananas',
    singular: 'banana',
    emoji: '🍌',
    color: '#e6b800',
    background: '#fffbe0',
  },
  {
    id: 'bolinhas',
    name: 'bolinhas',
    singular: 'bolinha',
    emoji: '🔵',
    color: '#3a86ff',
    background: '#e8f1ff',
  },
  {
    id: 'gatinhos',
    name: 'gatinhos',
    singular: 'gatinho',
    emoji: '🐱',
    color: '#ff8c42',
    background: '#fff3e8',
  },
  {
    id: 'dinossauros',
    name: 'dinossauros',
    singular: 'dinossauro',
    emoji: '🦕',
    color: '#2ec4a6',
    background: '#e7fbf6',
  },
  {
    id: 'flores',
    name: 'flores',
    singular: 'flor',
    emoji: '🌻',
    color: '#d9a800',
    background: '#fff9db',
  },
]

export function countLabel(count, set) {
  return `${count} ${count === 1 ? set.singular : set.name}`
}

export function countSpeech(count, set) {
  const quantity = `${NUMBER_WORDS[count]} ${count === 1 ? set.singular : set.name}`
  return quantity
}
