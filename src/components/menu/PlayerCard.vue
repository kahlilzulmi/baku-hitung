<template>
  <fieldset
    class="lobby-card rounded-3xl border-4 p-3"
    :class="side === 1 ? 'border-red-400 bg-red-50' : 'border-blue-400 bg-blue-50'"
  >
    <legend
      class="rounded-full px-3 py-0.5 text-xs font-black text-white"
      :class="side === 1 ? 'bg-red-700' : 'bg-blue-700'"
    >
      {{ title }}
    </legend>

    <div class="flex items-center gap-3">
      <TugMascot class="h-14 w-14 flex-shrink-0" :color="color" :kind="mascot" mood="happy" />
      <input
        v-model="name"
        type="text"
        maxlength="24"
        :aria-label="title"
        :placeholder="t('lobby.player1Placeholder')"
        class="min-h-11 min-w-0 flex-1 rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-base font-bold text-slate-800
               focus:outline-none focus:ring-4 focus:ring-amber-300"
      />
    </div>

    <div v-if="pickable" class="mt-2 grid grid-cols-4 gap-2" role="group" :aria-label="t('menu.pickMascot')">
      <button
        v-for="kind in MASCOT_KINDS"
        :key="kind"
        type="button"
        class="flex justify-center rounded-xl border-2 bg-white p-1"
        :class="mascot === kind ? 'border-amber-500 ring-4 ring-amber-300' : 'border-slate-200'"
        :aria-label="t(`menu.mascot.${kind}`)"
        :aria-pressed="mascot === kind"
        @click="pick(kind)"
      >
        <TugMascot class="h-9 w-9" :color="color" :kind="kind" />
      </button>
    </div>
  </fieldset>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import TugMascot from '../TugMascot.vue'
import { MASCOT_KINDS } from '../../config/mascots.js'
import { useSound } from '../../composables/useSound.js'

const props = defineProps({
  side: { type: Number, required: true },
  title: { type: String, required: true },
  pickable: { type: Boolean, default: true },
})

const name = defineModel('name', { type: String, required: true })
const mascot = defineModel('mascot', { type: String, default: 'bear' })

const { t } = useI18n()
const { play } = useSound()
const color = computed(() => (props.side === 1 ? '#ef4444' : '#3b82f6'))

function pick(kind) {
  mascot.value = kind
  play('pick')
}
</script>
