import { describe, expect, it } from 'vitest'
import {
  PIPER_VOICE_ID,
  formatBytes,
  isPiperVoice,
  piperLengthScale,
} from './constants.js'
import { normalizePcm, wavFromFloat32 } from './wav.js'

function readAscii(view, offset, length) {
  let value = ''
  for (let index = 0; index < length; index += 1) {
    value += String.fromCharCode(view.getUint8(offset + index))
  }
  return value
}

describe('constantes da voz Cadu', () => {
  it('reconhece apenas o identificador da voz neural', () => {
    expect(isPiperVoice(PIPER_VOICE_ID)).toBe(true)
    expect(isPiperVoice('Maria')).toBe(false)
    expect(isPiperVoice('')).toBe(false)
  })

  it('converte a velocidade em length_scale, limitando valores extremos', () => {
    expect(piperLengthScale(1)).toBe(1)
    expect(piperLengthScale(0.5)).toBeCloseTo(1 / 0.6)
    expect(piperLengthScale(2)).toBeCloseTo(1 / 1.6)
    expect(piperLengthScale('abc')).toBe(1)
  })

  it('mostra o tamanho do download de forma amigável', () => {
    expect(formatBytes(0)).toBe('0 MB')
    expect(formatBytes(6_256)).toBe('0 MB')
    expect(formatBytes(63_221_984, { approximate: true })).toBe('≈ 63 MB')
    expect(formatBytes(6_256, { approximate: true })).toBe('≈ 0 MB')
  })
})

describe('áudio do Piper', () => {
  it('normaliza o volume sem estourar e respeita o ganho máximo', () => {
    const samples = new Float32Array([0.1, -0.1, 0, 0.4])
    const normal = normalizePcm(samples)
    expect(Math.max(...normal.map(Math.abs))).toBeCloseTo(0.9, 5)

    const quiet = new Float32Array([0.02, -0.01])
    const boosted = normalizePcm(quiet)
    expect(Math.max(...boosted.map(Math.abs))).toBeCloseTo(0.05, 5)
    expect(boosted[0]).toBeCloseTo(0.05)
  })

  it('monta um WAV PCM de 16 bits mono válido', () => {
    const buffer = wavFromFloat32(new Float32Array([0, 0.5, -0.5]), 22_050)
    const view = new DataView(buffer)

    expect(buffer.byteLength).toBe(44 + 3 * 2)
    expect(readAscii(view, 0, 4)).toBe('RIFF')
    expect(readAscii(view, 8, 4)).toBe('WAVE')
    expect(readAscii(view, 36, 4)).toBe('data')
    expect(view.getUint16(20, true)).toBe(1)
    expect(view.getUint16(22, true)).toBe(1)
    expect(view.getUint32(24, true)).toBe(22_050)
    expect(view.getUint16(34, true)).toBe(16)
    expect(view.getUint32(40, true)).toBe(6)
    expect(view.getInt16(44, true)).toBe(0)
    expect(view.getInt16(46, true)).toBeGreaterThan(16_000)
    expect(view.getInt16(48, true)).toBeLessThan(-16_000)
  })

  it('usa 22.050 Hz quando a taxa é inválida', () => {
    const view = new DataView(wavFromFloat32(new Float32Array([0]), 0))
    expect(view.getUint32(24, true)).toBe(22_050)
  })
})
