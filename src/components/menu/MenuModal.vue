<template>
  <dialog
    ref="dialog"
    class="menu-modal lobby-card w-[min(24rem,calc(100vw-2rem))] rounded-3xl border-4 border-slate-800 bg-white p-5 text-slate-800"
    :aria-label="title"
    @close="$emit('close')"
    @click.self="dialog.close()"
  >
    <div class="mb-3 flex items-center justify-between gap-2">
      <h2 class="text-xl font-black">{{ title }}</h2>
      <button
        type="button"
        class="chunky flex h-10 w-10 items-center justify-center bg-slate-100"
        :aria-label="t('menu.close')"
        @click="dialog.close()"
      >
        <X class="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
    <slot />
  </dialog>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { X } from 'lucide-vue-next'

defineProps({ title: { type: String, required: true } })
defineEmits(['close'])

const { t } = useI18n()
const dialog = ref(null)

onMounted(() => dialog.value.showModal())
</script>

<style scoped>
.menu-modal::backdrop {
  background: rgb(15 23 42 / 0.6);
}
</style>
