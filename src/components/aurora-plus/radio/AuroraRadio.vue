<script setup lang="ts">
import { computed, inject } from 'vue'
import { useLibraryThemeStore } from '@/stores/library-theme'
import { getThemeColor } from '@/styles/theme-colors'
import type { RadioProps, RadioEmits } from './types'

const props = withDefaults(defineProps<RadioProps>(), {
  disabled: false,
  size: 'md',
  customClass: '',
})

const emit = defineEmits<RadioEmits>()

const themeStore = useLibraryThemeStore()

const themeColors = computed(() => ({
  primary: getThemeColor(themeStore.theme, 'Primary') || '#1B5DFE',
  neutralBorder: getThemeColor(themeStore.theme, 'Neutral Border') || '#C5C8CF',
  disabled: getThemeColor(themeStore.theme, 'Disabled') || '#D1D5DB',
  grayLightBg: getThemeColor(themeStore.theme, 'Gray Light Background') || '#F3F4F6',
  disabledPrimary: getThemeColor(themeStore.theme, 'Disabled Primary') || '#93C5FD',
  textSecondary: getThemeColor(themeStore.theme, 'Text Secondary') || '#4D4E55',
  disabledText: getThemeColor(themeStore.theme, 'Disabled Text') || '#9CA3AF',
  border: getThemeColor(themeStore.theme, 'Border') || '#E5E7EB',
  selectedBg: getThemeColor(themeStore.theme, 'Selected Background') || '#F3F8FF',
  card: getThemeColor(themeStore.theme, 'Card') || '#FFFFFF',
}))

const radioStyle = computed(() => ({
  '--radio-primary': themeColors.value.primary,
  '--radio-neutral-border': themeColors.value.neutralBorder,
  '--radio-disabled': themeColors.value.disabled,
  '--radio-gray-light-bg': themeColors.value.grayLightBg,
  '--radio-disabled-primary': themeColors.value.disabledPrimary,
  '--radio-text-secondary': themeColors.value.textSecondary,
  '--radio-disabled-text': themeColors.value.disabledText,
  '--radio-border': themeColors.value.border,
  '--radio-selected-bg': themeColors.value.selectedBg,
  '--radio-card': themeColors.value.card,
}))

const groupDisabled = inject<boolean>('radio-group-disabled', false)
const groupSize = inject<'sm' | 'md' | 'lg'>('radio-group-size', 'md')
const groupVariant = inject<'default' | 'capsule'>('radio-group-variant', 'default')
const groupDirection = inject<'horizontal' | 'vertical'>('radio-group-direction', 'horizontal')
const groupName = inject<string>('radio-group-name', '')

const isChecked = computed(() => props.modelValue === props.value)

const isDisabled = computed(() => props.disabled || groupDisabled)
const actualSize = computed(() => groupSize || props.size)

const handleChange = () => {
  if (isDisabled.value) return
  emit('update:modelValue', props.value)
  emit('change', props.value)
}

const radioClasses = computed(() => {
  const classes = ['ap-radio']

  if (groupVariant === 'capsule') {
    classes.push('ap-radio--capsule')
    if (groupDirection === 'vertical') {
      classes.push('ap-radio--vertical')
    }
  } else {
    classes.push('ap-radio--default')
    if (groupDirection === 'vertical') {
      classes.push('ap-radio--vertical')
    }
  }

  if (isChecked.value) {
    classes.push('is-checked')
  }

  if (isDisabled.value) {
    classes.push('is-disabled')
  }

  classes.push(`ap-radio--${actualSize.value}`)

  if (props.customClass) {
    classes.push(props.customClass)
  }

  return classes
})
</script>

<template>
  <label
    :class="radioClasses"
    :style="radioStyle"
    :aria-checked="isChecked"
    :aria-disabled="isDisabled"
    role="radio"
    @click="handleChange"
  >
    <input
      type="radio"
      :name="groupName"
      :value="props.value"
      :checked="isChecked"
      :disabled="isDisabled"
      class="ap-radio__input"
      @change="handleChange"
    />
    <span class="ap-radio__dot"></span>
    <span class="ap-radio__label">{{ props.label }}</span>
  </label>
