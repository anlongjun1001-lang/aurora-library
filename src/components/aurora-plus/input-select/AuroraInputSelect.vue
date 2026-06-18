<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useLibraryThemeStore } from '@/stores/library-theme'
import { getThemeColorMap } from '@/styles/theme-colors'
import type { InputSelectProps, InputSelectEmits, InputSelectOption } from './types'

const props = withDefaults(defineProps<InputSelectProps>(), {
  modelValue: '',
  options: () => [],
  placeholder: '请选择或输入...',
  disabled: false,
  filterable: true,
  clearable: true,
  dropdownMaxHeight: 240,
  width: '100%',
  appendToBody: false,
})

const emit = defineEmits<InputSelectEmits>()

const themeStore = useLibraryThemeStore()
const currentColors = computed(() => getThemeColorMap(themeStore.theme))

const inputValue = ref(props.modelValue)
const selectedOptionLabel = ref('')
const isDropdownOpen = ref(false)
const activeIndex = ref(-1)
const isFocused = ref(false)
const dropdownRef = ref<HTMLDivElement>()
const isSelecting = ref(false)
const isUserInput = ref(false)
const inputRef = ref<HTMLInputElement>()
const containerRef = ref<HTMLDivElement>()
const dropdownPosition = ref({ left: 0, top: 0, width: 0 })

// 主题样式
const themeStyle = computed(() => {
  const c = currentColors.value
  return {
    '--ap-input-focus-border': c.primary?.main || '#1B5DFE',
    '--ap-input-focus-shadow': c.primary?.main ? `${c.primary.main}33` : 'rgba(27,93,254,0.2)',
    '--ap-input-active-bg': c.primary?.light || '#F3F8FF',
    '--ap-input-active-text': c.primary?.main || '#1B5DFE',
    '--ap-input-border': '#CFD3DC',
    '--ap-input-placeholder': '#C1C4C8',
    '--ap-input-text': '#1A1B1E',
    '--ap-input-disabled-bg': '#F5F5F5',
    '--ap-input-icon': '#86909C',
    '--ap-dropdown-border': '#CFD3DC',
    '--ap-dropdown-bg': '#FFFFFF',
    '--ap-dropdown-shadow': '0 4px 12px rgba(0,0,0,0.1)',
    '--ap-empty-text': '#86909C',
  }
})

const filteredOptions = computed(() => {
  if (!props.filterable || !inputValue.value) {
    return props.options
  }
  const query = String(inputValue.value).toLowerCase().trim()
  return props.options.filter((option) => option.label.toLowerCase().includes(query))
})

const hasOptions = computed(() => filteredOptions.value.length > 0)

const showClear = computed(() => {
  return props.clearable && inputValue.value && !props.disabled
})

const dropdownStyle = computed(() => {
  const baseStyle = { ...themeStyle.value, maxHeight: `${props.dropdownMaxHeight}px` }
  if (!props.appendToBody) return baseStyle

  return {
    ...baseStyle,
    position: 'fixed' as const,
    left: `${dropdownPosition.value.left}px`,
    top: `${dropdownPosition.value.top}px`,
    width: `${dropdownPosition.value.width}px`,
    zIndex: 9999,
  }
})

const updateDropdownPosition = () => {
  if (!props.appendToBody || !containerRef.value) return
  const rect = containerRef.value.getBoundingClientRect()
  dropdownPosition.value = {
    left: rect.left,
    top: rect.bottom + 4,
    width: rect.width,
  }
}

const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  inputValue.value = target.value
  isUserInput.value = true
  emit('update:modelValue', inputValue.value)
  emit('input', inputValue.value)
  updateDropdownPosition()
  isDropdownOpen.value = true
  activeIndex.value = -1
  nextTick(updateDropdownPosition)
  setTimeout(() => {
    isUserInput.value = false
  }, 0)
}

const handleFocus = () => {
  isFocused.value = true
  updateDropdownPosition()
  isDropdownOpen.value = true
  activeIndex.value = -1
  nextTick(updateDropdownPosition)
  emit('focus')
}

const handleBlur = () => {
  isFocused.value = false
  setTimeout(() => {
    isDropdownOpen.value = false
    activeIndex.value = -1
  }, 200)
}

const selectOption = (option: InputSelectOption) => {
  isSelecting.value = true
  inputValue.value = option.label
  selectedOptionLabel.value = option.label
  emit('update:modelValue', option.value)
  emit('change', option)
  isDropdownOpen.value = false
  activeIndex.value = -1
  setTimeout(() => {
    isSelecting.value = false
  }, 100)
}

const clearInput = () => {
  inputValue.value = ''
  selectedOptionLabel.value = ''
  emit('update:modelValue', '')
  emit('clear')
  emit('input', '')
  nextTick(() => {
    inputRef.value?.focus()
  })
}

const toggleDropdown = () => {
  if (props.disabled) return
  isDropdownOpen.value = !isDropdownOpen.value
  if (isDropdownOpen.value) {
    updateDropdownPosition()
    nextTick(() => {
      updateDropdownPosition()
      inputRef.value?.focus()
    })
  }
}

