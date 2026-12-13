<template>
  <svg viewBox="0 0 40 40" class="tug-mascot" aria-hidden="true">
    <!-- ears -->
    <circle cx="10" cy="10" r="5" :fill="color" />
    <circle cx="30" cy="10" r="5" :fill="color" />
    <!-- body -->
    <circle cx="20" cy="22" r="16" :fill="color" />
    <circle cx="14" cy="19" r="4" fill="#fff" />
    <circle cx="26" cy="19" r="4" fill="#fff" />
    <circle cx="15" cy="19.5" r="2" fill="#1f2937" />
    <circle cx="25" cy="19.5" r="2" fill="#1f2937" />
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
  /** calm | happy | strain */
  mood: { type: String, default: 'calm' },
})

const mouth = computed(() => MOUTHS[props.mood] ?? MOUTHS.calm)
</script>
