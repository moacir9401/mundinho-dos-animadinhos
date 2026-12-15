import { describe, expect, it } from 'vitest'
import {
  RHYTHM_ROUNDS,
  buildRhythmPattern,
  matchesPattern,
  noteColor,
  noteName,
  padById,
  padByNote,
} from './musicGame.js'
import { seededRandom } from '../../test-utils/random.js'

describe('padrões de ritmo', () => {
  it('cresce a cada rodada: 3, 4 e 5 notas', () => {
    const random = seededRandom(47)
    RHYTHM_ROUNDS.forEach((size, index) => {
      const pattern = buildRhythmPattern(index, random)
      expect(pattern).toHaveLength(size)
      expect(new Set(pattern).size).toBe(size)
    })
  })

  it('não repete notas dentro do mesmo padrão', () => {
    const pattern = buildRhythmPattern(2, seededRandom(53))
    expect(new Set(pattern).size).toBe(pattern.length)
  })

  it('compara o padrão tocado posição por posição', () => {
    expect(matchesPattern(['do', 're'], ['do', 're'])).toBe(true)
    expect(matchesPattern(['do', 're'], ['do', 'mi'])).toBe(false)
    expect(matchesPattern(['do', 're'], ['do'])).toBe(false)
    expect(matchesPattern([], [])).toBe(true)
  })
})

describe('nomes e cores das notas', () => {
  it('traduz notas conhecidas e aceita pausas', () => {
    expect(noteName('C5')).toBe('Dó')
    expect(noteName(null)).toBe('pausa')
    expect(noteName('F5')).toBe('F')
    expect(noteColor('C5')).toBe('#ef476f')
    expect(noteColor('nota-estranha')).toBe('#9b5de5')
  })

  it('encontra pads por id ou nota, com fallback seguro', () => {
    expect(padById('do').note).toBe('C5')
    expect(padById('inexistente').id).toBe('do')
    expect(padByNote('C5').id).toBe('do')
    expect(padByNote('X9')).toBeNull()
  })
})
