/**
 * Arquivos oficiais de som podem ser adicionados em:
 *   src/assets/sounds/animals/<id>.mp3
 * e ligados aqui em `soundFile` (import estático ou URL).
 * Sem arquivo, o app fala a onomatopeia com a voz do dispositivo.
 */
export const ANIMALS = [
  // Fazenda
  {
    id: 'cachorro',
    name: 'Cachorro',
    emoji: '🐶',
    category: 'fazenda',
    sound: 'Au au!',
    soundFile: null,
    color: '#ffb703',
    light: '#fff4d6',
    fact: 'O cachorro é um grande amigo e adora passear.',
  },
  {
    id: 'gato',
    name: 'Gato',
    emoji: '🐱',
    category: 'fazenda',
    sound: 'Miau!',
    soundFile: null,
    color: '#ff8c42',
    light: '#fff0e3',
    fact: 'O gato dorme bastante e gosta de lugares quentinhos.',
  },
  {
    id: 'leao',
    name: 'Leão',
    emoji: '🦁',
    category: 'zoologico',
    sound: 'Roarrr!',
    soundFile: null,
    color: '#e8a317',
    light: '#fff6da',
    fact: 'O leão tem uma juba bem grande e vive em família.',
  },
  {
    id: 'elefante',
    name: 'Elefante',
    emoji: '🐘',
    category: 'zoologico',
    sound: 'Fuuuum!',
    soundFile: null,
    color: '#8e9aaf',
    light: '#eef1f6',
    fact: 'O elefante usa a tromba para beber água e pegar comida.',
  },
  {
    id: 'macaco',
    name: 'Macaco',
    emoji: '🐵',
    category: 'zoologico',
    sound: 'Uhu uhu uh!',
    soundFile: null,
    color: '#b07d48',
    light: '#f8ecdd',
    fact: 'O macaco adora pular de galho em galho.',
  },
  {
    id: 'vaca',
    name: 'Vaca',
    emoji: '🐮',
    category: 'fazenda',
    sound: 'Muuuu!',
    soundFile: null,
    color: '#7fb069',
    light: '#eef8e9',
    fact: 'A vaca nos dá o leite, que é usado em muitas comidas.',
  },
  {
    id: 'pato',
    name: 'Pato',
    emoji: '🦆',
    category: 'aquatico',
    sound: 'Quá quá!',
    soundFile: null,
    color: '#f2b705',
    light: '#fff8dc',
    fact: 'O pato tem penas especiais que não ficam molhadas.',
  },
  {
    id: 'sapo',
    name: 'Sapo',
    emoji: '🐸',
    category: 'aquatico',
    sound: 'Croac!',
    soundFile: null,
    color: '#4caf50',
    light: '#e8f7e9',
    fact: 'O sapo consegue pular bem longe com as patas de trás.',
  },
  {
    id: 'cavalo',
    name: 'Cavalo',
    emoji: '🐴',
    category: 'fazenda',
    sound: 'Iiiiih!',
    soundFile: null,
    color: '#b56576',
    light: '#fbeaee',
    fact: 'O cavalo consegue dormir em pé.',
  },
  {
    id: 'galinha',
    name: 'Galinha',
    emoji: '🐔',
    category: 'fazenda',
    sound: 'Cocoricó!',
    soundFile: null,
    color: '#e56b6f',
    light: '#fee9ea',
    fact: 'A galinha põe ovos e passa o dia ciscando o chão.',
  },
  {
    id: 'urso',
    name: 'Urso',
    emoji: '🐻',
    category: 'zoologico',
    sound: 'Grrr!',
    soundFile: null,
    color: '#d4a574',
    light: '#fdf6ec',
    fact: 'O urso ama mel e pode ficar em pé como um humano.',
  },
  {
    id: 'tigre',
    name: 'Tigre',
    emoji: '🐅',
    category: 'zoologico',
    sound: 'Grrr!',
    soundFile: null,
    color: '#ff6b6b',
    light: '#ffe8e8',
    fact: 'O tigre é o maior dos felinos da selva e tem listras únicas.',
  },
  {
    id: 'pinguim',
    name: 'Pinguim',
    emoji: '🐧',
    category: 'aquatico',
    sound: 'Hqua hqua!',
    soundFile: null,
    color: '#00d2ff',
    light: '#e6ffff',
    fact: 'O pinguim não voa mas é um ótimo nadador e vive no gelo.',
  },
  {
    id: 'cobra',
    name: 'Cobra',
    emoji: '🐍',
    category: 'zoologico',
    sound: 'Ssss!',
    soundFile: null,
    color: '#7a7a7a',
    light: '#f0f0f0',
    fact: 'A cobra não tem pálpebras e sempre está de olhos abertos.',
  },
  {
    id: 'girafa',
    name: 'Girafa',
    emoji: '🦒',
    category: 'zoologico',
    sound: 'Hoom!',
    soundFile: null,
    color: '#ffa3e0',
    light: '#fff0f5',
    fact: 'A girafa tem o pescoço mais longo do mundo e come folhas de acácia.',
  },
  {
    id: 'zebra',
    name: 'Zebra',
    emoji: '🦓',
    category: 'zoologico',
    sound: 'Haa-haa!',
    soundFile: null,
    color: '#a8e6cf',
    light: '#e8fdf5',
    fact: 'A zebra tem listras únicas como digitais de humanos.',
  },
  {
    id: 'passaro',
    name: 'Pássaro',
    emoji: '🐦',
    category: 'fazenda',
    sound: 'Piu piu!',
    soundFile: null,
    color: '#ffd93d',
    light: '#fff8e1',
    fact: 'O pássaro pode voar alto e tem penas coloridas para atrair parceiros.',
  },
  {
    id: 'peixe',
    name: 'Peixe',
    emoji: '🐟',
    category: 'aquatico',
    sound: 'Bubbles!',
    soundFile: null,
    color: '#a5d1e7',
    light: '#eef6fa',
    fact: 'O peixe respira pelas brânquias e pode dormir com os olhos abertos.',
  },
]

export const ANIMALS_BY_ID = Object.fromEntries(ANIMALS.map((animal) => [animal.id, animal]))

/**
 * Sons opcionais: coloque arquivos em src/assets/sounds/animals/<id>.mp3
 * (também aceita .ogg, .wav ou .m4a). Sem arquivo, o app usa a voz do
 * dispositivo para falar a onomatopeia — sem quebrar a experiência.
 */
const animalSoundModules = import.meta.glob('../assets/sounds/animals/*.{mp3,ogg,wav,m4a}', {
  eager: true,
  query: '?url',
  import: 'default',
})

export function getAnimalSound(id) {
  const entry = Object.entries(animalSoundModules).find(([path]) => {
    const file = path.split('/').pop() ?? ''
    return file.replace(/\.(mp3|ogg|wav|m4a)$/i, '') === id
  })
  return entry?.[1] ?? null
}
