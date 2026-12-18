/**
 * Utilitários de aleatoriedade.
 * O `random` pode ser injetado para testes determinísticos.
 */

export function shuffle(items, random = Math.random) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function pick(items, random = Math.random) {
  return items[Math.floor(random() * items.length)]
}

export function sample(items, amount, random = Math.random) {
  return shuffle(items, random).slice(0, Math.min(amount, items.length))
}

export function randomInt(min, max, random = Math.random) {
  return Math.floor(random() * (max - min + 1)) + min
}

/** Cria opções de números em torno de uma resposta, sempre com 3 opções. */
export function numberOptions(answer, random = Math.random, count = 3, min = 0) {
  const options = new Set([answer])
  let guard = 0
  while (options.size < count && guard < 100) {
    guard += 1
    const offset = randomInt(1, 2, random) * (random() < 0.5 ? -1 : 1)
    const candidate = answer + offset
    if (candidate >= min && candidate <= 10) options.add(candidate)
  }
  // Fallback: completa com números próximos garantidos.
  let n = min
  while (options.size < count && n <= 10) {
    options.add(n)
    n += 1
  }
  return shuffle([...options], random)
}
