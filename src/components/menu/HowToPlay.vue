<template>
  <MenuModal :title="t('menu.howTo')" @close="$emit('close')">
    <ol class="space-y-3">
      <li
        v-for="(step, i) in steps"
        :key="step.icon.name"
        class="flex gap-3 rounded-2xl p-3"
        :class="step.tint"
      >
        <component :is="step.icon" class="h-8 w-8 flex-shrink-0" aria-hidden="true" />
        <div>
          <h3 class="font-black">{{ t(`menu.step${i + 1}Title`) }}</h3>
          <p class="text-sm font-medium">{{ t(`menu.step${i + 1}`) }}</p>
        </div>
      </li>
    </ol>
  </MenuModal>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { Calculator, Zap, Trophy, XCircle } from 'lucide-vue-next'
import MenuModal from './MenuModal.vue'

defineEmits(['close'])

const { t } = useI18n()

const steps = [
  { icon: Calculator, tint: 'bg-blue-100 text-blue-900' },
  { icon: Zap, tint: 'bg-amber-100 text-amber-900' },
  { icon: Trophy, tint: 'bg-green-100 text-green-900' },
  { icon: XCircle, tint: 'bg-red-100 text-red-900' },
]
</script>
