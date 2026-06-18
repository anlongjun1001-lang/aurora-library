<script setup lang="ts">
import { ref, watch } from 'vue'
import { AuroraRangeInput, type RangeValue } from '../range-input'

/**
 * InputRange 筛选内容组件
 * 使用 AuroraRangeInput 组件进行数值范围筛选
 * 支持最小值和最大值的实时输入
 */

interface Props {
  /** 当前范围值 */
  value?: RangeValue
  /** 占位符文本 [最小值, 最大值] */
  placeholder?: [string, string]
  /** 数值精度 */
  precision?: number
  /** 范围最小值限制 */
  min?: number
  /** 范围最大值限制 */
  max?: number
  /** 分隔符 */
  separator?: string
}

const props = withDefaults(defineProps<Props>(), {
  value: () => ({ min: null, max: null }),
  placeholder: () => ['不限', '不限'],
  precision: 0,
  min: -Infinity,
  max: Infinity,
  separator: '~',
})

const emit = defineEmits<{
  (e: 'change', value: RangeValue): void
  (e: 'pendingChange', value: RangeValue): void
}>()

// 内部状态
const localValue = ref<RangeValue>({ ...props.value })

/**
 * 处理范围值变更
 */
const handleChange = (value: RangeValue) => {
  localValue.value = value
  emit('change', value)
}

/**
 * 输入中范围值变更：只同步待提交值，不代表立即筛选
 */
const handlePendingChange = (value: RangeValue) => {
  localValue.value = value
  emit('pendingChange', value)
}

// 监听 props.value 变化（外部更新时同步）
watch(
  () => props.value,
  (newVal) => {
    localValue.value = { ...newVal }
  },
  { deep: true }
)
</script>

<template>
  <div class="input-range-filter-content">
    <AuroraRangeInput
      v-model="localValue"
      :placeholder="placeholder"
      :precision="precision"
      :min="min"
      :max="max"
      :separator="separator"
      width="176px"
      size="default"
      clearable
      @update:model-value="handlePendingChange"
      @change="handleChange"
    />
  </div>
</template>

<style scoped>
.input-range-filter-content {
  padding: 12px;
  width: 224px;
  box-sizing: border-box;
}
</style>
