<template>
  <div class="lobby-shell menu-sky">
    <div class="lobby-shell-inner">
      <main class="w-full max-w-md space-y-5">
        <MenuHome v-if="!mode" @select="select" />
        <MenuSetup v-else :mode="mode" @back="select(null)" @start="$emit('start', $event)" />

        <div v-if="!mode" class="flex justify-center gap-2 [&>button]:flex-shrink-0">
          <button
            type="button"
            class="chunky flex items-center gap-2 bg-white px-4 py-3 text-sm font-black text-slate-800"
            @click="open('howTo')"
          >
            <CircleHelp class="h-5 w-5" aria-hidden="true" />
            {{ t('menu.howTo') }}
          </button>
          <button
            type="button"
            class="chunky flex h-12 w-12 items-center justify-center bg-white text-slate-800"
            :aria-label="t(muted ? 'menu.soundOff' : 'menu.soundOn')"
            :aria-pressed="!muted"
            @click="toggleSound"
          >
            <component :is="muted ? VolumeX : Volume2" class="h-6 w-6" aria-hidden="true" />
          </button>
          <button
            type="button"
            class="chunky flex h-12 w-12 items-center justify-center bg-white text-slate-800"
            :aria-label="t('menu.settings')"
            @click="open('settings')"
          >
            <Settings class="h-6 w-6" aria-hidden="true" />
          </button>
          <FullscreenButton size="md" class="chunky !h-12 !w-12" />
        </div>
      </main>

      <HowToPlay v-if="modal === 'howTo'" @close="modal = null" />
      <MenuSettings v-if="modal === 'settings'" @close="modal = null" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { CircleHelp, Settings, Volume2, VolumeX } from 'lucide-vue-next'
import MenuHome from '../components/menu/MenuHome.vue'
import MenuSetup from '../components/menu/MenuSetup.vue'
import MenuSettings from '../components/menu/MenuSettings.vue'
import HowToPlay from '../components/menu/HowToPlay.vue'
import FullscreenButton from '../components/FullscreenButton.vue'
import { useSound } from '../composables/useSound.js'
import { useMusic } from '../composables/useMusic.js'

defineEmits(['start'])

const { t } = useI18n()
const { muted, play } = useSound()
const music = useMusic()

/** null is the home screen; otherwise the setup screen for that mode */
const mode = ref(null)
const modal = ref(null)

function select(next) {
  mode.value = next
  play('tap')
}

function open(name) {
  modal.value = name
  play('tap')
}

function toggleSound() {
  muted.value = !muted.value
  play('pick')
}

/** Music waits for the first tap or key press, then loops until the menu closes. */
const GESTURES = ['click', 'keydown']

onMounted(() => {
  document.documentElement.classList.add('page-scroll')
  GESTURES.forEach((type) => window.addEventListener(type, music.enter, true))
})
onUnmounted(() => {
  document.documentElement.classList.remove('page-scroll')
  GESTURES.forEach((type) => window.removeEventListener(type, music.enter, true))
  music.leave()
})
</script>
