<template>
  <div class="space-y-5 text-center">
    <header>
      <h1 class="menu-title text-5xl font-black tracking-tight">
        <span class="text-red-500">Baku</span><span class="text-blue-600">Hitung</span>
      </h1>
      <p class="mt-1 text-sm font-bold text-slate-600">{{ t('menu.tagline') }}</p>
    </header>

    <div class="menu-tug flex items-center justify-center" aria-hidden="true">
      <TugMascot class="h-20 w-20 -rotate-12" color="#ef4444" :kind="choices.player1Mascot" mood="happy" />
      <span class="menu-rope h-2 w-32 rounded-full" />
      <TugMascot class="h-20 w-20 rotate-12" color="#3b82f6" :kind="choices.player2Mascot" mood="happy" />
    </div>

    <nav class="space-y-4">
      <button
        v-for="mode in modes"
        :key="mode.id"
        type="button"
        class="chunky flex w-full items-center gap-4 px-5 py-4 text-left text-white"
        :class="mode.color"
        @click="$emit('select', mode.id)"
      >
        <component :is="mode.icon" class="h-9 w-9 flex-shrink-0" aria-hidden="true" />
        <span>
          <span class="block text-2xl font-black leading-tight">{{ t(`menu.${mode.id}`) }}</span>
          <span class="block text-xs font-bold opacity-90">{{ t(`menu.${mode.id}Hint`) }}</span>
        </span>
      </button>
    </nav>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { Swords, Target, Timer } from 'lucide-vue-next'
import TugMascot from '../TugMascot.vue'
import { useMenuChoices } from '../../composables/useMenuChoices.js'

defineEmits(['select'])

const { t } = useI18n()
const choices = useMenuChoices()

const modes = [
  { id: 'duel', icon: Swords, color: 'bg-rose-500' },
  { id: 'practice', icon: Target, color: 'bg-emerald-600' },
  { id: 'challenge', icon: Timer, color: 'bg-violet-600' },
]
</script>

<style scoped>
.menu-rope {
  background: repeating-linear-gradient(115deg, #b45309 0 5px, #f59e0b 5px 10px);
}

.menu-tug {
  animation: menu-tug 1.8s ease-in-out infinite alternate;
}

@keyframes menu-tug {
  from { transform: translateX(-14px); }
  to { transform: translateX(14px); }
}

html.reduce-motion .menu-tug {
  animation: none;
}
</style>
