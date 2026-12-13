<template>
  <div
    class="player-panel relative flex flex-col h-full w-full overflow-visible px-3 py-2"
    :class="[bgClass, panelInsetClass]"
    data-player-panel
    :data-panel="panelDataAttr"
    :style="player === 1 && !practiceMode ? 'transform: rotate(180deg)' : ''"
  >
    <div class="flex justify-between items-center flex-shrink-0">
      <span class="text-sm font-bold opacity-90">{{ displayName }}</span>
      <span class="text-sm font-bold px-2 py-0.5 rounded-full level-badge" :class="levelBadgeClass">
        Lvl {{ level }}
      </span>
    </div>

    <MomentumIndicator
      v-if="showMomentum"
      class="mt-1.5 flex-shrink-0"
      :momentum="momentum"
    />

    <MemoryWindowBar
      v-if="practiceMode"
      class="mt-1.5 flex-shrink-0"
      :elapsed-ms="elapsedMs"
    />

    <div
      v-if="progress != null"
      class="practice-progress mt-2 flex flex-shrink-0 items-center gap-1.5"
      role="progressbar"
      :aria-valuemin="0"
      :aria-valuemax="MOMENTUM_WIN"
      :aria-valuenow="progress"
      :aria-label="t('a11y.levelProgress', { done: progress, total: MOMENTUM_WIN })"
    >
      <span
        v-for="i in MOMENTUM_WIN"
        :key="i"
        class="h-2.5 flex-1 rounded-full transition-colors duration-300"
        :class="i <= progress ? 'momentum-dot-filled-p2 bg-blue-500' : 'bg-blue-200'"
      />
      <span class="text-xs font-bold tabular-nums opacity-90" aria-hidden="true">
        {{ progress }}/{{ MOMENTUM_WIN }}
      </span>
    </div>

    <div
      v-if="practiceMode"
      class="flex h-32 flex-col items-center justify-start gap-2 pt-3"
    >
      <p
        class="text-2xl font-extrabold tracking-wide text-center leading-tight px-2"
        aria-live="polite"
        aria-atomic="true"
        :aria-label="t('a11y.question', { text: question.text })"
      >
        {{ question.text }} =
      </p>

      <div
        class="answer-box rounded-xl text-center px-6 py-1 text-2xl font-extrabold tracking-widest
               min-w-[110px] shadow-inner"
        :class="[answerBoxClass, shakeActive ? 'shake' : '', shake ? 'ring-4 ring-red-500' : '']"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        :aria-label="answerAriaLabel"
      >
        {{ input || '?' }}
      </div>

      <p
        v-if="showTimer"
        class="text-[10px] font-mono opacity-80 tabular-nums"
        aria-live="off"
      >
        <span>{{ t('timerMs', { ms: elapsedMs }) }}</span>
        <span v-if="lastResponseMs != null" class="ml-2">
          {{ t('timerLast', { ms: lastResponseMs }) }}
        </span>
      </p>
    </div>

    <div
      v-if="practiceMode"
      class="keypad-area keypad-area--bottom relative z-0 mb-[max(1rem,env(safe-area-inset-bottom,0px))]"
    >
      <NumericKeypad
        :color-class="keypadColorClass"
        :disabled="frozen || paused"
        @digit="(d) => $emit('digit', d)"
        @backspace="$emit('backspace')"
      />
    </div>

    <div
      v-else
      class="player-panel__duel-play flex min-h-0 flex-1 flex-col items-center justify-center gap-2"
    >
      <div class="duel-question flex w-full flex-shrink-0 flex-col items-center gap-2">
      <p
        class="text-2xl font-extrabold tracking-wide text-center leading-tight px-2"
        aria-live="polite"
        aria-atomic="true"
        :aria-label="t('a11y.question', { text: question.text })"
      >
        {{ question.text }} =
      </p>

      <MemoryWindowBar
        class="w-full max-w-[220px]"
        :elapsed-ms="elapsedMs"
      />

      <div
        class="answer-box rounded-xl text-center px-6 py-1 text-2xl font-extrabold tracking-widest
               min-w-[110px] shadow-inner"
        :class="[answerBoxClass, shakeActive ? 'shake' : '', shake ? 'ring-4 ring-red-500' : '']"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        :aria-label="answerAriaLabel"
      >
        {{ input || '?' }}
      </div>
      </div>

      <p
        v-if="showTimer"
        class="text-[10px] font-mono opacity-80 tabular-nums"
        aria-live="off"
      >
        <span>{{ t('timerMs', { ms: elapsedMs }) }}</span>
        <span v-if="lastResponseMs != null" class="ml-2">
          {{ t('timerLast', { ms: lastResponseMs }) }}
        </span>
      </p>

      <div class="keypad-area relative z-0">
        <NumericKeypad
          :color-class="keypadColorClass"
          :disabled="frozen || paused"
          @digit="(d) => $emit('digit', d)"
          @backspace="$emit('backspace')"
        />
      </div>
    </div>

    <GameFeedbackOverlay
      v-if="showPanelOverlay"
      :placement="practiceMode ? 'practice' : 'panel'"
      :player="player"
      :level="level"
      :frozen="frozen"
      :practice-mode="practiceMode"
      :scored-player="scoredPlayer"
      :round-winner="roundWinner"
      :current-quote="currentQuote"
      :opponent-name="opponentName"
      :last-was-critical="lastWasCritical"
    />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import NumericKeypad from './NumericKeypad.vue'
