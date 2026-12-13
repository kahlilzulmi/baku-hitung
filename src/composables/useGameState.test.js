import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useGameState } from './useGameState.js'
import { WRONG_LOCK_MS } from '../config/gameDefaults.js'

beforeEach(() => {
  vi.useFakeTimers()
  const store = new Map()
  vi.stubGlobal('sessionStorage', {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, v),
  })
  vi.stubGlobal('requestAnimationFrame', () => 1)
  vi.stubGlobal('cancelAnimationFrame', () => {})
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** A digit string of the answer's length that is not the answer. */
function wrongAnswer(answer) {
  const first = answer[0] === '9' ? '8' : '9'
  return first + answer.slice(1)
}

function type(game, player, text) {
  for (const d of text) game.appendDigit(player, d)
}

describe('wrong answers', () => {
  it('locks that player, then clears the input', () => {
    const game = useGameState({ playMode: 'duel' })
    const wrong = wrongAnswer(game.currentQuestion.value.answer)

    type(game, 1, wrong)
    game.appendDigit(1, '1')
    game.backspace(1)
    expect(game.input1.value).toBe(wrong)

    game.appendDigit(2, '1')
    expect(game.input2.value === '1' || game.frozen.value).toBe(true)

    vi.advanceTimersByTime(WRONG_LOCK_MS)
    expect(game.input1.value).toBe('')
  })
})
