export const inputSelectSourceCodes: Record<string, string> = {
  basic: `<script setup lang="ts">
import { ref } from 'vue'
import AuroraInputSelect from '@/components/aurora-plus/input-select/AuroraInputSelect.vue'

const offValue = ref('')
const onValue = ref('')

const options = [
  { label: '北京', value: 'beijing' },
  { label: '上海', value: 'shanghai' },
  { label: '广州', value: 'guangzhou' },
  { label: '深圳', value: 'shenzhen' },
  { label: '杭州', value: 'hangzhou' },
]
</script>

<template>
  <AuroraInputSelect
    v-model="value"
    :options="options"
    placeholder="请选择城市"
  />
</template>`,
  filterable: `<script setup lang="ts">
import { ref } from 'vue'
import AuroraInputSelect from '@/components/aurora-plus/input-select/AuroraInputSelect.vue'

const value = ref('')

const options = [
  { label: '前端开发工程师', value: 'frontend' },
  { label: '后端开发工程师', value: 'backend' },
  { label: '全栈开发工程师', value: 'fullstack' },
  { label: 'UI 设计师', value: 'ui_designer' },
  { label: '产品经理', value: 'product_manager' },
  { label: '测试工程师', value: 'qa_engineer' },
  { label: '运维工程师', value: 'devops' },
  { label: '数据分析师', value: 'data_analyst' },
]
</script>

<template>
  <AuroraInputSelect
    v-model="value"
    :options="options"
    placeholder="输入关键词筛选职位"
    :filterable="true"
  />
</template>`,
  disabled: `<script setup lang="ts">
import { ref } from 'vue'
import AuroraInputSelect from '@/components/aurora-plus/input-select/AuroraInputSelect.vue'

const value = ref('beijing')

const options = [
  { label: '北京', value: 'beijing' },
  { label: '上海', value: 'shanghai' },
  { label: '广州', value: 'guangzhou' },
]
</script>

<template>
  <div class="demo-row">
    <AuroraInputSelect
      v-model="value"
      :options="options"
      disabled
      placeholder="禁用状态"
    />
    <AuroraInputSelect
      :options="options"
      placeholder="无清除按钮"
      :clearable="false"
    />
  </div>
</template>`,
  events: `<script setup lang="ts">
import { ref } from 'vue'
import AuroraInputSelect from '@/components/aurora-plus/input-select/AuroraInputSelect.vue'
import type { InputSelectOption } from '@/components/aurora-plus/input-select/types'

const value = ref('')
const lastEvent = ref('')

const options = [
  { label: 'Vue', value: 'vue' },
  { label: 'React', value: 'react' },
  { label: 'Angular', value: 'angular' },
  { label: 'Svelte', value: 'svelte' },
]

const handleChange = (option: InputSelectOption) => {
  lastEvent.value = '选择了: ' + option.label
}

const handleClear = () => {
  lastEvent.value = '已清除'
}
</script>

<template>
  <div class="demo-row">
    <AuroraInputSelect
      v-model="value"
      :options="options"
      placeholder="选择框架"
      @change="handleChange"
      @clear="handleClear"
    />
    <span v-if="lastEvent" class="event-tip">{{ lastEvent }}</span>
  </div>
</template>

<style scoped>
.event-tip {
  font-size: 12px;
  color: #666;
  margin-left: 12px;
}
</style>`,

  appendToBody: `<script setup lang="ts">
import { ref } from 'vue'
import AuroraInputSelect from '@/components/aurora-plus/input-select/AuroraInputSelect.vue'

const value = ref('')

const options = [
  { label: '前端开发工程师', value: 'frontend' },
  { label: '后端开发工程师', value: 'backend' },
  { label: '产品经理', value: 'product_manager' },
]
</script>

<template>
  <div class="demo-row">
    <div class="overflow-container">
      <AuroraInputSelect
        v-model="offValue"
        :options="options"
        placeholder="未开启：会被裁剪"
      />
    </div>

    <div class="overflow-container">
      <AuroraInputSelect
        v-model="onValue"
        :options="options"
        placeholder="已开启：完整显示"
        append-to-body
      />
    </div>
  </div>
</template>

<style scoped>
.demo-row {
  display: grid;
  grid-template-columns: repeat(2, 320px);
  gap: 16px;
}

.overflow-container {
  height: 52px;
  padding: 16px;
  overflow: hidden;
  border: 1px dashed #cfd3dc;
}
</style>`,

  dual: `<script setup lang="ts">
import { ref, computed } from 'vue'
import { AuroraDualInputSelect } from '@/components/aurora-plus/input-select'
import type { InputSelectOption } from '@/components/aurora-plus/input-select/types'

const leftValue = ref('')
const rightValue = ref('')

const bondList = [
  { code: '019547', name: '国债 24 续发 17' },
  { code: '019548', name: '国债 24 续发 18' },
  { code: '230001', name: '国开 23 01' },
  { code: '230002', name: '国开 23 02' },
  { code: '240001', name: '国开 24 01' },
]

const codeOptions = computed(() =>
  bondList.map(item => ({ label: item.code, value: item.code }))
)

const nameOptions = computed(() =>
  bondList.map(item => ({ label: item.name, value: item.code }))
)

const handleChange = (payload: { side: 'left' | 'right'; option: InputSelectOption }) => {
  const { side, option } = payload
  if (side === 'left') {
    rightValue.value = option.value
  } else {
    leftValue.value = option.value
  }
}
</script>

<template>
  <AuroraDualInputSelect
    v-model:left-model-value="leftValue"
    v-model:right-model-value="rightValue"
    :left-options="codeOptions"
    :right-options="nameOptions"
    left-placeholder="债券代码"
    right-placeholder="债券名称"
    width="320px"
    @change="handleChange"
  />
</template>`,
}

import { highlightVueCode } from '@/utils/highlight-vue-code'
export { highlightVueCode }