const handleKeyDown = (event: KeyboardEvent) => {
  if (!isDropdownOpen.value) {
    if (event.key === 'ArrowDown' || event.key === 'Enter') {
      updateDropdownPosition()
      isDropdownOpen.value = true
      event.preventDefault()
    }
    return
  }

  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      if (hasOptions.value) {
        activeIndex.value = (activeIndex.value + 1) % filteredOptions.value.length
      }
      break
    case 'ArrowUp':
      event.preventDefault()
      if (hasOptions.value) {
        activeIndex.value =
          (activeIndex.value - 1 + filteredOptions.value.length) % filteredOptions.value.length
      }
      break
    case 'Enter':
      event.preventDefault()
      if (activeIndex.value >= 0 && hasOptions.value) {
        const selectedOption = filteredOptions.value[activeIndex.value]
        if (selectedOption) {
          selectOption(selectedOption)
        }
      }
      break
    case 'Escape':
      isDropdownOpen.value = false
      activeIndex.value = -1
      break
  }
}

const highlightMatch = (text: string, query: string) => {
  if (!query) return text
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
  return text.replace(regex, '<span class="ap-input-select__highlight">$1</span>')
}

watch(
  () => props.modelValue,
  (newVal) => {
    if (isSelecting.value) return
    if (isUserInput.value) return
    if (!newVal) {
      inputValue.value = ''
      selectedOptionLabel.value = ''
      return
    }
    if (typeof newVal === 'number' || (typeof newVal === 'string' && !isNaN(Number(newVal)))) {
      const option = props.options.find((opt) => opt.value === newVal)
      if (option) {
        inputValue.value = option.label
        selectedOptionLabel.value = option.label
      } else {
        inputValue.value = String(newVal)
      }
    } else {
      inputValue.value = String(newVal)
    }
  }
)

watch(
  () => props.options,
  (newOptions) => {
    activeIndex.value = -1
    if (props.modelValue) {
      const option = newOptions.find((opt) => opt.value === props.modelValue)
      if (option) {
        inputValue.value = option.label
        selectedOptionLabel.value = option.label
      }
    }
  },
  { deep: true }
)

watch(isDropdownOpen, (open) => {
  if (open) nextTick(updateDropdownPosition)
})

const handleWindowResize = () => {
  if (isDropdownOpen.value) updateDropdownPosition()
}

onMounted(() => {
  window.addEventListener('resize', handleWindowResize)
  window.addEventListener('scroll', handleWindowResize, true)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleWindowResize)
  window.removeEventListener('scroll', handleWindowResize, true)
})

if (props.modelValue && props.options.length > 0) {
  const option = props.options.find((opt) => opt.value === props.modelValue)
  if (option) {
    inputValue.value = option.label
    selectedOptionLabel.value = option.label
  }
}

defineExpose({
  focus: () => inputRef.value?.focus(),
  blur: () => inputRef.value?.blur(),
  clear: clearInput,
})
</script>

<template>
  <div ref="containerRef" class="ap-input-select" :style="{ width: props.width, ...themeStyle }">
    <!-- Input Container -->
    <div
      class="ap-input-select__container"
      :class="{
        'is-focused': isFocused || isDropdownOpen,
        'is-disabled': props.disabled,
      }"
    >
      <input
        ref="inputRef"
        v-model="inputValue"
        type="text"
        :disabled="props.disabled"
        :placeholder="props.placeholder"
        class="ap-input-select__input"
        @input="handleInput"
        @focus="handleFocus"
        @blur="handleBlur"
        @keydown="handleKeyDown"
      />

      <!-- Clear Button -->
      <button
        v-if="showClear"
        type="button"
        class="ap-input-select__clear"
        @mousedown.prevent
        @click.stop="clearInput"
      >
        <i class="iconfont icon-close"></i>
      </button>

      <!-- Dropdown Arrow -->
      <button
        type="button"
        :disabled="props.disabled"
        class="ap-input-select__arrow"
        :class="{ 'is-open': isDropdownOpen }"
        @mousedown.prevent
        @click.stop="toggleDropdown"
      >
        <i class="iconfont icon-arrow-down"></i>
      </button>
    </div>

    <!-- Dropdown -->
    <Teleport v-if="props.appendToBody" to="body">
      <div
        v-show="isDropdownOpen"
        ref="dropdownRef"
        class="ap-input-select__dropdown"
        :style="dropdownStyle"
        @mousedown.stop
        @click.stop
      >
        <div
          class="ap-input-select__dropdown-inner"
          :style="{ maxHeight: `${props.dropdownMaxHeight - 2}px` }"
        >
          <template v-if="hasOptions">
            <div
              v-for="(option, index) in filteredOptions"
              :key="option.value"
              class="ap-input-select__option"
              :class="{
                'is-active': index === activeIndex,
                'is-disabled': option.disabled,
              }"
              @mouseenter="activeIndex = index"
              @mousedown.prevent
              @click="selectOption(option)"
            >
              <span v-html="highlightMatch(option.label, String(inputValue ?? ''))" />
            </div>
          </template>

          <!-- Empty State -->
          <div v-else class="ap-input-select__empty">暂无匹配选项</div>
        </div>
      </div>
    </Teleport>

    <Transition
      v-else
      enter-active-class="ap-input-select__transition--enter-active"
      enter-from-class="ap-input-select__transition--enter-from"
      enter-to-class="ap-input-select__transition--enter-to"
      leave-active-class="ap-input-select__transition--leave-active"
      leave-from-class="ap-input-select__transition--leave-from"
      leave-to-class="ap-input-select__transition--leave-to"
    >
      <div
        v-show="isDropdownOpen"
        ref="dropdownRef"
        class="ap-input-select__dropdown"
        :style="dropdownStyle"
        @mousedown.stop
        @click.stop
      >
        <div
          class="ap-input-select__dropdown-inner"
          :style="{ maxHeight: `${props.dropdownMaxHeight - 2}px` }"
        >
          <template v-if="hasOptions">
            <div
              v-for="(option, index) in filteredOptions"
              :key="option.value"
              class="ap-input-select__option"
              :class="{
                'is-active': index === activeIndex,
                'is-disabled': option.disabled,
              }"
              @mouseenter="activeIndex = index"
              @mousedown.prevent
              @click="selectOption(option)"
            >
              <span v-html="highlightMatch(option.label, String(inputValue ?? ''))" />
            </div>
          </template>

          <!-- Empty State -->
          <div v-else class="ap-input-select__empty">暂无匹配选项</div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.ap-input-select {
  position: relative;
  display: inline-block;
}