import MomentumIndicator from './MomentumIndicator.vue'
import MemoryWindowBar from './MemoryWindowBar.vue'
import GameFeedbackOverlay from './GameFeedbackOverlay.vue'
import { useA11yPrefs } from '../composables/useA11yPrefs.js'
import { MOMENTUM_WIN } from '../config/gameDefaults.js'

const { t } = useI18n()
const { prefersReducedMotion } = useA11yPrefs()

const props = defineProps({
  player:          { type: Number,  required: true },
  displayName:     { type: String,  default: '' },
  level:           { type: Number,  required: true },
  momentum:        { type: Number,  required: true },
  showMomentum:    { type: Boolean, default: true },
  practiceMode:    { type: Boolean, default: false },
  /** Points toward the next level; practice only */
  progress:        { type: Number,  default: null },
  question:        { type: Object,  required: true },
  input:           { type: String,  required: true },
  frozen:          { type: Boolean, default: false },
  paused:          { type: Boolean, default: false },
  scoredPlayer:    { type: Number,  default: null },
  roundWinner:     { type: Number,  default: null },
  currentQuote:    { type: Object,  default: null },
  shake:           { type: Boolean, default: false },
  showTimer:       { type: Boolean, default: false },
  elapsedMs:       { type: Number,  default: 0 },
  lastResponseMs:  { type: Number,  default: null },
  lastWasCritical: { type: Boolean, default: false },
  opponentName:    { type: String,  default: '' },
  duelOverlayExternal: { type: Boolean, default: false },
})

defineEmits(['digit', 'backspace'])

const displayName = computed(() =>
  props.displayName || t('player', { n: props.player }),
)
const isRed = computed(() => props.player === 1)

const panelDataAttr = computed(() => {
  if (props.practiceMode) return 'practice'
  return isRed.value ? 'p1' : 'p2'
})

const panelInsetClass = computed(() => {
  if (props.practiceMode) return 'player-panel--practice'
  return props.player === 1 ? 'player-panel--p1' : 'player-panel--p2'
})

const shakeActive = computed(() => props.shake && !prefersReducedMotion.value)

const answerAriaLabel = computed(() =>
  props.input
    ? t('a11y.answerValue', { value: props.input })
    : t('a11y.answerEmpty'),
)

const bgClass = computed(() => {
  if (props.practiceMode) return 'bg-blue-100 text-blue-900'
  return isRed.value ? 'bg-red-100 text-red-900' : 'bg-blue-100 text-blue-900'
})
const levelBadgeClass = computed(() =>
  isRed.value && !props.practiceMode
    ? 'bg-red-200 text-red-800'
    : 'bg-blue-200 text-blue-800',
)
const answerBoxClass = computed(() =>
  isRed.value && !props.practiceMode
    ? 'bg-red-200 text-red-900'
    : 'bg-blue-200 text-blue-900',
)
const keypadColorClass = computed(() =>
  isRed.value && !props.practiceMode
    ? 'border-2 border-red-600 bg-red-300 hover:bg-red-400 active:bg-red-500 text-red-950'
    : 'border-2 border-blue-600 bg-blue-300 hover:bg-blue-400 active:bg-blue-500 text-blue-950',
)

const showPanelOverlay = computed(() =>
  props.frozen && !props.duelOverlayExternal,
)

</script>
