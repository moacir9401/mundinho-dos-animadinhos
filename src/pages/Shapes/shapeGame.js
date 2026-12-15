import { SHAPES } from '../../data/shapes.js'
import { randomInt, sample, shuffle } from '../../utils/random.js'

export const TOTAL_SHAPE_ROUNDS = 5
export const FIT_SHAPE_IDS = ['circulo', 'quadrado', 'triangulo', 'estrela']

export function buildShapeRound(index = 0, random = Math.random) {
  const target = SHAPES[randomInt(0, SHAPES.length - 1, random)]
  const others = sample(
    SHAPES.filter((shape) => shape.id !== target.id),
    2,
    random,
  )
  const type = index % 2 === 0 ? 'find' : 'match'
  return {
    id: `forma-${index}-${target.id}-${type}`,
    type,
    target,
    targetId: target.id,
    options: shuffle([target, ...others], random),
    prompt: type === 'match' ? 'Toque na forma igual!' : `Onde está ${target.article} ${target.name.toLowerCase()}?`,
    speech:
      type === 'match'
        ? 'Toque na forma igual à forma mágica!'
        : `Onde está ${target.article} ${target.name.toLowerCase()}?`,
  }
}

export function buildFitRound(random = Math.random) {
  const shapes = FIT_SHAPE_IDS.map((id) => SHAPES.find((shape) => shape.id === id))
  return {
    slots: shuffle(shapes, random),
    pieces: shuffle(shapes, random),
  }
}
