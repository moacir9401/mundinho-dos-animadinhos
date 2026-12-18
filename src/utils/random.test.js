import { describe, expect, it } from 'vitest'
import { numberOptions, randomInt, sample, shuffle } from './random.js'

const fixed = (value) => () => value

describe('shuffle', () => {
  it('não altera o array original e mantém todos os itens', () => {
    const source = [1, 2, 3, 4, 5]
    const result = shuffle(source, fixed(0.5))
    expect(source).toEqual([1, 2, 3, 4, 5])
    expect(result.sort()).toEqual([1, 2, 3, 4, 5])
  })

  it('é determinístico com um gerador fixo', () => {
    expect(shuffle([1, 2, 3], fixed(0.1))).toEqual(shuffle([1, 2, 3], fixed(0.1)))
  })
})

describe('sample', () => {
  it('limita ao tamanho do array e não repete itens', () => {
    const result = sample([1, 2, 3], 10, fixed(0.4))
    expect(result).toHaveLength(3)
    expect(new Set(result).size).toBe(3)
  })
})

describe('randomInt', () => {
  it('respeita os limites', () => {
    expect(randomInt(2, 5, fixed(0))).toBe(2)
    expect(randomInt(2, 5, fixed(0.999))).toBe(5)
  })
})

describe('numberOptions', () => {
  it('sempre devolve três opções únicas incluindo a resposta', () => {
    for (let i = 0; i < 25; i += 1) {
      const options = numberOptions(10, Math.random)
      expect(options).toHaveLength(3)
      expect(new Set(options).size).toBe(3)
      expect(options).toContain(10)
      expect(options.every((number) => number >= 0 && number <= 10)).toBe(true)
    }
  })

  it('completa opções quando a resposta está no limite', () => {
    const options = numberOptions(0, fixed(0))
    expect(options).toContain(0)
    expect(new Set(options).size).toBe(3)
  })

  it('respeita o mínimo pedido nas opções', () => {
    const options = numberOptions(2, fixed(0), 3, 1)
    expect(options).toContain(2)
    expect(new Set(options).size).toBe(3)
    expect(options.every((number) => number >= 1 && number <= 10)).toBe(true)
  })
})
