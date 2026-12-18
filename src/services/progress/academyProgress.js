import {
  ACADEMY_CATEGORIES,
  ACADEMY_GAMES,
  getAcademyGame,
} from '../../data/academy.js'

/**
 * Progresso da Academia dos Animadinhos.
 * Tudo é local, sem dados pessoais e sem ranking. As funções são puras para
 * poderem ser testadas sem navegador.
 */

export const ACADEMY_HISTORY_LIMIT = 120
const MAX_PLAYS = 9999
const RECENT_WINDOW_MS = 7 * 24 * 60 * 60 * 1000

function isObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function safeInt(value, fallback = 0, min = 0, max = MAX_PLAYS) {
  const parsed = typeof value === 'number' ? value : Number.parseInt(value, 10)
  if (!Number.isFinite(parsed)) return fallback
  return Math.min(max, Math.max(min, Math.trunc(parsed)))
}

function safeTimestamp(value) {
  return Number.isFinite(value) && value > 0 ? value : null
}

function emptyLevelProgress() {
  return {
    plays: 0,
    completions: 0,
    lastPlayedAt: null,
    lastCompletedAt: null,
  }
}

export function createDefaultAcademy() {
  return {
    games: {},
    history: [],
    lastGameId: null,
    lastLevel: 1,
    lastPlayedAt: null,
  }
}

function sanitizeLevelProgress(value) {
  const source = isObject(value) ? value : {}
  return {
    plays: safeInt(source.plays),
    completions: safeInt(source.completions),
    lastPlayedAt: safeTimestamp(source.lastPlayedAt),
    lastCompletedAt: safeTimestamp(source.lastCompletedAt),
  }
}

function sanitizeGameProgress(value) {
  const source = isObject(value) ? value : {}
  const levels = {
    1: sanitizeLevelProgress(source.levels?.[1] ?? source.levels?.['1']),
    2: sanitizeLevelProgress(source.levels?.[2] ?? source.levels?.['2']),
    3: sanitizeLevelProgress(source.levels?.[3] ?? source.levels?.['3']),
  }
  const levelPlays = Object.values(levels).reduce((total, level) => total + level.plays, 0)
  const levelCompletions = Object.values(levels).reduce(
    (total, level) => total + level.completions,
    0,
  )
  const completedLevels = Object.entries(levels)
    .filter(([, level]) => level.completions > 0)
    .map(([level]) => Number(level))
  return {
    plays: Math.max(safeInt(source.plays), levelPlays),
    completions: Math.max(safeInt(source.completions), levelCompletions),
    lastPlayedAt: safeTimestamp(source.lastPlayedAt),
    lastCompletedAt: safeTimestamp(source.lastCompletedAt),
    bestLevel: completedLevels.length ? Math.max(...completedLevels) : 0,
    levels,
  }
}

function sanitizeHistory(value) {
  if (!Array.isArray(value)) return []
  return value
    .filter((entry) => {
      if (!isObject(entry)) return false
      if (!getAcademyGame(entry.gameId)) return false
      if (![1, 2, 3].includes(entry.level)) return false
      return Number.isFinite(entry.at)
    })
    .map((entry) => ({
      gameId: entry.gameId,
      level: entry.level,
      at: entry.at,
      completed: entry.completed === true,
    }))
    .slice(-ACADEMY_HISTORY_LIMIT)
}

/** Torna qualquer objeto de Academia lido do storage seguro de usar. */
export function sanitizeAcademy(value) {
  const base = createDefaultAcademy()
  if (!isObject(value)) return base

  const games = {}
  if (isObject(value.games)) {
    for (const game of ACADEMY_GAMES) {
      const entry = value.games[game.id]
      if (isObject(entry)) games[game.id] = sanitizeGameProgress(entry)
    }
  }

  const lastGame = getAcademyGame(value.lastGameId)
  const lastLevel = [1, 2, 3].includes(value.lastLevel) ? value.lastLevel : 1

  return {
    games,
    history: sanitizeHistory(value.history),
    lastGameId: lastGame?.id ?? null,
    lastLevel,
    lastPlayedAt: safeTimestamp(value.lastPlayedAt),
  }
}

function withAcademy(progress, academy, now) {
  return { ...progress, academy, updatedAt: now }
}

/** Registra o início de uma brincadeira da Academia. */
export function recordAcademyPlay(progress, gameId, level, now = Date.now()) {
  const game = getAcademyGame(gameId)
  if (!game || ![1, 2, 3].includes(level)) return progress
  const academy = progress.academy ?? createDefaultAcademy()
  const current = academy.games[gameId] ?? sanitizeGameProgress(null)
  const currentLevel = current.levels[level] ?? emptyLevelProgress()
  const history = [
    ...academy.history,
    { gameId, level, at: now, completed: false },
  ].slice(-ACADEMY_HISTORY_LIMIT)

  return withAcademy(
    progress,
    {
      ...academy,
      games: {
        ...academy.games,
        [gameId]: {
          ...current,
          plays: current.plays + 1,
          lastPlayedAt: now,
          levels: {
            ...current.levels,
            [level]: {
              ...currentLevel,
              plays: currentLevel.plays + 1,
              lastPlayedAt: now,
            },
          },
        },
      },
      history,
      lastGameId: gameId,
      lastLevel: level,
      lastPlayedAt: now,
    },
    now,
  )
}

