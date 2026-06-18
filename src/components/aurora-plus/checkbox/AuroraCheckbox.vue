<script setup lang="ts">
import { computed, inject } from 'vue'
import { useLibraryThemeStore } from '@/stores/library-theme'
import { getThemeColor } from '@/styles/theme-colors'
import type { CheckboxProps, CheckboxEmits } from './types'

const props = withDefaults(defineProps<CheckboxProps>(), {
  disabled: false,
  size: 'md',
  indeterminate: false,
  customClass: '',
})

const emit = defineEmits<CheckboxEmits>()

// 注入 group 上下文
const groupDisabled = inject<boolean>('checkbox-group-disabled', false)
const groupSize = inject<'sm' | 'md' | 'lg'>('checkbox-group-size', 'md')
const groupDirection = inject<'horizontal' | 'vertical'>('checkbox-group-direction', 'horizontal')
const groupName = inject<string>('checkbox-group-name', '')
const inGroup = inject<boolean>('checkbox-in-group', false)

const isDisabled = computed(() => props.disabled || groupDisabled)
const actualSize = computed(() => groupSize || props.size)

// 判断是否选中（独立模式用 boolean，group 模式用数组包含判断）
const isChecked = computed(() => {
  if (inGroup && Array.isArray(props.modelValue)) {
    return props.modelValue.includes(props.value)
  }
  return !!props.modelValue
})

const themeStore = useLibraryThemeStore()

const themeColors = computed(() => ({
  primary: getThemeColor(themeStore.theme, 'Primary') || '#1B5DFE',
  neutralBorder: getThemeColor(themeStore.theme, 'Neutral Border') || '#C5C8CF',
  disabled: getThemeColor(themeStore.theme, 'Disabled') || '#D1D5DB',
  grayLightBg: getThemeColor(themeStore.theme, 'Gray Light Background') || '#F3F4F6',
  disabledPrimary: getThemeColor(themeStore.theme, 'Disabled Primary') || '#93C5FD',
  textSecondary: getThemeColor(themeStore.theme, 'Text Secondary') || '#4D4E55',
  disabledText: getThemeColor(themeStore.theme, 'Disabled Text') || '#9CA3AF',
  card: getThemeColor(themeStore.theme, 'Card') || '#FFFFFF',
}))

const checkboxStyle = computed(() => ({
  '--checkbox-primary': themeColors.value.primary,
  '--checkbox-neutral-border': themeColors.value.neutralBorder,
  '--checkbox-disabled': themeColors.value.disabled,
  '--checkbox-gray-light-bg': themeColors.value.grayLightBg,
  '--checkbox-disabled-primary': themeColors.value.disabledPrimary,
  '--checkbox-text-secondary': themeColors.value.textSecondary,
  '--checkbox-disabled-text': themeColors.value.disabledText,
  '--checkbox-card': themeColors.value.card,
}))

const handleChange = () => {
  if (isDisabled.value) return

  if (inGroup && Array.isArray(props.modelValue)) {
    const currentValues = [...props.modelValue]
    const index = currentValues.indexOf(props.value)

    if (index > -1) {
      currentValues.splice(index, 1)
    } else {
      currentValues.push(props.value)
    }

    emit('update:modelValue', currentValues)
    emit('change', currentValues)
  } else {
    const newValue = !props.modelValue
    emit('update:modelValue', newValue)
    emit('change', newValue)
  }
}

const checkboxClasses = computed(() => {
  const classes = ['ap-checkbox']

  classes.push('ap-checkbox--default')
  if (groupDirection === 'vertical') {
    classes.push('ap-checkbox--vertical')
  }

  if (isChecked.value) {
    classes.push('is-checked')
  }

  if (props.indeterminate && !isChecked.value) {
    classes.push('is-indeterminate')
  }

  if (isDisabled.value) {
    classes.push('is-disabled')
  }

  classes.push(`ap-checkbox--${actualSize.value}`)

  if (props.customClass) {
    classes.push(props.customClass)
  }

  return classes
})
</script>

