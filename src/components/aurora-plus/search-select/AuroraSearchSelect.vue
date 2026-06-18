<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { cn } from '@/lib/utils'
import type { SearchSelectProps, SearchSelectEmits, SelectedOption, SearchOption } from './types'

const props = withDefaults(defineProps<SearchSelectProps>(), {
  modelValue: () => [],
  placeholder: '请输入搜索内容...',
  triggerChar: '@',
  searchFields: () => ['name', 'label', 'value'],
  maxSelected: Infinity,
  dropdownMinWidth: 200,
  maxContentWidth: 150,
  mode: 'trigger',
})

const emit = defineEmits<SearchSelectEmits>()

// --- Core State ---
const inputValue = ref('')
const isDropdownOpen = ref(false)
const activeIndex = ref(-1)
const isFocused = ref(false)
const searchContent = ref('')
const searchAfterTrigger = ref('')

// --- Refs ---
const inputRef = ref<HTMLInputElement>()
const containerRef = ref<HTMLDivElement>()
const tagRefs = ref<HTMLDivElement[]>([])

// --- Dropdown Position State ---
const dropdownLeft = ref(0)

// --- Collapse/Truncate State ---
const visibleCountWhenCollapsed = ref<number>(Infinity)
const isCalculatingCollapse = ref(false)

