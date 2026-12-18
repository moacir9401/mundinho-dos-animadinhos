import { describe, expect, it } from 'vitest'
import { ACADEMY_GAMES } from '../../data/academy.js'
import {
  ACADEMY_HISTORY_LIMIT,
  academyGameProgress,
  academyLevelsCompleted,
  academyStats,
  academyStickerUnlocked,
  completeAcademyLevel,
  createDefaultAcademy,
  recommendedAcademyLevel,
  recordAcademyPlay,
  sanitizeAcademy,
} from './academyProgress.js'
import {
  createDefaultProgress,
  getEarnedBadges,
  normalizeProgress,
  resetProgress,
} from './progressService.js'

const DAY = 24 * 60 * 60 * 1000
const HOUR = 60 * 60 * 1000

function playAndComplete(progress, gameId, level, at) {
  return completeAcademyLevel(recordAcademyPlay(progress, gameId, level, at), gameId, level, at + 1000)
}

describe('progresso inicial e sanitização da Academia', () => {
  it('cria uma Academia vazia com as chaves esperadas', () => {
    expect(createDefaultAcademy()).toEqual({
      games: {},
      history: [],
      lastGameId: null,
      lastLevel: 1,
      lastPlayedAt: null,
    })
  })

  it('tolera valores inválidos e descarta jogos ou níveis desconhecidos', () => {
    for (const garbage of [null, undefined, 'texto', 42, []]) {
      expect(sanitizeAcademy(garbage)).toEqual(createDefaultAcademy())
    }

    const clean = sanitizeAcademy({
      games: {
        oficina: {
          plays: 5,
          completions: 2,
          lastPlayedAt: 50,
          lastCompletedAt: 60,
          levels: {
            1: { plays: 3, completions: 1, lastPlayedAt: 40, lastCompletedAt: 45 },
            2: { plays: '2', completions: '1' },
            3: 'lixo',
          },
        },
        encontre: 'lixo',
        hacker: { plays: 99 },
      },
      history: [
        { gameId: 'oficina', level: 1, at: 100, completed: true },
        { gameId: 'oficina', level: 4, at: 100, completed: true },
        { gameId: 'hacker', level: 1, at: 100 },
        { gameId: 'memoria', level: 2, at: Number.POSITIVE_INFINITY },
        { gameId: 'memoria', level: 2, at: 200, completed: 'sim' },
        'lixo',
      ],
      lastGameId: 'oficina',
      lastLevel: 2,
      lastPlayedAt: 300,
      extra: 'ignorado',
    })

    expect(Object.keys(clean.games)).toEqual(['oficina'])
    expect(clean.games.oficina).toMatchObject({
      plays: 5,
      completions: 2,
      bestLevel: 2,
      lastPlayedAt: 50,
      lastCompletedAt: 60,
    })
    expect(clean.games.oficina.levels[1]).toMatchObject({ plays: 3, completions: 1 })
    expect(clean.games.oficina.levels[2]).toMatchObject({ plays: 2, completions: 1 })
    expect(clean.games.oficina.levels[3]).toEqual({
      plays: 0,
      completions: 0,
      lastPlayedAt: null,
      lastCompletedAt: null,
    })
    expect(clean.history).toEqual([
      { gameId: 'oficina', level: 1, at: 100, completed: true },
      { gameId: 'memoria', level: 2, at: 200, completed: false },
    ])
    expect(clean.lastGameId).toBe('oficina')
    expect(clean.lastLevel).toBe(2)
    expect(clean.lastPlayedAt).toBe(300)
    expect(clean.extra).toBeUndefined()
  })

  it('corrige totais, datas inválidas e último jogo desconhecido', () => {
    const clean = sanitizeAcademy({
      games: {
        oficina: {
          plays: -4,
          completions: 'abc',
          lastPlayedAt: -10,
          lastCompletedAt: Number.NaN,
          levels: { 1: { plays: 2, completions: 1 } },
        },
      },
      lastGameId: 'nao-existe',
      lastLevel: 9,
      lastPlayedAt: -1,
    })
    expect(clean.games.oficina.plays).toBe(2)
    expect(clean.games.oficina.completions).toBe(1)
    expect(clean.games.oficina.bestLevel).toBe(1)
    expect(clean.games.oficina.lastPlayedAt).toBeNull()
    expect(clean.games.oficina.lastCompletedAt).toBeNull()
    expect(clean.lastGameId).toBeNull()
    expect(clean.lastLevel).toBe(1)
    expect(clean.lastPlayedAt).toBeNull()
  })

  it('guarda no máximo o limite de histórico, mantendo os mais recentes', () => {
    const history = Array.from({ length: ACADEMY_HISTORY_LIMIT + 5 }, (_, index) => ({
      gameId: 'oficina',
      level: 1,
      at: 1000 + index,
      completed: index % 2 === 0,
    }))
    const clean = sanitizeAcademy({ history })
    expect(clean.history).toHaveLength(ACADEMY_HISTORY_LIMIT)
    expect(clean.history[0].at).toBe(1005)
    expect(clean.history.at(-1).at).toBe(1000 + history.length - 1)
  })
})

