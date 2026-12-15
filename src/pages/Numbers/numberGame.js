import { NUMBER_SETS } from '../../data/numbers.js'
import { pick, randomInt, shuffle } from '../../utils/random.js'

export const TOTAL_NUMBER_ROUNDS = 5
const RANGES = [
  [1, 3],
  [2, 4],
  [3, 6],
  [4, 8],
  [5, 10],
]

function buildOptions(answer, random) {
  const candidates = shuffle(
    [answer - 1, answer + 1, answer - 2, answer + 2, 1, 2, 3, 4, 5].filter(
      (value) => value >= 1 && value <= 10 && value !== answer,
    ),
    random,
  )
  const unique = []
  for (const value of candidates) {
    if (!unique.includes(value)) unique.push(value)
    if (unique.length === 2) break
  }
  return shuffle([answer, ...unique], random)
}

export function buildNumberRound(index = 0, random = Math.random) {
  const set = pick(NUMBER_SETS, random)
  const range = RANGES[index % RANGES.length] ?? RANGES[RANGES.length - 1]
  const count = randomInt(range[0], range[1], random)
  return {
    id: `numero-${index}-${set.id}-${count}`,
    set,
    count,
    options: buildOptions(count, random),
    objects: Array.from({ length: count }, (_, objectIndex) => objectIndex),
    prompt: `Vamos contar ${count === 1 ? set.singular : set.name}! Toque em cada um para contar.`,
    question: `Quant${count === 1 ? 'a' : 'as'} ${count === 1 ? set.singular : set.name} você contou? Escolha o número!`,
    columns: count === 1 ? 1 : count <= 3 ? count : count <= 6 ? 3 : 5,
  }
}
