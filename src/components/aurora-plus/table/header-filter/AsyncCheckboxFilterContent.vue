<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import AuroraButton from '@/components/aurora-plus/button/AuroraButton.vue'
import { normalizeAsyncFilterList } from './async-filter-normalizer'
import type { TableSelectFilterOption } from './CheckboxFilterContent.vue'

/**
 * 异步 Checkbox 选项数据结构
 * 注意：fetchFn 返回的数据不需要包含 checked 字段，选中状态由 useExecutionTableFilters 统一管理
 */
export interface AsyncCheckboxOption {
  id: string
  label: string
  customFilterValue?: string | null
}

export interface AsyncFilterConfig {
  /**
   * 异步获取选项的方法
   * 返回的选项数据只需包含 id 和 label，checked 状态由组件内部根据 value 计算
   */
  fetchFn: (keyword: string) => Promise<AsyncCheckboxOption[]>
  /** 搜索占位符 */
  placeholder?: string
  /** 防抖延迟（毫秒） */
  debounceMs?: number
  /** 最小触发搜索长度 */
  minKeywordLength?: number
  /** 最大展示选项数量（防止DOM过多卡顿） */
  maxDisplayCount?: number
  /**
   * 是否显示"更多选项"提示（默认 false）
   * 当搜索结果超过 maxDisplayCount 时，是否显示提示信息
   */
  showMoreOptionsTip?: boolean
  /**
   * 是否启用空选项（默认 false）
   * 启用后会在选项列表最顶部添加一个空选项，用于筛选该列为空的数据
   */
  enableEmptyOption?: boolean
  /** 空选项的标签（默认 '-'） */
  emptyOptionLabel?: string
  /** 空选项的标识（默认 '__EMPTY__'） */
  emptyOptionId?: string
}

interface Props {
  /**
   * 当前选中的选项（完整状态，包含 checked）
   * 由 useExecutionTableFilters 统一管理
   */
  value: TableSelectFilterOption[]
  config: AsyncFilterConfig
}

const props = withDefaults(defineProps<Props>(), {
  value: () => [],
})

const emit = defineEmits<{
  (e: 'change', selected: TableSelectFilterOption[]): void
}>()

