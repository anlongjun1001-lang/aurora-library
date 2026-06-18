<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useLibraryThemeStore } from '@/stores/library-theme'
import { getThemeColorMap, getThemeGradient, getThemeColor } from '@/styles/theme-colors'
import type { DropdownButtonProps, DropdownButtonEmits, DropdownOption } from './types'

const props = withDefaults(defineProps<DropdownButtonProps>(), {
  modelValue: '',
  placeholder: '请选择',
  type: 'default',
  size: 'default',
  plain: false,
  disabled: false,
  iconType: 'font',
  triggerIcon: '',
  dropdownMaxHeight: 240,
  showCheckmark: true,
  highlightSelected: true,
  showTooltip: false,
})

const emit = defineEmits<DropdownButtonEmits>()

const themeStore = useLibraryThemeStore()
const currentColors = computed(() => getThemeColorMap(themeStore.theme))

const isDropdownOpen = ref(false)
const dropdownRef = ref<HTMLDivElement>()
const buttonRef = ref<HTMLButtonElement>()

// ===== 计算属性 =====

const selectedOption = computed(() => {
  return props.options.find((opt) => opt.value === props.modelValue)
})

const displayText = computed(() => {
  return selectedOption.value?.label || props.placeholder
})

const isFontIcon = computed(() => props.iconType === 'font')

const hasPrefixIcon = computed(() => !!props.prefixIcon)

const hasTriggerIcon = computed(() => !!props.triggerIcon)

// ===== 主题样式 =====

const primaryGradient = computed(
  () =>
    getThemeGradient(themeStore.theme, '主按钮背景色') ||
    getThemeGradient(themeStore.theme, 'Primary Button Background')
)

const buttonStyle = computed(() => {
  const colors = currentColors.value
  const type = props.type

  if (type === 'default') return {}

  const c = colors[type]
  if (!c) return {}

  if (type === 'primary' && primaryGradient.value && !props.plain) {
    return {
      '--ap-dd-btn-bg': primaryGradient.value,
      '--ap-dd-btn-border': c.main,
      '--ap-dd-btn-color': '#fff',
      '--ap-dd-btn-hover-bg': primaryGradient.value,
      '--ap-dd-btn-hover-border': c.main,
      '--ap-dd-btn-active-bg': primaryGradient.value,
      '--ap-dd-btn-active-border': c.main,
      '--ap-dd-btn-plain-bg': c.light,
      '--ap-dd-btn-plain-hover-bg': c.main,
      '--ap-dd-btn-plain-hover-color': '#fff',
      '--ap-dd-btn-text-color': c.main,
    }
  }

  return {
    '--ap-dd-btn-bg': c.main,
    '--ap-dd-btn-border': c.main,
    '--ap-dd-btn-color': '#fff',
    '--ap-dd-btn-hover-bg': c.hover,
    '--ap-dd-btn-hover-border': c.hover,
    '--ap-dd-btn-active-bg': c.hover,
    '--ap-dd-btn-active-border': c.hover,
    '--ap-dd-btn-plain-bg': c.light,
    '--ap-dd-btn-plain-hover-bg': c.main,
    '--ap-dd-btn-plain-hover-color': '#fff',
    '--ap-dd-btn-text-color': c.main,
  }
})

const buttonClass = computed(() => {
  return [
    'ap-dropdown-button',
    `ap-dropdown-button--${props.type}`,
    `ap-dropdown-button--${props.size}`,
    {
      'is-plain': props.plain,
      'is-disabled': props.disabled,
      'is-open': isDropdownOpen.value,
    },
    props.className,
  ]
})

const dropdownStyle = computed(() => {
  const style: Record<string, string> = {}
  if (props.dropdownWidth) {
    style.width =
      typeof props.dropdownWidth === 'number' ? `${props.dropdownWidth}px` : props.dropdownWidth
  }
  if (props.dropdownMaxHeight) {
    style.maxHeight = `${props.dropdownMaxHeight}px`
  }
  return style
})

