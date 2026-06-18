<script setup lang="ts">
import { provide, computed } from 'vue'
import AuroraCheckbox from './AuroraCheckbox.vue'
import type { CheckboxGroupProps, CheckboxEmits } from './types'

const props = withDefaults(defineProps<CheckboxGroupProps>(), {
  modelValue: () => [],
  disabled: false,
  size: 'md',
  direction: 'horizontal',
  customClass: '',
})

const emit = defineEmits<CheckboxEmits>()

const groupName = computed(() => `checkbox-group-${Math.random().toString(36).slice(2, 9)}`)

// 提供 group 上下文给子组件
provide('checkbox-group-value', computed(() => props.modelValue).value)
provide('checkbox-group-disabled', props.disabled)
provide('checkbox-group-size', props.size)
provide('checkbox-group-direction', props.direction)
provide('checkbox-group-name', groupName.value)
provide('checkbox-in-group', true)

const handleChange = (value: boolean | (string | number)[]) => {
  if (Array.isArray(value)) {
    emit('update:modelValue', value)
    emit('change', value)
  }
}

const groupClasses = computed(() => {
  const classes = ['ap-checkbox-group']

  if (props.direction === 'horizontal') {
    classes.push('ap-checkbox-group--horizontal')
  } else {
    classes.push('ap-checkbox-group--vertical')
  }

  if (props.customClass) {
    classes.push(props.customClass)
  }

  return classes
})

// 全选
const selectAll = () => {
  const allValues = props.options.filter((opt) => !opt.disabled).map((opt) => opt.value)
  emit('update:modelValue', allValues)
  emit('change', allValues)
}

// 清空
const clearAll = () => {
  emit('update:modelValue', [])
  emit('change', [])
}

// 是否全选
const isAllChecked = computed(() => {
  const enabledOptions = props.options.filter((opt) => !opt.disabled)
  if (enabledOptions.length === 0) return false
  return enabledOptions.every((opt) => props.modelValue?.includes(opt.value))
})

// 是否部分选中
const isIndeterminate = computed(() => {
  const checkedCount = props.options.filter(
    (opt) => !opt.disabled && props.modelValue?.includes(opt.value)
  ).length
  const enabledCount = props.options.filter((opt) => !opt.disabled).length
  return checkedCount > 0 && checkedCount < enabledCount
})

// 暴露给模板的工具方法
defineExpose({
  selectAll,
  clearAll,
  isAllChecked,
  isIndeterminate,
})
</script>

<template>
  <div :class="groupClasses" role="group" :aria-disabled="props.disabled">
    <slot name="header"></slot>
    <AuroraCheckbox
      v-for="option in props.options"
      :key="option.value"
      :value="option.value"
      :label="option.label"
      :disabled="option.disabled"
      :size="props.size"
      :model-value="props.modelValue"
      @change="handleChange"
    />
    <slot name="footer"></slot>
  </div>
</template>

<style scoped>
.ap-checkbox-group {
  display: flex;
}

.ap-checkbox-group--horizontal {
  flex-direction: row;
  align-items: center;
  flex-wrap: wrap;
  gap: 0;
}

.ap-checkbox-group--vertical {
  flex-direction: column;
  align-items: flex-start;
}
</style>
