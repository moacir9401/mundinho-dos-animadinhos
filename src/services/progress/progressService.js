/**
 * Regras puras de progresso. Nada aqui toca no localStorage: o provider cuida
 * da persistência. Assim as regras podem ser testadas sem navegador.
 */
import { getWorld, WORLDS } from '../../data/worlds.js'
import { ADVENTURES } from '../../data/adventures.js'
import { ACADEMY_GAMES } from '../../data/academy.js'
import { createDefaultAcademy, sanitizeAcademy } from './academyProgress.js'

export const STORAGE_KEY = 'mundinho-dos-animadinhos:progress'
export const SCHEMA_VERSION = 1
export const MAX_DRAWINGS = 15
export const MAX_DRAWING_BYTES = 1_200_000
export const SESSION_LIMITS = [0, 10, 20, 30, 45]
export const VOICE_RATES = [0.8, 1, 1.15]
export const MAX_VOICE_NAME_LENGTH = 120

const MAX_STARS = 99_999

function isObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

export function toSafeInt(value, fallback = 0, min = 0, max = MAX_STARS) {
  const parsed = typeof value === 'number' ? value : Number.parseInt(value, 10)
  if (!Number.isFinite(parsed)) return fallback
  return Math.min(max, Math.max(min, Math.trunc(parsed)))
}

function sanitizeSettings(settings) {
  const source = isObject(settings) ? settings : {}
  return {
    sound: typeof source.sound === 'boolean' ? source.sound : true,
    voice: typeof source.voice === 'boolean' ? source.voice : true,
    music: source.music === true,
    sessionLimit: SESSION_LIMITS.includes(source.sessionLimit) ? source.sessionLimit : 0,
    voiceRate: VOICE_RATES.includes(source.voiceRate) ? source.voiceRate : 1,
    voiceName:
      typeof source.voiceName === 'string'
        ? source.voiceName.trim().slice(0, MAX_VOICE_NAME_LENGTH)
        : '',
  }
}

function sanitizeActivity(activity) {
  if (!isObject(activity)) return null
  return {
    plays: toSafeInt(activity.plays, 0, 0, 9999),
    completed: activity.completed === true,
    lastPlayedAt: Number.isFinite(activity.lastPlayedAt) ? activity.lastPlayedAt : null,
    completedAt: Number.isFinite(activity.completedAt) ? activity.completedAt : null,
  }
}

function sanitizeActivities(value) {
  if (!isObject(value)) return {}
  const result = {}
  for (const [worldId, activity] of Object.entries(value)) {
    if (!WORLDS.some((world) => world.id === worldId)) continue
    const clean = sanitizeActivity(activity)
    if (clean) result[worldId] = clean
  }
  return result
}

function sanitizeLastActivity(value) {
  if (!isObject(value) || !value.worldId) return null
  const world = getWorld(value.worldId)
  if (!world) return null
  return {
    worldId: world.id,
    label: world.title,
    shortLabel: world.shortTitle,
    emoji: world.emoji,
    route: world.route,
    at: Number.isFinite(value.at) ? value.at : Date.now(),
  }
}

function sanitizeDrawings(value) {
  if (!Array.isArray(value)) return []
  return value
    .filter(
      (drawing) =>
        isObject(drawing) &&
        typeof drawing.dataUrl === 'string' &&
        drawing.dataUrl.startsWith('data:image/') &&
        drawing.dataUrl.length <= MAX_DRAWING_BYTES,
    )
    .slice(0, MAX_DRAWINGS)
    .map((drawing) => ({
      id: String(drawing.id || `desenho-${drawing.createdAt || Date.now()}`),
      dataUrl: drawing.dataUrl,
      template: typeof drawing.template === 'string' ? drawing.template : 'livre',
      createdAt: Number.isFinite(drawing.createdAt) ? drawing.createdAt : Date.now(),
    }))
}

function uniqueStrings(value, allowed) {
  if (!Array.isArray(value)) return []
  const set = new Set(value.filter((item) => typeof item === 'string'))
  return allowed ? [...set].filter((item) => allowed.includes(item)) : [...set]
}

export function createDefaultProgress(now = Date.now()) {
  return {
    version: SCHEMA_VERSION,
    childName: 'Samuel',
    stars: 0,
    starsEarned: 0,
    activities: {},
    worldsVisited: [],
    animalsDiscovered: [],
    adventuresCompleted: [],
    drawings: [],
    academy: createDefaultAcademy(),
    lastActivity: null,
    settings: sanitizeSettings(null),
    createdAt: now,
    updatedAt: now,
  }
}

