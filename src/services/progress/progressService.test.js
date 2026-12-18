import { describe, expect, it } from 'vitest'
import {
  BADGES,
  MAX_DRAWINGS,
  addStars,
  completeActivity,
  completeAdventure,
  createDefaultProgress,
  discoverAnimal,
  getEarnedBadges,
  normalizeProgress,
  removeDrawing,
  resetProgress,
  saveDrawing,
  startActivity,
  toSafeInt,
  updateSettings,
  visitWorld,
} from './progressService.js'

const now = 1_700_000_000_000
const drawing = (id = 'desenho-1') => ({
  id,
  dataUrl: 'data:image/png;base64,AAAA',
  template: 'livre',
  createdAt: now,
})

describe('progresso inicial', () => {
  it('cria um progresso seguro e sem dados de criança', () => {
    const progress = createDefaultProgress(now)
    expect(progress.childName).toBe('Samuel')
    expect(progress.stars).toBe(0)
    expect(progress.starsEarned).toBe(0)
    expect(progress.activities).toEqual({})
    expect(progress.drawings).toEqual([])
    expect(progress.settings).toEqual({
      sound: true,
      voice: true,
      music: false,
      sessionLimit: 0,
      voiceRate: 1,
      voiceName: '',
    })
  })
})

describe('normalização de dados salvos', () => {
  it('descarta lixo e protege contra valores inválidos', () => {
    const progress = normalizeProgress(
      {
        version: 99,
        stars: 12.9,
        starsEarned: '3',
        activities: {
          cores: { plays: '4', completed: true },
          hacker: { plays: 99, completed: true },
          numeros: 'nada',
        },
        worldsVisited: ['cores', 'cores', 'nao-existe', 7],
        animalsDiscovered: ['leao', 'leao', 42],
        adventuresCompleted: ['esconde-esconde', 'falsa'],
        drawings: [
          { id: 'ok', dataUrl: 'data:image/png;base64,AAAA', template: 'livre', createdAt: 1 },
          { id: 'ruim', dataUrl: 'https://exemplo.com/x.png' },
          { id: 'sem-id', dataUrl: 'data:image/png;base64,BBBB' },
          'lixo',
        ],
        lastActivity: { worldId: 'memoria', at: 123 },
        settings: {
          sound: false,
          voice: 'sim',
          music: true,
          sessionLimit: 17,
          voiceRate: 2,
          voiceName: 42,
        },
        createdAt: 55,
      },
      now,
    )

    expect(progress.version).toBe(1)
    expect(progress.stars).toBe(12)
    expect(progress.starsEarned).toBe(12)
    expect(Object.keys(progress.activities)).toEqual(['cores'])
    expect(progress.activities.cores).toMatchObject({ plays: 4, completed: true })
    expect(progress.worldsVisited).toEqual(['cores'])
    expect(progress.animalsDiscovered).toEqual(['leao'])
    expect(progress.adventuresCompleted).toEqual(['esconde-esconde'])
    expect(progress.drawings).toHaveLength(2)
    expect(progress.lastActivity).toMatchObject({ worldId: 'memoria', route: '/memoria' })
    expect(progress.settings).toEqual({
      sound: false,
      voice: true,
      music: true,
      sessionLimit: 0,
      voiceRate: 1,
      voiceName: '',
    })
    expect(progress.createdAt).toBe(55)
    expect(progress.updatedAt).toBe(now)
  })

  it('reconstrói um progresso vazio quando o valor não é um objeto', () => {
    expect(normalizeProgress(null, now).stars).toBe(0)
    expect(normalizeProgress('quebrado', now).drawings).toEqual([])
  })

  it('nunca deixa starsEarned menor que stars', () => {
    const progress = normalizeProgress({ stars: 20, starsEarned: 3 }, now)
    expect(progress.stars).toBe(20)
    expect(progress.starsEarned).toBe(20)
  })
})

describe('estrelinhas', () => {
  it('soma de forma segura e limita valores absurdos', () => {
    const progress = createDefaultProgress(now)
    expect(addStars(progress, 3).stars).toBe(3)
    expect(addStars(progress, -5)).toBe(progress)
    expect(addStars(progress, 500).stars).toBe(20)
    expect(addStars(progress, Number.NaN)).toBe(progress)
    expect(addStars(progress, '2').stars).toBe(2)
  })

  it('toSafeInt respeita limites', () => {
    expect(toSafeInt(3.9)).toBe(3)
    expect(toSafeInt(-2)).toBe(0)
    expect(toSafeInt('abc', 7)).toBe(7)
    expect(toSafeInt(1e9)).toBe(99_999)
  })
})

