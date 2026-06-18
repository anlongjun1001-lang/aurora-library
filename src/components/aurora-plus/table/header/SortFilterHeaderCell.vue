<script setup lang="ts">
import { computed, ref, watch, type Component } from 'vue'
import { FlexRender } from '@tanstack/vue-table'
import type { Header } from '@tanstack/vue-table'
import SortFilterTableHeader, { type SortState } from './components/SortFilterTableHeader.vue'
import CheckboxFilterContent, {
  type TableSelectFilterOption,
} from '../header-filter/CheckboxFilterContent.vue'
import TextInputFilterContent from '../header-filter/TextInputFilterContent.vue'
import InputRangeFilterContent from '../header-filter/InputRangeFilterContent.vue'
import AsyncCheckboxFilterContent, {
  type AsyncFilterConfig,
} from '../header-filter/AsyncCheckboxFilterContent.vue'
import {
  AuroraDateRangePicker,
  type DateRangeValue,
} from '@/components/aurora-plus/date-range-picker'
import type { RangeValue } from '../range-input'

/**
 * 拖拽状态类型
 */
export interface DragState {
  draggedColumnId: string
  isDragging: boolean
  dropTargetId: string
  isResizing: boolean
  insertPosition: 'left' | 'right'
}

/**
 * 筛选值统一类型
 */
export type FilterValue =
  | TableSelectFilterOption[] // checkbox
  | string // textinput
  | RangeValue // inputRange
  | DateRangeValue // dateRange
  | any // custom

/**
 * 筛选组件配置接口
 */
export interface FilterComponentConfig<T = FilterValue> {
  /** 组件本身 */
  component: Component
  /** 默认 Props */
  defaultProps?: Record<string, unknown>
  /** 判断是否有过滤值 */
  hasValue: (value: T) => boolean
  /** 默认值工厂函数 */
  getDefaultValue: () => T
}

/**
 * 列配置中的筛选元数据
 */
export interface FilterMeta {
  /** 是否启用筛选 */
  filterable: boolean
  /** 筛选类型 */
  filterType: FilterType
  /** 对应 Hook 中的字段名（默认同 accessor 字段） */
  filterColumn?: string
  /** 自定义筛选组件（当 filterType === 'custom' 时使用） */
  filterComponent?: string
  /** 传递给筛选组件的额外配置 */
  filterConfig?: Record<string, unknown>
  /** 异步筛选配置（当 filterType === 'asyncCheckbox' 时使用） */
  asyncFilterConfig?: AsyncFilterConfig
}

/**
 * 筛选类型标识
 */
export type FilterType =
  | 'checkbox'
  | 'textinput'
  | 'inputRange'
  | 'textSearch'
  | 'dateRange'
  | 'numberRange'
  | 'asyncCheckbox'
  | 'custom'

/**
 * 组件 Props 接口
 */
interface Props {
  // === 继承自 AuroraTableHeaderCell ===
  /** 表头对象 */
  header: Header<any, any>
  /** 拖拽状态 */
  dragState?: DragState
  /** 是否可拖拽 */
  draggable?: boolean
  /** 是否可调整宽度 */
  resizable?: boolean
  /** 自定义类名 */
  customClass?: string

  // === 新增：筛选排序相关 ===
  /** 是否启用筛选 */
  filterable?: boolean
  /** 是否启用排序 */
  sortable?: boolean
  /** 筛选类型 */
  filterType?: FilterType | string
  /** 筛选元数据 */
  filterMeta?: FilterMeta
  /** 筛选值 */
  filterValue?: FilterValue
  /** 排序状态 */
  sortState?: SortState | null
  /** 筛选弹窗打开状态 */
  filterOpenState?: boolean
  /** 自定义插槽名 */
  customSlot?: string
  /** 文本输入筛选的占位符 */
  textInputPlaceholder?: string
}

const props = withDefaults(defineProps<Props>(), {
  draggable: true,
  resizable: true,
  filterable: false,
  sortable: false,
  filterOpenState: false,
})

