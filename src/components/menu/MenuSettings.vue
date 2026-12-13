<template>
  <MenuModal :title="t('menu.settings')" @close="$emit('close')">
    <div class="space-y-2 text-sm font-semibold">
      <div class="flex items-center justify-between gap-2">
        <span>{{ t('lobby.language') }}</span>
        <span class="flex gap-2">
          <button
            v-for="loc in ['id', 'en']"
            :key="loc"
            type="button"
            class="chunky min-h-11 min-w-12 px-4 py-2 text-xs font-black"
            :class="locale === loc ? 'bg-amber-300 text-slate-900' : 'bg-slate-100'"
            :aria-pressed="locale === loc"
            @click="locale = loc"
          >
            {{ loc.toUpperCase() }}
          </button>
        </span>
      </div>

      <label class="flex min-h-11 cursor-pointer items-center justify-between gap-2">
        {{ t('menu.sound') }}
        <input type="checkbox" class="h-5 w-5" :checked="!muted" @change="muted = !muted" />
      </label>
      <label class="flex min-h-11 cursor-pointer items-center justify-between gap-2">
        <span>
          {{ t('menu.music') }}
          <span v-if="nowPlaying" class="block text-xs opacity-80">♪ {{ nowPlaying }}</span>
        </span>
        <input v-model="musicOn" type="checkbox" class="h-5 w-5" />
      </label>
      <label class="flex min-h-11 cursor-pointer items-center justify-between gap-2">
        {{ t('lobby.highContrast') }}
        <input v-model="highContrast" type="checkbox" class="h-5 w-5" />
      </label>
      <label class="flex min-h-11 cursor-pointer items-center justify-between gap-2">
        {{ t('lobby.dyslexiaFont') }}
        <input v-model="dyslexiaFont" type="checkbox" class="h-5 w-5" />
      </label>
      <p v-if="prefersReducedMotion" class="text-xs opacity-70">
        {{ t('lobby.reducedMotionOn') }}
      </p>

      <router-link
        to="/teacher"
        class="chunky block bg-blue-100 py-3 text-center font-black text-blue-900"
      >
        {{ t('lobby.teacherDashboard') }}
      </router-link>
    </div>
  </MenuModal>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import MenuModal from './MenuModal.vue'
import { useA11yPrefs } from '../../composables/useA11yPrefs.js'
import { useSound } from '../../composables/useSound.js'
import { useMusic } from '../../composables/useMusic.js'

defineEmits(['close'])

const { t, locale } = useI18n()
const { highContrast, dyslexiaFont, prefersReducedMotion } = useA11yPrefs()
const { muted } = useSound()
const { enabled: musicOn, nowPlaying } = useMusic()
</script>
