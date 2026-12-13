<template>
  <form class="space-y-4" @submit.prevent="onSubmit">
    <header class="flex items-center gap-3">
      <button
        type="button"
        class="chunky flex h-11 w-11 flex-shrink-0 items-center justify-center bg-white text-slate-800"
        :aria-label="t('menu.back')"
        @click="$emit('back')"
      >
        <ArrowLeft class="h-6 w-6" aria-hidden="true" />
      </button>
      <h1 class="text-3xl font-black text-slate-900">{{ t(`menu.${mode}`) }}</h1>
    </header>

    <template v-if="mode === 'duel'">
      <PlayerCard
        v-model:name="choices.player1Name"
        v-model:mascot="choices.player1Mascot"
        :side="1"
        :title="t('lobby.player1')"
      />
      <PlayerCard
        v-model:name="choices.player2Name"
        v-model:mascot="choices.player2Mascot"
        :side="2"
        :title="t('lobby.player2')"
      />
    </template>
    <PlayerCard
      v-else-if="mode === 'practice'"
      v-model:name="choices.player1Name"
      :mascot="choices.player1Mascot"
      :pickable="false"
      :side="2"
      :title="t('player', { n: 1 })"
    />
    <p v-else class="lobby-card rounded-3xl border-4 border-violet-300 bg-white p-4 font-bold text-slate-700">
      {{ t('menu.challengeExplain') }}
    </p>

    <details v-if="mode !== 'challenge'" class="lobby-card rounded-2xl border-2 border-slate-300 bg-white/80 px-3">
      <summary class="min-h-11 cursor-pointer py-3 text-sm font-black text-slate-700">{{ t('menu.grownups') }}</summary>
      <div class="space-y-3 pb-3 text-sm text-slate-700">
        <label class="block space-y-1">
          <span class="text-xs font-bold">{{ t('lobby.curriculum') }}</span>
          <select v-model="choices.curriculumId" class="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2">
            <option :value="null">{{ t('lobby.curriculumFree') }}</option>
            <option v-for="preset in CURRICULUM_PRESETS" :key="preset.id" :value="preset.id">
              {{ t(preset.labelKey) }}
            </option>
          </select>
        </label>
        <fieldset v-if="mode === 'duel'" class="space-y-1">
          <legend class="text-xs font-bold">{{ t('lobby.scoringMode') }}</legend>
          <label class="flex min-h-11 items-center gap-2">
            <input v-model="choices.scoringMode" type="radio" value="gentle" />
            {{ t('lobby.scoringGentle') }}
          </label>
          <label class="flex min-h-11 items-center gap-2">
            <input v-model="choices.scoringMode" type="radio" value="competitive" />
            {{ t('lobby.scoringCompetitive') }}
          </label>
        </fieldset>
        <label class="flex min-h-11 items-center gap-2">
          <input v-model="choices.showTimer" type="checkbox" />
          {{ t('lobby.showTimer') }}
        </label>
      </div>
    </details>

    <button type="submit" class="chunky w-full bg-amber-400 py-4 text-2xl font-black text-slate-900">
      {{ submitLabel }}
    </button>
  </form>
</template>

<script setup>
import { computed, ref, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ArrowLeft } from 'lucide-vue-next'
import PlayerCard from './PlayerCard.vue'
import { useMenuChoices } from '../../composables/useMenuChoices.js'
import { useSound } from '../../composables/useSound.js'
import { useFullscreen } from '../../composables/useFullscreen.js'
import { CURRICULUM_PRESETS } from '../../config/curriculumPresets.js'
import { createChallengeSeed } from '../../domain/challengeEngine.js'

const props = defineProps({
  /** duel | practice | challenge */
  mode: { type: String, required: true },
})

const emit = defineEmits(['back', 'start'])

const router = useRouter()
const { t } = useI18n()
const choices = useMenuChoices()
const { play } = useSound()
const { isSupported: isFullscreenSupported, enter: enterFullscreen } = useFullscreen()

const linkCopied = ref(false)
let challengeTimer = null
onUnmounted(() => clearTimeout(challengeTimer))

const submitLabel = computed(() => {
  if (props.mode === 'duel') return t('lobby.startDuel')
  if (props.mode === 'practice') return t('lobby.startPractice')
  return t(linkCopied.value ? 'lobby.challengeCopied' : 'lobby.createChallenge')
})

function createChallenge() {
  if (linkCopied.value) return
  const seed = createChallengeSeed()
  navigator.clipboard?.writeText(new URL(`/challenge/${seed}`, window.location.origin).toString())
  linkCopied.value = true
  challengeTimer = setTimeout(() => router.push(`/challenge/${seed}`), 600)
}

function onSubmit() {
  play('start')
  if (props.mode === 'challenge') {
    createChallenge()
    return
  }
  if (props.mode === 'duel' && isFullscreenSupported.value) {
    enterFullscreen().catch(() => {})
  }
  emit('start', {
    ...choices,
    playMode: props.mode,
    player1Name: choices.player1Name.trim() || null,
    player2Name: choices.player2Name.trim() || null,
  })
}
</script>
