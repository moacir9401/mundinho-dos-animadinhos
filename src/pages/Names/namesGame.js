import { LETTERS, LETTERS_BY_CHAR } from '../../data/letters.js'
import { sample, shuffle } from '../../utils/random.js'

/**
 * Mundo dos Nomes
 * 1) O nome da criança (Samuel) e a primeira letra.
 * 2) Primeira letra dos nomes dos amigos e da professora.
 * 3) Diferenciar letras de números.
 */

export const CHILD_NAME = 'Samuel'
export const CHILD_INITIAL = 'S'
export const NAME_LETTERS = CHILD_NAME.split('')

export function letterNameOf(letter) {
  return LETTERS_BY_CHAR[letter.toUpperCase()]?.name ?? letter
}

const ALL_LETTERS = LETTERS.map((item) => item.letter)

export const TEACHER_NAME = {
  name: 'Prô',
  emoji: '👩‍🏫',
  color: '#b0489a',
  role: 'professora',
}

export const NAME_FRIENDS = [
  { name: 'Ana', emoji: '👧', color: '#ff7ac6' },
  { name: 'Beto', emoji: '👦', color: '#3a86ff' },
  { name: 'Carla', emoji: '👧🏽', color: '#e05a6d' },
  { name: 'Davi', emoji: '👦🏽', color: '#2ec4a6' },
  { name: 'Eva', emoji: '👧🏻', color: '#9b5de5' },
  { name: 'Felipe', emoji: '👦🏻', color: '#ff8c42' },
  { name: 'Gabi', emoji: '👧🏾', color: '#f2b705' },
  { name: 'Hugo', emoji: '👦🏾', color: '#4a90d9' },
  { name: 'Iara', emoji: '👧', color: '#b06ab3' },
  { name: 'João', emoji: '👦', color: '#6f9f3d' },
  { name: 'Lia', emoji: '👧🏻', color: '#ff5d8f' },
  { name: 'Miguel', emoji: '👦🏽', color: '#0077b6' },
  { name: 'Nina', emoji: '👧🏽', color: '#d97706' },
  { name: 'Pedro', emoji: '👦', color: '#2e9e5b' },
  { name: 'Rafa', emoji: '🧒', color: '#8b6ce8' },
  { name: 'Sofia', emoji: '👧🏾', color: '#c0568f' },
  { name: 'Téo', emoji: '👦🏻', color: '#00a6a6' },
  { name: 'Vivi', emoji: '👧', color: '#e07a2f' },
]

function namePhraseFor(person) {
  return person.role === 'professora' ? 'o nome da professora' : `o nome de ${person.name}`
}

/** Duas rodadas curtas: reconhecer o próprio nome e a letra inicial dele. */
export function buildMyNameRounds(random = Math.random) {
  const otherNames = sample(
    NAME_FRIENDS.filter((friend) => friend.name !== CHILD_NAME),
    2,
    random,
  ).map((friend) => friend.name)
  const nameOptions = shuffle(
    [
      { id: CHILD_NAME, label: CHILD_NAME },
      ...otherNames.map((name) => ({ id: name, label: name })),
    ],
    random,
  )

  const otherLetters = sample(
    ALL_LETTERS.filter((letter) => letter !== CHILD_INITIAL),
    2,
    random,
  )
  const letterOptions = shuffle(
    [CHILD_INITIAL, ...otherLetters].map((letter) => ({
      id: letter,
      letter,
      label: letter,
    })),
    random,
  )

  return [
    {
      id: 'meu-nome',
      type: 'name',
      prompt: 'Qual é o meu nome?',
      speech: 'Qual é o meu nome? Toque no nome certo.',
      correctId: CHILD_NAME,
      options: nameOptions,
      color: '#b0489a',
    },
    {
      id: 'inicial-do-nome',
      type: 'initial',
      prompt: 'Com qual letra começa o nome Samuel?',
      speech: 'Com qual letra começa o nome Samuel? Toque na letra.',
      correctId: CHILD_INITIAL,
      options: letterOptions,
      color: '#5a67d8',
    },
  ]
}

