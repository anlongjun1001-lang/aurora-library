export const radioSourceCodes: Record<string, string> = {
  basic: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraRadioGroup } from '@/components/aurora-plus/radio'

const value = ref('control')

const options = [
  { label: '对照视图', value: 'control' },
  { label: '意向视图', value: 'intent' },
]
</script>

<template>
  <AuroraRadioGroup v-model="value" :options="options" />
</template>`,

  capsule: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraRadioGroup } from '@/components/aurora-plus/radio'

const value = ref('control')

const options = [
  { label: '对照视图', value: 'control' },
  { label: '意向视图', value: 'intent' },
]
</script>

<template>
  <AuroraRadioGroup
    v-model="value"
    :options="options"
    variant="capsule"
  />
</template>`,

  size: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraRadioGroup } from '@/components/aurora-plus/radio'

const value1 = ref('md')
const value2 = ref('md')
const value3 = ref('md')

const options = [
  { label: '小型', value: 'sm' },
  { label: '默认', value: 'md' },
  { label: '大型', value: 'lg' },
]
</script>

<template>
  <div class="flex flex-col gap-4">
    <AuroraRadioGroup v-model="value1" :options="options" size="sm" />
    <AuroraRadioGroup v-model="value2" :options="options" size="md" />
    <AuroraRadioGroup v-model="value3" :options="options" size="lg" />
  </div>
</template>`,

  disabled: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraRadioGroup } from '@/components/aurora-plus/radio'

const value = ref('beijing')

const options = [
  { label: '北京', value: 'beijing' },
  { label: '上海', value: 'shanghai', disabled: true },
  { label: '广州', value: 'guangzhou' },
]
</script>

<template>
  <div class="flex flex-col gap-4">
    <AuroraRadioGroup
      v-model="value"
      :options="options"
      disabled
    />
    <p class="text-sm text-gray-500">整组禁用</p>
    <AuroraRadioGroup
      v-model="value"
      :options="options"
    />
    <p class="text-sm text-gray-500">单项禁用（上海不可选）</p>
  </div>
</template>`,

  direction: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraRadioGroup } from '@/components/aurora-plus/radio'

const hValue = ref('a')
const vValue = ref('a')

const options = [
  { label: '选项 A', value: 'a' },
  { label: '选项 B', value: 'b' },
  { label: '选项 C', value: 'c' },
]
</script>

<template>
  <div class="flex flex-col gap-4">
    <AuroraRadioGroup
      v-model="hValue"
      :options="options"
      direction="horizontal"
    />
    <AuroraRadioGroup
      v-model="vValue"
      :options="options"
      direction="vertical"
    />
  </div>
</template>`,

  atomic: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraRadio } from '@/components/aurora-plus/radio'

const value = ref('vue')
</script>

<template>
  <div class="flex gap-4">
    <AuroraRadio
      v-model="value"
      value="vue"
      label="Vue"
    />
    <AuroraRadio
      v-model="value"
      value="react"
      label="React"
    />
    <AuroraRadio
      v-model="value"
      value="angular"
      label="Angular"
    />
  </div>
</template>`,
}

import { highlightVueCode } from '@/utils/highlight-vue-code'
export { highlightVueCode }
