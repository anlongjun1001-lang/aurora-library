<script setup lang="ts">
import { computed, ref } from 'vue'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

import HeaderTwoLineEllipsisSpan from './HeaderTwoLineEllipsisSpan.vue'
import HeaderTwoLineEllipsisWithUnitSpan from './HeaderTwoLineEllipsisWithUnitSpan.vue'

/**
 * 排序状态类型
 */
export interface SortState {
  field: string | null
  desc: boolean | null
}

/**
 * 组件Props
 */
interface Props {
  // 基础属性
  /** 字段标识，用于排序状态判断 */
  field: string
  /** 标题文本 */
  title: string
  /** 可选：单位 */
  unit?: string
  /** 对齐方式 */
  align?: 'left' | 'center' | 'right'

  // 排序配置
  /** 是否启用排序，默认为false */
  sortable?: boolean
  /** 当前排序状态 */
  sortState?: SortState | null
  /** 排序变更回调 */
  onSortChange?: (field: string | null, desc: boolean | null) => void

  // 筛选配置
  /** 是否启用筛选，默认为false */
  filterable?: boolean
  /** 当前是否有筛选值 */
  hasFilterValue?: boolean
  /** 弹窗打开状态（支持 v-model） */
  modelValue?: boolean

  // 样式配置
  /** 自定义类名 */
  className?: string
  /** 弹框宽度 */
  popoverWidth?: string
  /** 是否允许内容溢出 */
  overflowVisible?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  align: 'left',
  sortable: false,
  filterable: false,
  hasFilterValue: false,
  className: '',
  popoverWidth: '200px',
  overflowVisible: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'filterClose'): void
}>()

// 内部备用状态（当外部未传入 modelValue 时使用）
const internalFilterOpen = ref(false)

// 统一的状态访问 - 支持 v-model 和内部状态
const isFilterOpen = computed({
  get: () => props.modelValue ?? internalFilterOpen.value,
  set: (val) => {
    const wasOpen = props.modelValue ?? internalFilterOpen.value
    emit('update:modelValue', val)
    internalFilterOpen.value = val
    if (wasOpen && !val) {
      emit('filterClose')
    }
  },
})

// 计算当前列的排序状态
const currentSort = computed(() => {
  if (!props.sortable || !props.sortState) return null
  if (props.sortState.field !== props.field) return null
  return props.sortState.desc
})

// 是否正在排序
const isSorting = computed(() => currentSort.value !== null)

// 筛选图标类名
const filterIconClass = computed(() => {
  return props.hasFilterValue ? 'text-blue-500' : 'text-gray-400'
})

// 容器样式
const containerStyle = computed(() => {
  const justifyContent =
    props.align === 'right' ? 'flex-end' : props.align === 'center' ? 'center' : 'flex-start'
  return {
    display: 'flex',
    alignItems: 'center',
    justifyContent,
    gap: '0px',
    cursor: props.sortable ? 'pointer' : 'default',
    userSelect: 'none' as const,
    width: '100%',
    height: '100%',
  }
})

// 右对齐时的特殊布局
const isRightAligned = computed(() => props.align === 'right')

// hover 状态追踪
const isHovering = ref(false)

// 筛选图标是否应该显示
const shouldShowFilterIcon = computed(() => {
  return props.hasFilterValue || isFilterOpen.value || isHovering.value
})

// PopoverContent 类名
const popoverContentClass = computed(() => {
  return ['p-0 bg-white rounded-[6px]', props.overflowVisible ? '' : 'overflow-hidden'].join(' ')
})

// PopoverContent 样式
const popoverContentStyle = computed(() => {
  return {
    width: props.popoverWidth,
    boxShadow: '0px 4px 12px 0px rgba(0,68,160,0.16)',
  }
})

// 处理排序点击
const handleSortClick = () => {
  if (!props.sortable || !props.onSortChange) return

  // 排序状态循环: null -> desc -> asc -> null
  const currentDesc = currentSort.value
  let newField: string | null = props.field
  let newDesc: boolean | null = true

  if (currentDesc === null) {
    // 未排序 -> 降序
    newDesc = true
  } else if (currentDesc === true) {
    // 降序 -> 升序
    newDesc = false
  } else {
    // 升序 -> 取消排序
    newField = null
    newDesc = null
  }

  props.onSortChange(newField, newDesc)
}

// 处理筛选图标点击（阻止冒泡）
const handleFilterClick = (e: Event) => {
  e.stopPropagation()
  isFilterOpen.value = true
}

// 关闭筛选弹窗
const closeFilter = () => {
  isFilterOpen.value = false
}

