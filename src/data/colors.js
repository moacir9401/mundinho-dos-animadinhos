/**
 * Paleta e objetos de apoio do Mundo das Cores.
 * Totalmente ilustrados com emojis e CSS — não dependem de arquivos externos.
 */
export const COLORS = [
  {
    id: 'vermelho',
    name: 'Vermelho',
    hex: '#ef476f',
    dark: '#c22c50',
    light: '#ffe1e8',
    text: '#ffffff',
    objects: [
      { name: 'maçã', emoji: '🍎' },
      { name: 'morango', emoji: '🍓' },
      { name: 'rosa', emoji: '🌹' },
      { name: 'balão', emoji: '🎈' },
      { name: 'coração', emoji: '❤️' },
    ],
  },
  {
    id: 'azul',
    name: 'Azul',
    hex: '#3a86ff',
    dark: '#2667cc',
    light: '#dceafd',
    text: '#ffffff',
    objects: [
      { name: 'mirtilo', emoji: '🫐' },
      { name: 'baleia', emoji: '🐳' },
      { name: 'coração azul', emoji: '💙' },
      { name: 'carrinho', emoji: '🚙' },
      { name: 'boné', emoji: '🧢' },
    ],
  },
  {
    id: 'amarelo',
    name: 'Amarelo',
    hex: '#ffd23f',
    dark: '#d9a800',
    light: '#fff6cf',
    text: '#5b4300',
    objects: [
      { name: 'banana', emoji: '🍌' },
      { name: 'girassol', emoji: '🌻' },
      { name: 'estrela', emoji: '⭐' },
      { name: 'limão', emoji: '🍋' },
      { name: 'pintinho', emoji: '🐤' },
    ],
  },
  {
    id: 'verde',
    name: 'Verde',
    hex: '#2ec4a6',
    dark: '#19957d',
    light: '#dcfaf3',
    text: '#0c4a3d',
    objects: [
      { name: 'maçã verde', emoji: '🍏' },
      { name: 'árvore', emoji: '🌳' },
      { name: 'brócolis', emoji: '🥦' },
      { name: 'sapo', emoji: '🐸' },
      { name: 'kiwi', emoji: '🥝' },
    ],
  },
  {
    id: 'roxo',
    name: 'Roxo',
    hex: '#9b5de5',
    dark: '#763cbd',
    light: '#efe2ff',
    text: '#ffffff',
    objects: [
      { name: 'uvas', emoji: '🍇' },
      { name: 'cristal', emoji: '🔮' },
      { name: 'coração roxo', emoji: '💜' },
      { name: 'unicórnio', emoji: '🦄' },
      { name: 'flor roxa', emoji: '🪻' },
    ],
  },
  {
    id: 'laranja',
    name: 'Laranja',
    hex: '#ff8c42',
    dark: '#d96a1f',
    light: '#ffe8d7',
    text: '#5a2a00',
    objects: [
      { name: 'laranja', emoji: '🍊' },
      { name: 'cenoura', emoji: '🥕' },
      { name: 'coração laranja', emoji: '🧡' },
      { name: 'leão', emoji: '🦁' },
      { name: 'abóbora', emoji: '🎃' },
    ],
  },
]

export const COLORS_BY_ID = Object.fromEntries(COLORS.map((color) => [color.id, color]))

export function getColor(id) {
  return COLORS_BY_ID[id] ?? COLORS[0]
}