const emit = defineEmits<{
  // 继承自 AuroraTableHeaderCell 的事件
  dragstart: [event: DragEvent, columnId: string]
  dragover: [event: DragEvent]
  dragenter: [event: DragEvent]
  dragleave: [event: DragEvent]
  drop: [event: DragEvent, columnId: string]
  dragend: [event: DragEvent]
  resizestart: [
    event: MouseEvent | TouchEvent,
    resizeHandler?: (event: MouseEvent | TouchEvent) => void,
  ]

  // 新增：筛选排序事件
  filterChange: [value: FilterValue]
  sortChange: [field: string | null, desc: boolean | null]
  'update:filterOpen': [value: boolean]
}>()

// ==================== 计算属性 ====================

// 对齐方式计算：meta.align > meta.alignRight > 默认左对齐
const alignClass = computed(() => {
  const meta = props.header.column.columnDef.meta as any

  if (meta?.align) {
    return `text-${meta.align}`
  }
  if (meta?.alignRight) {
    return 'text-right'
  }
  return 'text-left'
})

// 对齐方式字符串值
const alignValue = computed(() => {
  const meta = props.header.column.columnDef.meta as any

  if (meta?.align) {
    return meta.align as 'left' | 'center' | 'right'
  }
  if (meta?.alignRight) {
    return 'right'
  }
  return 'left'
})

// 拖拽状态计算 — 使用 header.column.id 保证分组表头下与 leaf column id 一致
const columnId = computed(() => props.header.column.id as string)

const isDragging = computed(() => {
  return props.dragState?.draggedColumnId === columnId.value && props.dragState?.isDragging
})

const isDragOverLeft = computed(() => {
  return (
    props.dragState?.dropTargetId === columnId.value && props.dragState?.insertPosition === 'left'
  )
})

const isDragOverRight = computed(() => {
  return (
    props.dragState?.dropTargetId === columnId.value && props.dragState?.insertPosition === 'right'
  )
})

// 字段标识
const fieldId = computed(() => String(props.header.column.id))

// 标题和单位
const title = computed(() => {
  const meta = props.header.column.columnDef.meta as any
  return meta?.title || String(props.header.column.columnDef.header)
})

const unit = computed(() => {
  const meta = props.header.column.columnDef.meta as any
  return meta?.unit
})

// 筛选弹窗状态
const isFilterOpen = computed({
  get: () => props.filterOpenState,
  set: (val) => emit('update:filterOpen', val),
})

// 是否有筛选值
const hasFilterValue = computed(() => {
  if (!props.filterValue) return false

  // Checkbox 类型
  if (props.filterType === 'checkbox' && Array.isArray(props.filterValue)) {
    return (props.filterValue as TableSelectFilterOption[]).some((opt) => opt.checked)
  }

  // inputRange 类型
  if (props.filterType === 'inputRange') {
    const rangeValue = props.filterValue as RangeValue
    return rangeValue.min !== null || rangeValue.max !== null
  }

  // dateRange 类型
  if (props.filterType === 'dateRange') {
    const dateRangeValue = props.filterValue as DateRangeValue
    return dateRangeValue.start !== null || dateRangeValue.end !== null
  }

  // 其他类型：简单判断是否非空
  if (typeof props.filterValue === 'string') {
    return props.filterValue.trim() !== ''
  }

  if (Array.isArray(props.filterValue)) {
    return props.filterValue.some((v) => v !== null && v !== undefined)
  }

  return props.filterValue !== null && props.filterValue !== undefined
})

// 是否应该渲染 SortFilterTableHeader
const shouldRenderSortFilter = computed(() => {
  return props.sortable || props.filterable
})

// 自定义插槽名
const customSlotName = computed(() => {
  if (props.customSlot) return props.customSlot
  if (props.filterType === 'custom') return `filter-${fieldId.value}`
  return `filter-${fieldId.value}`
})

// 判断是否使用自定义插槽
const useCustomSlot = computed(() => {
  return props.customSlot || props.filterType === 'custom'
})

// ==================== 事件处理 ====================

// 拖拽事件 — 使用 header.column.id 保证分组表头下与 leaf column id 一致
const handleDragStart = (event: DragEvent) => {
  emit('dragstart', event, columnId.value)
}

const handleDragOver = (event: DragEvent) => {
  emit('dragover', event)
}

const handleDragEnter = (event: DragEvent) => {
  emit('dragenter', event)
}

const handleDragLeave = (event: DragEvent) => {
  emit('dragleave', event)
}

const handleDrop = (event: DragEvent) => {
  emit('drop', event, columnId.value)
}

