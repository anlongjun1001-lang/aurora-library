<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useLibraryThemeStore } from '@/stores/library-theme'
import { getThemeColor, getThemeGradient } from '@/styles/theme-colors'
import type { SegmentedProps, SegmentedEmits, SegmentedOption } from './types'

const props = withDefaults(defineProps<SegmentedProps>(), {
  modelValue: '',
  disabled: false,
})

const emit = defineEmits<SegmentedEmits>()

const themeStore = useLibraryThemeStore()

// 从颜色库获取颜色
const colors = computed(() => {
  const theme = themeStore.theme
  return {
    bg: getThemeColor(theme, 'Card') || '#FFFFFF',
    border: getThemeColor(theme, 'Border') || '#E5E7EB',
    textPrimary: getThemeColor(theme, 'Text Primary') || '#1A1B1E',
    textSecondary: getThemeColor(theme, 'Text Secondary') || '#676768',
    primary: getThemeColor(theme, 'Primary') || '#1B5DFE',
    disabled: getThemeColor(theme, 'Disabled') || '#D1D5DB',
  }
})

// 主按钮背景渐变（与 AuroraButton 主按钮保持一致）
const primaryGradient = computed(
  () =>
    getThemeGradient(themeStore.theme, '主按钮背景色') ||
    getThemeGradient(themeStore.theme, 'Primary Button Background') ||
    'linear-gradient(90deg, #1B5DFE, #1B5DFE)'
)

const containerStyle = computed(() => {
  const c = colors.value
  return {
    '--sc-text': c.textSecondary,
    '--sc-divider': c.textPrimary + '1F', // 竖线：Text Primary ~12%
    '--sc-active-bg': primaryGradient.value, // 滑块：主按钮渐变
    '--sc-active-solid': c.primary, // hover 文字色
    '--sc-active-text': '#FFFFFF',
    '--sc-active-shadow': c.primary + '4D', // 滑块投影 ~30%
  }
})

const isSelected = (option: SegmentedOption) => option.value === props.modelValue

// 当前选中项索引
const activeIndex = computed(() => props.options.findIndex(isSelected))

// DOM 引用：容器 + 各选项
const rootRef = ref<HTMLElement | null>(null)
const itemRefs = ref<HTMLElement[]>([])

const setItemRef = (el: Element | null, index: number) => {
  if (el) itemRefs.value[index] = el as HTMLElement
}

// 滑块的真实位置/宽度（按选中项实际 DOM 测量）
const sliderRect = ref({ left: 0, width: 0, ready: false })

const updateSlider = () => {
  const idx = activeIndex.value
  const el = itemRefs.value[idx]
  if (idx < 0 || !el) {
    sliderRect.value = { ...sliderRect.value, ready: false }
    return
  }
  sliderRect.value = {
    left: el.offsetLeft,
    width: el.offsetWidth,
    ready: true,
  }
}

const sliderStyle = computed(() => {
  const { left, width, ready } = sliderRect.value
  return {
    width: `${width}px`,
    transform: `translateX(${left}px)`,
    opacity: ready ? '1' : '0',
  }
})

// 选中项变化时重新测量
watch(activeIndex, () => nextTick(updateSlider))
// 选项数量变化时（itemRefs 需重建）也要测量
watch(
  () => props.options.length,
  () => {
    itemRefs.value.length = props.options.length
    nextTick(updateSlider)
  }
)

// 容器尺寸变化（窗口缩放 / 字体加载 / 布局抖动）时重新测量
let ro: ResizeObserver | null = null
onMounted(() => {
  nextTick(updateSlider)
  if (typeof ResizeObserver !== 'undefined' && rootRef.value) {
    ro = new ResizeObserver(() => updateSlider())
    ro.observe(rootRef.value)
  }
})
onBeforeUnmount(() => {
  ro?.disconnect()
  ro = null
})

const handleSelect = (option: SegmentedOption) => {
  if (option.disabled || props.disabled) return
  emit('update:modelValue', option.value)
  emit('change', option)
}

const getItemClass = (option: SegmentedOption, index: number) => {
  return [
    'ap-segmented__item',
    {
      'is-active': isSelected(option),
      'is-disabled': option.disabled || props.disabled,
      'is-prev-active': index === activeIndex.value - 1,
    },
  ]
}
</script>

<template>
  <div ref="rootRef" class="ap-segmented" :style="containerStyle" :class="className">
    <!-- 滑动高亮块 -->
    <div class="ap-segmented__slider" :style="sliderStyle" />

    <div
      v-for="(option, index) in options"
      :key="option.value"
      :ref="(el) => setItemRef(el as Element | null, index)"
      :class="getItemClass(option, index)"
      @click="handleSelect(option)"
    >
      <span class="ap-segmented__label">{{ option.label }}</span>
    </div>
  </div>
</template>

<style scoped>
/* ====== 内凹轨道 ====== */
.ap-segmented {
  position: relative;
  display: inline-flex;
  align-items: stretch;
  height: 32px;
  box-sizing: border-box;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.6) 0%, rgba(226, 226, 226, 0.6) 100%);
  box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.12);
  border-radius: 6px;
}

/* ====== 滑动高亮块 ====== */
.ap-segmented__slider {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background: var(--sc-active-bg);
  border-radius: 6px;
  box-shadow: 0 2px 6px var(--sc-active-shadow);
  transition:
    transform 0.28s cubic-bezier(0.4, 0, 0.2, 1),
    width 0.28s cubic-bezier(0.4, 0, 0.2, 1),
    opacity 0.2s ease;
  pointer-events: none;
  z-index: 1;
}

/* ====== 选项 ====== */
.ap-segmented__item {
  position: relative;
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 72px;
  padding: 0 16px;
  font-size: 12px;
  font-weight: 400;
  line-height: 1;
  color: var(--sc-text);
  cursor: pointer;
  user-select: none;
  white-space: nowrap;
  transition: color 0.2s ease;
  z-index: 2;
}

/* 竖线分隔（最后一项不画） */
.ap-segmented__item:not(:last-child)::after {
  content: '';
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 1px;
  height: 14px;
  background-color: var(--sc-divider);
  transition: opacity 0.2s ease;
}

/* 滑块覆盖处的竖线隐藏（选中项两侧） */
.ap-segmented__item.is-active::after,
.ap-segmented__item.is-prev-active::after {
  opacity: 0;
}

.ap-segmented__item:hover:not(.is-active):not(.is-disabled) {
  color: var(--sc-active-solid);
}

.ap-segmented__item.is-active {
  color: var(--sc-active-text);
  font-weight: 500;
}

.ap-segmented__item.is-disabled {
  cursor: not-allowed;
  opacity: 0.4;
}

.ap-segmented__label {
  position: relative;
}
</style>
