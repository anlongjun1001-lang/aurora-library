<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { AuroraRangeInputProps, AuroraRangeInputEmits, RangeValue } from './types'
import { cn } from '@/lib/utils'
import { useLibraryThemeStore } from '@/stores/library-theme'
import { getThemeColor } from '@/styles/theme-colors'

const props = withDefaults(defineProps<AuroraRangeInputProps>(), {
  modelValue: () => ({ min: null, max: null }),
  min: -Infinity,
  max: Infinity,
  size: 'default',
  placeholder: () => ['不限', '不限'],
  precision: 0,
  disabled: false,
  readonly: false,
  separator: '~',
  clearable: true,
  unit: '',
})

const emit = defineEmits<AuroraRangeInputEmits>()

const themeStore = useLibraryThemeStore()
const themeColors = computed(() => {
  const theme = themeStore.theme
  return {
    primary: getThemeColor(theme, 'Primary') || '#1B5DFE',
    border: getThemeColor(theme, 'Border') || '#CFD3DC',
    error: getThemeColor(theme, 'Error') || '#FF092A',
    text: getThemeColor(theme, 'Text Primary') || '#1A1B1E',
    textSecondary: getThemeColor(theme, 'Text Secondary') || '#676768',
    disabledBg: getThemeColor(theme, 'Disabled Background') || '#F5F5F5',
    disabledText: getThemeColor(theme, 'Disabled Text') || '#C1C4C8',
    separator: getThemeColor(theme, 'Neutral Border') || '#C3C6CD',
    unitText: getThemeColor(theme, 'Text Tertiary') || '#96969A',
  }
})

const containerStyle = computed(() => {
  const tc = themeColors.value
  return {
    '--ri-primary': tc.primary,
    '--ri-border': tc.border,
    '--ri-error': tc.error,
    '--ri-text': tc.text,
    '--ri-text-secondary': tc.textSecondary,
    '--ri-disabled-bg': tc.disabledBg,
    '--ri-disabled-text': tc.disabledText,
    '--ri-separator': tc.separator,
    '--ri-unit-text': tc.unitText,
  }
})

// Internal string values for the inputs
const minRawValue = ref('')
const maxRawValue = ref('')

// Track if the inputs are focused
const isFocused = ref(false)

// Track the last valid values for recovery on blur
const lastValidValue = ref<RangeValue>({ ...props.modelValue })

// Error states
const minHasError = ref(false)
const maxHasError = ref(false)
const rangeHasError = ref(false)

const hasAnyError = computed(() => minHasError.value || maxHasError.value || rangeHasError.value)

// Formatting helpers
const formatValue = (val: number | null): string => {
  if (val === null) return ''
  return props.format ? props.format(val) : String(val)
}

const parseValue = (val: string): number | null => {
  if (val === '') return null
  if (props.parse) return props.parse(val)
  const num = parseFloat(val.replace(/[^0-9.-]/g, ''))
  return isNaN(num) ? null : num
}

const validate = () => {
  const minNum = parseValue(minRawValue.value)
  const maxNum = parseValue(maxRawValue.value)

  minHasError.value = false
  maxHasError.value = false
  rangeHasError.value = false

  // Validate Min
  if (minNum !== null) {
    if (minNum < props.min || minNum > props.max) {
      minHasError.value = true
      emit('error', {
        type: 'min',
        message: `Value must be between ${props.min} and ${props.max}`,
      })
    }
  }

  // Validate Max
  if (maxNum !== null) {
    if (maxNum < props.min || maxNum > props.max) {
      maxHasError.value = true
      emit('error', {
        type: 'max',
        message: `Value must be between ${props.min} and ${props.max}`,
      })
    }
  }

  // Validate Range
  if (minNum !== null && maxNum !== null && minNum > maxNum) {
    rangeHasError.value = true
    emit('error', { type: 'range', message: 'Min value cannot be greater than Max value' })
  }

  return !hasAnyError.value
}

// Sync internal values with modelValue
watch(
  () => props.modelValue,
  (newVal) => {
    if (!isFocused.value) {
      minRawValue.value =
        newVal.min !== null ? (props.format ? props.format(newVal.min) : String(newVal.min)) : ''
      maxRawValue.value =
        newVal.max !== null ? (props.format ? props.format(newVal.max) : String(newVal.max)) : ''
      lastValidValue.value = { ...newVal }
      validate()
    }
  },
  { deep: true, immediate: true }
)

const handleInput = (type: 'min' | 'max', event: Event) => {
  const target = event.target as HTMLInputElement
  let value = target.value

  // Basic filtering: allow only digits, one decimal point, and one minus sign (if min < 0)
  // This is a simple regex filter, more complex logic might be needed for precision
  const regex = props.precision > 0 ? /[^-0-9.]/g : /[^-0-9]/g
  value = value.replace(regex, '')

  // Ensure only one decimal point
  if (props.precision > 0) {
    const parts = value.split('.')
    if (parts.length > 2) {
      value = parts[0] + '.' + parts.slice(1).join('')
    }
    // Limit decimal places
    if (parts[1] && parts[1].length > props.precision) {
      value = parts[0] + '.' + parts[1].slice(0, props.precision)
    }
  }

  // Ensure only one minus sign at the start
  if (value.indexOf('-') > 0) {
    value = value.replace(/-/g, '')
  }
  if (props.min >= 0 && value.startsWith('-')) {
    value = value.replace(/-/g, '')
  }

  if (type === 'min') {
    minRawValue.value = value
  } else {
    maxRawValue.value = value
  }

  validate()

  const minNum = parseValue(minRawValue.value)
  const maxNum = parseValue(maxRawValue.value)

  emit('update:modelValue', { min: minNum, max: maxNum })
}

