import { describe, expect, it } from 'vitest'
import { seededRandom } from '../../test-utils/random.js'
import { CHARACTERS } from '../../data/characters.js'
import {
  ACADEMY_CATEGORIES,
  ACADEMY_GAMES,
  ACADEMY_LEVELS,
  gamesForCategory,
  getAcademyCategory,
  getAcademyGame,
  getAcademyLevel,
} from '../../data/academy.js'
import {
  ACADEMY_MEMORY_LEVELS,
  PATH_LEVELS,
  WORKSHOP_LEVELS,
  buildAcademyMemoryDeck,
  buildConquistasSteps,
  buildConversandoRounds,
  buildCuidarRounds,
  buildEncontreRounds,
  buildHistoriaRounds,
  buildJuntosRounds,
  buildLetrasRounds,
  buildWorkshopRound,
  canPlaceWorkshopBlock,
  distanceToWaypoint,
  getPathLevel,
  isPathComplete,
  isWorkshopComplete,
  nextPathWaypoint,
  nextWorkshopBlock,
} from './academyGames.js'

const uniqueIds = (items) => new Set(items.map((item) => item.id)).size === items.length

describe('metadados da Academia', () => {
  it('tem 6 categorias, 10 jogos e 3 níveis bem ligados', () => {
    expect(ACADEMY_CATEGORIES).toHaveLength(6)
    expect(ACADEMY_GAMES).toHaveLength(10)
    expect(ACADEMY_LEVELS.map((level) => level.id)).toEqual([1, 2, 3])
    expect(uniqueIds(ACADEMY_CATEGORIES)).toBe(true)
    expect(uniqueIds(ACADEMY_GAMES)).toBe(true)

    const characterIds = new Set(CHARACTERS.map((character) => character.id))
    for (const game of ACADEMY_GAMES) {
      expect(getAcademyGame(game.id)).toBe(game)
      expect(getAcademyCategory(game.category)).not.toBeNull()
      expect(gamesForCategory(game.category)).toContain(game)
      expect(characterIds.has(game.characterId)).toBe(true)
      expect(game.demo.steps).toHaveLength(3)
      expect(game.skills.length).toBeGreaterThanOrEqual(3)
      expect(game.celebration.title).toBeTruthy()
      expect(game.celebration.message).toBeTruthy()
    }

    expect(getAcademyGame('inexistente')).toBeNull()
    expect(getAcademyCategory('inexistente')).toBeNull()
    expect(getAcademyLevel(2).label).toBe('Médio')
    expect(getAcademyLevel(99).id).toBe(1)
    expect(gamesForCategory('inexistente')).toEqual([])
  })
})

describe('oficina dos animadinhos', () => {
  it('monta os três níveis com blocos e sequência crescentes', () => {
    const level1 = buildWorkshopRound(1)
    const level2 = buildWorkshopRound(2)
    const level3 = buildWorkshopRound(3)

    expect(level1.free).toBe(true)
    expect(level1.blocks).toHaveLength(3)
    expect(level1.placedTarget).toHaveLength(3)
    expect(level2.free).toBe(false)
    expect(level2.sequence).toHaveLength(4)
    expect(level3.sequence).toHaveLength(5)
    expect(level3.blocks).toHaveLength(5)
    expect(level2.placedTarget).toEqual(level2.sequence)
    expect(buildWorkshopRound(99).id).toBe('oficina-1')
    expect(Object.keys(WORKSHOP_LEVELS)).toHaveLength(3)
  })

  it('aceita qualquer bloco livre e exige a ordem nos níveis com sequência', () => {
    const free = buildWorkshopRound(1)
    expect(nextWorkshopBlock(free, [])?.id).toBe(free.blocks[0].id)
    expect(canPlaceWorkshopBlock(free, [], free.blocks[2].id)).toBe(true)
    expect(canPlaceWorkshopBlock(free, [free.blocks[2].id], free.blocks[2].id)).toBe(false)
    expect(nextWorkshopBlock(free, [free.blocks[2].id])?.id).toBe(free.blocks[0].id)

    const ordered = buildWorkshopRound(2)
    const [first, second] = ordered.sequence
    expect(canPlaceWorkshopBlock(ordered, [], second)).toBe(false)
    expect(canPlaceWorkshopBlock(ordered, [], first)).toBe(true)
    expect(canPlaceWorkshopBlock(ordered, [first], first)).toBe(false)
    expect(canPlaceWorkshopBlock(ordered, [first], second)).toBe(true)
    expect(nextWorkshopBlock(ordered, [first])?.id).toBe(second)

    expect(isWorkshopComplete(ordered, ordered.sequence)).toBe(true)
    expect(isWorkshopComplete(ordered, ordered.sequence.slice(0, -1))).toBe(false)
    expect(isWorkshopComplete(free, free.blocks.map((block) => block.id))).toBe(true)
    expect(nextWorkshopBlock(ordered, [...ordered.sequence])).toBeNull()
  })
})

