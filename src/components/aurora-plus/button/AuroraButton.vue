<script setup lang="ts">
import { computed, useSlots } from 'vue'
import { useLibraryThemeStore } from '@/stores/library-theme'
import { getThemeColorMap, getThemeGradient } from '@/styles/theme-colors'
import type { ButtonType, ButtonSize, IconType } from './types'

interface Props {
  type?: ButtonType
  size?: ButtonSize
  plain?: boolean
  circle?: boolean
  text?: boolean
  disabled?: boolean
  loading?: boolean
  nativeType?: 'button' | 'submit' | 'reset'

  /** 前缀图标 - 纯色图标传 iconfont 类名，多色图标传图片路径 */
  prefixIcon?: string

  /** 后缀图标 - 纯色图标传 iconfont 类名，多色图标传图片路径 */
  suffixIcon?: string

  /** 图标类型，默认 'font' */
  iconType?: IconType

  /** 图标大小，单位 px */
  iconSize?: number | string
}

const props = withDefaults(defineProps<Props>(), {
  type: 'default',
  size: 'default',
  plain: false,
  circle: false,
  text: false,
  disabled: false,
  loading: false,
  nativeType: 'button',
  iconType: 'font',
})

const emit = defineEmits<{
  (e: 'click', event: MouseEvent): void
}>()

const themeStore = useLibraryThemeStore()

const currentColors = computed(() => getThemeColorMap(themeStore.theme))

const primaryGradient = computed(
  () =>
    getThemeGradient(themeStore.theme, '主按钮背景色') ||
    getThemeGradient(themeStore.theme, 'Primary Button Background')
)

const slots = useSlots()

/** 是否有默认插槽内容 */
const hasDefaultSlot = computed(() => !!slots.default?.())

const buttonStyle = computed(() => {
  const colors = currentColors.value
  const type = props.type
  const style: Record<string, string> = {}

  // 自定义图标大小
  if (props.iconSize) {
    style['--ap-icon-size'] =
      typeof props.iconSize === 'number' ? `${props.iconSize}px` : props.iconSize
  }

  if (type === 'default') {
    const primary = colors.primary
    return {
      ...style,
      '--ap-btn-plain-bg': 'transparent',
      '--ap-btn-plain-hover-bg': primary?.light || '#EBF4FF',
      '--ap-btn-plain-hover-color': primary?.main || '#1B5DFE',
    }
  }

  const c = colors[type]
  if (!c) return style

  // Primary 普通按钮（非plain、非circle）使用颜色库中的渐变色
  const gradient = primaryGradient.value
  if (type === 'primary' && gradient && !props.plain && !props.circle) {
    return {
      ...style,
      '--ap-btn-bg': gradient,
      '--ap-btn-border': c.main,
      '--ap-btn-color': '#fff',
      '--ap-btn-hover-bg': gradient,
      '--ap-btn-hover-border': c.main,
      '--ap-btn-active-bg': gradient,
      '--ap-btn-active-border': c.main,
      '--ap-btn-plain-bg': c.light,
      '--ap-btn-plain-hover-bg': c.main,
      '--ap-btn-plain-hover-color': '#fff',
      '--ap-btn-text-color': c.main,
    }
  }

  return {
    ...style,
    '--ap-btn-bg': c.main,
    '--ap-btn-border': c.main,
    '--ap-btn-color': '#fff',
    '--ap-btn-hover-bg': c.hover,
    '--ap-btn-hover-border': c.hover,
    '--ap-btn-active-bg': c.hover,
    '--ap-btn-active-border': c.hover,
    '--ap-btn-plain-bg': c.light,
    '--ap-btn-plain-hover-bg': c.main,
    '--ap-btn-plain-hover-color': '#fff',
    '--ap-btn-text-color': c.main,
  }
})

const buttonClass = computed(() => {
  return [
    'ap-button',
    `ap-button--${props.type}`,
    `ap-button--${props.size}`,
    {
      'is-plain': props.plain,
      'is-circle': props.circle,
      'is-text': props.text,
      'is-disabled': props.disabled || props.loading,
      'is-loading': props.loading,
    },
  ]
})

/** 是否有前缀图标 */
const hasPrefixIcon = computed(() => !!props.prefixIcon)

/** 是否有后缀图标 */
const hasSuffixIcon = computed(() => !!props.suffixIcon)

