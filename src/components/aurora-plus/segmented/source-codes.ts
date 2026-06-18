export const segmentedSourceCodes: Record<string, string> = {
  basic: `<script setup lang="ts">
import { ref } from 'vue'
import AuroraSegmented from '@/components/aurora-plus/segmented/AuroraSegmented.vue'

const value = ref('quote')
const options = [
  { label: '行情模式', value: 'quote' },
  { label: '最优模式', value: 'best' },
  { label: '意向模式', value: 'intent' },
  { label: '持仓模式', value: 'position' },
]
</script>

<template>
  <AuroraSegmented v-model="value" :options="options" />
</template>`,

  disabled: `<script setup lang="ts">
import { ref } from 'vue'
import AuroraSegmented from '@/components/aurora-plus/segmented/AuroraSegmented.vue'

const value = ref('quote')
const options = [
  { label: '行情模式', value: 'quote' },
  { label: '最优模式', value: 'best', disabled: true },
  { label: '意向模式', value: 'intent' },
  { label: '持仓模式', value: 'position' },
]
</script>

<template>
  <AuroraSegmented v-model="value" :options="options" />
</template>`,

  size: `<script setup lang="ts">
import { ref } from 'vue'
import AuroraSegmented from '@/components/aurora-plus/segmented/AuroraSegmented.vue'

const value = ref('quote')
const options = [
  { label: '行情模式', value: 'quote' },
  { label: '最优模式', value: 'best' },
]
</script>

<template>
  <AuroraSegmented v-model="value" :options="options" />
</template>`,
}

import { highlightVueCode } from '@/utils/highlight-vue-code'
export { highlightVueCode }
