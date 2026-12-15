/**
 * Utilitários de áudio do Piper. O modelo devolve PCM mono em Float32;
 * normalizamos o volume e montamos um WAV que o elemento <audio> toca.
 */

export function normalizePcm(input, { targetPeak = 0.9, maxGain = 2.5 } = {}) {
  const length = input?.length ?? 0
  const output = new Float32Array(length)
  if (!length) return output

  let peak = 0
  for (let index = 0; index < length; index += 1) {
    const value = Math.abs(input[index])
    if (value > peak) peak = value
  }

  const gain = peak > 0 ? Math.min(maxGain, targetPeak / peak) : 1
  for (let index = 0; index < length; index += 1) {
    output[index] = Math.max(-1, Math.min(1, input[index] * gain))
  }
  return output
}

function writeString(view, offset, value) {
  for (let index = 0; index < value.length; index += 1) {
    view.setUint8(offset + index, value.charCodeAt(index))
  }
}

/** Converte amostras Float32 (-1..1) em um WAV PCM de 16 bits. */
export function wavFromFloat32(samples, sampleRate) {
  const rate = Number.isFinite(sampleRate) && sampleRate > 0 ? sampleRate : 22_050
  const length = samples?.length ?? 0
  const buffer = new ArrayBuffer(44 + length * 2)
  const view = new DataView(buffer)

  writeString(view, 0, 'RIFF')
  view.setUint32(4, 36 + length * 2, true)
  writeString(view, 8, 'WAVE')
  writeString(view, 12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, rate, true)
  view.setUint32(28, rate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  writeString(view, 36, 'data')
  view.setUint32(40, length * 2, true)

  let offset = 44
  for (let index = 0; index < length; index += 1) {
    const sample = Math.max(-1, Math.min(1, samples[index]))
    view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true)
    offset += 2
  }

  return buffer
}