const handleDragEnd = (event: DragEvent) => {
  emit('dragend', event)
}

// 调整宽度事件
const handleResizeStart = (event: MouseEvent | TouchEvent) => {
  // 获取 TanStack 的 resize handler 并通过事件 emit 给父组件
  // 父组件可通过 useAdjacentColumnResize 实现基于权重的相邻列宽调整
  const resizeHandler = props.header.getResizeHandler()
  emit('resizestart', event, resizeHandler)
}

// 排序事件
const handleSortChange = (field: string | null, desc: boolean | null) => {
  emit('sortChange', field, desc)
}

// 待提交的筛选值（用于 inputRange / dateRange 等需要在关闭时提交的类型）
const pendingFilterValue = ref<FilterValue | null>(null)

// 处理筛选内容变更（来自各筛选子组件）
const handleFilterContentChange = (value: FilterValue) => {
  if (props.filterType === 'inputRange' || props.filterType === 'dateRange') {
    // 范围类型：延迟到弹框关闭时提交
    pendingFilterValue.value = value
  } else {
    // 其他类型（checkbox / textinput / asyncCheckbox）：实时提交
    emit('filterChange', value)
  }
}

// 提交待处理的筛选值
const commitPendingFilter = () => {
  if (pendingFilterValue.value !== null) {
    emit('filterChange', pendingFilterValue.value)
    pendingFilterValue.value = null
  }
}

// 监听弹框开关：打开时重置，关闭时提交
// 监听 isFilterOpen（computed）本身，确保捕获所有关闭事件
watch(isFilterOpen, (newVal, oldVal) => {
  if (oldVal === false && newVal === true) {
    // 弹框打开：重置待提交值
    pendingFilterValue.value = null
  } else if (oldVal === true && newVal === false) {
    // 弹框关闭：提交待处理的筛选值
    commitPendingFilter()
  }
})
</script>

<template>
  <th
    :id="header.column.id"
    :class="[
      'aurora-table-header-cell',
      'table-header',
      'draggable-header',
      alignClass,
      {
        dragging: isDragging,
        'drag-over-left': isDragOverLeft,
        'drag-over-right': isDragOverRight,
      },
      customClass,
    ]"
    :style="{ width: `${header.getSize()}px` }"
    :draggable="draggable && !dragState?.isResizing"
    @dragstart="handleDragStart"
    @dragover="handleDragOver"
    @dragenter="handleDragEnter"
    @dragleave="handleDragLeave"
    @drop="handleDrop"
    @dragend="handleDragEnd"
  >
    <div class="header-content">
      <!-- 使用 SortFilterTableHeader 渲染排序/筛选表头 -->
      <SortFilterTableHeader
        v-if="shouldRenderSortFilter"
        :field="fieldId"
        :title="title"
        :unit="unit"
        :align="alignValue"
        :sortable="sortable"
        :sort-state="sortState"
        :on-sort-change="handleSortChange"
        :filterable="filterable"
        :has-filter-value="hasFilterValue"
        :popover-width="filterType === 'dateRange' ? '280px' : '200px'"
        :overflow-visible="true"
        v-model="isFilterOpen"
        @filter-close="commitPendingFilter"
      >
        <!-- 筛选内容插槽 -->
        <template #filter-content="{ close }">
          <!-- 策略1：使用注册表组件（推荐用于通用筛选） -->
          <template v-if="filterType === 'checkbox' && !useCustomSlot">
            <CheckboxFilterContent
              :options="(filterValue as TableSelectFilterOption[]) || []"
              @change="handleFilterContentChange"
            />
          </template>

          <!-- textinput 类型筛选 -->
          <template v-else-if="filterType === 'textinput' && !useCustomSlot">
            <TextInputFilterContent
              :value="(filterValue as string) || ''"
              :placeholder="textInputPlaceholder"
              @change="handleFilterContentChange"
            />
          </template>

          <!-- inputRange 类型筛选 -->
          <template v-else-if="filterType === 'inputRange' && !useCustomSlot">
            <InputRangeFilterContent
              :value="
                (pendingFilterValue as RangeValue) ||
                (filterValue as RangeValue) || { min: null, max: null }
              "
              :precision="(header.column.columnDef.meta as any)?.precision || 0"
              @pending-change="handleFilterContentChange"
              @change="handleFilterContentChange"
            />
          </template>

          <!-- asyncCheckbox 类型筛选 -->
          <template v-else-if="filterType === 'asyncCheckbox' && !useCustomSlot">
            <AsyncCheckboxFilterContent
              :value="(filterValue as TableSelectFilterOption[]) || []"
              :config="(header.column.columnDef.meta as any)?.asyncFilterConfig"
              @change="handleFilterContentChange"
            />
          </template>

          <!-- dateRange 类型筛选 -->
          <template v-else-if="filterType === 'dateRange' && !useCustomSlot">
            <AuroraDateRangePicker
              :value="
                (pendingFilterValue as DateRangeValue) ||
                (filterValue as DateRangeValue) || { start: null, end: null }
              "
              :dateFormat="
                (header.column.columnDef.meta as any)?.dateFormat || 'YYYY-MM-DD HH:mm:ss'
              "
              @change="handleFilterContentChange"
            />
          </template>

          <!-- 策略2：使用具名插槽（用于特殊业务场景） -->
          <slot
            v-else-if="useCustomSlot"
            :name="customSlotName"
            :close="close"
            :value="filterValue"
            :on-change="handleFilterContentChange"
            :field="fieldId"
          />

          <!-- 策略3：默认 fallback -->
          <div v-else class="p-4 text-center text-[#898B8F] text-[13px]">
            未知的筛选类型: {{ filterType }}
          </div>
        </template>

        <!-- 标题额外内容插槽 -->
        <template #title-extra>
          <slot name="title-extra" :header="header" />
        </template>
      </SortFilterTableHeader>

      <!-- 普通表头渲染 -->
      <template v-else>
        <slot name="content" :header="header">
          <FlexRender :render="header.column.columnDef.header" :props="header.getContext()" />
        </slot>

        <slot name="icon" :header="header" />
      </template>
    </div>

    <!-- 调整宽度手柄 -->
    <div
      v-if="resizable && header.column.getCanResize()"
      :class="['resize-handle', { 'resize-handle-active': header.column.getIsResizing() }]"
      @mousedown="handleResizeStart"
      @touchstart="handleResizeStart"
    />
  </th>
