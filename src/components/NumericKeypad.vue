<template>
  <div
    class="numeric-keypad grid h-full w-full grid-cols-4 grid-rows-3 gap-1.5 select-none"
    role="group"
    :aria-label="t('keypad.group')"
  >
    <template v-for="key in KEYS" :key="key">
      <button
        type="button"
        :disabled="disabled"
        :aria-label="key === 'back' ? t('keypad.backspace') : t('keypad.digit', { n: key })"
        class="keypad-btn"
        :class="[colorClass, disabled ? 'opacity-40' : '']"
        @pointerdown="(e) => onPointerDown(e, key)"
        @click="(e) => onClick(e, key)"
      >
        <Delete v-if="key === 'back'" class="h-6 w-6" aria-hidden="true" />
        <template v-else>{{ key }}</template>
      </button>
    </template>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { Delete } from 'lucide-vue-next'

const props = defineProps({
  colorClass: { type: String,  default: '' },
  disabled:   { type: Boolean, default: false },
})

const emit = defineEmits(['digit', 'backspace'])

const { t } = useI18n()

/** Three rows of four, so each key can be nearly square in half a phone screen */
const KEYS = ['1', '2', '3', 'back', '4', '5', '6', '0', '7', '8', '9']

function isPrimaryPointer(e) {
  return e.button === 0
}

function capturePointer(e) {
  try {
    e.currentTarget.setPointerCapture(e.pointerId)
  } catch {
    // unsupported
  }
}

function press(key) {
  if (key === 'back') emit('backspace')
  else emit('digit', key)
}

/** Fingers and mice act on touch-down, which is faster than waiting for the click. */
function onPointerDown(e, key) {
  if (props.disabled || !isPrimaryPointer(e)) return
  e.preventDefault()
  e.stopPropagation()
  capturePointer(e)
  press(key)
}

/** Enter, Space and screen readers send a click with no pointer (detail 0). */
function onClick(e, key) {
  if (props.disabled || e.detail !== 0) return
  press(key)
}
</script>

<style scoped>
.keypad-btn {
  @apply flex items-center justify-center rounded-2xl font-bold text-2xl
         h-full w-full cursor-pointer transition-transform active:scale-90
         shadow-md select-none touch-manipulation;
}
.keypad-btn:disabled {
  @apply cursor-not-allowed active:scale-100;
}
</style>
