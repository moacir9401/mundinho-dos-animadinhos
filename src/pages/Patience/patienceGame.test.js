import { describe, expect, it } from 'vitest'
import {
  TURN_FRIENDS,
  TURN_ROUNDS,
  WAIT_ROUNDS,
  buildTurnRounds,
  isNextFriend,
  isQueueComplete,
  nextFriend,
} from './patienceGame.js'
import { seededRandom } from '../../test-utils/random.js'

describe('espere florescer', () => {
  it('aumenta o tempo de espera a cada flor', () => {
    expect(WAIT_ROUNDS.length).toBeGreaterThanOrEqual(3)
    const waits = WAIT_ROUNDS.map((round) => round.waitMs)
    expect(waits).toEqual([...waits].sort((a, b) => a - b))
    expect(new Set(WAIT_ROUNDS.map((round) => round.id)).size).toBe(WAIT_ROUNDS.length)
  })
})

describe('a vez de cada amigo', () => {
  it('monta filas sem repetir amigos', () => {
    const rounds = buildTurnRounds(seededRandom(23))
    expect(rounds).toHaveLength(TURN_ROUNDS)

    for (const round of rounds) {
      expect(round.queue).toHaveLength(4)
      expect(new Set(round.queue.map((friend) => friend.id)).size).toBe(4)
      expect(round.queue.every((friend) => TURN_FRIENDS.some((item) => item.id === friend.id))).toBe(true)
    }
  })

  it('identifica o próximo amigo e o fim da fila', () => {
    const [round] = buildTurnRounds(seededRandom(29))
    const [first, second] = round.queue

    expect(nextFriend(round.queue, 0)).toEqual(first)
    expect(isNextFriend(round.queue, 0, first.id)).toBe(true)
    expect(isNextFriend(round.queue, 0, second.id)).toBe(false)
    expect(isQueueComplete(round.queue, round.queue.length - 1)).toBe(false)
    expect(isQueueComplete(round.queue, round.queue.length)).toBe(true)
  })
})