describe('encontre o animadinho', () => {
  it('aumenta as opções por nível e mantém uma única resposta certa', () => {
    const expectedOptions = { 1: 2, 2: 3, 3: 4 }
    for (const level of [1, 2, 3]) {
      const rounds = buildEncontreRounds(level, seededRandom(11 + level))
      expect(rounds).toHaveLength(4)
      for (const round of rounds) {
        expect(round.options).toHaveLength(expectedOptions[level])
        expect(uniqueIds(round.options)).toBe(true)
        const corrects = round.options.filter((option) => option.id === round.correctId)
        expect(corrects).toHaveLength(1)
        expect(corrects[0].isTarget).toBe(true)
        expect(round.options.filter((option) => option.isTarget)).toHaveLength(1)
      }
    }
  })

  it('no nível 2 e 3 a última rodada pede o amigo diferente', () => {
    for (const level of [2, 3]) {
      const rounds = buildEncontreRounds(level, seededRandom(30 + level))
      const last = rounds.at(-1)
      expect(last.kind).toBe('different')
      const correct = last.options.find((option) => option.id === last.correctId)
      expect(correct.characterId).not.toBe(last.target.id)
      const copies = last.options.filter((option) => option.characterId === last.target.id)
      expect(copies).toHaveLength(level === 2 ? 2 : 3)
      expect(copies.every((option) => option.id !== last.correctId)).toBe(true)
    }

    const firstLevel = buildEncontreRounds(1, seededRandom(5))
    expect(firstLevel.every((round) => round.kind === 'same')).toBe(true)
  })
})

