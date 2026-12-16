import { BOOKS } from '../../data/books.js'
import { shuffle } from '../../utils/random.js'

export const TOTAL_BOOK_ROUNDS = 2

export function buildBookRound(book, index = 0, random = Math.random) {
  return {
    id: `livro-${index}-${book.id}`,
    book,
    options: shuffle(book.question.options, random),
  }
}

export function buildBookRounds(count = TOTAL_BOOK_ROUNDS, random = Math.random) {
  const total = Math.max(1, Math.min(count, BOOKS.length))
  return shuffle(BOOKS, random)
    .slice(0, total)
    .map((book, index) => buildBookRound(book, index, random))
}

export function getPageInteraction(page) {
  if (!page || !page.interaction) return null
  const interaction = page.interaction
  if (!interaction.prompt || !interaction.answerId || !Array.isArray(interaction.options)) return null
  return {
    ...interaction,
    options: interaction.options,
  }
}

export function isInteractionCorrect(interaction, optionId) {
  return Boolean(interaction) && interaction.answerId === optionId
}

export function pageCount(book) {
  return Array.isArray(book?.pages) ? book.pages.length : 0
}
