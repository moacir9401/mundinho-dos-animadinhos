import { CHARACTERS } from './characters.js'

/**
 * Mundos do app. `path` é usado pelo roteador (HashRouter) e `icon` são os
 * emojis grandes de navegação — leves e universais, sem dependências externas.
 */
export const WORLDS = [
  {
    id: 'cores',
    title: 'Mundo das Cores',
    shortTitle: 'Cores',
    speech: 'Mundo das cores',
    route: '/cores',
    emoji: '🎨',
    companion: '🌈',
    color: '#ff5d8f',
    colorDark: '#c92e63',
    light: '#ffe4ed',
    description: 'Descubra as cores brincando',
  },
  {
    id: 'numeros',
    title: 'Mundo dos Números',
    shortTitle: 'Números',
    speech: 'Mundo dos números',
    route: '/numeros',
    emoji: '🔢',
    companion: '🍎',
    color: '#3a86ff',
    colorDark: '#1f5fc7',
    light: '#e3edff',
    description: 'Conte maçãs, flores e amigos',
  },
  {
    id: 'letras',
    title: 'Mundo das Letras',
    shortTitle: 'Letras',
    speech: 'Mundo das letras',
    route: '/letras',
    emoji: '🔤',
    companion: '🐘',
    color: '#9b5de5',
    colorDark: '#6f36b5',
    light: '#f0e5ff',
    description: 'Conheça as letrinhas',
  },
  {
    id: 'leitura',
    title: 'Mundo da Leitura',
    shortTitle: 'Leitura',
    speech: 'Mundo da leitura',
    route: '/leitura',
    emoji: '📖',
    companion: '🦉',
    color: '#118ab2',
    colorDark: '#0b6482',
    light: '#e0f7ff',
    description: 'Leia frases, pistas, rimas e histórias',
  },
  {
    id: 'livros',
    title: 'Mundo dos Livros',
    shortTitle: 'Livros',
    speech: 'Mundo dos livros',
    route: '/livros',
    emoji: '📚',
    companion: '🦉',
    color: '#f28f3b',
    colorDark: '#c96a12',
    light: '#fff0de',
    description: 'Leia livrinhos interativos com os Animadinhos',
  },
  {
    id: 'animais',
    title: 'Mundo dos Animais',
    shortTitle: 'Animais',
    speech: 'Mundo dos animais',
    route: '/animais',
    emoji: '🐾',
    companion: '🦁',
    color: '#2ec4a6',
    colorDark: '#13856f',
    light: '#defaf4',
    description: 'Ouça os sons dos animais',
  },
  {
    id: 'formas',
    title: 'Mundo das Formas',
    shortTitle: 'Formas',
    speech: 'Mundo das formas',
    route: '/formas',
    emoji: '🔷',
    companion: '⭐',
    color: '#ff8c42',
    colorDark: '#c75f18',
    light: '#ffecdc',
    description: 'Encaixe círculos e estrelas',
  },
  {
    id: 'memoria',
    title: 'Mundo da Memória',
    shortTitle: 'Memória',
    speech: 'Mundo da memória',
    route: '/memoria',
    emoji: '🃏',
    companion: '🐶',
    color: '#5b6ee1',
    colorDark: '#3543a8',
    light: '#e7eaff',
    description: 'Encontre os pares',
  },
  {
    id: 'pintura',
    title: 'Mundo da Pintura',
    shortTitle: 'Pintura',
    speech: 'Mundo da pintura',
    route: '/pintura',
    emoji: '🖍️',
    companion: '🎨',
    color: '#ff7ac6',
    colorDark: '#c93a92',
    light: '#ffe5f5',
    description: 'Desenhe com o dedinho',
  },
  {
    id: 'musica',
    title: 'Mundo da Música',
    shortTitle: 'Música',
    speech: 'Mundo da música',
    route: '/musica',
    emoji: '🎵',
    companion: '🥁',
    color: '#ffb703',
    colorDark: '#b57d00',
    light: '#fff5d6',
    description: 'Toque instrumentos e canções',
  },
  {
    id: 'aventuras',
    title: 'Aventuras dos Animadinhos',
    shortTitle: 'Aventuras',
    speech: 'Aventuras dos Animadinhos',
    route: '/aventuras',
    emoji: '🗺️',
    companion: '🌟',
    color: '#ef476f',
    colorDark: '#b5204a',
    light: '#ffe1e9',
    description: 'Seis histórias para brincar',
  },
]

export const WORLDS_BY_ID = Object.fromEntries(WORLDS.map((world) => [world.id, world]))

export function getWorld(id) {
  return Object.prototype.hasOwnProperty.call(WORLDS_BY_ID, id) ? WORLDS_BY_ID[id] : null
}

export function characterForWorld(worldId) {
  return (
    CHARACTERS.find(
      (character) =>
        character.worldIds?.includes(worldId) || character.worldId === worldId,
    ) ?? null
  )
}
