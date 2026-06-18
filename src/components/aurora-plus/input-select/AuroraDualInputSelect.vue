<script setup lang="ts">
import { computed } from 'vue'
import AuroraInputSelect from './AuroraInputSelect.vue'
import type { InputSelectOption, DualInputSelectProps } from './types'

const props = withDefaults(defineProps<DualInputSelectProps>(), {
  leftModelValue: '',
  rightModelValue: '',
  leftOptions: () => [],
  rightOptions: () => [],
  leftPlaceholder: '请选择',
  rightPlaceholder: '请选择',
  disabled: false,
  filterable: true,
  clearable: true,
  dropdownMaxHeight: 240,
  width: '100%',
  customClass: '',
})

const emit = defineEmits<{
  'update:leftModelValue': [value: string | number]
  'update:rightModelValue': [value: string | number]
  leftChange: [option: InputSelectOption]
  rightChange: [option: InputSelectOption]
  change: [payload: { side: 'left' | 'right'; option: InputSelectOption }]
}>()

const wrapperStyle = computed(() => ({
  width: props.width,
}))

const handleLeftChange = (option: InputSelectOption) => {
  emit('update:leftModelValue', option.value)
  emit('leftChange', option)
  emit('change', { side: 'left', option })
}

const handleRightChange = (option: InputSelectOption) => {
  emit('update:rightModelValue', option.value)
  emit('rightChange', option)
  emit('change', { side: 'right', option })
}

const handleLeftClear = () => {
  emit('update:leftModelValue', '')
  emit('update:rightModelValue', '')
}

const handleRightClear = () => {
  emit('update:leftModelValue', '')
  emit('update:rightModelValue', '')
}

const handleLeftInput = (value: string) => {
  emit('update:leftModelValue', value)
}

const handleRightInput = (value: string) => {
  emit('update:rightModelValue', value)
}
</script>

<template>
  <div class="ap-dual-input-select" :class="props.customClass" :style="wrapperStyle">
    <div class="ap-dual-input-select__inner">
      <AuroraInputSelect
        :model-value="props.leftModelValue"
        :options="props.leftOptions"
        :placeholder="props.leftPlaceholder"
        :disabled="props.disabled"
        :filterable="props.filterable"
        :clearable="props.clearable"
        :dropdown-max-height="props.dropdownMaxHeight"
        width="100%"
        @input="handleLeftInput"
        @change="handleLeftChange"
        @clear="handleLeftClear"
      />
      <div class="ap-dual-input-select__divider" />
      <AuroraInputSelect
        :model-value="props.rightModelValue"
        :options="props.rightOptions"
        :placeholder="props.rightPlaceholder"
        :disabled="props.disabled"
        :filterable="props.filterable"
        :clearable="props.clearable"
        :dropdown-max-height="props.dropdownMaxHeight"
        width="100%"
        @input="handleRightInput"
        @change="handleRightChange"
        @clear="handleRightClear"
      />
    </div>
  </div>
</template>

<style scoped>
.ap-dual-input-select {
  display: inline-block;
}

.ap-dual-input-select__inner {
  display: flex;
  align-items: center;
  width: 100%;
  border-radius: 6px;
  border: 1px solid #cfd3dc;
  background-color: #fff;
  padding: 0 8px;
  transition: all 0.2s;
}

.ap-dual-input-select__inner:hover {
  border-color: #1b5dfe;
}

.ap-dual-input-select__inner:focus-within {
  border-color: #1b5dfe;
  box-shadow: 0 0 0 2px rgba(27, 93, 254, 0.2);
}

.ap-dual-input-select__inner :deep(.ap-input-select) {
  flex: 1 1 0;
  min-width: 0;
}

.ap-dual-input-select__inner :deep(.ap-input-select__container) {
  border: none;
  box-shadow: none;
  background: transparent;
  padding: 0;
}

.ap-dual-input-select__inner :deep(.ap-input-select__container.is-focused) {
  border: none;
  box-shadow: none;
}

.ap-dual-input-select__inner :deep(.ap-input-select__input) {
  min-width: 0;
}

.ap-dual-input-select__divider {
  width: 1px;
  height: 20px;
  background-color: #cfd3dc;
  margin: 0 8px;
  flex-shrink: 0;
}
</style>
