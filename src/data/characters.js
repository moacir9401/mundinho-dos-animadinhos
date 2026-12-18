/**
 * OS ANIMADINHOS
 * --------------
 * Os personagens foram criados para este projeto e ficam em
 * `src/assets/characters`. As versões usadas pelo app são as imagens
 * otimizadas em `processed/` (recorte, fundo transparente e WebP).
 *
 * Para trocar ou acrescentar uma arte:
 *   1. Coloque a imagem original em `src/assets/characters/`.
 *   2. Gere o recorte otimizado como `processed/<id>.webp` (busto)
 *      e `processed/<id>-full.webp` (corpo inteiro).
 *   3. Nada mais precisa mudar: o app descobre os arquivos em tempo de build.
 */
export const CHARACTERS = [
  {
    id: 'dino',
    name: 'Dino',
    kind: 'Dino aventureiro',
    emoji: '🦕',
    color: '#2ec4a6',
    light: '#defaf4',
    worldIds: ['aventuras', 'amizade'],
    greeting: 'Eu sou o Dino! Vamos viver uma aventura juntos?',
  },
  {
    id: 'coelhinha',
    name: 'Coelhinha',
    kind: 'Coelhinha pintora',
    emoji: '🐰',
    color: '#ff7ac6',
    light: '#ffe5f5',
    worldIds: ['pintura', 'cores', 'dedinhos'],
    greeting: 'Sou a Coelhinha! Vamos pintar e descobrir cores?',
  },
  {
    id: 'corujinha',
    name: 'Corujinha',
    kind: 'Corujinha professora',
    emoji: '🦉',
    color: '#9b5de5',
    light: '#f0e5ff',
    worldIds: ['letras', 'numeros', 'leitura', 'livros', 'concentracao', 'nomes', 'rotina'],
    greeting: 'Eu sou a Corujinha! Vamos ler, escrever e aprender juntos?',
  },
  {
    id: 'cachorrinho',
    name: 'Cachorrinho',
    kind: 'Cachorrinho esportista',
    emoji: '🐶',
    color: '#ff8c42',
    light: '#ffecdc',
    worldIds: ['memoria', 'corpo'],
    greeting: 'Au au! Eu sou o Cachorrinho. Vamos achar os pares?',
  },
  {
    id: 'pintinho',
    name: 'Pintinho',
    kind: 'Pintinho musical',
    emoji: '🐤',
    color: '#ffb703',
    light: '#fff5d6',
    worldIds: ['musica', 'desfralde'],
    greeting: 'Piu piu! Sou o Pintinho. Vamos fazer música?',
  },
  {
    id: 'coala',
    name: 'Coala',
    kind: 'Coala da natureza',
    emoji: '🐨',
    color: '#6aa84f',
    light: '#eefbe3',
    worldIds: ['animais', 'paciencia', 'calma'],
    greeting: 'Oi! Sou o Coala. Vamos ouvir os sons dos bichinhos?',
  },
  {
    id: 'monstrinho',
    name: 'Monstrinho',
    kind: 'Monstrinho das formas',
    emoji: '🐲',
    color: '#3a86ff',
    light: '#e3edff',
    worldIds: ['formas'],
    greeting: 'Oi! Eu sou o Monstrinho. Vamos encaixar as formas?',
  },
]

export const CHARACTERS_BY_ID = Object.fromEntries(CHARACTERS.map((character) => [character.id, character]))

export const CHARACTER_ART_NOTE =
  'Personagens originais do Mundinho dos Animadinhos, desenhados para o projeto.'

/**
 * Apenas as artes otimizadas entram no pacote. Os arquivos originais ficam
 * em `src/assets/characters/` como fonte para novas versões, mas não são
 * carregados pelo app (e por isso não pesam no build).
 */
const characterModules = import.meta.glob('../assets/characters/processed/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

function findImage(modules, name) {
  const entry = Object.entries(modules).find(([path]) => {
    const file = path.split('/').pop() ?? ''
    return file.replace(/\.(png|webp|svg|jpe?g)$/i, '') === name
  })
  return entry?.[1] ?? null
}

/**
 * Busto do personagem — ideal para avatares e balões de fala.
 * `full` devolve o corpo inteiro, quando a arte estiver disponível.
 */
export function getCharacterImage(id, { full = false } = {}) {
  return findImage(characterModules, full ? `${id}-full` : id)
}

export function getGroupImage() {
  return findImage(characterModules, 'grupo')
}

export function hasCharacterArt() {
  return CHARACTERS.every((character) => Boolean(getCharacterImage(character.id)))
}