describe('caminho dos animadinhos', () => {
  it('tem três caminhos com pontos, cenário e fala', () => {
    expect(PATH_LEVELS).toHaveLength(3)
    for (const level of [1, 2, 3]) {
      const path = getPathLevel(level)
      expect(path.waypoints.length).toBeGreaterThanOrEqual(5)
      expect(path.waypoints.length).toBeLessThanOrEqual(6)
      expect(path.d).toMatch(/^M /)
      expect(path.scenery.length).toBeGreaterThanOrEqual(4)
      expect(path.speech.length).toBeGreaterThan(10)
      expect(path.color).toMatch(/^#/)
    }
    expect(getPathLevel(99).id).toBe(PATH_LEVELS.at(-1).id)
    expect(getPathLevel(-2).id).toBe(PATH_LEVELS[0].id)
  })

  it('calcula o próximo ponto, a conclusão e a distância', () => {
    const [path] = PATH_LEVELS
    expect(nextPathWaypoint(path, 1)).toEqual(path.waypoints[1])
    expect(nextPathWaypoint(path, path.waypoints.length)).toBeNull()
    expect(isPathComplete(path, 1)).toBe(false)
    expect(isPathComplete(path, path.waypoints.length)).toBe(true)
    expect(distanceToWaypoint(0, 0, { x: 3, y: 4 })).toBe(5)
    expect(distanceToWaypoint(0, 0, null)).toBe(Number.POSITIVE_INFINITY)
  })
})

describe('conversando com os animadinhos', () => {
  it('monta rodadas com três ou quatro opções e uma resposta certa', () => {
    const cases = [
      [1, 3, 3],
      [2, 4, 3],
      [3, 4, 4],
    ]
    for (const [level, roundCount, optionCount] of cases) {
      const rounds = buildConversandoRounds(level, seededRandom(40 + level))
      expect(rounds).toHaveLength(roundCount)
      expect(new Set(rounds.map((round) => round.prompt)).size).toBe(roundCount)
      for (const round of rounds) {
        expect(round.options).toHaveLength(optionCount)
        expect(uniqueIds(round.options)).toBe(true)
        expect(round.options.filter((option) => option.id === round.correctId)).toHaveLength(1)
        expect(round.scene).toBeTruthy()
        expect(round.speech).toBeTruthy()
      }
    }
  })
})

describe('brincando juntos', () => {
  it('traz escolhas gentis com uma única atitude correta', () => {
    const cases = [
      [1, 3],
      [2, 4],
      [3, 4],
    ]
    for (const [level, roundCount] of cases) {
      const rounds = buildJuntosRounds(level, seededRandom(50 + level))
      expect(rounds).toHaveLength(roundCount)
      for (const round of rounds) {
        expect(round.options).toHaveLength(2)
        expect(uniqueIds(round.options)).toBe(true)
        expect(round.options.filter((option) => option.id === round.correctId)).toHaveLength(1)
        expect(round.options.find((option) => option.id === round.correctId).id).toBe(round.answerId)
        expect(round.successMessage).toBeTruthy()
        expect(round.retryMessage).toBeTruthy()
        expect(round.hintMessage).toBeTruthy()
      }
    }
  })
})

describe('organize a história', () => {
  it('usa histórias de 2 cenas no nível 1 e de 3 cenas nos demais', () => {
    const cases = [
      [1, 3, 2],
      [2, 3, 3],
      [3, 4, 3],
    ]
    for (const [level, roundCount, sceneCount] of cases) {
      const rounds = buildHistoriaRounds(level, seededRandom(60 + level))
      expect(rounds).toHaveLength(roundCount)
      for (const round of rounds) {
        expect(round.steps).toHaveLength(sceneCount)
        expect(round.options).toHaveLength(sceneCount)
        expect(uniqueIds(round.steps)).toBe(true)
        expect(uniqueIds(round.options)).toBe(true)
        expect(round.options.map((option) => option.id).sort()).toEqual(
          round.steps.map((step) => step.id).sort(),
        )
        expect(round.completeSpeech).toContain(round.steps[0].speech)
        expect(round.completeSpeech).toContain(round.steps.at(-1).speech)
      }
    }
  })
})

describe('letras e números', () => {
  it('monta quatro rodadas com três opções e resposta certa em todas', () => {
    for (const level of [1, 2, 3]) {
      const rounds = buildLetrasRounds(level, seededRandom(70 + level))
      expect(rounds).toHaveLength(4)
      for (const round of rounds) {
        expect(round.options).toHaveLength(3)
        expect(uniqueIds(round.options)).toBe(true)
        expect(round.options.filter((option) => option.id === round.correctId)).toHaveLength(1)
        expect(round.card).toBeTruthy()
        expect(round.prompt).toBeTruthy()
        expect(round.speech).toBeTruthy()
      }
    }
  })

  it('cobre os tipos de brincadeira esperados em cada nível', () => {
    const types = (level) =>
      buildLetrasRounds(level, seededRandom(80 + level)).map((round) => round.type)

    expect(types(1)).toEqual(['initial', 'count', 'initial', 'case'])
    expect(types(2)).toEqual(['initial', 'count', 'word', 'sequence'])
    expect(types(3)).toEqual(['word', 'count', 'case', 'sequence'])
  })

  it('mantém as cartas e respostas coerentes', () => {
    const level2 = buildLetrasRounds(2, seededRandom(90))
    const [initial, count, word, sequence] = level2

    expect(initial.card.word).toBeTruthy()
    expect(initial.options.some((option) => option.display === initial.card.word[0])).toBe(true)
    expect(count.card.count).toBeGreaterThanOrEqual(2)
    expect(count.card.count).toBeLessThanOrEqual(6)
    expect(count.options.find((option) => option.id === count.correctId).display).toBe(
      String(count.card.count),
    )
    expect(word.card.word).toHaveLength(4)
    expect(word.card.missingIndex).toBeGreaterThanOrEqual(0)
    expect(word.card.missingIndex).toBeLessThan(word.card.word.length)
    expect(word.correctId).toBe(`letra-${word.card.word[word.card.missingIndex]}`)
    expect(word.options.some((option) => option.id === word.correctId)).toBe(true)
    expect(initial.card.word[0]).toBe(initial.correctId.replace('letra-', ''))

    const correctSequence = Number(sequence.correctId.replace('numero-', ''))
    expect(correctSequence).toBe(sequence.card.numbers.at(-1) + 1)

    const level3 = buildLetrasRounds(3, seededRandom(91))
    const count3 = level3[1]
    expect(count3.card.count).toBeLessThanOrEqual(8)
    const caseRound = level3[2]
    const correctCase = caseRound.options.find((option) => option.id === caseRound.correctId)
    expect(correctCase.display).toBe(caseRound.card.letter.toLowerCase())
  })
})

describe('hora de cuidar', () => {
  it('organiza rotinas com passos em quantidade crescente por nível', () => {
    const level1 = buildCuidarRounds(1, seededRandom(100))
    const level2 = buildCuidarRounds(2, seededRandom(101))
    const level3 = buildCuidarRounds(3, seededRandom(102))

    for (const rounds of [level1, level2, level3]) {
      expect(rounds).toHaveLength(3)
      for (const round of rounds) {
        expect(round.options).toHaveLength(round.steps.length)
        expect(uniqueIds(round.options)).toBe(true)
        expect(uniqueIds(round.steps)).toBe(true)
        expect(round.options.map((step) => step.id).sort()).toEqual(
          round.steps.map((step) => step.id).sort(),
        )
        expect(round.completeSpeech).toContain(round.steps[0].speech)
        expect(round.completeSpeech).toContain(round.steps.at(-1).speech)
      }
    }

    expect(level1.every((round) => round.steps.length === 3)).toBe(true)
    expect(level2.every((round) => round.steps.length === 4)).toBe(true)
    expect(level3.every((round) => round.steps.length >= 4)).toBe(true)
    expect(new Set(level1.map((round) => round.title)).size).toBe(3)
  })
})

describe('memória dos animadinhos', () => {
  it('monta baralhos com pares completos conforme o nível', () => {
    const expected = [
      [1, 6, 3, 3],
      [2, 8, 4, 4],
      [3, 12, 6, 4],
    ]
    for (const [level, cards, pairs, columns] of expected) {
      const deck = buildAcademyMemoryDeck(level, seededRandom(110 + level))
      expect(deck).toHaveLength(cards)
      expect(ACADEMY_MEMORY_LEVELS[level].pairs).toBe(pairs)
      expect(ACADEMY_MEMORY_LEVELS[level].columns).toBe(columns)
      expect(uniqueIds(deck)).toBe(true)

      const counts = new Map()
      for (const card of deck) {
        counts.set(card.characterId, (counts.get(card.characterId) ?? 0) + 1)
        expect(card.character.id).toBe(card.characterId)
      }
      expect(counts.size).toBe(pairs)
      expect([...counts.values()].every((count) => count === 2)).toBe(true)
    }
  })
})

describe('pequenas conquistas', () => {
  it('cresce em etapas e opções sem repetir escolhas', () => {
    const cases = [
      [1, 3, 2],
      [2, 4, 2],
      [3, 5, 3],
    ]
    for (const [level, stepCount, optionCount] of cases) {
      const steps = buildConquistasSteps(level, seededRandom(120 + level))
      expect(steps).toHaveLength(stepCount)
      expect(uniqueIds(steps)).toBe(true)
      for (const step of steps) {
        expect(step.prompt).toBeTruthy()
        expect(step.speech).toBeTruthy()
        expect(step.options).toHaveLength(optionCount)
        expect(uniqueIds(step.options)).toBe(true)
        for (const option of step.options) {
          expect(option.reply).toBeTruthy()
          expect(option.sceneEmoji).toBeTruthy()
        }
      }
    }
  })
})
