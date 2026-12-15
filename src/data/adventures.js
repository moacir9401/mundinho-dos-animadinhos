export const ADVENTURES = [
  {
    id: 'esconde-esconde',
    title: 'Esconde-esconde na floresta',
    subtitle: 'Encontre os amiguinhos escondidos',
    emoji: '🌳',
    color: '#2ec4a6',
    light: '#e2fbf5',
    route: '/aventuras/esconde-esconde',
    steps: 3,
  },
  {
    id: 'festa-das-frutas',
    title: 'A festa das frutas',
    subtitle: 'Colha as frutas que a turma pediu',
    emoji: '🍓',
    color: '#ef476f',
    light: '#ffe4ec',
    route: '/aventuras/festa-das-frutas',
    steps: 3,
  },
  {
    id: 'casinha-dos-brinquedos',
    title: 'A casinha dos brinquedos',
    subtitle: 'Guarde cada brinquedo na caixa certa',
    emoji: '🧸',
    color: '#5b6ee1',
    light: '#e9ecff',
    route: '/aventuras/casinha-dos-brinquedos',
    steps: 4,
  },
]

export const ADVENTURES_BY_ID = Object.fromEntries(ADVENTURES.map((adventure) => [adventure.id, adventure]))
