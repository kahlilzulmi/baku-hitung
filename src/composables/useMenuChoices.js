import { reactive } from 'vue'
import { SHOW_QUESTION_TIMER } from '../config/gameDefaults.js'
import { DEFAULT_MASCOT } from '../config/mascots.js'

/** Module-level so names and picks survive a trip into a game and back. */
const choices = reactive({
  player1Name: '',
  player2Name: '',
  player1Mascot: DEFAULT_MASCOT,
  player2Mascot: 'cat',
  curriculumId: null,
  scoringMode: 'gentle',
  showTimer: SHOW_QUESTION_TIMER,
})

export function useMenuChoices() {
  return choices
}
