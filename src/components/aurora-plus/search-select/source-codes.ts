export const searchSelectSourceCodes: Record<string, string> = {
  trigger: `<script setup lang="ts">
import { ref } from 'vue'
import AuroraSearchSelect from '@/components/aurora-plus/search-select/AuroraSearchSelect.vue'
import type { SelectedOption, SearchOption } from '@/components/aurora-plus/search-select/types'

const selected = ref<SelectedOption[]>([])

const options: SearchOption[] = [
  { value: 'name', label: '名称' },
  { value: 'code', label: '代码' },
  { value: 'type', label: '类型' },
  { value: 'status', label: '状态' },
  { value: 'date', label: '日期' },
]

const handleSearch = (query: string) => {
  // 触发搜索：query
}

const handleChange = (value: SelectedOption[]) => {
  // 选中项变化：value
}
</script>

<template>
  <AuroraSearchSelect
    v-model="selected"
    :options="options"
    mode="trigger"
    trigger-char="@"
    placeholder="输入 @ 触发搜索..."
    @search="handleSearch"
    @change="handleChange"
  />
</template>`,

  auto: `<script setup lang="ts">
import { ref } from 'vue'
import AuroraSearchSelect from '@/components/aurora-plus/search-select/AuroraSearchSelect.vue'
import type { SelectedOption, SearchOption } from '@/components/aurora-plus/search-select/types'

const selected = ref<SelectedOption[]>([])

const options: SearchOption[] = [
  { value: 'beijing', label: '北京' },
  { value: 'shanghai', label: '上海' },
  { value: 'guangzhou', label: '广州' },
  { value: 'shenzhen', label: '深圳' },
  { value: 'hangzhou', label: '杭州' },
]

const handleSearch = (query: string) => {
  // 触发搜索：query
}
</script>

<template>
  <AuroraSearchSelect
    v-model="selected"
    :options="options"
    mode="auto"
    placeholder="输入关键词自动搜索..."
    @search="handleSearch"
  />
</template>`,

  defaultField: `<script setup lang="ts">
import { ref } from 'vue'
import AuroraSearchSelect from '@/components/aurora-plus/search-select/AuroraSearchSelect.vue'
import type { SelectedOption, SearchOption } from '@/components/aurora-plus/search-select/types'

const selected = ref<SelectedOption[]>([])

const options: SearchOption[] = [
  { value: 'name', label: '名称' },
  { value: 'code', label: '代码' },
  { value: 'type', label: '类型' },
]

const defaultField: SearchOption = { value: 'keyword', label: '关键词' }
</script>

<template>
  <AuroraSearchSelect
    v-model="selected"
    :options="options"
    :default-field="defaultField"
    placeholder="未选择字段时默认搜索关键词..."
  />
</template>`,

  disabled: `<script setup lang="ts">
import { ref } from 'vue'
import AuroraSearchSelect from '@/components/aurora-plus/search-select/AuroraSearchSelect.vue'
import type { SelectedOption, SearchOption } from '@/components/aurora-plus/search-select/types'

const selected = ref<SelectedOption[]>([
  { value: 'name', label: '名称: 测试', searchField: '名称', searchContent: '测试' }
])

const options: SearchOption[] = [
  { value: 'name', label: '名称' },
  { value: 'code', label: '代码' },
]
</script>

<template>
  <AuroraSearchSelect
    v-model="selected"
    :options="options"
    disabled
    placeholder="禁用状态"
  />
</template>`,
}

import { highlightVueCode } from '@/utils/highlight-vue-code'
export { highlightVueCode }
