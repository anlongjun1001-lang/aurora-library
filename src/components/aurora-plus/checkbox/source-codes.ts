export const checkboxSourceCodes: Record<string, string> = {
  basic: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraCheckboxGroup } from '@/components/aurora-plus/checkbox'

const value = ref(['beijing', 'shanghai'])

const options = [
  { label: '北京', value: 'beijing' },
  { label: '上海', value: 'shanghai' },
  { label: '广州', value: 'guangzhou' },
  { label: '深圳', value: 'shenzhen' },
]
<\/script>

<template>
  <AuroraCheckboxGroup v-model="value" :options="options" />
<\/template>`,

  size: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraCheckboxGroup } from '@/components/aurora-plus/checkbox'

const value1 = ref(['sm'])
const value2 = ref(['md'])
const value3 = ref(['lg'])

const options = [
  { label: '小型', value: 'sm' },
  { label: '默认', value: 'md' },
  { label: '大型', value: 'lg' },
]
<\/script>

<template>
  <div class="flex flex-col gap-4">
    <AuroraCheckboxGroup v-model="value1" :options="options" size="sm" />
    <AuroraCheckboxGroup v-model="value2" :options="options" size="md" />
    <AuroraCheckboxGroup v-model="value3" :options="options" size="lg" />
  </div>
<\/template>`,

  disabled: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraCheckboxGroup } from '@/components/aurora-plus/checkbox'

const value = ref(['beijing', 'guangzhou'])

const options = [
  { label: '北京', value: 'beijing' },
  { label: '上海', value: 'shanghai', disabled: true },
  { label: '广州', value: 'guangzhou' },
]
<\/script>

<template>
  <div class="flex flex-col gap-4">
    <AuroraCheckboxGroup
      v-model="value"
      :options="options"
      disabled
    />
    <p class="text-sm text-gray-500">整组禁用</p>
    <AuroraCheckboxGroup
      v-model="value"
      :options="options"
    />
    <p class="text-sm text-gray-500">单项禁用（上海不可选）</p>
  </div>
<\/template>`,

  direction: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraCheckboxGroup } from '@/components/aurora-plus/checkbox'

const hValue = ref(['a'])
const vValue = ref(['a'])

const options = [
  { label: '选项 A', value: 'a' },
  { label: '选项 B', value: 'b' },
  { label: '选项 C', value: 'c' },
]
<\/script>

<template>
  <div class="flex flex-col gap-4">
    <AuroraCheckboxGroup
      v-model="hValue"
      :options="options"
      direction="horizontal"
    />
    <p class="text-sm text-gray-500">横向排列</p>
    <AuroraCheckboxGroup
      v-model="vValue"
      :options="options"
      direction="vertical"
    />
    <p class="text-sm text-gray-500">纵向排列</p>
  </div>
<\/template>`,

  atomic: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraCheckbox } from '@/components/aurora-plus/checkbox'

const checked1 = ref(false)
const checked2 = ref(true)
const checked3 = ref(false)
<\/script>

<template>
  <div class="flex gap-4">
    <AuroraCheckbox
      v-model="checked1"
      value="vue"
      label="Vue"
    />
    <AuroraCheckbox
      v-model="checked2"
      value="react"
      label="React"
    />
    <AuroraCheckbox
      v-model="checked3"
      value="angular"
      label="Angular"
    />
  </div>
<\/template>`,

  indeterminate: `<script setup lang="ts">
import { ref, computed } from 'vue'
import { AuroraCheckbox, AuroraCheckboxGroup } from '@/components/aurora-plus/checkbox'

const allOptions = [
  { label: '选项 A', value: 'a' },
  { label: '选项 B', value: 'b' },
  { label: '选项 C', value: 'c' },
]

const selected = ref(['a', 'b'])

const isAllChecked = computed(() =>
  allOptions.every(opt => selected.value.includes(opt.value))
)

const isIndeterminate = computed(() => {
  const count = allOptions.filter(opt =>
    selected.value.includes(opt.value)
  ).length
  return count > 0 && count < allOptions.length
})

const handleSelectAll = () => {
  if (isAllChecked.value) {
    selected.value = []
  } else {
    selected.value = allOptions.map(opt => opt.value)
  }
}
<\/script>

<template>
  <div class="flex flex-col gap-2">
    <AuroraCheckbox
      v-model="isAllChecked"
      value="all"
      label="全选"
      :indeterminate="isIndeterminate"
      @change="handleSelectAll"
    />
    <AuroraCheckboxGroup
      v-model="selected"
      :options="allOptions"
      direction="vertical"
    />
  </div>
<\/template>`,
}

import { highlightVueCode } from '@/utils/highlight-vue-code'
export { highlightVueCode }
