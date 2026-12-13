<template>
  <div
    class="tug-rope pointer-events-none absolute inset-0"
    role="img"
    :aria-label="label"
  >
    <div class="tug-rope__line" />
    <!-- one mark per momentum point; the outermost on each side is the winning line -->
    <span
      v-for="mark in marks"
      :key="mark"
      class="tug-rope__mark"
      :class="{ 'tug-rope__mark--goal': Math.abs(mark) === MOMENTUM_WIN }"
      :style="{ '--pull': mark / MOMENTUM_WIN }"
    />
    <div class="tug-rope__end tug-rope__end--p1" :class="{ 'tug-rope__end--pulling': momentum > 0 }">
      <TugMascot color="#ef4444" :kind="player1Mascot" :mood="moodFor(momentum)" />
    </div>
    <div class="tug-rope__end tug-rope__end--p2" :class="{ 'tug-rope__end--pulling': momentum < 0 }">
      <TugMascot color="#3b82f6" :kind="player2Mascot" :mood="moodFor(-momentum)" />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import TugMascot from './TugMascot.vue'
import { MOMENTUM_WIN } from '../config/gameDefaults.js'

const props = defineProps({
  /** positive = player 1 (left) ahead, negative = player 2 (right) ahead */
  momentum: { type: Number, required: true },
  player1Name: { type: String, default: '' },
  player2Name: { type: String, default: '' },
  player1Mascot: { type: String, default: 'bear' },
  player2Mascot: { type: String, default: 'bear' },
})

const { t } = useI18n()

const marks = Array.from({ length: MOMENTUM_WIN * 2 + 1 }, (_, i) => i - MOMENTUM_WIN)
  .filter((mark) => mark !== 0)

const label = computed(() => {
  if (props.momentum === 0) return t('a11y.ropeEven')
  return t('a11y.rope', {
    name: props.momentum > 0 ? props.player1Name : props.player2Name,
    score: Math.abs(props.momentum),
  })
})

function moodFor(lead) {
  if (lead > 0) return 'happy'
  if (lead < 0) return 'strain'
  return 'calm'
}
</script>

<style scoped>
.tug-rope__line {
  position: absolute;
  left: max(2.5rem, calc(50% - 13.5rem));
  right: max(2.5rem, calc(50% - 13.5rem));
  top: calc(50% - 3px);
  height: 6px;
  border-radius: 3px;
  background: repeating-linear-gradient(115deg, #b45309 0 4px, #f59e0b 4px 8px);
}

.tug-rope__mark {
  position: absolute;
  top: calc(50% - 7px);
  left: calc(50% + var(--pull) * (min(50vw, 16rem) - 4.5rem));
  width: 2px;
  height: 14px;
  margin-left: -1px;
  background: rgb(120 53 15 / 0.35);
}

.tug-rope__mark--goal {
  top: calc(50% - 14px);
  height: 28px;
  width: 4px;
  margin-left: -2px;
  border-radius: 2px;
  background: #78350f;
}

/* Ends sit at the same distance from the centre as the knot's travel, even on wide screens */
.tug-rope__end {
  position: absolute;
  top: calc(50% - 1.25rem);
  width: 2.5rem;
  height: 2.5rem;
  transition: transform 0.3s ease;
}

.tug-rope__end--p1 {
  left: max(0.25rem, calc(50% - 15.75rem));
}

.tug-rope__end--p2 {
  right: max(0.25rem, calc(50% - 15.75rem));
}

/* The leader leans back, away from the centre */
.tug-rope__end--p1.tug-rope__end--pulling {
  transform: rotate(-18deg) scale(1.1);
}

.tug-rope__end--p2.tug-rope__end--pulling {
  transform: rotate(18deg) scale(1.1);
}

html.reduce-motion .tug-rope__end {
  transition: none;
}

html.theme-high-contrast .tug-rope__line {
  background: #fff;
}

html.theme-high-contrast .tug-rope__mark {
  background: #facc15;
}
</style>
