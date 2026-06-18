<script setup lang="ts">
import { computed, ref, watch, nextTick } from 'vue'
// Icons use iconfont, see template below
import type { InputProps, InputEmits } from './types'

const props = withDefaults(defineProps<InputProps>(), {
  modelValue: '',
  type: 'text',
  placeholder: '',
  disabled: false,
  readonly: false,
  clearable: false,
  size: 'md',
  prefixIcon: '',
  suffixIcon: '',
  maxLength: undefined,
  showWordLimit: false,
  error: false,
  errorMessage: '',
  rows: 3,
  autofocus: false,
  customClass: '',
})

const emit = defineEmits<InputEmits>()

const inputRef = ref<HTMLInputElement | HTMLTextAreaElement | null>(null)
const isFocused = ref(false)
const isPasswordVisible = ref(false)

// 实际输入类型（密码框支持显示/隐藏）
const actualType = computed(() => {
  if (props.type === 'password') {
    return isPasswordVisible.value ? 'text' : 'password'
  }
  return props.type
})

// 输入值（双向绑定）
const inputValue = computed({
  get: () => props.modelValue || '',
  set: (val: string) => emit('update:modelValue', val),
})

// 当前长度
const currentLength = computed(() => inputValue.value.length)

// 是否显示清空按钮
const showClear = computed(() => {
  return (
    props.clearable &&
    !!inputValue.value &&
    !props.disabled &&
    !props.readonly &&
    props.type !== 'textarea'
  )
})

// 是否显示密码切换按钮
const showPasswordToggle = computed(() => {
  return props.type === 'password' && !props.disabled && !props.readonly
})

// 容器类名
const containerClasses = computed(() => {
  const classes = ['ap-input']

  classes.push(`ap-input--${props.size}`)

  if (isFocused.value) {
    classes.push('is-focused')
  }

  if (props.disabled) {
    classes.push('is-disabled')
  }

  if (props.error) {
    classes.push('is-error')
  }

  if (props.type === 'textarea') {
    classes.push('ap-input--textarea')
  }

  if (props.customClass) {
    classes.push(props.customClass)
  }

  return classes
})

// 输入框属性
const inputAttrs = computed(() => ({
  disabled: props.disabled,
  readonly: props.readonly,
  placeholder: props.placeholder,
  maxlength: props.maxLength,
  autofocus: props.autofocus,
}))

// 事件处理
const handleInput = (e: Event) => {
  const target = e.target as HTMLInputElement | HTMLTextAreaElement
  emit('input', target.value)
}

const handleFocus = (e: FocusEvent) => {
  isFocused.value = true
  emit('focus', e)
}

const handleBlur = (e: FocusEvent) => {
  isFocused.value = false
  emit('blur', e)
}

const handleChange = (e: Event) => {
  const target = e.target as HTMLInputElement | HTMLTextAreaElement
  emit('change', target.value)
}

const handleKeydown = (e: KeyboardEvent) => {
  emit('keydown', e)
}

const handleClear = () => {
  emit('update:modelValue', '')
  emit('clear')
  nextTick(() => {
    inputRef.value?.focus()
  })
}

const togglePasswordVisibility = () => {
  isPasswordVisible.value = !isPasswordVisible.value
}

// 自动聚焦
watch(
  () => props.autofocus,
  (val) => {
    if (val) {
      nextTick(() => {
        inputRef.value?.focus()
      })
    }
  },
  { immediate: true }
)

// 暴露方法
defineExpose({
  focus: () => inputRef.value?.focus(),
  blur: () => inputRef.value?.blur(),
  select: () => inputRef.value?.select(),
  clear: handleClear,
})
</script>

<template>
  <div class="ap-input-wrapper">
    <div :class="containerClasses">
      <!-- 前缀图标 -->
      <div v-if="prefixIcon || $slots.prefix" class="ap-input__prefix">
        <slot name="prefix">
          <i v-if="prefixIcon" :class="['iconfont', prefixIcon]"></i>
        </slot>
      </div>

      <!-- 文本域 -->
      <textarea
        v-if="type === 'textarea'"
        ref="inputRef"
        v-bind="inputAttrs"
        v-model="inputValue"
        :rows="rows"
        class="ap-input__inner"
        @input="handleInput"
        @focus="handleFocus"
        @blur="handleBlur"
        @change="handleChange"
        @keydown="handleKeydown"
      />

      <!-- 单行输入框 -->
      <input
        v-else
        ref="inputRef"
        v-bind="inputAttrs"
        v-model="inputValue"
        :type="actualType"
        class="ap-input__inner"
        @input="handleInput"
        @focus="handleFocus"
        @blur="handleBlur"
        @change="handleChange"
        @keydown="handleKeydown"
      />

      <!-- 字数统计 -->
      <span
        v-if="showWordLimit && maxLength && type !== 'password'"
        class="ap-input__count"
        :class="{ 'is-exceed': currentLength > maxLength }"
      >
        {{ currentLength }}/{{ maxLength }}
      </span>

      <!-- 清空按钮 -->
      <button
        v-if="showClear"
        type="button"
        class="ap-input__clear"
        @mousedown.prevent
        @click.stop="handleClear"
      >
        <i class="iconfont icon-close ap-input__clear-icon"></i>
      </button>

      <!-- 密码显示切换 -->
      <button
        v-if="showPasswordToggle"
        type="button"
        class="ap-input__password-toggle"
        @mousedown.prevent
        @click.stop="togglePasswordVisibility"
      >
        <i v-if="isPasswordVisible" class="iconfont icon-toggle ap-input__eye-icon"></i>
        <i v-else class="iconfont icon-toggle ap-input__eye-icon"></i>
      </button>

      <!-- 后缀图标 -->
      <div v-if="suffixIcon || $slots.suffix" class="ap-input__suffix">
        <slot name="suffix">
          <i v-if="suffixIcon" :class="['iconfont', suffixIcon]"></i>
        </slot>
      </div>
    </div>

    <!-- 错误提示 -->
    <transition name="ap-input-error">
      <div v-if="error && errorMessage" class="ap-input__error-message">
        {{ errorMessage }}
      </div>
    </transition>
  </div>
