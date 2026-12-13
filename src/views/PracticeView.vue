<template>
  <div class="flex flex-col h-dvh w-screen overflow-hidden bg-blue-100">
    <header
      class="practice-chrome flex-shrink-0 z-10 flex items-center justify-between gap-2
             px-3 py-2 border-b border-blue-200/70 bg-blue-100
             pt-[max(0.5rem,env(safe-area-inset-top))]"
    >
      <button
        type="button"
        class="min-h-11 px-4 text-xs font-bold rounded-full
               bg-white/90 text-gray-700 shadow border border-gray-300"
        @click="$emit('exit')"
      >
        {{ t('backToLobby') }}
      </button>
      <div class="flex items-center gap-1.5">
        <button
          type="button"
          class="flex h-11 w-11 items-center justify-center rounded-full
                 bg-white/90 text-gray-700 shadow border border-gray-300"
          :aria-label="t(muted ? 'menu.soundOff' : 'menu.soundOn')"
          :aria-pressed="!muted"
          @click="muted = !muted"
        >
          <component :is="muted ? VolumeX : Volume2" class="h-4 w-4" aria-hidden="true" />
        </button>
        <FullscreenButton size="lg" />
        <button
          type="button"
          class="min-h-11 px-3 text-xs font-bold rounded-full
                 bg-white/90 text-gray-700 shadow border border-gray-300"
          :title="t('exportSession')"
          @click="exportSession"
        >
          {{ t('exportSession') }}
        </button>
      </div>
    </header>

    <PlayerPanel
      :player="1"
      :display-name="playerDisplay"
      :level="level"
      :momentum="0"
      :show-momentum="false"
      :practice-mode="true"
      :progress="practiceStreak"
      :question="currentQuestion"
      :input="input1"
      :frozen="frozen"
      :scored-player="scoredPlayer"
      :round-winner="roundWinner"
      :shake="shake1"
      :show-timer="showTimer"
      :elapsed-ms="questionElapsedMs"
      :last-response-ms="lastResponseMs"
      :last-was-critical="lastWasCritical"
      class="flex-1 min-h-0"
      @digit="(d) => appendDigit(1, d)"
      @backspace="backspace(1)"
    />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Volume2, VolumeX } from 'lucide-vue-next'
import { useSound } from '../composables/useSound.js'
import PlayerPanel from '../components/PlayerPanel.vue'
import FullscreenButton from '../components/FullscreenButton.vue'
import { useGameState } from '../composables/useGameState.js'
import { downloadSessionExport } from '../domain/learningStore.js'

const props = defineProps({
  session: { type: Object, required: true },
})

defineEmits(['exit'])

const { t } = useI18n()
const { muted } = useSound()

const playerDisplay = computed(() =>
  props.session.player1Name ?? t('player', { n: 1 }),
)

const {
  sessionId,
  level,
  practiceStreak,
  input1,
  frozen,
  scoredPlayer,
  roundWinner,
  shake1,
  currentQuestion,
  showTimer,
  questionElapsedMs,
  lastResponseMs,
  lastWasCritical,
  appendDigit,
  backspace,
} = useGameState({ ...props.session, playMode: 'practice' })

function exportSession() {
  downloadSessionExport(sessionId)
}
</script>