describe('registro de brincadeiras e conclusões', () => {
  it('ignora jogos ou níveis inválidos sem alterar o progresso', () => {
    const progress = createDefaultProgress(1000)
    expect(recordAcademyPlay(progress, 'hacker', 1, 2000)).toBe(progress)
    expect(recordAcademyPlay(progress, 'oficina', 0, 2000)).toBe(progress)
    expect(recordAcademyPlay(progress, 'oficina', 4, 2000)).toBe(progress)
    expect(completeAcademyLevel(progress, 'hacker', 1, 2000)).toBe(progress)
    expect(completeAcademyLevel(progress, 'oficina', 0, 2000)).toBe(progress)
    expect(completeAcademyLevel(progress, 'oficina', 4, 2000)).toBe(progress)
  })

  it('registra início de brincadeira sem mutar o objeto anterior', () => {
    const progress = createDefaultProgress(1000)
    const next = recordAcademyPlay(progress, 'oficina', 1, 2000)

    expect(progress.academy).toEqual(createDefaultAcademy())
    expect(next).not.toBe(progress)
    expect(next.academy.games.oficina).toMatchObject({
      plays: 1,
      completions: 0,
      bestLevel: 0,
      lastPlayedAt: 2000,
      lastCompletedAt: null,
    })
    expect(next.academy.games.oficina.levels[1]).toMatchObject({
      plays: 1,
      completions: 0,
      lastPlayedAt: 2000,
      lastCompletedAt: null,
    })
    expect(next.academy.history).toEqual([
      { gameId: 'oficina', level: 1, at: 2000, completed: false },
    ])
    expect(next.academy.lastGameId).toBe('oficina')
    expect(next.academy.lastLevel).toBe(1)
    expect(next.academy.lastPlayedAt).toBe(2000)
    expect(next.updatedAt).toBe(2000)
  })

  it('soma brincadeiras por jogo e por nível, guardando o último', () => {
    let progress = createDefaultProgress(1000)
    progress = recordAcademyPlay(progress, 'oficina', 1, 2000)
    progress = recordAcademyPlay(progress, 'oficina', 2, 3000)
    progress = recordAcademyPlay(progress, 'oficina', 2, 4000)
    progress = recordAcademyPlay(progress, 'memoria', 1, 5000)

    const oficina = progress.academy.games.oficina
    expect(oficina.plays).toBe(3)
    expect(oficina.levels[1].plays).toBe(1)
    expect(oficina.levels[2].plays).toBe(2)
    expect(oficina.levels[2].lastPlayedAt).toBe(4000)
    expect(progress.academy.games.memoria.plays).toBe(1)
    expect(progress.academy.lastGameId).toBe('memoria')
    expect(progress.academy.lastLevel).toBe(1)
    expect(progress.academy.lastPlayedAt).toBe(5000)
    expect(progress.academy.history).toHaveLength(4)
  })

  it('marca como concluída a brincadeira recente e atualiza níveis e melhor nível', () => {
    const started = recordAcademyPlay(createDefaultProgress(1000), 'oficina', 2, 2000)
    const done = completeAcademyLevel(started, 'oficina', 2, 3000)
    const oficina = done.academy.games.oficina

    expect(oficina.plays).toBe(1)
    expect(oficina.completions).toBe(1)
    expect(oficina.bestLevel).toBe(2)
    expect(oficina.lastPlayedAt).toBe(2000)
    expect(oficina.lastCompletedAt).toBe(3000)
    expect(oficina.levels[2]).toMatchObject({
      plays: 1,
      completions: 1,
      lastPlayedAt: 2000,
      lastCompletedAt: 3000,
    })
    expect(done.academy.history).toEqual([
      { gameId: 'oficina', level: 2, at: 2000, completed: true },
    ])
    expect(started.academy.history[0].completed).toBe(false)
    expect(done.academy.lastGameId).toBe('oficina')
    expect(done.academy.lastLevel).toBe(2)
    expect(done.academy.lastPlayedAt).toBe(3000)
  })

  it('cria nova entrada de histórico quando a conclusão chega depois de 6 horas ou sem início', () => {
    const oldStart = recordAcademyPlay(createDefaultProgress(1000), 'oficina', 1, 2000)
    const late = completeAcademyLevel(oldStart, 'oficina', 1, 2000 + 6 * HOUR + 1)
    expect(late.academy.history).toEqual([
      { gameId: 'oficina', level: 1, at: 2000, completed: false },
      { gameId: 'oficina', level: 1, at: 2000 + 6 * HOUR + 1, completed: true },
    ])

    const direct = completeAcademyLevel(createDefaultProgress(1000), 'caminho', 3, 5000)
    expect(direct.academy.games.caminho).toMatchObject({
      plays: 0,
      completions: 1,
      bestLevel: 3,
    })
    expect(direct.academy.history).toEqual([
      { gameId: 'caminho', level: 3, at: 5000, completed: true },
    ])
  })

  it('acumula conclusões repetidas do mesmo nível', () => {
    let progress = createDefaultProgress(1000)
    progress = playAndComplete(progress, 'oficina', 1, 2000)
    progress = playAndComplete(progress, 'oficina', 1, 4000)

    const oficina = progress.academy.games.oficina
    expect(oficina.plays).toBe(2)
    expect(oficina.completions).toBe(2)
    expect(oficina.levels[1].plays).toBe(2)
    expect(oficina.levels[1].completions).toBe(2)
    expect(progress.academy.history).toHaveLength(2)
    expect(progress.academy.history.every((entry) => entry.completed)).toBe(true)
  })

  it('limita o histórico ao registrar muitas brincadeiras', () => {
    let progress = createDefaultProgress(1000)
    for (let index = 0; index < ACADEMY_HISTORY_LIMIT + 4; index += 1) {
      progress = recordAcademyPlay(progress, 'oficina', 1, 2000 + index)
    }
    expect(progress.academy.history).toHaveLength(ACADEMY_HISTORY_LIMIT)
    expect(progress.academy.history[0].at).toBe(2004)
    expect(progress.academy.games.oficina.plays).toBe(ACADEMY_HISTORY_LIMIT + 4)
  })
})

