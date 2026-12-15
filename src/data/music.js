export const NOTE_FREQUENCIES = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  B5: 987.77,
  C6: 1046.5,
  D6: 1174.66,
  E6: 1318.51,
}

export const INSTRUMENTS = [
  { id: 'xilofone', name: 'Xilofone', emoji: '✨', hint: 'Som brilhante' },
  { id: 'piano', name: 'Pianinho', emoji: '🎹', hint: 'Som macio' },
  { id: 'tambor', name: 'Tambor', emoji: '🥁', hint: 'Tum tum tum' },
]

export const PADS = [
  { id: 'do', note: 'C5', label: 'Dó', color: '#ef476f', emoji: '🔴' },
  { id: 're', note: 'D5', label: 'Ré', color: '#ff8c42', emoji: '🟠' },
  { id: 'mi', note: 'E5', label: 'Mi', color: '#f2b705', emoji: '🟡' },
  { id: 'sol', note: 'G5', label: 'Sol', color: '#2ec4a6', emoji: '🟢' },
  { id: 'la', note: 'A5', label: 'Lá', color: '#3a86ff', emoji: '🔵' },
  { id: 'do-agudo', note: 'C6', label: 'Dó', color: '#9b5de5', emoji: '🟣' },
]

/**
 * Canções de domínio público ou melodias originais criadas para o app.
 * Nenhuma gravação protegida é utilizada.
 */
export const SONGS = [
  {
    id: 'estrelinha',
    title: 'Brilha, brilha, estrelinha',
    subtitle: 'Melodia tradicional',
    emoji: '⭐',
    tempo: 360,
    notes: [
      'C5', 'C5', 'G5', 'G5', 'A5', 'A5', 'G5', null,
      'F5', 'F5', 'E5', 'E5', 'D5', 'D5', 'C5', null,
      'G5', 'G5', 'F5', 'F5', 'E5', 'E5', 'D5', null,
      'G5', 'G5', 'F5', 'F5', 'E5', 'E5', 'D5', null,
      'C5', 'C5', 'G5', 'G5', 'A5', 'A5', 'G5', null,
      'F5', 'F5', 'E5', 'E5', 'D5', 'D5', 'C5',
    ],
  },
  {
    id: 'escadinha',
    title: 'A escadinha dos sons',
    subtitle: 'Melodia original do Mundinho',
    emoji: '🪜',
    tempo: 300,
    notes: [
      'C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6',
      'C6', 'B5', 'A5', 'G5', 'F5', 'E5', 'D5', 'C5',
      'C5', 'E5', 'G5', 'C6', 'G5', 'E5', 'C5', null,
    ],
  },
  {
    id: 'sapinho',
    title: 'O sapinho saltador',
    subtitle: 'Melodia original do Mundinho',
    emoji: '🐸',
    tempo: 260,
    notes: [
      'G4', null, 'G4', null, 'A4', 'G4', 'E4', null,
      'E4', null, 'F4', 'E4', 'D4', null, 'C4', null,
      'G4', null, 'G4', null, 'A4', 'G4', 'E4', null,
      'C5', 'B4', 'A4', 'G4', 'C4', null,
    ],
  },
]

export function frequencyForNote(note) {
  return NOTE_FREQUENCIES[note] ?? NOTE_FREQUENCIES.C5
}