const themeColors = computed(() => {
  const theme = themeStore.theme
  return {
    primary: getThemeColor(theme, 'Primary') || '#1B5DFE',
    bg: getThemeColor(theme, 'Background') || '#FFFFFF',
    border: getThemeColor(theme, 'Border') || '#E5E7EB',
    textPrimary: getThemeColor(theme, 'Text Primary') || '#374151',
    textSecondary: getThemeColor(theme, 'Text Secondary') || '#9EA2B0',
    selectedBg: getThemeColor(theme, 'Selected') || '#EFF6FF',
    hoverBg: getThemeColor(theme, 'Hover') || '#F3F4F6',
    scrollThumb: getThemeColor(theme, 'Scroll Thumb') || '#D1D5DB',
    scrollThumbHover: getThemeColor(theme, 'Scroll Thumb Hover') || '#9CA3AF',
  }
})

const rootStyle = computed(() => {
  const tc = themeColors.value
  return {
    '--dd-bg': tc.bg,
    '--dd-border': tc.border,
    '--dd-text': tc.textPrimary,
    '--dd-text-secondary': tc.textSecondary,
    '--dd-selected-bg': tc.selectedBg,
    '--dd-selected-color': tc.primary,
    '--dd-hover-bg': tc.hoverBg,
    '--dd-scroll-thumb': tc.scrollThumb,
    '--dd-scroll-thumb-hover': tc.scrollThumbHover,
  }
})

// ===== 方法 =====

const toggleDropdown = () => {
  if (props.disabled) return
  isDropdownOpen.value = !isDropdownOpen.value
  emit('visibleChange', isDropdownOpen.value)
}

const selectOption = (option: DropdownOption) => {
  if (option.disabled) return
  emit('update:modelValue', option.value)
  emit('change', option)
  isDropdownOpen.value = false
  emit('visibleChange', false)
}

const isSelected = (option: DropdownOption) => option.value === props.modelValue

// ===== 点击外部关闭 =====

const handleClickOutside = (event: MouseEvent) => {
  const target = event.target as HTMLElement
  const buttonEl = buttonRef.value
  const dropdownEl = dropdownRef.value

  if (buttonEl && !buttonEl.contains(target) && dropdownEl && !dropdownEl.contains(target)) {
    if (isDropdownOpen.value) {
      isDropdownOpen.value = false
      emit('visibleChange', false)
    }
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
  <div class="ap-dropdown-button-wrapper" :style="[buttonStyle, rootStyle]">
    <!-- 触发按钮 -->
    <button
      ref="buttonRef"
      type="button"
      :class="buttonClass"
      :disabled="disabled"
      @click.stop="toggleDropdown"
    >
      <!-- 前缀图标 -->
      <span v-if="hasPrefixIcon" class="ap-dropdown-button__icon ap-dropdown-button__icon--prefix">
        <i v-if="isFontIcon" :class="['iconfont', prefixIcon]" />
        <img v-else :src="prefixIcon" alt="" />
      </span>

      <!-- 按钮文字 -->
      <span class="ap-dropdown-button__text">{{ displayText }}</span>

      <!-- 下拉箭头 -->
      <span class="ap-dropdown-button__icon ap-dropdown-button__icon--trigger">
        <i
          v-if="hasTriggerIcon && isFontIcon"
          :class="[
            'iconfont',
            triggerIcon,
            'ap-dropdown-button__arrow',
            { 'is-open': isDropdownOpen },
          ]"
        />
        <img
          v-else-if="hasTriggerIcon && !isFontIcon"
          :src="triggerIcon"
          alt=""
          class="ap-dropdown-button__arrow"
          :class="{ 'is-open': isDropdownOpen }"
        />
        <i
          v-else
          :class="[
            'iconfont',
            'icon-arrow-down',
            'ap-dropdown-button__arrow',
            { 'is-open': isDropdownOpen },
          ]"
        />
      </span>
    </button>

    <!-- 下拉菜单 -->
    <Transition
      enter-active-class="ap-dropdown-button__dropdown--enter-active"
      enter-from-class="ap-dropdown-button__dropdown--enter-from"
      enter-to-class="ap-dropdown-button__dropdown--enter-to"
      leave-active-class="ap-dropdown-button__dropdown--leave-active"
      leave-from-class="ap-dropdown-button__dropdown--leave-from"
      leave-to-class="ap-dropdown-button__dropdown--leave-to"
    >
      <div
        v-show="isDropdownOpen"
        ref="dropdownRef"
        class="ap-dropdown-button__dropdown"
        :style="dropdownStyle"
      >
        <div class="ap-dropdown-button__dropdown-inner">
          <template v-for="option in options" :key="option.value">
            <TooltipProvider v-if="showTooltip && option.tooltip">
              <Tooltip>
                <TooltipTrigger as-child>
                  <div
                    class="ap-dropdown-button__option"
                    :class="{
                      'is-selected': highlightSelected && isSelected(option),
                      'is-disabled': option.disabled,
                    }"
                    @click.stop="selectOption(option)"
                  >
                    <span class="ap-dropdown-button__option-text">
                      <slot name="option" :option="option" :selected="isSelected(option)">
                        {{ option.label }}
                      </slot>
                    </span>
                    <span
                      v-if="showCheckmark"
                      class="ap-dropdown-button__check"
                      :class="{ 'is-checked': isSelected(option) }"
                    >
                      <i class="iconfont icon-correct" />
                    </span>
                  </div>
                </TooltipTrigger>
                <TooltipContent side="left">
                  <p>{{ option.tooltip }}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <div
              v-else
              class="ap-dropdown-button__option"
              :class="{
                'is-selected': highlightSelected && isSelected(option),
                'is-disabled': option.disabled,
              }"
              @click.stop="selectOption(option)"
            >
              <span class="ap-dropdown-button__option-text">
                <slot name="option" :option="option" :selected="isSelected(option)">
                  {{ option.label }}
                </slot>
              </span>
              <span
                v-if="showCheckmark"
                class="ap-dropdown-button__check"
                :class="{ 'is-checked': isSelected(option) }"
              >
                <i class="iconfont icon-correct" />
              </span>
            </div>
          </template>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