describe('consultas de progresso da Academia', () => {
  it('devolve um nível padrão limpo para jogo não explorado', () => {
    const progress = createDefaultProgress(1000)
    expect(academyGameProgress(progress, 'oficina')).toEqual({
      plays: 0,
      completions: 0,
      lastPlayedAt: null,
      lastCompletedAt: null,
      bestLevel: 0,
      levels: {
        1: { plays: 0, completions: 0, lastPlayedAt: null, lastCompletedAt: null },
        2: { plays: 0, completions: 0, lastPlayedAt: null, lastCompletedAt: null },
        3: { plays: 0, completions: 0, lastPlayedAt: null, lastCompletedAt: null },
      },
    })
  })

  it('lista níveis concluídos e recomenda o próximo nível com retorno livre', () => {
    let progress = createDefaultProgress(1000)
    expect(academyLevelsCompleted(progress, 'oficina')).toEqual([])
    expect(recommendedAcademyLevel(progress, 'oficina')).toBe(1)

    progress = playAndComplete(progress, 'oficina', 2, 2000)
    expect(academyLevelsCompleted(progress, 'oficina')).toEqual([2])
    expect(recommendedAcademyLevel(progress, 'oficina')).toBe(3)

    progress = playAndComplete(progress, 'oficina', 1, 5000)
    expect(academyLevelsCompleted(progress, 'oficina')).toEqual([1, 2])
    expect(recommendedAcademyLevel(progress, 'oficina')).toBe(3)

    progress = playAndComplete(progress, 'oficina', 3, 9000)
    expect(academyLevelsCompleted(progress, 'oficina')).toEqual([1, 2, 3])
    expect(recommendedAcademyLevel(progress, 'oficina')).toBe(3)
  })

  it('libera a figurinha do jogo somente após a primeira conclusão', () => {
    let progress = createDefaultProgress(1000)
    expect(academyStickerUnlocked(progress, 'oficina')).toBe(false)
    progress = recordAcademyPlay(progress, 'oficina', 1, 2000)
    expect(academyStickerUnlocked(progress, 'oficina')).toBe(false)
    progress = completeAcademyLevel(progress, 'oficina', 1, 3000)
    expect(academyStickerUnlocked(progress, 'oficina')).toBe(true)
    expect(academyStickerUnlocked(progress, 'memoria')).toBe(false)
  })
})

