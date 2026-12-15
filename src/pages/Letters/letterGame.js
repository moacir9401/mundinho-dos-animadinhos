import { LETTERS } from '../../data/letters.js'
import { pick, randomInt, sample, shuffle } from '../../utils/random.js'

export const TOTAL_LETTER_ROUNDS = 4

export function buildLetterRound(index = 0, random = Math.random) {
  const target = LETTERS[randomInt(0, LETTERS.length - 1, random)]
  const others = sample(
    LETTERS.filter((item) => item.letter !== target.letter),
    2,
    random,
  )
  const options = shuffle([target, ...others], random)
  const type = index % 2 === 0 ? 'find-letter' : 'find-word'

  if (type === 'find-word') {
    return {
      id: `letra-${index}-${target.letter}-word`,
      type,
      target,
      targetId: target.letter,
      options,
      prompt: `Com qual letra começa ${target.word.toLowerCase()}?`,
      speech: `Com qual letra começa ${target.word}? Toque na letra!`,
      shortPrompt: `${target.word}`,
    }
  }

  return {
    id: `letra-${index}-${target.letter}-find`,
    type,
    target,
    targetId: target.letter,
    options,
    prompt: `Onde está a letra ${target.letter}?`,
    speech: `Onde está a letra ${target.name}?`,
    shortPrompt: `Letra ${target.letter}`,
  }
}

export function letterSpeech(item) {
  return `${item.word}! Letra ${item.name}!`
}