/* ===== 基础样式 ===== */
.ap-dropdown-button-wrapper {
  position: relative;
  display: inline-block;
}

.ap-dropdown-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  background-color: #fff;
  border: 1px solid #e5e7eb;
  color: #1a1b1e;
  text-align: center;
  outline: none;
  transition: all 0.15s;
  user-select: none;
  font-weight: 500;
  font-family: inherit;
  position: relative;
}

.ap-dropdown-button:hover {
  color: var(--ap-dd-btn-hover-border, #1b5dfe);
  border-color: var(--ap-dd-btn-hover-border, #1b5dfe);
  background-color: var(--ap-dd-btn-hover-bg, #ebf4ff);
}

.ap-dropdown-button:active {
  color: var(--ap-dd-btn-active-border, #1548c8);
  border-color: var(--ap-dd-btn-active-border, #1548c8);
  background-color: var(--ap-dd-btn-active-bg, #ebf4ff);
}

.ap-dropdown-button.is-disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.ap-dropdown-button.is-open {
  border-color: var(--ap-dd-btn-hover-border, #1b5dfe);
}

/* ===== 尺寸 ===== */
.ap-dropdown-button--large {
  padding: 12px 24px;
  font-size: 14px;
  border-radius: 6px;
  height: 40px;
}

.ap-dropdown-button--default {
  padding: 8px 16px;
  font-size: 14px;
  border-radius: 6px;
  height: 32px;
}

.ap-dropdown-button--small {
  padding: 5px 11px;
  font-size: 12px;
  border-radius: 3px;
  height: 24px;
}

/* ===== 类型 ===== */
.ap-dropdown-button--primary:not(.is-plain) {
  background: var(--ap-dd-btn-bg);
  border-color: var(--ap-dd-btn-border);
  color: var(--ap-dd-btn-color, #fff);
}

.ap-dropdown-button--primary:not(.is-plain):hover,
.ap-dropdown-button--primary:not(.is-plain):active {
  background: var(--ap-dd-btn-hover-bg);
  border-color: var(--ap-dd-btn-hover-border);
  color: var(--ap-dd-btn-color, #fff);
}

.ap-dropdown-button--success:not(.is-plain),
.ap-dropdown-button--info:not(.is-plain),
.ap-dropdown-button--warning:not(.is-plain),
.ap-dropdown-button--danger:not(.is-plain) {
  background: var(--ap-dd-btn-bg);
  border-color: var(--ap-dd-btn-border);
  color: var(--ap-dd-btn-color, #fff);
}

.ap-dropdown-button--success:not(.is-plain):hover,
.ap-dropdown-button--info:not(.is-plain):hover,
.ap-dropdown-button--warning:not(.is-plain):hover,
.ap-dropdown-button--danger:not(.is-plain):hover {
  background: var(--ap-dd-btn-hover-bg);
  border-color: var(--ap-dd-btn-hover-border);
  color: var(--ap-dd-btn-color, #fff);
}

.ap-dropdown-button--success:not(.is-plain):active,
.ap-dropdown-button--info:not(.is-plain):active,
.ap-dropdown-button--warning:not(.is-plain):active,
.ap-dropdown-button--danger:not(.is-plain):active {
  background: var(--ap-dd-btn-active-bg);
  border-color: var(--ap-dd-btn-active-border);
  color: var(--ap-dd-btn-color, #fff);
}

/* ===== Plain ===== */
.ap-dropdown-button.is-plain {
  background-color: var(--ap-dd-btn-plain-bg, transparent);
  color: var(--ap-dd-btn-bg, #606266);
  border-color: var(--ap-dd-btn-border, #dcdfe6);
}

.ap-dropdown-button.is-plain:hover {
  background-color: var(--ap-dd-btn-plain-hover-bg, var(--ap-dd-btn-bg));
  border-color: var(--ap-dd-btn-plain-hover-bg, var(--ap-dd-btn-border));
  color: var(--ap-dd-btn-plain-hover-color, #fff);
}

/* ===== 图标 ===== */
.ap-dropdown-button__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.ap-dropdown-button__icon i,
.ap-dropdown-button__icon img {
  display: block;
  width: var(--ap-dd-icon-size, 14px);
  height: var(--ap-dd-icon-size, 14px);
}

.ap-dropdown-button__icon i {
  font-size: var(--ap-dd-icon-size, 14px);
  line-height: 1;
  color: inherit;
}

.ap-dropdown-button__icon img {
  object-fit: contain;
}

.ap-dropdown-button__icon--prefix {
  margin-right: 2px;
}

.ap-dropdown-button__icon--trigger {
  margin-left: 2px;
}

.ap-dropdown-button__arrow {
  width: 14px;
  height: 14px;
  transition: transform 0.2s;
  flex-shrink: 0;
}

.ap-dropdown-button__arrow.is-open {
  transform: rotate(180deg);
}

/* 尺寸联动 */
.ap-dropdown-button--large {
  --ap-dd-icon-size: 16px;
}

.ap-dropdown-button--default {
  --ap-dd-icon-size: 14px;
}

.ap-dropdown-button--small {
  --ap-dd-icon-size: 12px;
}

.ap-dropdown-button__text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ===== 下拉菜单 ===== */
.ap-dropdown-button__dropdown {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  z-index: 1000;
  min-width: 100%;
  background: var(--dd-bg);
  border: 1px solid var(--dd-border);
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.ap-dropdown-button__dropdown-inner {
  max-height: v-bind('`${props.dropdownMaxHeight}px`');
  overflow-y: auto;
  padding: 4px 0;
}

.ap-dropdown-button__dropdown-inner::-webkit-scrollbar {
  width: 4px;
}

.ap-dropdown-button__dropdown-inner::-webkit-scrollbar-track {
  background: transparent;
}

.ap-dropdown-button__dropdown-inner::-webkit-scrollbar-thumb {
  background: var(--dd-scroll-thumb);
  border-radius: 2px;
}

.ap-dropdown-button__dropdown-inner::-webkit-scrollbar-thumb:hover {
  background: var(--dd-scroll-thumb-hover);
}

/* ===== 选项 ===== */
.ap-dropdown-button__option {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  font-size: 13px;
  color: var(--dd-text);
  cursor: pointer;
  transition: all 0.15s;
  min-height: 32px;
}

.ap-dropdown-button__option:hover:not(.is-disabled) {
  background-color: var(--dd-hover-bg);
}

.ap-dropdown-button__option.is-selected {
  background-color: var(--dd-selected-bg);
  color: var(--dd-selected-color);
  font-weight: 500;
}

.ap-dropdown-button__option.is-disabled {
  color: var(--dd-text-secondary);
  cursor: not-allowed;
}

/* ===== 勾选图标 ===== */
.ap-dropdown-button__check {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  opacity: 0;
  color: var(--dd-selected-color);
}

.ap-dropdown-button__check.is-checked {
  opacity: 1;
}

.ap-dropdown-button__option.is-disabled .ap-dropdown-button__check {
  color: var(--dd-text-secondary);
}

.ap-dropdown-button__option-text {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ===== 动画 ===== */
.ap-dropdown-button__dropdown--enter-active,
.ap-dropdown-button__dropdown--leave-active {
  transition: all 0.2s ease;
}

.ap-dropdown-button__dropdown--enter-from,
.ap-dropdown-button__dropdown--leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