describe('estatísticas para o painel dos responsáveis', () => {
  it('devolve zeros e listas vazias quando nada foi explorado', () => {
    const now = 1_700_000_000_000
    const stats = academyStats(createDefaultProgress(1000), now)

    expect(stats.games).toHaveLength(10)
    expect(stats.played).toEqual([])
    expect(stats.completed).toEqual([])
    expect(stats.totalPlays).toBe(0)
    expect(stats.gamesPlayed).toBe(0)
    expect(stats.gamesCompleted).toBe(0)
    expect(stats.levelsCompleted).toBe(0)
    expect(stats.favoriteGame).toBeNull()
    expect(stats.lastGame).toBeNull()
    expect(stats.recentPlays).toBe(0)
    expect(stats.skills).toEqual([])
    expect(stats.categories).toHaveLength(6)
    expect(stats.categories.every((category) => category.completed === 0 && category.explored === 0 && category.plays === 0)).toBe(true)
  })

  it('resume jogos, níveis, preferidas, habilidades, frequência e turmas', () => {
    const now = 1_700_000_000_000
    let progress = createDefaultProgress(1000)

    // Oficina: 3 brincadeiras, 1 conclusão (fora da janela recente no primeiro início).
    progress = playAndComplete(progress, 'oficina', 1, now - 10 * DAY)
    progress = recordAcademyPlay(progress, 'oficina', 2, now - 2 * DAY)
    progress = recordAcademyPlay(progress, 'oficina', 2, now - DAY)

    // Memória: 2 brincadeiras e 2 conclusões do mesmo nível.
    progress = playAndComplete(progress, 'memoria', 1, now - 3 * DAY)
    progress = playAndComplete(progress, 'memoria', 1, now - 3 * DAY + 10_000)

    // Cuidar: 1 brincadeira ainda sem conclusão, mais recente.
    progress = recordAcademyPlay(progress, 'cuidar', 1, now - 1000)

    const stats = academyStats(progress, now)
    expect(stats.gamesPlayed).toBe(3)
    expect(stats.gamesCompleted).toBe(2)
    expect(stats.totalPlays).toBe(6)
    expect(stats.levelsCompleted).toBe(2)
    expect(stats.favoriteGame.id).toBe('oficina')
    expect(stats.favoriteGame.plays).toBe(3)
    expect(stats.favoriteGame.levelsCompleted).toEqual([1])
    expect(stats.lastGame.id).toBe('cuidar')
    expect(stats.recentPlays).toBe(5)

    const coordenacao = stats.categories.find((category) => category.id === 'coordenacao')
    expect(coordenacao).toMatchObject({ total: 2, completed: 1, plays: 3 })
    const atencao = stats.categories.find((category) => category.id === 'atencao')
    expect(atencao).toMatchObject({ total: 2, completed: 1, explored: 1, plays: 2 })
    const autonomia = stats.categories.find((category) => category.id === 'autonomia')
    expect(autonomia).toMatchObject({ total: 2, completed: 0, explored: 1, plays: 1 })
    const letras = stats.categories.find((category) => category.id === 'letras')
    expect(letras).toMatchObject({ total: 1, completed: 0, explored: 0, plays: 0 })

    expect(stats.skills).toContain('coordenação motora fina')
    expect(stats.skills).toContain('memória visual')
    expect(stats.skills).toContain('autonomia')
    expect(stats.skills).not.toContain('compreensão oral')
    expect(new Set(stats.skills).size).toBe(stats.skills.length)

    const listed = stats.games.find((game) => game.id === 'memoria')
    expect(listed).toMatchObject({ plays: 2, completions: 2 })
    expect(listed.levelsCompleted).toEqual([1])
  })

  it('desempata a preferida pela brincadeira mais recente', () => {
    const now = 1_700_000_000_000
    let progress = createDefaultProgress(1000)
    progress = recordAcademyPlay(progress, 'oficina', 1, now - 5000)
    progress = recordAcademyPlay(progress, 'memoria', 1, now - 1000)

    const stats = academyStats(progress, now)
    expect(stats.favoriteGame.id).toBe('memoria')
    expect(stats.favoriteGame.plays).toBe(1)
  })
})