</template>

<style scoped>
.ap-input-wrapper {
  display: inline-flex;
  flex-direction: column;
  width: 100%;
}

.ap-input {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: 100%;
  border-radius: 6px;
  border: 1px solid #cfd3dc;
  background-color: #fff;
  transition: all 0.2s;
  overflow: hidden;
}

.ap-input:hover:not(.is-disabled):not(.is-error) {
  border-color: #1b5dfe;
}

.ap-input.is-focused {
  border-color: #1b5dfe;
  box-shadow: 0 0 0 2px rgba(27, 93, 254, 0.2);
}

.ap-input.is-focused.is-error {
  box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.2);
}

.ap-input.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background-color: #f5f5f5;
}

.ap-input.is-error {
  border-color: #ef4444;
}

.ap-input.is-error:hover {
  border-color: #ef4444;
}

/* ===== 输入框内部 ===== */
.ap-input__inner {
  flex: 1;
  width: 100%;
  min-width: 0;
  background: transparent;
  border: none;
  outline: none;
  color: #1a1b1e;
  padding: 0;
  margin: 0;
  font-family: inherit;
}

.ap-input__inner::placeholder {
  color: #c1c4c8;
}

.ap-input__inner:disabled {
  cursor: not-allowed;
}

/* ===== 尺寸 ===== */
.ap-input--sm {
  height: 28px;
  padding: 0 8px;
}

.ap-input--sm .ap-input__inner {
  font-size: 12px;
}

.ap-input--md {
  height: 32px;
  padding: 0 10px;
}

.ap-input--md .ap-input__inner {
  font-size: 14px;
}

.ap-input--lg {
  height: 40px;
  padding: 0 12px;
}

.ap-input--lg .ap-input__inner {
  font-size: 16px;
}

/* ===== 文本域 ===== */
.ap-input--textarea {
  height: auto;
  min-height: 80px;
  padding: 8px 10px;
  align-items: flex-start;
}

.ap-input--textarea .ap-input__inner {
  resize: vertical;
  min-height: 64px;
  font-size: 14px;
  line-height: 1.5;
}

/* ===== 前缀/后缀 ===== */
.ap-input__prefix,
.ap-input__suffix {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  color: #86909c;
  font-size: 14px;
}

.ap-input__prefix {
  margin-right: 6px;
}

.ap-input__suffix {
  margin-left: 6px;
}

/* ===== 清空按钮 ===== */
.ap-input__clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-left: 6px;
  padding: 2px;
  border: none;
  background: transparent;
  cursor: pointer;
  color: #86909c;
  border-radius: 4px;
  transition: all 0.15s;
}

.ap-input__clear:hover {
  background-color: #f3f4f6;
  color: #4b5563;
}

.ap-input__clear-icon {
  width: 14px;
  height: 14px;
}

/* ===== 密码切换 ===== */
.ap-input__password-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-left: 6px;
  padding: 2px;
  border: none;
  background: transparent;
  cursor: pointer;
  color: #86909c;
  border-radius: 4px;
  transition: all 0.15s;
}

.ap-input__password-toggle:hover {
  background-color: #f3f4f6;
  color: #4b5563;
}

.ap-input__eye-icon {
  width: 16px;
  height: 16px;
}

/* ===== 字数统计 ===== */
.ap-input__count {
  flex-shrink: 0;
  margin-left: 6px;
  font-size: 11px;
  color: #9ca3af;
  user-select: none;
}

.ap-input__count.is-exceed {
  color: #ef4444;
}

/* ===== 错误提示 ===== */
.ap-input__error-message {
  margin-top: 4px;
  font-size: 12px;
  color: #ef4444;
  line-height: 1.4;
}

/* 错误提示动画 */
.ap-input-error-enter-active,
.ap-input-error-leave-active {
  transition: all 0.2s ease;
}

.ap-input-error-enter-from,
.ap-input-error-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