.ap-input-select__container {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  height: 32px;
  border-radius: 6px;
  border: 1px solid var(--ap-input-border);
  background-color: #fff;
  padding: 0 8px;
  transition: all 0.2s;
}

.ap-input-select__container.is-focused {
  border-color: var(--ap-input-focus-border);
  box-shadow: 0 0 0 2px var(--ap-input-focus-shadow);
}

.ap-input-select__container.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background-color: var(--ap-input-disabled-bg);
}

.ap-input-select__input {
  flex: 1;
  min-width: 0;
  height: 100%;
  background: transparent;
  border: none;
  outline: none;
  font-size: 12px;
  color: var(--ap-input-text);
  padding: 0;
}

.ap-input-select__input::placeholder {
  color: var(--ap-input-placeholder);
}

.ap-input-select__clear,
.ap-input-select__arrow {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  margin-left: 4px;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
  color: var(--ap-input-icon);
  border-radius: 4px;
  transition: all 0.15s;
}

.ap-input-select__clear:hover,
.ap-input-select__arrow:hover {
  background-color: var(--ap-input-active-bg);
  color: var(--ap-input-active-text);
}

.ap-input-select__clear i,
.ap-input-select__arrow i {
  font-size: 14px;
  transition: transform 0.2s;
}

.ap-input-select__arrow.is-open i {
  transform: rotate(180deg);
}

.ap-input-select__dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  z-index: 50;
  width: 100%;
  margin-top: 4px;
  border-radius: 6px;
  border: 1px solid var(--ap-dropdown-border);
  background-color: var(--ap-dropdown-bg);
  box-shadow: var(--ap-dropdown-shadow);
  overflow: hidden;
}

.ap-input-select__dropdown-inner {
  overflow-y: auto;
}

.ap-input-select__option {
  padding: 8px 12px;
  font-size: 12px;
  cursor: pointer;
  color: var(--ap-input-text);
  transition: all 0.15s;
}

.ap-input-select__option:hover {
  background-color: var(--ap-input-active-bg);
  color: var(--ap-input-active-text);
}

.ap-input-select__option.is-active {
  background-color: var(--ap-input-active-bg);
  color: var(--ap-input-active-text);
}

.ap-input-select__option.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.ap-input-select__empty {
  padding: 16px 12px;
  text-align: center;
  font-size: 12px;
  color: var(--ap-empty-text);
}

/* Highlight text in options */
:deep(.ap-input-select__highlight) {
  color: var(--ap-input-active-text);
}

/* Scrollbar styling */
.ap-input-select__dropdown-inner::-webkit-scrollbar {
  width: 4px;
}

.ap-input-select__dropdown-inner::-webkit-scrollbar-track {
  background: transparent;
}

.ap-input-select__dropdown-inner::-webkit-scrollbar-thumb {
  background: var(--ap-input-border);
  border-radius: 2px;
}

.ap-input-select__dropdown-inner::-webkit-scrollbar-thumb:hover {
  background: var(--ap-input-icon);
}

/* Transition animations */
.ap-input-select__transition--enter-active {
  transition: all 0.2s ease-out;
}

.ap-input-select__transition--enter-from {
  opacity: 0;
  transform: translateY(-4px) scale(0.98);
}

.ap-input-select__transition--enter-to {
  opacity: 1;
  transform: translateY(0) scale(1);
}

.ap-input-select__transition--leave-active {
  transition: all 0.15s ease-in;
}

.ap-input-select__transition--leave-from {
  opacity: 1;
  transform: translateY(0) scale(1);
}

.ap-input-select__transition--leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.98);
}
</style>