</template>

<style scoped>
.aurora-table-header-cell {
  color: #1a1b1e;
  font-weight: normal;
  font-size: 12px;
  height: 48px;
  padding: 4px 0;
  text-align: left;
  position: relative;
  user-select: none;
  display: flex;
  flex-shrink: 0;
  box-sizing: border-box;
  transition: all 0.2s ease;
}

.aurora-table-header-cell:hover {
  background: #e2e4e7;
}

.aurora-table-header-cell:hover .resize-handle {
  width: 4px !important;
}

.aurora-table-header-cell.dragging {
  cursor: grab;
  background-color: #f0f0f0;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.aurora-table-header-cell.drag-over-left::before {
  content: '';
  position: absolute;
  z-index: 1;
  top: 0;
  border-radius: 4px;
  left: -4px;
  width: 8px;
  height: 100%;
  background-color: #007acc;
  opacity: 1;
}

.aurora-table-header-cell.drag-over-right::before {
  content: '';
  position: absolute;
  z-index: 1;
  border-radius: 4px;
  top: 0;
  right: -4px;
  width: 8px;
  height: 100%;
  background-color: #007acc;
  opacity: 1;
}

.header-content {
  display: flex;
  align-items: center;
  width: 100%;
}

.resize-handle {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 2px;
  background: #fff;
  cursor: col-resize;
  transition: background-color 0.2s;
  user-select: none;
  touch-action: none;
}

.aurora-table-header-cell:last-child .resize-handle {
  width: 0px;
}

.resize-handle:hover {
  width: 4px;
  background: #007acc !important;
}

.resize-handle.resize-handle-active {
  width: 4px;
  background: #007acc !important;
  opacity: 0.8;
}

/* 对齐样式 */
.aurora-table-header-cell.text-left {
  text-align: left;
}

.aurora-table-header-cell.text-left .header-content {
  justify-content: flex-start;
}

.aurora-table-header-cell.text-center {
  text-align: center;
}

.aurora-table-header-cell.text-center .header-content {
  justify-content: center;
}

.aurora-table-header-cell.text-right {
  text-align: right;
}

.aurora-table-header-cell.text-right .header-content {
  justify-content: flex-end;
}
</style>