</template>

<style scoped>
.ap-radio {
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  user-select: none;
  transition: all 0.2s;
}

.ap-radio.is-disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.ap-radio__input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}

/* ===== 圆点 ===== */
.ap-radio__dot {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 50%;
  border: 2px solid var(--radio-neutral-border);
  background-color: var(--radio-card);
  transition: all 0.2s;
}

.ap-radio.is-checked .ap-radio__dot {
  border-color: var(--radio-primary);
}

.ap-radio.is-disabled .ap-radio__dot {
  border-color: var(--radio-disabled);
  background-color: var(--radio-gray-light-bg);
}

.ap-radio.is-checked.is-disabled .ap-radio__dot {
  border-color: var(--radio-disabled-primary);
}

/* 圆点内部指示器 */
.ap-radio__dot::after {
  content: '';
  display: block;
  border-radius: 50%;
  background-color: transparent;
  transition: all 0.2s;
}

.ap-radio.is-checked .ap-radio__dot::after {
  background-color: var(--radio-primary);
}

.ap-radio.is-checked.is-disabled .ap-radio__dot::after {
  background-color: var(--radio-disabled-primary);
}

/* ===== 文字标签 ===== */
.ap-radio__label {
  color: var(--radio-text-secondary);
  transition: color 0.2s;
}

.ap-radio.is-checked .ap-radio__label {
  color: var(--radio-primary);
}

.ap-radio.is-disabled .ap-radio__label {
  color: var(--radio-disabled-text);
}

/* ===== 尺寸 ===== */
.ap-radio--sm .ap-radio__dot {
  width: 14px;
  height: 14px;
}

.ap-radio--sm .ap-radio__dot::after {
  width: 6px;
  height: 6px;
}

.ap-radio--sm .ap-radio__label {
  font-size: 12px;
  margin-left: 6px;
}

.ap-radio--md .ap-radio__dot {
  width: 16px;
  height: 16px;
}

.ap-radio--md .ap-radio__dot::after {
  width: 8px;
  height: 8px;
}

.ap-radio--md .ap-radio__label {
  font-size: 14px;
  margin-left: 8px;
}

.ap-radio--lg .ap-radio__dot {
  width: 20px;
  height: 20px;
}

.ap-radio--lg .ap-radio__dot::after {
  width: 10px;
  height: 10px;
}

.ap-radio--lg .ap-radio__label {
  font-size: 16px;
  margin-left: 10px;
}

/* ===== 默认变体（独立选项） ===== */
.ap-radio--default {
  margin-right: 16px;
}

.ap-radio--default.ap-radio--vertical {
  display: flex;
  margin-right: 0;
  margin-bottom: 12px;
}

.ap-radio--default.ap-radio--vertical:last-child {
  margin-bottom: 0;
}

/* ===== 胶囊变体 ===== */
.ap-radio--capsule {
  border: 1px solid var(--radio-border);
  border-radius: 20px;
  background-color: var(--radio-card);
  padding: 6px 16px;
  margin-right: 8px;
}

.ap-radio--capsule:hover:not(.is-disabled) {
  border-color: var(--radio-primary);
}

.ap-radio--capsule.is-checked {
  border-color: var(--radio-primary);
  background-color: var(--radio-selected-bg);
}

.ap-radio--capsule.ap-radio--vertical {
  display: flex;
  margin-right: 0;
  margin-bottom: 8px;
}

.ap-radio--capsule.ap-radio--vertical:last-child {
  margin-bottom: 0;
}

.ap-radio--capsule .ap-radio__dot {
  border-width: 1.5px;
}

.ap-radio--capsule.ap-radio--sm {
  padding: 4px 12px;
}

.ap-radio--capsule.ap-radio--lg {
  padding: 8px 20px;
}
</style>
