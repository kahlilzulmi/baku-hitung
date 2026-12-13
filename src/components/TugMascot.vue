<template>
  <svg viewBox="0 0 40 40" class="tug-mascot" aria-hidden="true">
    <!-- ears / eyes that set each character apart -->
    <g :fill="color">
      <template v-if="kind === 'cat'">
        <path d="M5 18 L7 2 L19 9 Z" />
        <path d="M35 18 L33 2 L21 9 Z" />
      </template>
      <template v-else-if="kind === 'bunny'">
        <ellipse cx="13" cy="9" rx="4" ry="9" />
        <ellipse cx="27" cy="9" rx="4" ry="9" />
      </template>
      <template v-else-if="kind === 'frog'">
        <circle cx="13" cy="10" r="7" />
        <circle cx="27" cy="10" r="7" />
      </template>
      <template v-else>
        <circle cx="10" cy="10" r="5" />
        <circle cx="30" cy="10" r="5" />
      </template>
    </g>
    <!-- body -->
    <circle cx="20" cy="22" r="16" :fill="color" />
    <g :transform="kind === 'frog' ? 'translate(0 -8)' : undefined">
      <circle cx="14" cy="19" r="4" fill="#fff" />
      <circle cx="26" cy="19" r="4" fill="#fff" />
      <circle cx="15" cy="19.5" r="2" fill="#1f2937" />
      <circle cx="25" cy="19.5" r="2" fill="#1f2937" />
    </g>
    <path
      :d="mouth"
      fill="none"
      stroke="#1f2937"
      stroke-width="2.2"
      stroke-linecap="round"
    />
    <!-- sweat drop while being dragged -->
    <path v-if="mood === 'strain'" d="M35 14 q4 6 0 8 q-4 -2 0 -8" fill="#38bdf8" />
  </svg>
</template>

<script setup>
import { computed } from 'vue'

const MOUTHS = {
  calm: 'M15 28 h10',
  happy: 'M13 26 q7 8 14 0',
  strain: 'M14 30 q6 -6 12 0',
}

const props = defineProps({
  color: { type: String, required: true },
  /** bear | cat | bunny | frog */
  kind: { type: String, default: 'bear' },
  /** calm | happy | strain */
  mood: { type: String, default: 'calm' },
})

const mouth = computed(() => MOUTHS[props.mood] ?? MOUTHS.calm)
</script>