// --- Computed Properties ---
const selectedOptions = computed<SelectedOption[]>({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

const hasSelectedOptions = computed(() => selectedOptions.value.length > 0)
const isTriggered = computed(() => {
  if (props.mode === 'auto') {
    return inputValue.value.length >= 1
  }
  return inputValue.value.includes(props.triggerChar)
})

const displayedOptions = computed(() => {
  if (isFocused.value || isCalculatingCollapse.value) {
    return selectedOptions.value
  }
  return selectedOptions.value.slice(0, visibleCountWhenCollapsed.value)
})

const hiddenOptionsCount = computed(() => {
  if (isFocused.value || isCalculatingCollapse.value) {
    return 0
  }
  return selectedOptions.value.length - visibleCountWhenCollapsed.value
})

const filteredOptions = computed(() => {
  if (!isTriggered.value) return []
  return props.options.filter((option) => {
    const isSelected = selectedOptions.value.some((selected) => selected.value === option.value)
    return !isSelected
  })
})

// --- Methods ---

const updateDropdownPosition = () => {
  if (!inputRef.value || !containerRef.value) return
  const input = inputRef.value
  const selectionStart = input.selectionStart || 0
  const textBeforeCaret = input.value.substring(0, selectionStart)

  const span = document.createElement('span')
  const style = window.getComputedStyle(input)
  span.style.cssText = `font: ${style.font}; letter-spacing: ${style.letterSpacing}; visibility: hidden; white-space: pre; position: absolute;`
  span.textContent = textBeforeCaret
  document.body.appendChild(span)
  const textWidth = span.offsetWidth
  document.body.removeChild(span)

  const inputLeft = input.offsetLeft
  let left = inputLeft + textWidth

  const containerRect = containerRef.value.getBoundingClientRect()
  const minWidth =
    typeof props.dropdownMinWidth === 'number'
      ? props.dropdownMinWidth
      : parseInt(String(props.dropdownMinWidth))
  const padding = 10

  if (containerRect.left + left + minWidth > window.innerWidth - padding) {
    left = Math.max(0, window.innerWidth - containerRect.left - minWidth - padding)
  }
  dropdownLeft.value = left
}

const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  inputValue.value = target.value

  if (props.mode === 'auto') {
    if (inputValue.value.length >= 1) {
      searchContent.value = inputValue.value
      searchAfterTrigger.value = ''
      if (!isDropdownOpen.value) {
        updateDropdownPosition()
      }
      isDropdownOpen.value = true
      activeIndex.value = -1
      emit('search', inputValue.value)
    } else {
      isDropdownOpen.value = false
      searchContent.value = ''
      searchAfterTrigger.value = ''
    }
  } else {
    if (inputValue.value.includes(props.triggerChar)) {
      const parts = inputValue.value.split(props.triggerChar)
      searchContent.value = (parts[0] ?? '').trim()
      searchAfterTrigger.value = parts.slice(1).join(props.triggerChar).trim()

      if (!isDropdownOpen.value) {
        updateDropdownPosition()
      }
      isDropdownOpen.value = true
      activeIndex.value = -1
      emit('search', searchAfterTrigger.value)
    } else {
      if (!hasSelectedOptions.value && props.defaultField) {
        searchContent.value = inputValue.value
        searchAfterTrigger.value = ''
        isDropdownOpen.value = false
        emit('search', inputValue.value)
      } else {
        isDropdownOpen.value = false
        searchContent.value = ''
        searchAfterTrigger.value = ''
      }
    }
  }
}

const handleKeyDown = (event: KeyboardEvent) => {
  if (event.key === 'Backspace' && inputValue.value === '' && hasSelectedOptions.value) {
    const lastOption = selectedOptions.value[selectedOptions.value.length - 1]
    if (lastOption) removeOption(lastOption)
  } else if (event.key === 'Enter') {
    if (isDropdownOpen.value && activeIndex.value >= 0) {
      event.preventDefault()
      const option = filteredOptions.value[activeIndex.value]
      if (option) selectOption(option)
    } else if (!hasSelectedOptions.value && props.defaultField && inputValue.value) {
      event.preventDefault()
      selectOption(props.defaultField)
    }
  } else if (event.key === 'Escape') {
    isDropdownOpen.value = false
  } else if (event.key === 'ArrowDown') {
    event.preventDefault()
    if (filteredOptions.value.length > 0) {
      activeIndex.value = (activeIndex.value + 1) % filteredOptions.value.length
      if (!isDropdownOpen.value) updateDropdownPosition()
      isDropdownOpen.value = true
    }
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    if (filteredOptions.value.length > 0) {
      activeIndex.value =
        (activeIndex.value - 1 + filteredOptions.value.length) % filteredOptions.value.length
    }
  }
}

const selectOption = (option: SearchOption) => {
  if (selectedOptions.value.length >= props.maxSelected) return
  const newSelected = [
    ...selectedOptions.value,
    {
      value: option.value,
      label: `${option.label}: ${searchContent.value}`,
      searchField: option.label,
      searchContent: searchContent.value,
    },
  ]
  selectedOptions.value = newSelected
  emit('change', newSelected)

  inputValue.value = ''
  searchContent.value = ''
  isDropdownOpen.value = false
  activeIndex.value = -1
  nextTick(() => inputRef.value?.focus())
}

const removeOption = (option: SelectedOption) => {
  const newSelected = selectedOptions.value.filter((item) => item.value !== option.value)
  selectedOptions.value = newSelected
  emit('change', newSelected)
}

const clearAll = () => {
  selectedOptions.value = []
  emit('change', [])
  inputValue.value = ''
  isDropdownOpen.value = false
  activeIndex.value = -1
}

const open = () => {
  isFocused.value = true
  if (props.mode === 'auto') {
    if (inputValue.value.length < 1) {
      inputValue.value = ' '
    }
    searchContent.value = inputValue.value
    searchAfterTrigger.value = ''
  } else {
    if (!inputValue.value.includes(props.triggerChar)) {
      inputValue.value = props.triggerChar
    }
    searchContent.value = ''
    searchAfterTrigger.value = props.triggerChar
  }
  if (!isDropdownOpen.value) {
    updateDropdownPosition()
  }
  isDropdownOpen.value = true
  activeIndex.value = -1
}

const focusAndOpen = () => {
  inputRef.value?.focus()
  nextTick(() => open())
}

const handleContainerClick = () => {
  if (props.disabled) return
  isFocused.value = true
  nextTick(() => {
    inputRef.value?.focus()
  })
}

const handleFocus = () => {
  isFocused.value = true
  if (isTriggered.value) {
    if (!isDropdownOpen.value) updateDropdownPosition()
    isDropdownOpen.value = true
  }
}

const handleBlur = () => {
  isFocused.value = false
  setTimeout(() => {
    isDropdownOpen.value = false
    activeIndex.value = -1
    inputValue.value = ''
  }, 200)
}

const calculateVisibleCount = async () => {
  if (isFocused.value || selectedOptions.value.length === 0) {
    visibleCountWhenCollapsed.value = Infinity
    return
  }

  isCalculatingCollapse.value = true
  await nextTick()

  const refs = tagRefs.value
  if (!refs || refs.length === 0) {
    isCalculatingCollapse.value = false
    return
  }

  const firstTag = refs[0]
  if (!firstTag) {
    isCalculatingCollapse.value = false
    return
  }
  const firstTagTop = firstTag.offsetTop
  let count = refs.length

  for (let i = 1; i < refs.length; i++) {
    const currentTag = refs[i]
    if (currentTag && currentTag.offsetTop > firstTagTop) {
      count = i
      break
    }
  }

  // If count < total, it means truncation is occurring.
  // Reduce count by 1 to Ensure space for '...'.
  if (count < refs.length && count > 0) {
    visibleCountWhenCollapsed.value = count - 1
  } else {
    visibleCountWhenCollapsed.value = count
  }

  isCalculatingCollapse.value = false
}

watch(isFocused, (focused) => {
  if (!focused) {
    calculateVisibleCount()
  }
})
watch(
  selectedOptions,
  () => {
    if (!isFocused.value) {
      calculateVisibleCount()
    }
  },
  { deep: true, flush: 'post' }
)

defineExpose({
  focus: () => inputRef.value?.focus(),
  clear: clearAll,
  open,
  focusAndOpen,
})
</script>

<template>
  <div :class="cn('relative h-8', props.className)">
    <div
      ref="containerRef"
      :class="
        cn(
          'absolute top-0 left-0 w-full z-10 flex flex-wrap items-center gap-1 min-h-[32px] px-2 py-[3px] rounded-[6px] bg-white border border-[#CFD3DC] text-sm cursor-text transition-all',
          isFocused ? 'shadow-[0_0_0_2px_rgba(27,93,254,0.2)] border-[#1B5DFE]' : '',
          !isFocused && !isCalculatingCollapse ? 'max-h-[32px] overflow-hidden' : '',
          props.disabled && 'opacity-50 cursor-not-allowed',
          isDropdownOpen ? 'z-50' : ''
        )
      "
      @click="handleContainerClick"
    >
      <i
        class="iconfont icon-search w-4 h-4 mr-0.5 shrink-0 select-none pointer-events-none opacity-50 text-sm leading-4"
      />
      <div
        v-for="(option, index) in displayedOptions"
        :key="option.value"
        :ref="(el) => (tagRefs[index] = el as HTMLDivElement)"
        class="inline-flex items-center h-[22px] bg-[#EBF2FF] text-muted-foreground text-xs shrink-0 border border-transparent hover:border-blue-100 transition-colors rounded-[4px] pl-[6px]"
        @mousedown.stop.prevent
      >
        <span class="text-[#676768] whitespace-nowrap">{{ option.searchField }}：</span>
        <span
          class="text-[#1A1B1E] truncate"
          :style="{
            maxWidth:
              typeof props.maxContentWidth === 'number'
                ? `${props.maxContentWidth}px`
                : props.maxContentWidth,
          }"
          :title="option.searchContent"
          @mousedown.stop.prevent
        >
          {{ option.searchContent }}
        </span>
        <button
          type="button"
          :disabled="props.disabled"
          class="mx-[4px] h-[16px] w-[16px] flex items-center justify-center cursor-pointer group"
          @mousedown.stop.prevent
          @click.stop="removeOption(option)"
        >
          <i
            class="iconfont icon-close text-xs opacity-60 group-hover:opacity-100 transition-opacity"
          />
        </button>
      </div>

      <div
        v-if="hiddenOptionsCount > 0"
        class="inline-flex items-center h-6 px-2 bg-[#F3F8FF] text-muted-foreground rounded-[4px] text-xs shrink-0 select-none"
      >
        ...
      </div>

      <input
        v-show="isFocused || !hasSelectedOptions"
        ref="inputRef"
        v-model="inputValue"
        :disabled="props.disabled"
        :placeholder="selectedOptions.length === 0 ? props.placeholder : ''"
        class="flex-1 min-w-[8rem] outline-none bg-transparent text-xs h-6"
        @input="handleInput"
        @keydown="handleKeyDown"
        @focus="handleFocus"
        @blur="handleBlur"
      />

      <div class="flex items-center gap-1 ml-auto shrink-0">
        <button
          v-if="hasSelectedOptions"
          type="button"
          :disabled="props.disabled"
          class="h-4 w-4 rounded-full hover:bg-muted-foreground/20 transition-colors flex items-center justify-center"
          @mousedown.stop.prevent
          @click.stop="clearAll"
        >
          <i class="iconfont icon-close text-xs" />
        </button>
      </div>

      <!-- Dropdown -->
      <div
        v-if="isDropdownOpen && filteredOptions.length > 0"
        class="absolute top-full z-50 mt-1 max-h-60 overflow-auto rounded-[6px] border bg-white text-popover-foreground shadow-[0_4px_10px_0_rgba(0,0,0,0.1)]"
        :style="{
          left: `${dropdownLeft}px`,
          minWidth:
            typeof props.dropdownMinWidth === 'number'
              ? `${props.dropdownMinWidth}px`
              : props.dropdownMinWidth,
        }"
        @mousedown.prevent
      >
        <div class="p-1">
          <div
            v-for="(option, index) in filteredOptions"
            :key="option.value"
            :class="
              cn(
                'relative flex w-full cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors',
                index === activeIndex
                  ? 'bg-[#F3F8FF] text-accent-foreground'
                  : 'hover:bg-[#F3F8FF] hover:text-accent-foreground'
              )
            "
            @click="selectOption(option)"
          >
            {{ option.label }}
          </div>
        </div>
      </div>

      <div
        v-else-if="
          isDropdownOpen &&
          filteredOptions.length === 0 &&
          (props.mode === 'auto' ? inputValue : searchAfterTrigger)
        "
        class="absolute top-full z-50 mt-1 rounded-md border bg-popover text-popover-foreground shadow-md"
        :style="{
          left: `${dropdownLeft}px`,
          minWidth:
            typeof props.dropdownMinWidth === 'number'
              ? `${props.dropdownMinWidth}px`
              : props.dropdownMinWidth,
        }"
      >
        <div class="p-3 text-center text-sm text-muted-foreground">未找到匹配的选项</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
input {
  min-width: 8rem;
}

input:focus {
  outline: none;
  box-shadow: none;
}
</style>