// ========== 状态 ==========
const searchQuery = ref('')
// 从接口获取的原始选项数据（不含 checked）
const options = ref<AsyncCheckboxOption[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

// 最大展示数量限制（默认200，上限200）
const maxDisplayCount = computed(() => {
  const configMax = props.config.maxDisplayCount ?? 200
  return Math.min(configMax, 200) // 硬上限200，防止极端配置
})

// 是否显示"更多选项"提示
const showMoreOptionsTip = computed(() => {
  return props.config.showMoreOptionsTip ?? false
})

// 空选项配置
const isEmptyOptionEnabled = computed(() => props.config.enableEmptyOption ?? false)
const emptyOptionLabel = computed(() => props.config.emptyOptionLabel ?? '-')
const emptyOptionId = computed(() => props.config.emptyOptionId ?? '__EMPTY__')

// 合并当前选中的和加载的选项（带数量限制）
// 策略：采用方案A - 已选中项保持在原始搜索结果中的位置
const mergedOptions = computed((): TableSelectFilterOption[] => {
  const selectedMap = new Map(props.value.map((opt) => [opt.id, opt]))

  // 将接口选项转换为完整选项（添加 checked 状态），受数量限制
  // 已选中项如果在 maxDisplayCount 范围内，会保持原位置并标记为选中
  const limitedOptions = options.value.slice(0, maxDisplayCount.value).map((opt) => ({
    id: opt.id,
    label: opt.label,
    customFilterValue: opt.customFilterValue,
    checked: selectedMap.has(opt.id) ? selectedMap.get(opt.id)!.checked : false,
  }))

  // 如果启用了空选项，将其 prepend 到列表最顶部
  if (isEmptyOptionEnabled.value) {
    const emptyOpt: TableSelectFilterOption = {
      id: emptyOptionId.value,
      label: emptyOptionLabel.value,
      checked: selectedMap.has(emptyOptionId.value)
        ? selectedMap.get(emptyOptionId.value)!.checked
        : false,
      customFilterValue: null,
    }
    return [emptyOpt, ...limitedOptions]
  }

  return limitedOptions
})

// 是否有更多选项未展示
const hasMoreOptions = computed(() => {
  return options.value.length > maxDisplayCount.value
})

// 未展示的选项数量
const moreOptionsCount = computed(() => {
  return Math.max(0, options.value.length - maxDisplayCount.value)
})

// ========== 防抖请求 ==========
let debounceTimer: number | null = null
const DEFAULT_DEBOUNCE_MS = 300
const DEFAULT_MIN_KEYWORD_LENGTH = 1

const fetchOptions = async (keyword: string) => {
  const minLength = props.config.minKeywordLength ?? DEFAULT_MIN_KEYWORD_LENGTH
  const trimmedKeyword = keyword.trim()

  // 如果有关键词但长度不足，不触发请求
  if (trimmedKeyword && trimmedKeyword.length < minLength) {
    return
  }

  loading.value = true
  error.value = null

  try {
    // 关键词为空时也触发请求，显示默认数据
    const result = await props.config.fetchFn(trimmedKeyword)
    options.value = normalizeAsyncFilterList<AsyncCheckboxOption>(
      result,
      'AsyncCheckboxFilterContent.fetchFn'
    )
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载失败'
    console.error('[AsyncCheckboxFilter] 获取选项失败:', err)
  } finally {
    loading.value = false
  }
}

const debouncedFetch = (keyword: string) => {
  if (debounceTimer !== null) {
    clearTimeout(debounceTimer)
  }

  const delay = props.config.debounceMs ?? DEFAULT_DEBOUNCE_MS
  debounceTimer = window.setTimeout(() => {
    fetchOptions(keyword)
  }, delay)
}

// ========== 事件处理 ==========

/**
 * 切换单个选项的选中状态
 * 策略：
 * 1. 如果选项已在 value 中，移除它（取消选中）
 * 2. 如果选项不在 value 中，添加到 value（选中）
 * 3. 保持其他已选中项不变
 */
const toggleOption = (option: TableSelectFilterOption) => {
  const selectedMap = new Map(props.value.map((opt) => [opt.id, opt]))
  const isSelected = selectedMap.has(option.id)

  if (isSelected) {
    // 取消选中：从 value 中移除
    const updated = props.value.filter((opt) => opt.id !== option.id)
    emit('change', updated)
  } else {
    // 选中：添加到 value
    const updated = [...props.value, { ...option, checked: true }]
    emit('change', updated)
  }
}

/**
 * 清空所有选中项
 */
const toggleAll = () => {
  emit('change', [])
}

/**
 * 全选所有可见选项（包括空选项）
 */
const selectAll = () => {
  const mergedIds = new Set(mergedOptions.value.map((opt) => opt.id))
  const existingOthers = props.value.filter((opt) => !mergedIds.has(opt.id))
  // 全选时选中所有可见选项（包括空选项）
  const updated = [
    ...existingOthers,
    ...mergedOptions.value.map((opt) => ({ ...opt, checked: true })),
  ]
  emit('change', updated)
}

// ========== 监听 ==========
watch(
  () => searchQuery.value,
  (newVal) => {
    debouncedFetch(newVal)
  }
)

// ========== 生命周期 ==========
onMounted(() => {
  // 组件挂载时自动触发一次请求（关键词为空，显示默认数据）
  fetchOptions('')
})

onUnmounted(() => {
  if (debounceTimer !== null) {
    clearTimeout(debounceTimer)
  }
})
</script>

<template>
  <div class="async-checkbox-filter-content">
    <!-- 搜索输入框 -->
    <div class="px-4 pt-3">
      <div class="flex items-center gap-2 border-b border-[#E0E3EB] pb-1">
        <i class="iconfont icon-search text-sm text-gray-400 flex-shrink-0" />
        <input
          v-model="searchQuery"
          type="text"
          :placeholder="config.placeholder || '请输入搜索内容'"
          class="flex-1 bg-transparent text-[12px] text-[#1A1B1E] placeholder-[#898B8F] placeholder:text-[12px] outline-none py-1"
        />
      </div>
    </div>

    <!-- 选项列表 -->
    <div class="max-h-[280px] overflow-y-auto">
      <!-- 加载状态 -->
      <div v-if="loading" class="px-4 py-4 text-center text-[#898B8F] text-[12px]">加载中...</div>

      <!-- 错误状态 -->
      <div v-else-if="error" class="px-4 py-4 text-center text-[#ff4d4f] text-[12px]">
        {{ error }}
      </div>

      <!-- 空状态 -->
      <div
        v-else-if="mergedOptions.length === 0"
        class="px-4 py-4 text-center text-[#898B8F] text-[12px]"
      >
        暂无匹配选项
      </div>

      <template v-else>
        <!-- 普通选项 -->
        <div
          v-for="option in mergedOptions"
          :key="option.id"
          @click="toggleOption(option)"
          class="flex items-center gap-2 px-4 py-[6px] cursor-pointer transition-colors hover:bg-[#F3F8FF]"
        >
          <input
            type="checkbox"
            tabindex="-1"
            :checked="option.checked"
            class="checkbox-custom"
            readonly
          />

          <span
            class="text-[12px] pt-[2px] select-none"
            :class="option.id === emptyOptionId ? 'text-[#898B8F]' : 'text-[#1A1B1E]'"
          >
            {{ option.label }}
          </span>
        </div>

        <!-- 更多选项提示（仅在配置 showMoreOptionsTip: true 时显示，默认不显示） -->
        <div
          v-if="showMoreOptionsTip && hasMoreOptions"
          class="px-4 py-2 text-center text-[11px] text-[#898B8F] border-t border-[#E0E3EB] mt-1"
        >
          还有 {{ moreOptionsCount }} 个选项未展示，请缩小搜索范围
        </div>
      </template>
    </div>

    <!-- 底部操作栏 -->
    <div
      class="h-[40px] px-4 py-2 flex items-center justify-center gap-3 border-t border-[#E0E3EB]"
    >
      <AuroraButton
        type="primary"
        size="small"
        class="!w-[62px] !h-[24px] !rounded-[4px] !text-[12px] !px-0 !py-0"
        @click="selectAll"
      >
        全选
      </AuroraButton>
      <AuroraButton
        plain
        size="small"
        class="!w-[62px] !h-[24px] !rounded-[4px] !text-[12px] !px-0 !py-0"
        @click="toggleAll"
      >
        清空
      </AuroraButton>
    </div>
  </div>
</template>

<style scoped>
/* 复用 CheckboxFilterContent.vue 的样式 */
.checkbox-custom {
  margin: 0;
  appearance: none;
  -webkit-appearance: none;
  width: 16px;
  height: 16px;
  border: 2px solid #c3c6cd;
  border-radius: 4px;
  background-color: #fff;
  cursor: pointer;
  position: relative;
  transition: all 0.2s;
  flex-shrink: 0;
  vertical-align: middle;
}

.checkbox-custom:hover {
  border-color: #1b5dfe;
}

.checkbox-custom:checked {
  background-color: #1b5dfe;
  border-color: #1b5dfe;
}

.checkbox-custom:checked::after {
  content: '';
  position: absolute;
  left: 3px;
  top: 0px;
  width: 6px;
  height: 9px;
  border: solid white;
  border-width: 0 1.5px 1.5px 0;
  transform: rotate(45deg);
}

.checkbox-custom:indeterminate {
  background-color: #1b5dfe;
  border-color: #1b5dfe;
}

.checkbox-custom:indeterminate::after {
  content: '';
  position: absolute;
  left: 3px;
  top: 5px;
  width: 6px;
  height: 1.5px;
  background-color: white;
}

.overflow-y-auto {
  scrollbar-width: thin;
  scrollbar-color: #e0e3eb transparent;
}

.overflow-y-auto:hover {
  scrollbar-color: #cfd3dc transparent;
}
</style>
