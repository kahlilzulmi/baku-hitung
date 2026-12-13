<template>
  <div
    class="duel-center-bar relative z-[60] flex h-16 w-full flex-shrink-0 items-center justify-center"
    role="toolbar"
    :aria-label="t('duel.toolbar')"
  >
    <button
      v-if="menuOpen"
      type="button"
      class="fixed inset-0 z-20 cursor-default border-0 bg-black/20 p-0"
      :aria-label="t('duel.closeMenu')"
      @click="closeMenu"
    />

    <TugRope
      v-if="!menuOpen"
      :momentum="momentum"
      :player1-name="player1Name"
      :player2-name="player2Name"
      :player1-mascot="player1Mascot"
      :player2-mascot="player2Mascot"
    />

    <div
      class="relative z-30 flex items-center justify-center gap-2 px-3"
      :class="{ 'duel-knot': !menuOpen }"
      :style="menuOpen ? undefined : knotStyle"
      role="group"
      :aria-label="menuOpen ? t('duel.pauseMenu') : undefined"
    >
      <Transition name="center-controls" mode="out-in">
        <button
          v-if="!menuOpen"
          key="pause"
          type="button"
          class="duel-pause-btn flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full
                 border border-amber-500/60 shadow-md touch-manipulation
                 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2
                 focus-visible:outline-amber-400"
          :aria-label="t('duel.pauseMenu')"
          :aria-expanded="menuOpen"
          @click="openMenu"
        >
          <Zap class="duel-pause-icon h-5 w-5" aria-hidden="true" />
        </button>

        <div
          v-else
          key="menu"
          class="flex flex-shrink-0 items-center justify-center gap-2"
          role="menu"
        >
          <HoldPressButton
            size="pause"
            :aria-label="t('backToLobby')"
            role="menuitem"
            @activate="onExit"
          >
            <ArrowLeft class="h-5 w-5" aria-hidden="true" />
          </HoldPressButton>

          <HoldPressButton
            size="pause"
            :aria-label="t('exportSession')"
            role="menuitem"
            @activate="onExport"
          >
            <Download class="h-5 w-5" aria-hidden="true" />
          </HoldPressButton>

          <HoldPressButton
            size="pause"
            :aria-label="t(muted ? 'menu.soundOff' : 'menu.soundOn')"
            role="menuitem"
            @activate="onSound"
          >
            <component :is="muted ? VolumeX : Volume2" class="h-5 w-5" aria-hidden="true" />
          </HoldPressButton>

          <HoldPressButton
            v-if="isFullscreenSupported"
            size="pause"
            :aria-label="isFullscreen ? t('fullscreen.exit') : t('fullscreen.enter')"
            role="menuitem"
            @activate="onFullscreen"
          >
            <Minimize v-if="isFullscreen" class="h-5 w-5" aria-hidden="true" />
            <Maximize v-else class="h-5 w-5" aria-hidden="true" />
          </HoldPressButton>
        </div>
      </Transition>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Zap, ArrowLeft, Download, Maximize, Minimize, Volume2, VolumeX } from 'lucide-vue-next'
import TugRope from './TugRope.vue'
import { MOMENTUM_WIN } from '../config/gameDefaults.js'
import HoldPressButton from './HoldPressButton.vue'
import { useFullscreen } from '../composables/useFullscreen.js'
import { useSound } from '../composables/useSound.js'

const props = defineProps({
  momentum: { type: Number, required: true },
  player1Name: { type: String, default: '' },
  player2Name: { type: String, default: '' },
  player1Mascot: { type: String, default: 'bear' },
  player2Mascot: { type: String, default: 'bear' },
})

/** The pause button doubles as the rope's knot: player 1 pulls it left, player 2 right. */
const knotStyle = computed(() => ({
  '--pull': -props.momentum / MOMENTUM_WIN,
}))

const menuOpen = defineModel('open', { type: Boolean, default: false })

const emit = defineEmits(['exit', 'export'])

const { t } = useI18n()
const { isSupported: isFullscreenSupported, isFullscreen, toggle: toggleFullscreen } = useFullscreen()

const { muted, play } = useSound()

function onSound() {
  closeMenu()
  muted.value = !muted.value
  play('pick')
}

function closeMenu() {
  menuOpen.value = false
}

function openMenu() {
  menuOpen.value = true
}

function onExit() {
  closeMenu()
  emit('exit')
}

function onExport() {
  closeMenu()
  emit('export')
}

function onFullscreen() {
  closeMenu()
  toggleFullscreen()
}
</script>

<style scoped>
.duel-center-bar {
  background: linear-gradient(
    to bottom,
    rgb(254 226 226) 0%,
    rgb(254 226 226) 50%,
    rgb(219 234 254) 50%,
    rgb(219 234 254) 100%
  );
}

.duel-knot {
  /* 4rem keeps the knot clear of the mascot at full pull */
  transform: translateX(calc(var(--pull) * (min(50vw, 16rem) - 4rem)));
  transition: transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
}

html.reduce-motion .duel-knot {
  transition: none;
}

.duel-pause-btn {
  background: linear-gradient(145deg, #fde68a 0%, #fbbf24 45%, #f97316 100%);
}

.duel-pause-icon {
  color: #fff;
  filter: drop-shadow(0 1px 1px rgb(180 83 9 / 0.45));
  fill: currentColor;
  stroke: #fef3c7;
  stroke-width: 1.5px;
}

.center-controls-enter-active,
.center-controls-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.center-controls-enter-from,
.center-controls-leave-to {
  opacity: 0;
  transform: scale(0.9);
}
</style>