/** Torna qualquer objeto lido do storage seguro de usar. */
export function normalizeProgress(raw, now = Date.now()) {
  const base = createDefaultProgress(now)
  if (!isObject(raw)) return base

  const activities = sanitizeActivities(raw.activities)
  const stars = toSafeInt(raw.stars, 0)
  const starsEarned = Math.max(stars, toSafeInt(raw.starsEarned, 0))

  return {
    ...base,
    version: SCHEMA_VERSION,
    childName: 'Samuel',
    stars,
    starsEarned,
    activities,
    worldsVisited: uniqueStrings(raw.worldsVisited, WORLDS.map((world) => world.id)),
    animalsDiscovered: uniqueStrings(raw.animalsDiscovered),
    adventuresCompleted: uniqueStrings(raw.adventuresCompleted, ADVENTURES.map((item) => item.id)),
    drawings: sanitizeDrawings(raw.drawings),
    academy: sanitizeAcademy(raw.academy),
    lastActivity: sanitizeLastActivity(raw.lastActivity),
    settings: sanitizeSettings(raw.settings),
    createdAt: Number.isFinite(raw.createdAt) ? raw.createdAt : now,
    updatedAt: now,
  }
}

export function addStars(progress, amount) {
  const gain = Math.max(0, Math.min(20, toSafeInt(amount, 0, 0, 20)))
  if (gain === 0) return progress
  return {
    ...progress,
    stars: Math.min(MAX_STARS, progress.stars + gain),
    starsEarned: Math.min(MAX_STARS, progress.starsEarned + gain),
    updatedAt: Date.now(),
  }
}

export function visitWorld(progress, worldId) {
  const world = getWorld(worldId)
  if (!world) return progress
  return {
    ...progress,
    worldsVisited: progress.worldsVisited.includes(world.id)
      ? progress.worldsVisited
      : [...progress.worldsVisited, world.id],
    lastActivity: {
      worldId: world.id,
      label: world.title,
      shortLabel: world.shortTitle,
      emoji: world.emoji,
      route: world.route,
      at: Date.now(),
    },
    updatedAt: Date.now(),
  }
}

export function startActivity(progress, worldId) {
  const world = getWorld(worldId)
  if (!world) return progress
  const current = progress.activities[world.id]
  return {
    ...visitWorld(progress, world.id),
    activities: {
      ...progress.activities,
      [world.id]: {
        plays: (current?.plays ?? 0) + 1,
        completed: current?.completed ?? false,
        lastPlayedAt: Date.now(),
        completedAt: current?.completedAt ?? null,
      },
    },
  }
}

export function completeActivity(progress, worldId) {
  const world = getWorld(worldId)
  if (!world) return progress
  const current = progress.activities[world.id]
  const now = Date.now()
  return {
    ...progress,
    activities: {
      ...progress.activities,
      [world.id]: {
        plays: Math.max(1, current?.plays ?? 0),
        completed: true,
        lastPlayedAt: now,
        completedAt: current?.completedAt ?? now,
      },
    },
    updatedAt: now,
  }
}

export function discoverAnimal(progress, animalId) {
  if (progress.animalsDiscovered.includes(animalId)) return progress
  return {
    ...progress,
    animalsDiscovered: [...progress.animalsDiscovered, animalId],
    updatedAt: Date.now(),
  }
}

export function completeAdventure(progress, adventureId) {
  if (progress.adventuresCompleted.includes(adventureId)) return progress
  return {
    ...progress,
    adventuresCompleted: [...progress.adventuresCompleted, adventureId],
    updatedAt: Date.now(),
  }
}

export function saveDrawing(progress, drawing) {
  const clean = sanitizeDrawings([drawing])[0]
  if (!clean) return progress
  return {
    ...progress,
    drawings: [clean, ...progress.drawings.filter((item) => item.id !== clean.id)].slice(0, MAX_DRAWINGS),
    updatedAt: Date.now(),
  }
}

export function removeDrawing(progress, drawingId) {
  return {
    ...progress,
    drawings: progress.drawings.filter((drawing) => drawing.id !== drawingId),
    updatedAt: Date.now(),
  }
}

export function updateSettings(progress, patch) {
  return {
    ...progress,
    settings: sanitizeSettings({ ...progress.settings, ...patch }),
    updatedAt: Date.now(),
  }
}

export function resetProgress(progress, { keepSettings = true } = {}) {
  const now = Date.now()
  const fresh = createDefaultProgress(now)
  return keepSettings ? { ...fresh, settings: { ...progress.settings } } : fresh
}

export function completedWorldCount(progress) {
  return Object.values(progress.activities).filter((activity) => activity.completed).length
}

