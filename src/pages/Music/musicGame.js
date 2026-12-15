import { PADS } from '../../data/music.js'
import { shuffle } from '../../utils/random.js'

/** Tamanho do padrão que a criança repete em cada rodada. */
export const RHYTHM_ROUNDS = [3, 4, 5]

export const PADS_BY_ID = Object.fromEntries(PADS.map((pad) => [pad.id, pad]))
export const PADS_BY_NOTE = Object.fromEntries(PADS.map((pad) => [pad.note, pad]))

export function padById(id) {
  return PADS_BY_ID[id] ?? PADS[0]
}

export function padByNote(note) {
  return PADS_BY_NOTE[note] ?? null
}

export function noteName(note) {
  if (!note) return 'pausa'
  const pad = padByNote(note)
  if (pad) return pad.label
  return String(note).replace(/\d/g, '')
}

export function noteColor(note) {
  const pad = padByNote(note)
  if (pad) return pad.color
  return '#9b5de5'
}

/**
 * Cria um padrão curto e variado de notas para a brincadeira de repetir.
 * As notas são sorteadas sem repetir até esgotar as opções.
 */
export function buildRhythmPattern(roundIndex = 0, random = Math.random) {
  const size = RHYTHM_ROUNDS[roundIndex] ?? RHYTHM_ROUNDS[RHYTHM_ROUNDS.length - 1]
  const deck = shuffle(PADS, random)
  return Array.from({ length: size }, (_, index) => deck[index % deck.length].id)
}

/** Compara o que a criança tocou com o padrão. */
export function matchesPattern(pattern, played) {
  if (pattern.length !== played.length) return false
  return pattern.every((padId, index) => padId === played[index])
}
