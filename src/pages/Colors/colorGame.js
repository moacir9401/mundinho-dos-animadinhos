import { COLORS } from '../../data/colors.js'
import { pick, randomInt, sample, shuffle } from '../../utils/random.js'

export const TOTAL_ROUNDS = 5
const TYPES = ['find-color', 'find-object', 'match-color', 'find-color', 'find-object']

/**
 * Gera uma rodada independente e testável.
 * Tipos:
 *  - find-color: "Onde está a cor azul?" com três cores.
 *  - find-object: "Toque no objeto amarelo!" com objetos de cores diferentes.
 *  - match-color: "Toque na cor igual!" com uma cor de referência.
 */
export function buildColorRound(index = 0, random = Math.random) {
  const type = TYPES[index % TYPES.length]
  const targetColor = COLORS[randomInt(0, COLORS.length - 1, random)]
  const otherColors = sample(
    COLORS.filter((color) => color.id !== targetColor.id),
    2,
    random,
  )
  const colors = shuffle([targetColor, ...otherColors], random)
  const targetName = targetColor.name

  if (type === 'find-object') {
    const options = colors.map((color) => {
      const object = pick(color.objects, random)
      return {
        id: color.id,
        color,
        object,
        label: object.name,
      }
    })
    return {
      id: `rodada-${index}-${targetColor.id}-object`,
      type,
      targetId: targetColor.id,
      targetColor,
      prompt: `Toque no objeto da cor ${targetName.toLowerCase()}!`,
      shortPrompt: `Objeto ${targetName.toLowerCase()}`,
      options,
    }
  }

  if (type === 'match-color') {
    return {
      id: `rodada-${index}-${targetColor.id}-match`,
      type,
      targetId: targetColor.id,
      targetColor,
      prompt: 'Toque na cor igual à bolinha mágica!',
      shortPrompt: 'Ache a cor igual',
      options: colors.map((color) => ({ id: color.id, color, label: color.name })),
    }
  }

  return {
    id: `rodada-${index}-${targetColor.id}-find`,
    type,
    targetId: targetColor.id,
    targetColor,
    prompt: `Samuel, onde está a cor ${targetName.toLowerCase()}?`,
    shortPrompt: `Cor ${targetName.toLowerCase()}`,
    options: colors.map((color) => ({ id: color.id, color, label: color.name })),
  }
}

/** Separação: dois cestos, quatro objetos, dois objetos por cor. */
export function buildSortingRound(random = Math.random) {
  const colors = sample(COLORS, 2, random)
  const items = colors.flatMap((color) => {
    const objects = sample(color.objects, 2, random)
    return objects.map((object, objectIndex) => ({
      id: `${color.id}-${objectIndex}-${object.emoji}`,
      colorId: color.id,
      color,
      name: object.name,
      emoji: object.emoji,
      placed: false,
    }))
  })
  return {
    colors,
    items: shuffle(items, random),
  }
}
