export const dropdownButtonSourceCodes: Record<string, string> = {
  basic: `<script setup lang="ts">
import { ref } from 'vue'
import AuroraDropdownButton from '@/components/aurora-plus/dropdown-button/AuroraDropdownButton.vue'

const value = ref('')
const options = [
  { label: '指令列表', value: 'order' },
  { label: '询价反馈列表', value: 'inquiry' },
  { label: '对话报价清单', value: 'dialogue' },
]
</script>

<template>
  <AuroraDropdownButton v-model="value" :options="options" placeholder="切换列表" />
</template>`,

  primary: `<script setup lang="ts">
import { ref } from 'vue'
import AuroraDropdownButton from '@/components/aurora-plus/dropdown-button/AuroraDropdownButton.vue'

const value = ref('')
const options = [
  { label: '指令列表', value: 'order' },
  { label: '询价反馈列表', value: 'inquiry' },
  { label: '对话报价清单', value: 'dialogue' },
]
</script>

<template>
  <AuroraDropdownButton v-model="value" :options="options" type="primary" placeholder="切换列表" />
</template>`,

  withIcon: `<script setup lang="ts">
import { ref } from 'vue'
import AuroraDropdownButton from '@/components/aurora-plus/dropdown-button/AuroraDropdownButton.vue'

const value = ref('')
const options = [
  { label: '下达意向', value: 'intent' },
  { label: '意向列表', value: 'list' },
  { label: '规则配置', value: 'config' },
]
</script>

<template>
  <AuroraDropdownButton
    v-model="value"
    :options="options"
    type="primary"
    prefix-icon="icon-add"
    icon-type="font"
    placeholder="下达意向"
  />
</template>`,

  tooltip: `<script setup lang="ts">
import { ref } from 'vue'
import AuroraDropdownButton from '@/components/aurora-plus/dropdown-button/AuroraDropdownButton.vue'

const value = ref('')
const options = [
  { label: '指令列表', value: 'order', tooltip: '取自恒生O32中经理已下单的指令' },
  { label: '询价反馈列表', value: 'inquiry', tooltip: '查看所有询价反馈记录' },
  { label: '对话报价清单', value: 'dialogue', tooltip: '查看对话报价详情清单' },
]
</script>

<template>
  <AuroraDropdownButton
    v-model="value"
    :options="options"
    type="primary"
    placeholder="切换列表"
    :show-tooltip="true"
  />
</template>`,

  customStyle: `<script setup lang="ts">
import { ref } from 'vue'
import AuroraDropdownButton from '@/components/aurora-plus/dropdown-button/AuroraDropdownButton.vue'

const value = ref('')
const options = [
  { label: '指令列表', value: 'order' },
  { label: '询价反馈列表', value: 'inquiry' },
  { label: '对话报价清单', value: 'dialogue' },
]
</script>

<template>
  <div class="flex gap-3">
    <AuroraDropdownButton
      v-model="value"
      :options="options"
      type="primary"
      prefix-icon="icon-add"
      icon-type="font"
      placeholder="下达意向"
    />
    <AuroraDropdownButton
      v-model="value"
      :options="options"
      prefix-icon="icon-edit"
      icon-type="font"
      placeholder="意向列表"
    />
    <AuroraDropdownButton
      v-model="value"
      :options="options"
      type="success"
      prefix-icon="icon-check"
      icon-type="font"
      placeholder="规则配置"
    />
  </div>
</template>`,

  size: `<script setup lang="ts">
import { ref } from 'vue'
import AuroraDropdownButton from '@/components/aurora-plus/dropdown-button/AuroraDropdownButton.vue'

const value = ref('')
const options = [
  { label: '指令列表', value: 'order' },
  { label: '询价反馈列表', value: 'inquiry' },
  { label: '对话报价清单', value: 'dialogue' },
]
</script>

<template>
  <div class="flex gap-3 items-center">
    <AuroraDropdownButton v-model="value" :options="options" size="large" placeholder="大尺寸" />
    <AuroraDropdownButton v-model="value" :options="options" placeholder="默认尺寸" />
    <AuroraDropdownButton v-model="value" :options="options" size="small" placeholder="小尺寸" />
  </div>
</template>`,
}

import { highlightVueCode } from '@/utils/highlight-vue-code'
export { highlightVueCode }