<template>
  <label
    :class="checkboxClasses"
    :style="checkboxStyle"
    :aria-checked="isChecked"
    :aria-disabled="isDisabled"
    role="checkbox"
    @click="handleChange"
  >
    <input
      type="checkbox"
      :name="groupName"
      :value="props.value"
      :checked="isChecked"
      :disabled="isDisabled"
      :indeterminate="props.indeterminate && !isChecked"
      class="ap-checkbox__input"
      @change="handleChange"
    />
    <span class="ap-checkbox__box">
      <span class="ap-checkbox__check"></span>
      <span class="ap-checkbox__minus"></span>
    </span>
    <span class="ap-checkbox__label">{{ props.label }}</span>
  </label>
</template>

<style scoped>
.ap-checkbox {
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  user-select: none;
  transition: all 0.2s;
}

.ap-checkbox.is-disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.ap-checkbox__input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}

/* ===== 复选框方框 ===== */
.ap-checkbox__box {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 4px;
  border: 2px solid var(--checkbox-neutral-border);
  background-color: var(--checkbox-card);
  transition: all 0.2s;
}

.ap-checkbox.is-checked .ap-checkbox__box {
  background-color: var(--checkbox-primary);
  border-color: var(--checkbox-primary);
}

.ap-checkbox.is-indeterminate .ap-checkbox__box {
  background-color: var(--checkbox-primary);
  border-color: var(--checkbox-primary);
}

.ap-checkbox.is-disabled .ap-checkbox__box {
  border-color: var(--checkbox-disabled);
  background-color: var(--checkbox-gray-light-bg);
}

.ap-checkbox.is-checked.is-disabled .ap-checkbox__box {
  background-color: var(--checkbox-disabled-primary);
  border-color: var(--checkbox-disabled-primary);
}

/* ===== 打钩图标 ===== */
.ap-checkbox__check {
  display: block;
  width: 100%;
  height: 100%;
  position: relative;
  opacity: 0;
  transition: opacity 0.2s;
}

.ap-checkbox.is-checked .ap-checkbox__check {
  opacity: 1;
}

.ap-checkbox__check::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 45%;
  width: 25%;
  height: 50%;
  border: solid white;
  border-width: 0 1.5px 1.5px 0;
  transform: translate(-50%, -50%) rotate(45deg);
}

/* ===== 减号图标（半选状态） ===== */
.ap-checkbox__minus {
  display: block;
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
  opacity: 0;
  transition: opacity 0.2s;
}

.ap-checkbox.is-indeterminate .ap-checkbox__minus {
  opacity: 1;
}

.ap-checkbox.is-indeterminate .ap-checkbox__check {
  opacity: 0;
}

.ap-checkbox__minus::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 50%;
  width: 60%;
  height: 1.5px;
  background-color: white;
  transform: translate(-50%, -50%);
}

/* ===== 文字标签 ===== */
.ap-checkbox__label {
  color: var(--checkbox-text-secondary);
  transition: color 0.2s;
}

.ap-checkbox.is-checked .ap-checkbox__label {
  color: var(--checkbox-primary);
}

.ap-checkbox.is-disabled .ap-checkbox__label {
  color: var(--checkbox-disabled-text);
}

/* ===== 尺寸 ===== */
.ap-checkbox--sm .ap-checkbox__box {
  width: 14px;
  height: 14px;
}

.ap-checkbox--sm .ap-checkbox__label {
  font-size: 12px;
  margin-left: 6px;
}

.ap-checkbox--md .ap-checkbox__box {
  width: 16px;
  height: 16px;
}

.ap-checkbox--md .ap-checkbox__label {
  font-size: 12px;
  margin-left: 8px;
}

.ap-checkbox--lg .ap-checkbox__box {
  width: 20px;
  height: 20px;
}

.ap-checkbox--lg .ap-checkbox__label {
  font-size: 16px;
  margin-left: 10px;
}

/* ===== 默认变体（独立选项） ===== */

.ap-checkbox--default.ap-checkbox--vertical {
  display: flex;
  margin-right: 0;
  margin-bottom: 12px;
}

.ap-checkbox--default.ap-checkbox--vertical:last-child {
  margin-bottom: 0;
}

/* Hover 效果 */
.ap-checkbox:not(.is-disabled):hover .ap-checkbox__box {
  border-color: #1b5dfe;
}
</style>