const handleFocus = (e: FocusEvent) => {
  isFocused.value = true
  emit('focus', e)
}

const handleBlur = (e: FocusEvent) => {
  // Use timeout to check if the new focused element is within the component
  setTimeout(() => {
    if (!containerRef.value?.contains(document.activeElement)) {
      isFocused.value = false

      const isValid = validate()
      const minNum = parseValue(minRawValue.value)
      const maxNum = parseValue(maxRawValue.value)

      if (!isValid) {
        // Recovery to last valid value
        minRawValue.value = formatValue(lastValidValue.value.min)
        maxRawValue.value = formatValue(lastValidValue.value.max)
        validate() // Clear errors after recovery
      } else {
        // Update last valid value and format displayed values
        lastValidValue.value = { min: minNum, max: maxNum }
        minRawValue.value = formatValue(minNum)
        maxRawValue.value = formatValue(maxNum)
        emit('change', lastValidValue.value)
      }

      emit('blur', e)
    }
  }, 0)
}

const handleClear = () => {
  minRawValue.value = ''
  maxRawValue.value = ''
  minHasError.value = false
  maxHasError.value = false
  rangeHasError.value = false
  lastValidValue.value = { min: null, max: null }
  emit('update:modelValue', { min: null, max: null })
  emit('change', { min: null, max: null })
  emit('clear')
}

const containerRef = ref<HTMLElement | null>(null)

const sizeClasses = {
  small: 'h-6 text-[12px]',
  default: 'h-8 text-[13px]',
  large: 'h-10 text-[14px]',
}

const hasValue = computed(() => minRawValue.value !== '' || maxRawValue.value !== '')
</script>

<template>
  <div
    ref="containerRef"
    :class="
      cn(
        'inline-flex items-center px-[10px] bg-white border rounded-[6px] transition-all duration-200 group',
        sizeClasses[size],
        isFocused
          ? 'border-[var(--ri-primary)] shadow-[0_0_0_2px_rgba(27,93,254,0.2)]'
          : 'border-[var(--ri-border)]',
        hasAnyError && 'border-[var(--ri-error)] shadow-[0_0_0_2px_rgba(255,9,42,0.2)]',
        disabled && 'bg-[var(--ri-disabled-bg)] cursor-not-allowed'
      )
    "
    :style="[{ width: width }, containerStyle]"
  >
    <!-- Optional Label -->
    <template v-if="label">
      <span
        class="text-[var(--ri-text-secondary)] mr-2 w-[65px] inline-block align-middle overflow-hidden text-ellipsis whitespace-nowrap leading-none mt-[2px]"
        :title="label"
        >{{ label }}</span
      >
      <span
        class="w-[1px] h-3 bg-[var(--ri-separator)] mr-2 inline-block align-middle mt-[2px]"
      ></span>
    </template>

    <!-- Min Input -->
    <input
      v-model="minRawValue"
      type="text"
      :placeholder="placeholder[0]"
      :disabled="disabled"
      :readonly="readonly"
      :class="
        cn(
          'flex-1 h-full min-w-[40px] bg-transparent outline-none border-none p-0 text-center leading-none',
          minHasError || rangeHasError ? 'text-[var(--ri-error)]' : 'text-[var(--ri-text)]',
          disabled && 'text-[var(--ri-disabled-text)] cursor-not-allowed',
          'placeholder:text-[var(--ri-disabled-text)]'
        )
      "
      @input="handleInput('min', $event)"
      @focus="handleFocus"
      @blur="handleBlur"
    />

    <!-- Separator -->
    <span class="mx-1 text-[var(--ri-text)]">{{ separator }}</span>

    <!-- Max Input -->
    <input
      v-model="maxRawValue"
      type="text"
      :placeholder="placeholder[1]"
      :disabled="disabled"
      :readonly="readonly"
      :class="
        cn(
          'flex-1 h-full min-w-[40px] bg-transparent outline-none border-none p-0 text-center',
          maxHasError || rangeHasError ? 'text-[var(--ri-error)]' : 'text-[var(--ri-text)]',
          disabled && 'text-[var(--ri-disabled-text)] cursor-not-allowed',
          'placeholder:text-[var(--ri-disabled-text)]'
        )
      "
      @input="handleInput('max', $event)"
      @focus="handleFocus"
      @blur="handleBlur"
    />

    <!-- Unit -->
    <span
      v-if="unit"
      class="ml-1 text-[var(--ri-unit-text)] flex-shrink-0 leading-none self-center"
      >{{ unit }}</span
    >

    <!-- Clear Button -->
    <div
      v-if="clearable && !disabled && !readonly"
      class="w-4 ml-1 flex items-center justify-center self-center"
    >
      <i
        v-show="hasValue"
        class="iconfont icon-clear text-[var(--ri-unit-text)] text-[14px] cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
        @click.stop="handleClear"
      ></i>
    </div>
  </div>
</template>

<style scoped>
/* Chrome, Safari, Edge, Opera */
input::-webkit-outer-spin-button,
input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

/* Firefox */
input[type='number'] {
  -moz-appearance: textfield;
}
</style>