describe('atividades e mundo visitado', () => {
  it('registra a primeira visita e contabiliza as brincadeiras', () => {
    const first = startActivity(createDefaultProgress(now), 'cores')
    expect(first.worldsVisited).toEqual(['cores'])
    expect(first.activities.cores.plays).toBe(1)
    expect(first.activities.cores.completed).toBe(false)
    expect(first.lastActivity.worldId).toBe('cores')

    const second = startActivity(first, 'cores')
    expect(second.activities.cores.plays).toBe(2)
    expect(second.worldsVisited).toEqual(['cores'])
  })

  it('conclui o mundo preservando as visitas e a data original', () => {
    const started = startActivity(createDefaultProgress(now), 'letras')
    const completed = completeActivity(started, 'letras')
    expect(completed.activities.letras.completed).toBe(true)
    expect(completed.activities.letras.completedAt).toBeTypeOf('number')
    expect(completed.activities.letras.plays).toBe(1)

    const again = completeActivity(completed, 'letras')
    expect(again.activities.letras.completedAt).toBe(completed.activities.letras.completedAt)
  })

  it('visita um mundo conhecido sem duplicar', () => {
    const first = visitWorld(createDefaultProgress(now), 'musica')
    const second = visitWorld(first, 'musica')
    expect(second.worldsVisited).toEqual(['musica'])
    expect(second.lastActivity.shortLabel).toBe('Música')
  })
})

describe('animais, aventuras e desenhos', () => {
  it('descobre animais uma única vez', () => {
    const first = discoverAnimal(createDefaultProgress(now), 'leao')
    expect(first.animalsDiscovered).toEqual(['leao'])
    expect(discoverAnimal(first, 'leao')).toBe(first)
  })

  it('conclui aventuras uma única vez', () => {
    const first = completeAdventure(createDefaultProgress(now), 'esconde-esconde')
    expect(first.adventuresCompleted).toEqual(['esconde-esconde'])
    expect(completeAdventure(first, 'esconde-esconde')).toBe(first)
  })

  it('salva desenhos válidos no início e limita a galeria', () => {
    let progress = createDefaultProgress(now)
    for (let index = 0; index < MAX_DRAWINGS + 3; index += 1) {
      progress = saveDrawing(progress, drawing(`desenho-${index}`))
    }
    expect(progress.drawings).toHaveLength(MAX_DRAWINGS)
    expect(progress.drawings[0].id).toBe(`desenho-${MAX_DRAWINGS + 2}`)

    const invalid = saveDrawing(progress, { id: 'x', dataUrl: 'javascript:alert(1)' })
    expect(invalid).toBe(progress)
  })

  it('remove um desenho pelo id', () => {
    const progress = saveDrawing(createDefaultProgress(now), drawing())
    expect(removeDrawing(progress, 'desenho-1').drawings).toEqual([])
  })
})

describe('ajustes e recomeço', () => {
  it('sanitiza ajustes enviados', () => {
    const progress = updateSettings(createDefaultProgress(now), {
      sound: false,
      voiceRate: 1.15,
      sessionLimit: 20,
      voiceName: '  Microsoft Maria - Portuguese (Brazil)  ',
      extra: 'ignorado',
    })
    expect(progress.settings.sound).toBe(false)
    expect(progress.settings.voiceRate).toBe(1.15)
    expect(progress.settings.sessionLimit).toBe(20)
    expect(progress.settings.voiceName).toBe('Microsoft Maria - Portuguese (Brazil)')
    expect(progress.settings.extra).toBeUndefined()
  })

  it('recomeça mantendo ou não os ajustes', () => {
    let progress = addStars(createDefaultProgress(now), 5)
    progress = updateSettings(progress, { sound: false })
    const kept = resetProgress(progress)
    expect(kept.stars).toBe(0)
    expect(kept.settings.sound).toBe(false)

    const fresh = resetProgress(progress, { keepSettings: false })
    expect(fresh.settings.sound).toBe(true)
  })
})

describe('conquistas', () => {
  it('entrega a primeira estrelinha ao ganhar a primeira estrela', () => {
    const progress = addStars(createDefaultProgress(now), 1)
    const badges = getEarnedBadges(progress)
    expect(badges.map((badge) => badge.id)).toContain('primeira-estrela')
    expect(badges).toHaveLength(1)
  })

  it('entrega as conquistas de coleção e de artista', () => {
    let progress = addStars(createDefaultProgress(now), 20)
    progress = saveDrawing(progress, drawing())
    const ids = getEarnedBadges(progress).map((badge) => badge.id)
    expect(ids).toContain('colecionador')
    expect(ids).toContain('artista')
  })

  it('tem identificadores únicos em todas as conquistas', () => {
    const ids = BADGES.map((badge) => badge.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('entrega uma medalha para cada mundo novo de habilidades', () => {
    const pairs = [
      ['corpo', 'corpo-esperto'],
      ['nomes', 'mestre-dos-nomes'],
      ['dedinhos', 'dedinhos-habilidosos'],
      ['calma', 'coracao-calmo'],
      ['rotina', 'rotina-legal'],
    ]

    for (const [worldId, badgeId] of pairs) {
      const progress = completeActivity(createDefaultProgress(now), worldId)
      const ids = getEarnedBadges(progress).map((badge) => badge.id)
      expect(ids).toContain(badgeId)
    }
  })
})
