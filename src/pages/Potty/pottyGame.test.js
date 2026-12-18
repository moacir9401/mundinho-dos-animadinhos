import { describe, expect, it } from 'vitest'
import {
  POTTY_ROUTINES,
  POTTY_STORY,
  buildRoutineRounds,
  getPageInteraction,
  isInteractionCorrect,
  isNextRoutineStep,
  isRoutineComplete,
  nextRoutineStep,
} from './pottyGame.js'
import { seededRandom } from '../../test-utils/random.js'

describe('história do penico', () => {
  it('tem páginas e uma pergunta final com resposta válida', () => {
    expect(POTTY_STORY.pages.length).toBeGreaterThanOrEqual(4)
    expect(POTTY_STORY.question.options.some((option) => option.id === POTTY_STORY.question.answerId)).toBe(true)
  })

  it('cada interação aponta para uma opção existente', () => {
    for (const page of POTTY_STORY.pages) {
      const interaction = getPageInteraction(page)
      if (!interaction) continue
      expect(interaction.options.some((option) => option.id === interaction.answerId)).toBe(true)
      expect(isInteractionCorrect(interaction, interaction.answerId)).toBe(true)
      expect(isInteractionCorrect(interaction, 'outra-coisa')).toBe(false)
    }
  })
})

describe('rotina do penico', () => {
  it('embaralha os passos sem perder nenhum', () => {
    const rounds = buildRoutineRounds(seededRandom(41))
    expect(rounds).toHaveLength(POTTY_ROUTINES.length)

    for (const round of rounds) {
      expect(round.options.map((step) => step.id).sort()).toEqual(round.steps.map((step) => step.id).sort())
    }
  })

  it('confere a ordem dos passos', () => {
    const [round] = buildRoutineRounds(seededRandom(43))
    const [first, second] = round.steps

    expect(nextRoutineStep(round, 0)).toEqual(first)
    expect(isNextRoutineStep(round, 0, first.id)).toBe(true)
    expect(isNextRoutineStep(round, 0, second.id)).toBe(false)
    expect(isRoutineComplete(round, round.steps.length - 1)).toBe(false)
    expect(isRoutineComplete(round, round.steps.length)).toBe(true)
  })
})