export const INITIAL_ROUNDS = 5

/** Primeira letra dos nomes dos amigos e da professora. */
export function buildInitialRounds(random = Math.random) {
  const friendPool = NAME_FRIENDS.filter(
    (friend) => friend.name[0].toUpperCase() !== TEACHER_NAME.name[0].toUpperCase(),
  )
  const people = [TEACHER_NAME, ...sample(friendPool, INITIAL_ROUNDS - 1, random)]

  return shuffle(people, random).map((person, index) => {
    const correctLetter = person.name[0].toUpperCase()
    const others = sample(
      ALL_LETTERS.filter((letter) => letter !== correctLetter),
      2,
      random,
    )
    const options = shuffle(
      [correctLetter, ...others].map((letter) => ({
        id: letter,
        letter,
        label: letter,
      })),
      random,
    )
    const namePhrase = namePhraseFor(person)

    return {
      id: `inicial-${person.name}-${index}`,
      person,
      namePhrase,
      prompt: `Com qual letra começa ${namePhrase}?`,
      speech: `Com qual letra começa ${namePhrase}? Toque na letra.`,
      correctId: correctLetter,
      options,
      color: person.color,
    }
  })
}

export const LETTER_NUMBER_BOARD_SIZE = 9
export const LETTER_NUMBER_TARGET_COUNT = 4

/** Quatro tabuleiros alternando "só letras" e "só números". */
export function buildLetterNumberRounds(random = Math.random) {
  const kinds = ['letter', 'number', 'letter', 'number']
  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9']
  const otherCount = LETTER_NUMBER_BOARD_SIZE - LETTER_NUMBER_TARGET_COUNT

  return kinds.map((kind, index) => {
    const targetValues =
      kind === 'letter'
        ? sample(ALL_LETTERS, LETTER_NUMBER_TARGET_COUNT, random)
        : sample(digits, LETTER_NUMBER_TARGET_COUNT, random)
    const otherValues =
      kind === 'letter' ? sample(digits, otherCount, random) : sample(ALL_LETTERS, otherCount, random)

    const makeTile = (value, tileIndex, role) => {
      const tileKind =
        role === 'alvo' ? kind : kind === 'letter' ? 'number' : 'letter'
      return {
        id: `${kind}-${index}-${role}-${tileIndex}-${value}`,
        value,
        kind: tileKind,
        label: tileKind === 'letter' ? `Letra ${value}` : `Número ${value}`,
      }
    }

    const targetTiles = targetValues.map((value, tileIndex) =>
      makeTile(value, tileIndex, 'alvo'),
    )
    const otherTiles = otherValues.map((value, tileIndex) =>
      makeTile(value, tileIndex, 'outro'),
    )

    return {
      id: `${kind}-${index}`,
      kind,
      label: kind === 'letter' ? 'as letras' : 'os números',
      singular: kind === 'letter' ? 'uma letra' : 'um número',
      speech: kind === 'letter' ? 'Toque só nas letras.' : 'Toque só nos números.',
      targetCount: LETTER_NUMBER_TARGET_COUNT,
      color: kind === 'letter' ? '#b0489a' : '#1f8aad',
      tiles: shuffle([...targetTiles, ...otherTiles], random),
    }
  })
}

export function isTargetTile(round, tile) {
  return Boolean(round && tile) && tile.kind === round.kind
}

export function countFoundTargets(round, foundIds) {
  if (!round) return 0
  const found = new Set(foundIds)
  return round.tiles.filter((tile) => tile.kind === round.kind && found.has(tile.id)).length
}

export function isLetterNumberRoundComplete(round, foundIds) {
  return countFoundTargets(round, foundIds) >= (round?.targetCount ?? 0)
}
