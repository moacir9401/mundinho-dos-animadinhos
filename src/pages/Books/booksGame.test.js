import { describe, expect, it } from 'vitest'
import { BOOKS } from '../../data/books.js'
import {
  TOTAL_BOOK_ROUNDS,
  buildBookRounds,
  getPageInteraction,
  isInteractionCorrect,
  pageCount,
} from './booksGame.js'
import { seededRandom } from '../../test-utils/random.js'

describe('mundo dos livros', () => {
  it('tem livros com páginas e pergunta final', () => {
    expect(BOOKS.length).toBeGreaterThanOrEqual(3)
    for (const book of BOOKS) {
      expect(book.id).toBeTruthy()
      expect(book.title).toBeTruthy()
      expect(book.pages.length).toBeGreaterThanOrEqual(3)
      for (const page of book.pages) {
        expect(page.text.trim().length).toBeGreaterThan(0)
        expect(page.emoji).toBeTruthy()
      }
      expect(book.question.options).toHaveLength(3)
      expect(book.question.options.some((o) => o.id === book.question.answerId)).toBe(true)
    }
  })

  it('sorteia livros diferentes com opções embaralhadas', () => {
    const rounds = buildBookRounds(TOTAL_BOOK_ROUNDS, seededRandom(11))
    expect(rounds).toHaveLength(TOTAL_BOOK_ROUNDS)
    expect(new Set(rounds.map((r) => r.book.id)).size).toBe(TOTAL_BOOK_ROUNDS)
    for (const round of rounds) {
      expect(round.options).toHaveLength(3)
      expect(round.options.some((o) => o.id === round.book.question.answerId)).toBe(true)
    }
  })

  it('reconhece interação da página e resposta correta', () => {
    const book = BOOKS.find((b) => b.id === 'dino-borboleta')
    const interactive = book.pages.find((p) => p.interaction)
    const interaction = getPageInteraction(interactive)
    expect(interaction).not.toBeNull()
    expect(interaction.options).toHaveLength(3)
    expect(isInteractionCorrect(interaction, interaction.answerId)).toBe(true)
    expect(isInteractionCorrect(interaction, 'outra-coisa')).toBe(false)
    expect(getPageInteraction(book.pages[0])).toBeNull()
  })

  it('conta páginas do livro', () => {
    expect(pageCount(BOOKS[0])).toBe(BOOKS[0].pages.length)
    expect(pageCount(null)).toBe(0)
  })
})
