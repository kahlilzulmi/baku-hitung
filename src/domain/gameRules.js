import { MOMENTUM_WIN } from '../config/gameDefaults.js'

/**
 * Momentum is positive toward player 1 and negative toward player 2.
 * @param {number} momentum
 * @param {1 | 2} player who gains
 * @param {number} delta
 */
export function gainMomentum(momentum, player, delta) {
  const next = momentum + (player === 1 ? delta : -delta)
  return Math.max(-MOMENTUM_WIN, Math.min(MOMENTUM_WIN, next))
}

/**
 * @param {number} momentum
 * @returns {1 | 2 | null}
 */
export function momentumWinner(momentum) {
  if (momentum >= MOMENTUM_WIN) return 1
  if (momentum <= -MOMENTUM_WIN) return 2
  return null
}