// 处理外部交互（如点击日历）
const handleInteractOutside = (e: Event) => {
  // 忽略对日期日历的点击，不关闭筛选弹框
  const target = e.target as HTMLElement
  if (target?.closest('.calendar-floating, .calendar-floating-wrapper')) {
    e.preventDefault()
  }
}
</script>

<template>
  <div
    :class="['sort-filter-header', className]"
    :style="containerStyle"
    @click="handleSortClick"
    @mouseenter="isHovering = true"
    @mouseleave="isHovering = false"
  >
    <!-- 右对齐布局: [筛选] [排序] [标题] -->
    <template v-if="isRightAligned">
      <!-- 筛选图标（右对齐时在最左侧） -->
      <Popover v-if="filterable && shouldShowFilterIcon" v-model:open="isFilterOpen">
        <PopoverTrigger as-child>
          <div class="filter-icon-wrapper" @click="handleFilterClick" @mousedown.stop>
            <i
              class="iconfont icon-funnel text-xs"
              :class="[{ 'filter-active': hasFilterValue || isFilterOpen }, filterIconClass]"
            />
          </div>
        </PopoverTrigger>
        <PopoverContent
          :class="popoverContentClass"
          :style="popoverContentStyle"
          align="center"
          side="bottom"
          @interact-outside="handleInteractOutside"
        >
          <slot name="filter-content" :close="closeFilter" :field="field" />
        </PopoverContent>
      </Popover>

      <!-- 排序图标（仅排序时显示） -->
      <div v-if="isSorting" class="sort-icon-wrapper sort-active">
        <i
          class="iconfont text-xs"
          :class="currentSort ? 'icon-table-sort-desc' : 'icon-table-sort-asc'"
        />
      </div>

      <!-- 标题 -->
      <div class="title-wrapper" :class="{ 'text-right': isRightAligned }">
        <div class="flex items-center gap-1" :class="{ 'justify-end': isRightAligned }">
          <HeaderTwoLineEllipsisWithUnitSpan v-if="unit" :text="title" :unit="unit" />
          <HeaderTwoLineEllipsisSpan v-else :text="title" />
          <!-- 标题额外内容插槽 -->
          <slot name="title-extra" />
        </div>
      </div>
    </template>

    <!-- 左对齐/中对齐布局: [标题] [排序] [筛选] -->
    <template v-else>
      <!-- 标题 -->
      <div class="title-wrapper" :class="{ 'text-center': props.align === 'center' }">
        <div
          class="flex items-center gap-1"
          :class="{ 'justify-center': props.align === 'center' }"
        >
          <HeaderTwoLineEllipsisWithUnitSpan v-if="unit" :text="title" :unit="unit" />
          <HeaderTwoLineEllipsisSpan v-else :text="title" />
          <!-- 标题额外内容插槽 -->
          <slot name="title-extra" />
        </div>
      </div>

      <!-- 排序图标（仅排序时显示） -->
      <div v-if="isSorting" class="sort-icon-wrapper sort-active">
        <i
          class="iconfont text-xs"
          :class="currentSort ? 'icon-table-sort-desc' : 'icon-table-sort-asc'"
        />
      </div>

      <!-- 筛选图标 -->
      <Popover v-if="filterable && shouldShowFilterIcon" v-model:open="isFilterOpen">
        <PopoverTrigger as-child>
          <div class="filter-icon-wrapper" @click="handleFilterClick" @mousedown.stop>
            <i
              class="iconfont icon-funnel text-xs"
              :class="[{ 'filter-active': hasFilterValue || isFilterOpen }, filterIconClass]"
            />
          </div>
        </PopoverTrigger>
        <PopoverContent
          :class="popoverContentClass"
          :style="popoverContentStyle"
          align="center"
          side="bottom"
          @interact-outside="handleInteractOutside"
        >
          <slot name="filter-content" :close="closeFilter" :field="field" />
        </PopoverContent>
      </Popover>
    </template>
  </div>
</template>

<style scoped>
.sort-filter-header {
  /* 基础样式通过内联样式控制 */
  padding: 12px 8px;
}

/* 标题容器 */
.title-wrapper {
  flex: 1;
  min-width: 0;
  overflow: hidden;
}

/* 排序图标容器 */
.sort-icon-wrapper {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sort-icon-wrapper.sort-active {
  color: #1b5dfe;
}

/* 筛选图标容器 */
.filter-icon-wrapper {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.filter-icon {
  width: 16px;
  height: 16px;
  opacity: 0.8;
}

.filter-icon.filter-active {
  opacity: 1;
}
</style>