/** Registra a conclusão de uma fase da Academia. */
export function completeAcademyLevel(progress, gameId, level, now = Date.now()) {
  const game = getAcademyGame(gameId)
  if (!game || ![1, 2, 3].includes(level)) return progress
  const academy = progress.academy ?? createDefaultAcademy()
  const current = academy.games[gameId] ?? sanitizeGameProgress(null)
  const currentLevel = current.levels[level] ?? emptyLevelProgress()

  const history = [...academy.history]
  let marked = false
  for (let index = history.length - 1; index >= 0; index -= 1) {
    const entry = history[index]
    if (
      entry.gameId === gameId &&
      entry.level === level &&
      entry.completed === false &&
      entry.at <= now &&
      now - entry.at < 6 * 60 * 60 * 1000
    ) {
      history[index] = { ...entry, completed: true }
      marked = true
      break
    }
  }
  if (!marked) history.push({ gameId, level, at: now, completed: true })

  return withAcademy(
    progress,
    {
      ...academy,
      games: {
        ...academy.games,
        [gameId]: {
          ...current,
          completions: current.completions + 1,
          lastCompletedAt: now,
          bestLevel: Math.max(current.bestLevel, level),
          levels: {
            ...current.levels,
            [level]: {
              ...currentLevel,
              completions: currentLevel.completions + 1,
              lastCompletedAt: now,
            },
          },
        },
      },
      history: history.slice(-ACADEMY_HISTORY_LIMIT),
      lastGameId: gameId,
      lastLevel: level,
      lastPlayedAt: now,
    },
    now,
  )
}

export function academyGameProgress(progress, gameId) {
  const entry = progress.academy?.games?.[gameId]
  return entry ? sanitizeGameProgress(entry) : sanitizeGameProgress(null)
}

export function academyLevelsCompleted(progress, gameId) {
  const entry = academyGameProgress(progress, gameId)
  return Object.entries(entry.levels)
    .filter(([, level]) => level.completions > 0)
    .map(([level]) => Number(level))
}

export function recommendedAcademyLevel(progress, gameId) {
  const completed = academyLevelsCompleted(progress, gameId)
  if (!completed.length) return 1
  return Math.min(3, Math.max(...completed) + 1)
}

export function academyStickerUnlocked(progress, gameId) {
  return academyGameProgress(progress, gameId).completions > 0
}

export function academyStats(progress, now = Date.now()) {
  const entries = ACADEMY_GAMES.map((game) => {
    const entry = academyGameProgress(progress, game.id)
    return {
      ...game,
      ...entry,
      levelsCompleted: Object.entries(entry.levels)
        .filter(([, level]) => level.completions > 0)
        .map(([level]) => Number(level)),
    }
  })

  const played = entries.filter((entry) => entry.plays > 0)
  const completed = entries.filter((entry) => entry.completions > 0)
  const totalPlays = entries.reduce((total, entry) => total + entry.plays, 0)
  const levelsCompleted = entries.reduce(
    (total, entry) => total + entry.levelsCompleted.length,
    0,
  )
  const favorite = [...played].sort((a, b) => {
    if (b.plays !== a.plays) return b.plays - a.plays
    return (b.lastPlayedAt ?? 0) - (a.lastPlayedAt ?? 0)
  })[0] ?? null

  const history = progress.academy?.history ?? []
  const recentPlays = history.filter((entry) => entry.at >= now - RECENT_WINDOW_MS).length
  const lastGame = getAcademyGame(progress.academy?.lastGameId)

  const categories = ACADEMY_CATEGORIES.map((category) => {
    const games = entries.filter((entry) => entry.category === category.id)
    const done = games.filter((entry) => entry.completions > 0)
    const explored = games.filter((entry) => entry.plays > 0 || entry.completions > 0)
    return {
      ...category,
      total: games.length,
      completed: done.length,
      explored: explored.length,
      plays: games.reduce((total, entry) => total + entry.plays, 0),
    }
  })

  const skills = [
    ...new Set(
      entries
        .filter((entry) => entry.plays > 0)
        .flatMap((entry) => entry.skills ?? []),
    ),
  ]

  return {
    games: entries,
    played,
    completed,
    totalPlays,
    gamesPlayed: played.length,
    gamesCompleted: completed.length,
    levelsCompleted,
    favoriteGame: favorite,
    lastGame,
    recentPlays,
    categories,
    skills,
  }
}