describe('integração com o progresso geral e as medalhas', () => {
  it('normaliza a Academia ao carregar o progresso geral', () => {
    const now = 1_700_000_000_000
    const progress = normalizeProgress(
      {
        stars: 7,
        academy: {
          games: {
            oficina: {
              plays: 2,
              completions: 1,
              levels: { 1: { plays: 2, completions: 1, lastPlayedAt: 500 } },
            },
            hacker: { plays: 10 },
          },
          history: [{ gameId: 'oficina', level: 1, at: 500, completed: true }],
          lastGameId: 'oficina',
          lastLevel: 1,
          lastPlayedAt: 500,
        },
      },
      now,
    )

    expect(progress.stars).toBe(7)
    expect(Object.keys(progress.academy.games)).toEqual(['oficina'])
    expect(progress.academy.games.oficina).toMatchObject({
      plays: 2,
      completions: 1,
      bestLevel: 1,
    })
    expect(progress.academy.history).toEqual([
      { gameId: 'oficina', level: 1, at: 500, completed: true },
    ])
    expect(progress.academy.lastGameId).toBe('oficina')
  })

  it('apaga o progresso da Academia ao recomeçar, mantendo os ajustes', () => {
    let progress = createDefaultProgress(1000)
    progress = playAndComplete(progress, 'oficina', 1, 2000)
    const reset = resetProgress(progress)
    expect(reset.academy).toEqual(createDefaultAcademy())
    expect(reset.stars).toBe(0)
  })

  it('entrega as medalhas da Academia conforme exploração e conclusões', () => {
    const now = 1_700_000_000_000
    let progress = createDefaultProgress(1000)
    const badgeIds = (value) => getEarnedBadges(value).map((badge) => badge.id)

    progress = recordAcademyPlay(progress, 'oficina', 1, now)
    progress = recordAcademyPlay(progress, 'memoria', 1, now + 1)
    expect(badgeIds(progress)).not.toContain('explorador-da-academia')
    progress = recordAcademyPlay(progress, 'cuidar', 1, now + 2)
    expect(badgeIds(progress)).toContain('explorador-da-academia')

    for (const gameId of ['oficina', 'memoria', 'cuidar']) {
      progress = playAndComplete(progress, gameId, 1, now + 100)
    }
    expect(badgeIds(progress)).toContain('figurinhas-da-academia')
    expect(badgeIds(progress)).not.toContain('amigo-da-academia')

    for (const gameId of ['encontre', 'caminho']) {
      progress = playAndComplete(progress, gameId, 1, now + 200)
    }
    expect(badgeIds(progress)).toContain('amigo-da-academia')

    // Completa os jogos restantes para fechar toda a Academia.
    for (const game of ACADEMY_GAMES) {
      progress = playAndComplete(progress, game.id, 2, now + 300)
    }
    expect(badgeIds(progress)).toContain('mestre-da-academia')
  })
})