/** 是否为 FontIcon 模式 */
const isFontIcon = computed(() => props.iconType === 'font')

function handleClick(event: MouseEvent) {
  if (props.disabled || props.loading) return
  emit('click', event)
}
</script>

<template>
  <button
    :type="nativeType"
    :class="buttonClass"
    :style="buttonStyle"
    :disabled="disabled || loading"
    @click="handleClick"
  >
    <!-- 加载指示器（CSS 动画） -->
    <span v-if="loading" class="ap-button__loading-indicator" />

    <!-- 前缀图标 -->
    <span v-if="hasPrefixIcon" class="ap-button__icon ap-button__icon--prefix">
      <i v-if="isFontIcon" :class="['iconfont', prefixIcon]" />
      <img v-else :src="prefixIcon" alt="" />
    </span>

    <!-- 默认插槽（有内容时才渲染） -->
    <span v-if="hasDefaultSlot" class="ap-button__content" :class="{ 'is-loading': loading }">
      <slot />
    </span>

    <!-- 后缀图标 -->
    <span v-if="hasSuffixIcon" class="ap-button__icon ap-button__icon--suffix">
      <i v-if="isFontIcon" :class="['iconfont', suffixIcon]" />
      <img v-else :src="suffixIcon" alt="" />
    </span>
  </button>
</template>