export const BADGES = [
  {
    id: 'primeira-estrela',
    title: 'Primeira estrelinha',
    description: 'Ganhou a primeira estrela',
    emoji: '⭐',
    test: (progress) => progress.starsEarned >= 1,
  },
  {
    id: 'colecionador',
    title: 'Colecionador',
    description: 'Juntou 10 estrelinhas',
    emoji: '🌟',
    test: (progress) => progress.starsEarned >= 10,
  },
  {
    id: 'artista',
    title: 'Pequeno artista',
    description: 'Salvou um desenho',
    emoji: '🖼️',
    test: (progress) => progress.drawings.length > 0,
  },
  {
    id: 'amigo-dos-animais',
    title: 'Amigo dos animais',
    description: 'Conheceu 5 animais',
    emoji: '🐾',
    test: (progress) => progress.animalsDiscovered.length >= 5,
  },
  {
    id: 'memoria-de-ouro',
    title: 'Memória de ouro',
    description: 'Completou o jogo da memória',
    emoji: '🃏',
    test: (progress) => progress.activities.memoria?.completed === true,
  },
  {
    id: 'aventureiro',
    title: 'Aventureiro',
    description: 'Concluiu uma aventura',
    emoji: '🗺️',
    test: (progress) => progress.adventuresCompleted.length >= 1,
  },
  {
    id: 'grande-aventureiro',
    title: 'Grande aventureiro',
    description: 'Concluiu todas as aventuras',
    emoji: '🏕️',
    test: (progress) => progress.adventuresCompleted.length >= ADVENTURES.length,
  },
  {
    id: 'pequeno-leitor',
    title: 'Pequeno leitor',
    description: 'Completou uma brincadeira de leitura',
    emoji: '📖',
    test: (progress) => progress.activities.leitura?.completed === true,
  },
  {
    id: 'super-concentrado',
    title: 'Super concentrado',
    description: 'Completou o Mundo da Concentração',
    emoji: '🎯',
    test: (progress) => progress.activities.concentracao?.completed === true,
  },
  {
    id: 'calma-e-paciencia',
    title: 'Calma e paciência',
    description: 'Completou o Mundo da Paciência',
    emoji: '🐢',
    test: (progress) => progress.activities.paciencia?.completed === true,
  },
  {
    id: 'amigo-gentil',
    title: 'Amigo gentil',
    description: 'Completou o Mundo da Amizade',
    emoji: '🤝',
    test: (progress) => progress.activities.amizade?.completed === true,
  },
  {
    id: 'heroi-do-penico',
    title: 'Herói do penico',
    description: 'Completou o Mundo do Desfralde',
    emoji: '🚽',
    test: (progress) => progress.activities.desfralde?.completed === true,
  },
  {
    id: 'corpo-esperto',
    title: 'Corpo esperto',
    description: 'Completou o Mundo do Corpo',
    emoji: '🧒',
    test: (progress) => progress.activities.corpo?.completed === true,
  },
  {
    id: 'mestre-dos-nomes',
    title: 'Mestre dos nomes',
    description: 'Completou o Mundo dos Nomes',
    emoji: '📛',
    test: (progress) => progress.activities.nomes?.completed === true,
  },
  {
    id: 'dedinhos-habilidosos',
    title: 'Dedinhos habilidosos',
    description: 'Completou o Mundo dos Dedinhos',
    emoji: '🤏',
    test: (progress) => progress.activities.dedinhos?.completed === true,
  },
  {
    id: 'coracao-calmo',
    title: 'Coração calmo',
    description: 'Completou o Mundo da Calma',
    emoji: '🌈',
    test: (progress) => progress.activities.calma?.completed === true,
  },
  {
    id: 'rotina-legal',
    title: 'Rotina legal',
    description: 'Completou o Mundo da Rotina',
    emoji: '⏰',
    test: (progress) => progress.activities.rotina?.completed === true,
  },
  {
    id: 'explorador-da-academia',
    title: 'Explorador da Academia',
    description: 'Brincou em 3 jogos da Academia',
    emoji: '🎓',
    test: (progress) =>
      Object.values(progress.academy?.games ?? {}).filter((game) => game.plays > 0).length >= 3,
  },
  {
    id: 'amigo-da-academia',
    title: 'Amigo da Academia',
    description: 'Completou 5 jogos da Academia',
    emoji: '🎈',
    test: (progress) =>
      Object.values(progress.academy?.games ?? {}).filter((game) => game.completions > 0).length >= 5,
  },
  {
    id: 'mestre-da-academia',
    title: 'Mestre da Academia',
    description: 'Completou todos os 10 jogos',
    emoji: '🎓',
    test: (progress) =>
      ACADEMY_GAMES.every((game) => (progress.academy?.games?.[game.id]?.completions ?? 0) > 0),
  },
  {
    id: 'figurinhas-da-academia',
    title: 'Coleção de figurinhas',
    description: 'Ganhou 3 figurinhas dos Animadinhos',
    emoji: '🖼️',
    test: (progress) =>
      Object.values(progress.academy?.games ?? {}).filter((game) => game.completions > 0).length >= 3,
  },
  {
    id: 'explorador',
    title: 'Explorador',
    description: 'Visitou 5 mundinhos',
    emoji: '🧭',
    test: (progress) => progress.worldsVisited.length >= 5,
  },
  {
    id: 'estrela-do-mundinho',
    title: 'Estrela do Mundinho',
    description: 'Completou todos os mundos',
    emoji: '🏆',
    test: (progress) => completedWorldCount(progress) >= WORLDS.length,
  },
]

export function getEarnedBadges(progress) {
  return BADGES.filter((badge) => badge.test(progress))
}