<style scoped>
/* ====== 基础样式 ====== */
.ap-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  background-color: var(--ap-bg, #fff);
  border: 1px solid var(--ap-border, #e5e7eb);
  color: var(--ap-text, #1a1b1e);
  text-align: center;
  outline: none;
  transition: all 0.15s;
  user-select: none;
  font-weight: 500;
  font-family: inherit;
  position: relative;
}

.ap-button:hover {
  color: var(--ap-btn-hover-border, var(--ap-primary));
  border-color: var(--ap-btn-hover-border, var(--ap-primary));
  background-color: var(--ap-btn-hover-bg, var(--ap-primary-light));
}

.ap-button:active {
  color: var(--ap-btn-active-border, var(--ap-primary-dark));
  border-color: var(--ap-btn-active-border, var(--ap-primary-dark));
  background-color: var(--ap-btn-active-bg, var(--ap-primary-light));
}

.ap-button.is-disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* ====== 尺寸 ====== */
.ap-button--large {
  padding: 12px 24px;
  font-size: 14px;
  border-radius: 6px;
  height: 40px;
}

.ap-button--default {
  padding: 8px 16px;
  font-size: 12px;
  border-radius: 6px;
  height: 32px;
  background-color: #fff;
  border-color: var(--ap-btn-border, #1b5dfe);
  color: var(--ap-btn-text-color, #1b5dfe);
}

.ap-button--default:hover {
  background-color: var(--ap-btn-plain-bg, #ebf4ff);
  border-color: var(--ap-btn-hover-border, #1b5dfe);
  color: var(--ap-btn-text-color, #1b5dfe);
}

.ap-button--default:active {
  background-color: var(--ap-btn-plain-hover-bg, #dbeafe);
  border-color: var(--ap-btn-active-border, #1548c8);
  color: var(--ap-btn-active-border, #1548c8);
}

.ap-button--small {
  padding: 5px 11px;
  font-size: 12px;
  border-radius: 6px;
  height: 24px;
}

/* ====== 类型 ====== */
/* ====== 主题色按钮（使用 CSS 变量） ====== */
/* Primary 普通按钮使用渐变色，去除边框 */
.ap-button--primary:not(.is-plain):not(.is-text) {
  background: var(--ap-btn-bg);
  border: none;
  color: var(--ap-btn-color, #fff);
}

.ap-button--primary:not(.is-plain):not(.is-text):hover,
.ap-button--primary:not(.is-plain):not(.is-text):active {
  background: var(--ap-btn-hover-bg);
  border: none;
  color: var(--ap-btn-color, #fff);
}

/* ====== Outline 类型（白底蓝框蓝字） ====== */
.ap-button--outline {
  background-color: #fff;
  border-color: var(--ap-btn-border, #1b5dfe);
  color: var(--ap-btn-text-color, #1b5dfe);
}

.ap-button--outline:hover {
  background-color: var(--ap-btn-plain-bg, #ebf4ff);
  border-color: var(--ap-btn-hover-border, #1b5dfe);
  color: var(--ap-btn-text-color, #1b5dfe);
}

.ap-button--outline:active {
  background-color: var(--ap-btn-plain-hover-bg, #dbeafe);
  border-color: var(--ap-btn-active-border, #1548c8);
  color: var(--ap-btn-active-border, #1548c8);
}

/* 其他主题色按钮 */
.ap-button--success,
.ap-button--info,
.ap-button--warning,
.ap-button--danger {
  background: var(--ap-btn-bg);
  border-color: var(--ap-btn-border);
  color: var(--ap-btn-color, #fff);
}

.ap-button--success:hover,
.ap-button--info:hover,
.ap-button--warning:hover,
.ap-button--danger:hover {
  background: var(--ap-btn-hover-bg);
  border-color: var(--ap-btn-hover-border);
  color: var(--ap-btn-color, #fff);
}

.ap-button--success:active,
.ap-button--info:active,
.ap-button--warning:active,
.ap-button--danger:active {
  background: var(--ap-btn-active-bg);
  border-color: var(--ap-btn-active-border);
  color: var(--ap-btn-color, #fff);
}

/* ====== Plain ====== */
.ap-button.is-plain {
  background-color: var(--ap-btn-plain-bg, #fff);
  color: var(--ap-btn-bg, #606266);
  border-color: #afb0b3;
}

.ap-button.is-plain:hover {
  background-color: var(--ap-btn-plain-hover-bg, #ebf4ff);
  border-color: #1b5dfe;
  color: #1b5dfe;
}

/* ====== Text ====== */
.ap-button.is-text {
  border-color: transparent;
  background-color: transparent;
  color: var(--ap-btn-text-color, #606266);
  padding-left: 0;
  padding-right: 0;
}

.ap-button.is-text:hover {
  background-color: transparent;
  opacity: 0.8;
}

/* ====== Circle（图标按钮）====== */
.ap-button.is-circle {
  border-radius: 8px;
  padding: 0;
  width: 32px;
  height: 32px;
  border: 1px solid var(--ap-btn-border, #cfd3dc);
  background-color: var(--ap-btn-plain-bg, #f9fafb);
  color: var(--ap-btn-bg, #676768);
}

.ap-button.is-circle:hover {
  background-color: var(--ap-btn-plain-bg, #f3f4f6);
  border-color: var(--ap-btn-bg, var(--ap-btn-border, #9ca3af));
  color: var(--ap-btn-bg, var(--ap-btn-text-color, #4b5563));
}

.ap-button.is-circle:active {
  opacity: 0.85;
}

/* circle 按钮图标无外间距 */
.ap-button.is-circle .ap-button__icon--prefix {
  margin-right: 0;
}

.ap-button.is-circle .ap-button__icon--suffix {
  margin-left: 0;
}

.ap-button--large.is-circle {
  width: 40px;
  height: 40px;
  border-radius: 10px;
}

.ap-button--small.is-circle {
  width: 24px;
  height: 24px;
  border-radius: 6px;
}

/* ====== Loading ====== */
.ap-button__loading-indicator {
  display: inline-block;
  width: 14px;
  height: 14px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: ap-button-loading-rotate 1s linear infinite;
  margin-right: 6px;
}

@keyframes ap-button-loading-rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* ====== 内容 ====== */
.ap-button__content {
  display: inline-flex;
  align-items: center;
}

.ap-button__content.is-loading {
  opacity: 0.7;
}

/* ====== 图标 ====== */
.ap-button__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.ap-button__icon i,
.ap-button__icon img {
  display: block;
  width: var(--ap-icon-size, 14px);
  height: var(--ap-icon-size, 14px);
}

.ap-button__icon i {
  font-size: var(--ap-icon-size, 14px);
  line-height: 1;
  color: inherit;
}

.ap-button__icon img {
  width: var(--ap-icon-size, 14px);
  height: var(--ap-icon-size, 14px);
  object-fit: contain;
}

.ap-button__icon--prefix {
  margin-right: 6px;
}

.ap-button__icon--suffix {
  margin-left: 6px;
}

/* 尺寸联动 */
.ap-button--large {
  --ap-icon-size: 16px;
}

.ap-button--default {
  --ap-icon-size: 14px;
}

.ap-button--small {
  --ap-icon-size: 12px;
}

/* disabled / loading 时图标透明度同步 */
.ap-button.is-disabled .ap-button__icon {
  opacity: inherit;
}
</style>
