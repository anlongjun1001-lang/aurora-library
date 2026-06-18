<template>
  <div
    ref="rootContainer"
    class="aurora-data-table"
    :class="[props.className, { 'show-bottom-border': props.showBottomBorder }]"
    :style="tableContainerStyle"
  >
    <!-- 工具栏 -->
    <div v-if="props.showToolbar" class="table-toolbar">
      <AuroraButton
        circle
        plain
        prefix-icon="icon-refresh"
        icon-type="font"
        title="刷新表格"
        @click="handleRefresh"
      />
      <AuroraButton
        circle
        plain
        prefix-icon="icon-authorize"
        icon-type="font"
        title="表格设置"
        @click="handleColumnSettings"
      />
    </div>

    <!-- 固定表头 -->
    <div
      class="table-header-container"
      :class="props.headerClassName"
      :style="{ paddingRight: `${scrollbarWidth}px` }"
    >
      <table class="data-table">
        <thead>
          <!-- 分组表头模式：多层 thead -->
          <template v-if="props.enableHeaderGroups">
            <tr
              v-for="(headerGroup, groupIndex) in headerGroups"
              :key="headerGroup.id"
              :class="[
                'table-header-row',
                { 'header-group-last-row': isLastHeaderGroupRow(groupIndex) },
              ]"
            >
              <!-- 非末行：selection/expand 占位 -->
              <th
                v-if="props.showRowSelection && !isLastHeaderGroupRow(groupIndex)"
                class="selection-column"
                :style="{ width: `${SELECTION_COLUMN_WIDTH}px` }"
              ></th>
              <th
                v-if="props.showRowExpand && !isLastHeaderGroupRow(groupIndex)"
                class="expand-column"
                :style="{ width: `${SELECTION_COLUMN_WIDTH}px` }"
              ></th>
              <!-- 末行：selection/expand 正常渲染 -->
              <th
                v-if="props.showRowSelection && isLastHeaderGroupRow(groupIndex)"
                class="selection-column"
                :style="{ width: `${SELECTION_COLUMN_WIDTH}px` }"
              >
                <input
                  type="checkbox"
                  class="checkbox-custom"
                  :checked="table.getIsAllRowsSelected()"
                  :indeterminate="table.getIsSomeRowsSelected()"
                  @change="table.toggleAllRowsSelected()"
                />
              </th>
              <th
                v-if="props.showRowExpand && isLastHeaderGroupRow(groupIndex)"
                class="expand-column"
                :style="{ width: `${SELECTION_COLUMN_WIDTH}px` }"
              ></th>

              <template v-for="header in headerGroup.headers" :key="header.id">
                <!-- 分组级表头：简单渲染标题 + 背景 class -->
                <th
                  v-if="isGroupHeader(header)"
                  class="aurora-table-header-cell group-header-cell"
                  :class="(header.column.columnDef.meta as any)?.groupHeaderClassName"
                  :style="{ width: `${getGroupHeaderWidth(header)}px` }"
                >
                  <FlexRender
                    :render="header.column.columnDef.header"
                    :props="header.getContext()"
                  />
                </th>
                <!-- 叶子级表头：完整 SortFilterHeaderCell -->
                <SortFilterHeaderCell
                  v-else
                  :header="header"
                  :drag-state="dragState"
                  :draggable="props.enableColumnDrag"
                  :resizable="canResizeHeader(header)"
                  :sortable="(header.column.columnDef.meta as any)?.sortable ?? true"
                  :filterable="(header.column.columnDef.meta as any)?.filterable ?? false"
                  :filter-type="(header.column.columnDef.meta as any)?.filterType"
                  :filter-value="getFilterState(header)"
                  :sort-state="sortState"
                  :filter-open-state="getFilterOpenState(header)"
                  @filter-change="handleFilterChange(header, $event)"
                  @sort-change="handleSortChange"
                  @update:filter-open="handleFilterOpenChange(header, $event)"
                  @dragstart="handleDragStart"
                  @dragover="handleDragOver"
                  @dragenter="handleDragEnter"
                  @dragleave="handleDragLeave"
                  @drop="handleDrop"
                  @dragend="handleDragEnd"
                  @resizestart="handleHeaderResizeStart(header, $event)"
                >
                  <template #title-extra>
                    <slot name="header-extra" :header="header" />
                  </template>
                </SortFilterHeaderCell>
              </template>
            </tr>
          </template>

          <!-- 扁平表头模式（默认）：单行 thead -->
          <tr v-else class="table-header-row">
            <!-- 选择列 -->
            <th
              v-if="props.showRowSelection"
              class="selection-column"
              :style="{ width: `${SELECTION_COLUMN_WIDTH}px` }"
            >
              <input
                type="checkbox"
                class="checkbox-custom"
                :checked="table.getIsAllRowsSelected()"
                :indeterminate="table.getIsSomeRowsSelected()"
                @change="table.toggleAllRowsSelected()"
              />
            </th>

            <!-- 展开列 -->
            <th
              v-if="props.showRowExpand"
              class="expand-column"
              :style="{ width: `${SELECTION_COLUMN_WIDTH}px` }"
            ></th>

            <!-- 数据列 -->
            <SortFilterHeaderCell
              v-for="header in table.getFlatHeaders()"
              :key="header.id"
              :header="header"
              :drag-state="dragState"
              :draggable="props.enableColumnDrag"
              :resizable="canResizeHeader(header)"
              :sortable="(header.column.columnDef.meta as any)?.sortable ?? true"
              :filterable="(header.column.columnDef.meta as any)?.filterable ?? false"
              :filter-type="(header.column.columnDef.meta as any)?.filterType"
              :filter-value="getFilterState(header)"
              :sort-state="sortState"
              :filter-open-state="getFilterOpenState(header)"
              @filter-change="handleFilterChange(header, $event)"
              @sort-change="handleSortChange"
              @update:filter-open="handleFilterOpenChange(header, $event)"
              @dragstart="handleDragStart"
              @dragover="handleDragOver"
              @dragenter="handleDragEnter"
              @dragleave="handleDragLeave"
              @drop="handleDrop"
              @dragend="handleDragEnd"
              @resizestart="handleHeaderResizeStart(header, $event)"
            >
              <template #title-extra>
                <slot name="header-extra" :header="header" />
              </template>
            </SortFilterHeaderCell>
          </tr>
        </thead>
      </table>
    </div>

    <!-- 可滚动表体 -->
    <div
      ref="tableBodyContainerRef"
      class="table-body-container"
      :class="props.bodyClassName"
      @scroll="handleScroll"
    >
      <!-- 虚拟滚动容器 -->
      <div :style="virtualContainerStyle">
        <table class="data-table">
          <tbody>
            <template v-for="item in virtualRowItems" :key="item.rowId">
              <!-- 数据行 -->
              <tr
                :style="item.rowStyle"
                :class="[
                  'virtual-row',
                  props.rowClassName,
                  typeof props.rowClassName === 'function'
                    ? props.rowClassName(item.rowData, item.index)
                    : '',
                  {
                    'row-selected': item.isSelected,
                    'row-expanded': item.isExpanded,
                    'row-highlighted': item.isHighlighted,
                  },
                ]"
                @click="handleRowClick(item.rowData, item.index, $event)"
                @contextmenu.prevent="handleRowRightClick(item.rowData, item.index, $event)"
              >
                <!-- 选择列 -->
                <td
                  v-if="props.showRowSelection"
                  class="selection-column"
                  :style="{ width: `${SELECTION_COLUMN_WIDTH}px` }"
                  @click.stop="handleSelectionCellClick(item.rowData, item.index)"
                >
                  <input
                    class="checkbox-custom"
                    type="checkbox"
                    :checked="isRowSelected(item.rowId)"
                    :disabled="!item.rowId || !item.row?.getCanSelect()"
                    @change="handleRowSelectionChange(item.rowData, item.index)"
                    @click.stop
                  />
                </td>

                <!-- 展开列 -->
                <td
                  v-if="props.showRowExpand"
                  class="expand-column"
                  :style="{ width: `${SELECTION_COLUMN_WIDTH}px` }"
                  @click.stop="toggleExpandRow(item.rowId, item.rowData)"
                >
                  <button class="expand-button" type="button">
                    <i :class="['iconfont', item.isExpanded ? 'icon-arrow-d' : 'icon-arrow-r']"></i>
                  </button>
                </td>

                <!-- 数据列 -->
                <td
                  v-for="cell in item.row?.getVisibleCells() || []"
                  :key="cell.id"
                  :class="[
                    'table-cell',
                    props.cellClassName,
                    {
                      'text-right': (cell.column.columnDef.meta as any)?.alignRight,
                      'cell-editing': isCellEditing(item.rowId, cell.column.id),
                    },
                  ]"
                  :style="{ width: `${cell.column.getSize()}px` }"
                >
                  <div
                    v-if="isCellEditable(cell)"
                    class="editable-cell-wrapper"
                    :class="{
                      editing: isCellEditing(item.rowId, cell.column.id),
                    }"
                  >
                    <template v-if="!isCellEditing(item.rowId, cell.column.id)">
                      <button
                        class="editable-cell-value"
                        type="button"
                        @click="
                          startCellEdit(
                            item.rowId,
                            item.rowData,
                            cell.column.id,
                            cell.getValue(),
                            getCellEditConfig(cell)
                          )
                        "
                      >
                        <slot
                          :name="`cell-${cell.column.id}`"
                          :row="item.rowData"
                          :value="cell.getValue()"
                          :cell="cell"
                        >
                          <FlexRender
                            :render="cell.column.columnDef.cell"
                            :props="cell.getContext()"
                          />
                        </slot>
                      </button>
                      <i class="iconfont icon-edit editable-cell-icon"></i>
                    </template>

                    <EditableCellEditor
                      v-else
                      :edit-type="getCellEditType(cell)"
                      :model-value="editingValue"
                      :options="getCellEditConfig(cell)?.editOptions"
                      :placeholder="getCellEditConfig(cell)?.placeholder"
                      :date-format="getCellEditConfig(cell)?.dateFormat"
                      @confirm="
                        (newValue: unknown) =>
                          finishCellEdit(
                            item.index,
                            item.rowData,
                            cell.column.id,
                            cell.getValue(),
                            getCellEditType(cell),
                            newValue
                          )
                      "
                      @cancel="cancelCellEdit"
                    />
                  </div>
                  <slot
                    v-else
                    :name="`cell-${cell.column.id}`"
                    :row="item.rowData"
                    :value="cell.getValue()"
                    :cell="cell"
                  >
                    <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
                  </slot>
                </td>
              </tr>

              <!-- 展开的子行区域 -->
              <tr v-if="item.isExpanded" class="expanded-row" :style="item.expandedRowStyle">
                <td :colspan="totalColspan" class="expanded-cell">
                  <slot
                    name="expanded-row"
                    :row="item.rowData"
                    :cells="item.row?.getVisibleCells() || []"
                    :index="item.index"
                    :close="() => collapseRow(item.rowId)"
                  >
                    <table class="expanded-inner-table">
                      <tbody>
                        <tr
                          v-for="(expandedRow, expandedIndex) in getExpandedRows(item.rowData)"
                          :key="expandedIndex"
                          :style="{ height: `${props.expandedRowHeight ?? props.rowHeight}px` }"
                        >
                          <td
                            v-if="props.showRowSelection"
                            class="selection-column"
                            :style="{ width: `${SELECTION_COLUMN_WIDTH}px` }"
                          ></td>
                          <td
                            v-if="props.showRowExpand"
                            class="expand-column"
                            :style="{ width: `${SELECTION_COLUMN_WIDTH}px` }"
                          ></td>
                          <td
                            v-for="cell in item.row?.getVisibleCells() || []"
                            :key="cell.id"
                            class="table-cell"
                            :class="[
                              props.cellClassName,
                              { 'text-right': (cell.column.columnDef.meta as any)?.alignRight },
                            ]"
                            :style="{ width: `${cell.column.getSize()}px` }"
                          >
                            {{ getExpandedCellValue(expandedRow, cell.column.id) }}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </slot>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>

      <!-- 加载指示器 -->
      <div v-if="props.loading" class="loading-indicator">
        <slot name="loading">
          <div class="loading-default">
            <span>加载中...</span>
          </div>
        </slot>
      </div>

      <!-- 空数据提示 -->
      <div v-if="!props.loading && props.data.length === 0" class="no-data-indicator">
        <slot name="empty">
          <div class="empty-default">
            <span>{{ props.emptyText || '暂无数据' }}</span>
          </div>
        </slot>
      </div>
    </div>

    <!-- 右键菜单插槽（slot 优先于默认菜单） -->
    <slot
      name="context-menu"
      :visible="showContextMenu"
      :position="contextMenuPosition"
      :row="contextMenuRowData"
      :close="handleCloseContextMenu"
    />

    <!-- 默认右键菜单（仅当未使用 slot 且 contextMenuOptions 有值时渲染） -->
    <div
      v-if="shouldShowDefaultContextMenu"
      class="context-menu-dropdown"
      :style="contextMenuDropdownStyle"
      @click.stop
    >
      <div
        v-for="(option, idx) in resolvedContextMenuOptions"
        :key="idx"
        class="context-menu-item"
        :class="{
          'context-menu-item--disabled': option.disabled,
          [option.color || '']: !!option.color,
        }"
        @click="handleContextMenuItemClick(option)"
      >
        <i v-if="option.icon" :class="['iconfont', option.icon]"></i>
        <span>{{ option.label }}</span>
      </div>
    </div>

    <!-- 列设置弹框 -->
    <ColumnSettings
      v-model:show="showColumnSettings"
      v-model:columns="columnSettingsColumns"
      @confirm="handleColumnSettingsConfirm"
      @reset="handleColumnSettingsReset"
    />
  </div>
</template>

<script setup lang="ts" generic="T extends Record<string, any>">
import { ref, computed, nextTick, onMounted, onUnmounted, watch, useSlots } from 'vue'
import {
  useVueTable,
  getCoreRowModel,
  getExpandedRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  FlexRender,
  type ColumnDef,
  type RowSelectionState,
} from '@tanstack/vue-table'
import { useVirtualizer } from '@tanstack/vue-virtual'
import { refDebounced } from '@vueuse/core'
import SortFilterHeaderCell, { type FilterValue } from './header/SortFilterHeaderCell.vue'
import AuroraButton from '@/components/aurora-plus/button/AuroraButton.vue'
import ColumnSettings, { type ColumnSettingItem } from './ColumnSettings.vue'
import EditableCellEditor from './components/EditableCellEditor.vue'
import { useTableUserConfig } from './header/hooks/useTableUserConfig'
import { useTableColumnInteraction } from './header/hooks/useTableColumnInteraction'
import { useAdjacentColumnResize } from './header/hooks/useAdjacentColumnResize'
import type { SortState } from './header/components/SortFilterTableHeader.vue'
import type {
  AuroraDataTableProps,
  AuroraDataTableEmits,
  PersistConfig,
  TableSortMethod,
  TableCellEditConfig,
  TableCellEditType,
  ColumnWeightConfig,
  ContextMenuActionPayload,
  ContextMenuOption,
} from './types'

const SELECTION_COLUMN_WIDTH = 40

// ==================== Props & Emits ====================

const props = withDefaults(defineProps<AuroraDataTableProps<T>>(), {
  height: '100%',
  rowHeight: 40,
  expandedRowHeight: undefined,
  overscan: 5,
  loading: false,
  hasMore: true,
  showRowSelection: false,
  showRowExpand: false,
  enableVirtualScroll: true,
  enableColumnDrag: true,
  enableColumnResize: true,
  emptyText: '暂无数据',
  persistConfig: false,
  showBottomBorder: true,
  loadMoreThreshold: 100,
  rowSelectable: true,
  showToolbar: false,
  enableHeaderGroups: false,
})

const emit = defineEmits<AuroraDataTableEmits<T>>()

const slots = useSlots()

// ==================== Refs & State ====================

const rootContainer = ref<HTMLElement>()
const tableBodyContainerRef = ref<HTMLElement>()
const scrollbarWidth = ref(0)

// ResizeObserver 维护响应式容器宽度（修复 DOM 宽度变化非 reactive 依赖导致右侧留白）
const containerWidth = ref(1200)
let resizeObserver: ResizeObserver | null = null

// 行选择状态
const rowSelection = ref<RowSelectionState>({})

// 排序状态
const sortState = ref<SortState>({ field: null, desc: null })

// 筛选状态
const filterStates = ref<Record<string, any>>({})
const filterPopoverOpenStates = ref<Record<string, boolean>>({})
const isRestoringPersistedState = ref(false)

// 展开行状态
const expandedRowIds = ref<Set<string>>(new Set())

// 高亮行
const highlightedRowId = ref<string | null>(null)

// 右键菜单状态
const showContextMenu = ref(false)
const contextMenuPosition = ref({ x: 0, y: 0 })
const contextMenuRowId = ref<string | null>(null)
const contextMenuRowIndex = ref(0)

// 列设置弹框状态
const showColumnSettings = ref(false)
const columnSettingsColumns = ref<ColumnSettingItem[]>([])
const editingCell = ref<{ rowId: string; columnId: string } | null>(null)
const editingValue = ref<unknown>(null)

const canPersistTableState = (key: keyof PersistConfig): boolean => {
  if (!props.persistConfig || !props.tableId) return false
  if (typeof props.persistConfig === 'boolean') return props.persistConfig
  return props.persistConfig[key] !== false
}

// ==================== Table Config ====================

// 使用 hook 管理表格用户配置
const {
  savedColumnWeights,
  columnOrder,
  columnVisibility,
  saveColumnSizes,
  loadColumnSizes,
  resetColumnSizes,
  saveColumnOrder,
  loadColumnOrder,
  resetColumnOrder,
  saveColumnVisibility,
  loadColumnVisibility,
  resetColumnVisibility,
  getColumnSettings,
  setColumnVisibility,
  handleColumnOrderChange,
  handleColumnVisibilityChange,
  saveSortState,
  loadSortState,
  saveFilterState,
  loadFilterState,
} = useTableUserConfig({
  moduleName: props.tableId || 'auroraDataTable',
  configKeys: {
    columnWidths: 'columnWidths',
    columnOrder: 'columnOrder',
    columnVisibility: 'columnVisibility',
    sortState: 'sortState',
    filterState: 'filterState',
  },
  canPersist: (key) => {
    const map: Record<typeof key, keyof PersistConfig> = {
      columnWidths: 'columnSizes',
      columnOrder: 'columnOrder',
      columnVisibility: 'columnVisibility',
      sortState: 'sort',
      filterState: 'filter',
    }
    return canPersistTableState(map[key])
  },
  columnDefinitions: props.columns,
  defaultColumnVisibility: {},
})

// 使用 hook 管理列拖拽交互
const {
  dragState,
  handleDragStart,
  handleDragOver,
  handleDragEnter,
  handleDragLeave,
  handleDragEnd,
  handleResizeStart: handleColumnInteractionResizeStart,
  finishResize: finishColumnInteractionResize,
  clearAllDragOverStyles,
  getReorderedColumns,
} = useTableColumnInteraction({
  onColumnOrderChange: (order: string[]) => {
    if (canPersistTableState('columnOrder')) {
      saveColumnOrder(order)
    }
    emit('column-order-change', order)
  },
})

// ==================== Computed ====================

// 表格宽度（基于 ResizeObserver 维护的响应式容器宽度）
const tableWidth = computed(() => {
  const width = containerWidth.value
  return width > 0 ? width : 1200
})

const debouncedTableWidth = refDebounced(tableWidth, 100)

function getColumnId(column: ColumnDef<T, any>): string | undefined {
  const columnRecord = column as unknown as Record<string, unknown>
  const accessorKey = columnRecord.accessorKey
  const id = columnRecord.id
  return typeof accessorKey === 'string' ? accessorKey : typeof id === 'string' ? id : undefined
}

/**
 * 基于 props.columns（列定义）递归收集列设置项
 *
 * 与 getColumnSettings(table) 的区别：
 * - 直接从列定义读取，不依赖 TanStack Table 实例的 getAllLeafColumns()
 * - 在动态切换 columns（如普通意向 ↔ 现券意向执行）时，
 *   确保当前视图的新增 leaf columns（如"报价反馈"、"剩余待询价"）
 *   立即出现在列设置弹窗列表中，不依赖 table 实例重建时序
 */
function collectColumnSettingsFromDefs(columns: ColumnDef<T, any>[]): ColumnSettingItem[] {
  const result: ColumnSettingItem[] = []
  for (const column of columns) {
    // 分组列：递归进入子列
    if ('columns' in column && Array.isArray(column.columns)) {
      result.push(...collectColumnSettingsFromDefs(column.columns as ColumnDef<T, any>[]))
      continue
    }
    const id = getColumnId(column)
    if (!id) continue

    // 列名优先级：meta.title > string header > id
    const meta = column.meta as { title?: string } | undefined
    const name: string =
      meta?.title ?? (typeof column.header === 'string' ? column.header : '') ?? id
    result.push({
      id,
      name: String(name).replace(/\n/g, ''),
      visible: columnVisibility.value[id] !== false,
      disabled: id === 'select',
    })
  }
  return result
}

/**
 * 递归收集列定义中所有叶子列的 id
 * - 叶子列：没有 columns 子属性的列（accessorKey 或 id 作为列标识）
 * - 嵌套列：递归遍历其 columns 子数组
 */
function collectLeafColumnIds(columns: ColumnDef<T, any>[]): Set<string> {
  const ids = new Set<string>()
  for (const column of columns) {
    if ('columns' in column && Array.isArray(column.columns)) {
      for (const id of collectLeafColumnIds(column.columns)) {
        ids.add(id)
      }
    } else {
      const columnId = getColumnId(column)
      if (columnId) {
        ids.add(columnId)
      }
    }
  }
  return ids
}

function applyColumnWeights(
  columns: ColumnDef<T, any>[],
  weights: ColumnWeightConfig,
  totalWidth: number,
  weightSum: number
): ColumnDef<T, any>[] {
  return columns.map((column) => {
    if ('columns' in column && Array.isArray(column.columns)) {
      return {
        ...column,
        columns: applyColumnWeights(column.columns, weights, totalWidth, weightSum),
      }
    }

    const columnId = getColumnId(column)
    const weight = columnId ? weights[columnId] : undefined
    if (weight && weight > 0) {
      return {
        ...column,
        size: Math.floor((weight / weightSum) * totalWidth),
      }
    }
    return column
  })
}

/**
 * 当前视图下的 effective column weights：
 * - 合并 props.columnWeights + savedColumnWeights（saved 优先级更高）
 * - 只保留当前 columns 定义中实际存在的叶子列
 * - 供 columnsWithWeights 渲染和 useAdjacentColumnResize 共用
 */
const effectiveLeafColumnWeights = computed<ColumnWeightConfig>(() => {
  const baseWeights = { ...props.columnWeights, ...savedColumnWeights.value }
  if (!baseWeights || Object.keys(baseWeights).length === 0) {
    return {}
  }

  const leafColumnIds = collectLeafColumnIds(props.columns)
  const effectiveWeights: ColumnWeightConfig = {}
  for (const [key, weight] of Object.entries(baseWeights)) {
    if (leafColumnIds.has(key)) {
      effectiveWeights[key] = weight
    }
  }
  return effectiveWeights
})

// 带权重的列配置
const columnsWithWeights = computed(() => {
  const effectiveWeights = effectiveLeafColumnWeights.value
  if (Object.keys(effectiveWeights).length === 0) {
    return props.columns
  }

  const weightSum = Object.values(effectiveWeights).reduce((sum, w) => sum + w, 0)
  if (weightSum <= 0) return props.columns

  const fixedColumnWidth =
    (props.showRowSelection ? SELECTION_COLUMN_WIDTH : 0) +
    (props.showRowExpand ? SELECTION_COLUMN_WIDTH : 0)
  const totalWidth = debouncedTableWidth.value - fixedColumnWidth

  return applyColumnWeights(props.columns, effectiveWeights, totalWidth, weightSum)
})

const getComparableValue = (row: T, field: string): unknown => {
  return field.split('.').reduce<unknown>((value, key) => {
    if (value && typeof value === 'object') {
      return (value as Record<string, unknown>)[key]
    }
    return undefined
  }, row)
}

const defaultSortMethod: TableSortMethod<T> = (data, sort) => {
  if (!sort.field || sort.desc === null) return data

  return [...data].sort((a, b) => {
    const aValue = getComparableValue(a, sort.field!)
    const bValue = getComparableValue(b, sort.field!)

    if (aValue === bValue) return 0
    if (aValue === null || aValue === undefined) return sort.desc ? 1 : -1
    if (bValue === null || bValue === undefined) return sort.desc ? -1 : 1

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sort.desc ? bValue - aValue : aValue - bValue
    }

    const result = String(aValue).localeCompare(String(bValue), 'zh-CN', {
      numeric: true,
      sensitivity: 'base',
    })
    return sort.desc ? -result : result
  })
}

const sortedData = computed(() => {
  const sort = sortState.value
  if (!sort.field || sort.desc === null) return props.data
  return (props.sortMethod ?? defaultSortMethod)(props.data, sort)
})

// 表格实例
const table = useVueTable({
  get data() {
    return sortedData.value
  },
  get columns() {
    return columnsWithWeights.value
  },
  getRowId: (row, index) => {
    if (props.getRowId) {
      return props.getRowId(row as T, index)
    }
    return (row as any).id || `row-${index}`
  },
  getCoreRowModel: getCoreRowModel(),
  getExpandedRowModel: getExpandedRowModel(),
  getSortedRowModel: getSortedRowModel(),
  getFilteredRowModel: getFilteredRowModel(),
  enableRowSelection: (row) => {
    if (typeof props.rowSelectable === 'function') {
      return props.rowSelectable(row.original as T)
    }
    return props.rowSelectable
  },
  enableMultiRowSelection: true,
  enableColumnResizing: props.enableColumnResize,
  columnResizeMode: 'onChange',
  onColumnOrderChange: (updater) => {
    handleColumnOrderChange(updater, table)
  },
  onColumnVisibilityChange: (updater) => {
    handleColumnVisibilityChange(updater, table)
  },
  state: {
    get rowSelection() {
      return rowSelection.value
    },
    get columnOrder() {
      return columnOrder.value
    },
    get columnVisibility() {
      return columnVisibility.value
    },
    get pagination() {
      return {
        pageIndex: 0,
        pageSize: props.data.length,
      }
    },
  },
  onRowSelectionChange: (updater) => {
    if (typeof updater === 'function') {
      rowSelection.value = updater(rowSelection.value)
    } else {
      rowSelection.value = updater
    }
  },
})

// ==================== 分组表头相关 ====================

/**
 * 有效的列分组映射：
 * - 如果父组件传入了 columnGroupMap prop，直接使用
 * - 否则从列定义的 meta.group 自动推导
 */
const effectiveColumnGroupMap = computed<Record<string, string | undefined>>(() => {
  if (props.columnGroupMap && Object.keys(props.columnGroupMap).length > 0) {
    return props.columnGroupMap
  }
  const map: Record<string, string | undefined> = {}
  const leafCols = table.getAllLeafColumns()
  leafCols.forEach((col) => {
    const meta = col.columnDef.meta as any
    if (meta?.group) {
      map[col.id] = meta.group as string
    }
  })
  return map
})

/** 分组表头的行数据（仅在 enableHeaderGroups 时有效） */
const headerGroups = computed(() => {
  if (!props.enableHeaderGroups) return []
  return table.getHeaderGroups()
})

/** 是否为最后一行表头（leaf 行，需要渲染 Select/SortFilterHeaderCell） */
const isLastHeaderGroupRow = (rowIndex: number): boolean => {
  return rowIndex === headerGroups.value.length - 1
}

/** 判断 header 是否为分组级表头（有子列） */
const isGroupHeader = (header: any): boolean => {
  return header.subHeaders && header.subHeaders.length > 0
}

/**
 * 计算分组级表头单元格宽度 = 其下所有 leaf 列宽度之和
 * 用于 flex 布局下模拟 colSpan 效果
 */
const getGroupHeaderWidth = (header: any): number => {
  let total = 0
  if (header.subHeaders) {
    header.subHeaders.forEach((sub: any) => {
      if (sub.subHeaders && sub.subHeaders.length > 0) {
        total += getGroupHeaderWidth(sub)
      } else {
        total += sub.getSize()
      }
    })
  }
  return total
}

// 使用 hook 管理相邻列宽调整（基于权重系统）
const { canResizeHeader: canResizeHeaderFromHook, handleHeaderResizeStart } =
  useAdjacentColumnResize({
    table: () => table,
    getDefaultColumnWeights: () => effectiveLeafColumnWeights.value,
    savedColumnWeights,
    getResizableWidth: () =>
      tableWidth.value -
      (props.showRowSelection ? SELECTION_COLUMN_WIDTH : 0) -
      (props.showRowExpand ? SELECTION_COLUMN_WIDTH : 0),
    saveColumnWeights: (weights) => {
      if (canPersistTableState('columnSizes')) {
        saveColumnSizes(weights)
      }
    },
    startInteractionResize: handleColumnInteractionResizeStart,
    finishInteractionResize: finishColumnInteractionResize,
    minColumnWeight: 5,
  })

// 表格行数据
const rows = computed(() => table.getRowModel().rows)

// 虚拟滚动配置
const stableRowCount = ref(0)

watch(
  () => rows.value.length,
  (newCount) => {
    if (stableRowCount.value !== newCount) {
      stableRowCount.value = newCount
    }
  },
  { immediate: true }
)

const rowVirtualizerOptions = computed(() => ({
  count: stableRowCount.value,
  getScrollElement: () => tableBodyContainerRef.value || null,
  estimateSize: () => props.rowHeight,
  overscan: props.overscan,
  getItemKey: (index: number) => {
    const row = rows.value[index]
    return row?.id || `index-${index}`
  },
}))

const rowVirtualizer = useVirtualizer(rowVirtualizerOptions)

const virtualRows = computed(() => rowVirtualizer.value.getVirtualItems())

const totalHeight = computed(() => rowVirtualizer.value.getTotalSize())

const virtualRowItems = computed(() => {
  return virtualRows.value.map((virtualRow, renderIndex) => {
    const row = rows.value[virtualRow.index]
    const rowData = row?.original as T
    const rowId = row?.id || ''
    const isSelected = isRowSelected(rowId)
    const isExpanded = expandedRowIds.value.has(rowId)
    const isHighlighted = highlightedRowId.value === rowId

    return {
      virtualRow,
      renderIndex,
      row,
      rowData,
      rowId,
      index: virtualRow.index,
      isSelected,
      isExpanded,
      isHighlighted,
      rowStyle: props.enableVirtualScroll
        ? {
            transform: `translateY(${virtualRow.start - renderIndex * virtualRow.size}px)`,
            height: `${virtualRow.size}px`,
          }
        : { minHeight: `${props.rowHeight}px` },
      expandedRowStyle: props.enableVirtualScroll
        ? {
            transform: `translateY(${virtualRow.start - renderIndex * virtualRow.size}px)`,
          }
        : {},
    }
  })
})

// 总列数（用于 colspan）
const totalColspan = computed(() => {
  return (
    table.getAllLeafColumns().length +
    (props.showRowSelection ? 1 : 0) +
    (props.showRowExpand ? 1 : 0)
  )
})

// 容器样式
const tableContainerStyle = computed(() => {
  const style: Record<string, string> = {}
  if (typeof props.height === 'number') {
    style.height = `${props.height}px`
  } else {
    style.height = props.height
  }
  return style
})

// 虚拟滚动容器样式
const virtualContainerStyle = computed(() => {
  if (!props.enableVirtualScroll) return {}
  return {
    height: `${totalHeight.value}px`,
    position: 'relative' as const,
  }
})

// 右键菜单行数据
const contextMenuRowData = computed(() => {
  if (!contextMenuRowId.value) return null
  const row = rows.value.find((r) => r.id === contextMenuRowId.value)
  return (row?.original as T) || null
})

/** 是否存在 context-menu slot（slot 优先于默认菜单） */
const hasContextMenuSlot = computed(() => {
  return !!slots['context-menu']
})

/** 解析后的右键菜单配置项：支持静态数组和按行动态函数 */
const resolvedContextMenuOptions = computed(() => {
  if (!contextMenuRowData.value) return []
  const source = props.contextMenuOptions
  if (!source) return []
  return typeof source === 'function'
    ? source(contextMenuRowData.value, contextMenuRowIndex.value)
    : source
})

/** 是否应渲染默认菜单：有数据、可见、无 slot、有配置项 */
const shouldShowDefaultContextMenu = computed(() => {
  return (
    showContextMenu.value &&
    !hasContextMenuSlot.value &&
    resolvedContextMenuOptions.value.length > 0
  )
})

/** 默认菜单定位样式 */
const contextMenuDropdownStyle = computed(() => {
  return {
    position: 'fixed' as const,
    left: `${contextMenuPosition.value.x}px`,
    top: `${contextMenuPosition.value.y}px`,
    zIndex: 9999,
  }
})

// ==================== Methods ====================

// 获取行是否选中
const isRowSelected = (rowId?: string): boolean => {
  return rowId ? !!rowSelection.value[rowId] : false
}

// 切换行选择状态
const toggleRowSelection = (rowId: string) => {
  if (!rowId) return
  const currentSelection = { ...rowSelection.value }
  if (currentSelection[rowId]) {
    delete currentSelection[rowId]
  } else {
    currentSelection[rowId] = true
  }
  rowSelection.value = currentSelection
}

// 列宽调整 - 使用 useAdjacentColumnResize 的 canResizeHeader
const canResizeHeader = (header: any) => {
  if (!props.enableColumnResize) return false
  return canResizeHeaderFromHook(header)
}

// 筛选状态获取
const getFilterState = (header: any) => {
  const meta = header.column.columnDef.meta as any
  const column = meta?.filterColumn || meta?.searchField || header.column.id
  return filterStates.value[column]
}

// 筛选弹窗状态获取
const getFilterOpenState = (header: any) => {
  const meta = header.column.columnDef.meta as any
  const column = meta?.filterColumn || meta?.searchField || header.column.id
  return filterPopoverOpenStates.value[column] || false
}

const getFilterEventValues = (value: FilterValue): string[] => {
  const values: string[] = []

  if (Array.isArray(value)) {
    return value.filter((v: any) => v.checked).map((v: any) => v.id || v.value)
  }

  if (typeof value === 'string') {
    return value ? [value] : []
  }

  if (value && typeof value === 'object') {
    // inputRange / numberRange: { min, max }
    if ('min' in value || 'max' in value) {
      const rangeValue = value as { min: number | null; max: number | null }
      if (rangeValue.min !== null && rangeValue.min !== undefined) {
        values.push(String(rangeValue.min))
      }
      if (rangeValue.max !== null && rangeValue.max !== undefined) {
        values.push(String(rangeValue.max))
      }
      return values
    }

    // dateRange: { start, end }
    if ('start' in value || 'end' in value) {
      const dateRangeValue = value as { start: string | null; end: string | null }
      if (dateRangeValue.start) {
        values.push(dateRangeValue.start)
      }
      if (dateRangeValue.end) {
        values.push(dateRangeValue.end)
      }
    }
  }

  return values
}

// 处理筛选变更
const handleFilterChange = (header: any, value: FilterValue) => {
  const meta = header.column.columnDef.meta as any
  const column = meta?.filterColumn || meta?.searchField || header.column.id
  filterStates.value = { ...filterStates.value, [column]: value }

  // 触发筛选事件
  const values = getFilterEventValues(value)

  emit('filter-change', { column, values })

  if (!isRestoringPersistedState.value && canPersistTableState('filter')) {
    saveFilterState(filterStates.value)
  }
}

// 从数据中提取 checkbox 选项（兜底方案）
const extractCheckboxOptions = (accessorKey: string) => {
  const uniqueValues = new Set<string>()
  props.data.forEach((row: any) => {
    const val = row[accessorKey]
    if (val !== null && val !== undefined) {
      uniqueValues.add(String(val))
    }
  })
  return Array.from(uniqueValues).map((val) => ({
    id: val,
    label: val,
    checked: false,
  }))
}

// 初始化 checkbox 筛选选项
// 优先读取 meta.filterOptions，未配置时从数据中自动提取
const initCheckboxFilterStates = () => {
  const newFilterStates = { ...filterStates.value }
  let hasChanges = false

  props.columns.forEach((col: any) => {
    const meta = col.meta as any
    if (meta?.filterable && meta?.filterType === 'checkbox') {
      const columnId = meta?.filterColumn || meta?.searchField || col.accessorKey || col.id
      const accessorKey = col.accessorKey || col.id

      // 如果当前没有该列的筛选状态，则初始化
      if (!newFilterStates[columnId]) {
        const options = meta?.filterOptions
          ? meta.filterOptions.map((opt: { id: string; label: string }) => ({
              ...opt,
              checked: false,
            }))
          : extractCheckboxOptions(accessorKey)

        newFilterStates[columnId] = options
        hasChanges = true
      }
    }
  })

  if (hasChanges) {
    filterStates.value = newFilterStates
  }
}

// 监听数据变化，自动初始化 checkbox 选项
watch(() => props.data, initCheckboxFilterStates, { immediate: true, deep: true })
watch(() => props.columns, initCheckboxFilterStates, { immediate: true })

// 处理排序变更
const handleSortChange = (field: string | null, desc: boolean | null) => {
  sortState.value = { field, desc }
  emit('sort-change', { field, desc })

  if (!isRestoringPersistedState.value && canPersistTableState('sort')) {
    saveSortState({ field, desc })
  }
}

// 处理筛选弹窗开关
const handleFilterOpenChange = (header: any, value: boolean) => {
  const meta = header.column.columnDef.meta as any
  const column = meta?.filterColumn || meta?.searchField || header.column.id
  filterPopoverOpenStates.value = { ...filterPopoverOpenStates.value, [column]: value }
}

// 处理列拖拽 drop
const handleDrop = (event: DragEvent, dropColumnId: string) => {
  const groupMap =
    props.enableHeaderGroups && Object.keys(effectiveColumnGroupMap.value).length > 0
      ? effectiveColumnGroupMap.value
      : undefined
  const newOrder = getReorderedColumns(
    dragState.value.draggedColumnId,
    dropColumnId,
    dragState.value.insertPosition,
    columnOrder.value.length > 0
      ? columnOrder.value
      : table.getAllLeafColumns().map((col) => col.id),
    groupMap
  )
  if (newOrder) {
    table.setColumnOrder(newOrder)
    if (canPersistTableState('columnOrder')) {
      saveColumnOrder(newOrder)
    }
    emit('column-order-change', newOrder)
  }
  clearAllDragOverStyles()
}

// 滚动事件处理
const handleScroll = () => {
  updateScrollbarWidth()

  // 滚动时关闭右键菜单
  handleTableScrollForContextMenu()

  if (props.loading || !props.hasMore) return

  const container = tableBodyContainerRef.value
  if (!container) return

  const { scrollTop, scrollHeight, clientHeight } = container
  const scrollBottom = scrollHeight - scrollTop - clientHeight

  if (scrollBottom < props.loadMoreThreshold) {
    emit('load-more')
  }
}

// 更新滚动条宽度
const updateScrollbarWidth = () => {
  if (tableBodyContainerRef.value) {
    const { offsetWidth, clientWidth } = tableBodyContainerRef.value
    scrollbarWidth.value = offsetWidth - clientWidth
  }
}

// 行点击处理
const handleRowClick = (rowData: T, index: number, event: MouseEvent) => {
  const rowId = props.getRowId
    ? props.getRowId(rowData, index)
    : (rowData as any).id || `row-${index}`
  highlightedRowId.value = rowId
  emit('row-click', rowData, index, event)
}

// 行右键点击处理
const handleRowRightClick = (rowData: T, index: number, event: MouseEvent) => {
  const rowId = props.getRowId
    ? props.getRowId(rowData, index)
    : (rowData as any).id || `row-${index}`
  highlightedRowId.value = rowId
  contextMenuRowId.value = rowId
  contextMenuRowIndex.value = index
  contextMenuPosition.value = { x: event.clientX, y: event.clientY }
  showContextMenu.value = true
  emit('row-right-click', rowData, index, event)
}

// 选择列点击处理
const handleSelectionCellClick = (rowData: T, index: number) => {
  const rowId = props.getRowId
    ? props.getRowId(rowData, index)
    : (rowData as any).id || `row-${index}`
  if (rowId) {
    toggleRowSelection(rowId)
  }
}

// 行选择变更处理
const handleRowSelectionChange = (rowData: T, index: number) => {
  const rowId = props.getRowId
    ? props.getRowId(rowData, index)
    : (rowData as any).id || `row-${index}`
  if (rowId) {
    toggleRowSelection(rowId)
  }
}

// 关闭右键菜单
const handleCloseContextMenu = () => {
  showContextMenu.value = false
  contextMenuRowId.value = null
  contextMenuRowIndex.value = 0
}

/** 点击默认菜单项：disabled 不触发；否则 emit context-menu-action 并关闭菜单 */
const handleContextMenuItemClick = (option: ContextMenuOption) => {
  if (option.disabled) return
  const rowData = contextMenuRowData.value
  if (!rowData) return

  const payload: ContextMenuActionPayload<T> = {
    action: option.action,
    option,
    row: rowData,
    rowIndex: contextMenuRowIndex.value,
  }
  emit('context-menu-action' as any, payload)
  handleCloseContextMenu()
}

/** 点击文档外部关闭右键菜单 */
const handleDocumentClickForContextMenu = (event: MouseEvent) => {
  if (!showContextMenu.value) return
  const target = event.target as HTMLElement | null
  if (!target) return
  // 点击菜单内部不关闭
  if (target.closest('.context-menu-dropdown')) return
  handleCloseContextMenu()
}

/** 表格容器滚动时关闭右键菜单 */
const handleTableScrollForContextMenu = () => {
  if (showContextMenu.value) {
    handleCloseContextMenu()
  }
}

// 展开行
const expandRow = (rowId: string) => {
  expandedRowIds.value.add(rowId)
  const row = rows.value.find((r) => r.id === rowId)
  if (row) {
    emit('row-expand', row.original as T, true)
  }
}

// 收起行
const collapseRow = (rowId: string) => {
  expandedRowIds.value.delete(rowId)
  const row = rows.value.find((r) => r.id === rowId)
  if (row) {
    emit('row-expand', row.original as T, false)
  }
}

const toggleExpandRow = (rowId: string, rowData: T) => {
  if (expandedRowIds.value.has(rowId)) {
    collapseRow(rowId)
    return
  }

  expandedRowIds.value.add(rowId)
  emit('row-expand', rowData, true)
}

const getExpandedRows = (row: T): T[] => {
  return props.getExpandedRows?.(row) ?? [row]
}

const getExpandedCellValue = (row: T, columnId: string): unknown => {
  return columnId.split('.').reduce<unknown>((value, key) => {
    if (value && typeof value === 'object') {
      return (value as Record<string, unknown>)[key]
    }
    return undefined
  }, row)
}

const getCellEditConfig = (cell: { column: { columnDef: { meta?: unknown } } }) => {
  return cell.column.columnDef.meta as TableCellEditConfig | undefined
}

const isCellEditable = (cell: { column: { columnDef: { meta?: unknown } } }) => {
  return getCellEditConfig(cell)?.editable === true
}

const getCellEditType = (cell: {
  column: { columnDef: { meta?: unknown } }
}): TableCellEditType => {
  return getCellEditConfig(cell)?.editType || 'text'
}

const isCellEditing = (rowId: string, columnId: string) => {
  return editingCell.value?.rowId === rowId && editingCell.value?.columnId === columnId
}

const handleDocumentMouseDown = (event: MouseEvent) => {
  if (!editingCell.value) return
  const target = event.target as HTMLElement | null
  if (!target) return
  if (target.closest('.editable-cell-wrapper.editing')) return
  if (target.closest('.calendar-time-container')) return
  if (target.closest('.ap-input-select__dropdown')) return
  cancelCellEdit()
}

const startCellEdit = (
  rowId: string,
  row: T,
  columnId: string,
  value: unknown,
  config?: TableCellEditConfig
) => {
  if (!config?.editable) return
  editingCell.value = { rowId, columnId }
  editingValue.value = value
}

const cancelCellEdit = () => {
  editingCell.value = null
  editingValue.value = null
}

const finishCellEdit = (
  rowIndex: number,
  row: T,
  columnId: string,
  oldValue: unknown,
  editType: TableCellEditType,
  value: unknown = editingValue.value
) => {
  emit('cell-edit-end', {
    row,
    rowIndex,
    columnId,
    oldValue,
    newValue: value,
    editType,
  })
  cancelCellEdit()
}

// 收起所有行
const collapseAllRows = () => {
  expandedRowIds.value.clear()
}

// 获取选中的行数据
const getSelectedRows = (): T[] => {
  return table.getSelectedRowModel().flatRows.map((row) => row.original as T)
}

// 清除选择
const clearSelection = () => {
  rowSelection.value = {}
}

// 滚动到顶部
const scrollToTop = () => {
  if (tableBodyContainerRef.value) {
    tableBodyContainerRef.value.scrollTo({ top: 0, behavior: 'smooth' })
  } else if (rowVirtualizer.value) {
    rowVirtualizer.value.scrollToIndex(0, { align: 'start', behavior: 'smooth' })
  }
}

// 滚动到指定行
const scrollToRow = (index: number) => {
  if (rowVirtualizer.value) {
    rowVirtualizer.value.scrollToIndex(index, { align: 'start', behavior: 'smooth' })
  } else if (tableBodyContainerRef.value) {
    tableBodyContainerRef.value.scrollTo({ top: index * props.rowHeight, behavior: 'smooth' })
  }
}

// 重置列配置
const resetColumnConfig = () => {
  resetColumnSizes()
  resetColumnOrder()
  resetColumnVisibility()
}

// 刷新表格
const handleRefresh = () => {
  emit('refresh')
}

// 打开列设置
const handleColumnSettings = () => {
  columnSettingsColumns.value = collectColumnSettingsFromDefs(props.columns)
  showColumnSettings.value = true
  emit('column-settings')
}

// 处理列设置确认
const handleColumnSettingsConfirm = (columns: ColumnSettingItem[]) => {
  const visibility: Record<string, boolean> = {}
  columns.forEach((col) => {
    visibility[col.id] = col.visible
  })
  setColumnVisibility(table, visibility)
  if (canPersistTableState('columnVisibility')) {
    saveColumnVisibility(visibility)
  }
}

// 处理列设置重置
const handleColumnSettingsReset = () => {
  resetColumnConfig()
}

// ==================== Watchers ====================

// 监听行选择变化
watch(
  rowSelection,
  () => {
    emit('selection-change', getSelectedRows())
  },
  { deep: true }
)

// 监听数据变化，更新滚动条宽度
watch(
  () => props.data,
  () => {
    nextTick(() => {
      updateScrollbarWidth()
    })
  },
  { deep: true }
)

// ==================== Lifecycle ====================

onMounted(async () => {
  document.addEventListener('mousedown', handleDocumentMouseDown, true)
  document.addEventListener('mousedown', handleDocumentClickForContextMenu, true)
  updateScrollbarWidth()

  // ResizeObserver 监听容器宽度变化，保持列宽响应式
  if (rootContainer.value) {
    containerWidth.value = rootContainer.value.clientWidth
    resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const width = entry.contentRect.width
        if (width > 0) {
          containerWidth.value = width
        }
      }
    })
    resizeObserver.observe(rootContainer.value)
  }

  if (props.persistConfig && props.tableId) {
    loadColumnSizes()
    loadColumnOrder()
    loadColumnVisibility()

    isRestoringPersistedState.value = true

    const savedSortState = loadSortState()
    if (savedSortState.field !== null) {
      sortState.value = savedSortState
      await nextTick()
      emit('sort-change', savedSortState)
    }

    const savedFilterState = loadFilterState()
    const validColumnIds = props.columns
      .flatMap((column) => {
        const meta = column.meta as { filterColumn?: string; searchField?: string } | undefined
        const accessorKey = (column as ColumnDef<T> & { accessorKey?: string }).accessorKey
        return [meta?.filterColumn, meta?.searchField, accessorKey, column.id]
      })
      .filter((id): id is string => typeof id === 'string' && id.length > 0)
    const restoredFilterState = Object.fromEntries(
      Object.entries(savedFilterState).filter(([key]) => validColumnIds.includes(key))
    )

    if (Object.keys(restoredFilterState).length > 0) {
      filterStates.value = { ...filterStates.value, ...restoredFilterState }
      await nextTick()
      Object.entries(restoredFilterState).forEach(([column, value]) => {
        const values = getFilterEventValues(value as FilterValue)
        emit('filter-change', { column, values })
      })
    }

    await nextTick()
    isRestoringPersistedState.value = false
  }

  // 设置默认选中行
  if (props.defaultSelectedRows?.length) {
    const selection: RowSelectionState = {}
    props.defaultSelectedRows.forEach((id) => {
      selection[id] = true
    })
    rowSelection.value = selection
  }
})

onUnmounted(() => {
  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }
  document.removeEventListener('mousedown', handleDocumentMouseDown, true)
  document.removeEventListener('mousedown', handleDocumentClickForContextMenu, true)
})

// ==================== Expose ====================

// ==================== Expose ====================

defineExpose({
  getTableInstance: () => table,
  getSelectedRows,
  clearSelection,
  scrollToTop,
  scrollToRow,
  expandRow,
  collapseRow,
  collapseAllRows,
  openColumnSettings: handleColumnSettings,
  getColumnSettings: () => getColumnSettings(table),
  setColumnVisibility: (visibility: Record<string, boolean>) =>
    setColumnVisibility(table, visibility),
  resetColumnConfig,
})
</script>

<style scoped>
.aurora-data-table {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  overflow: hidden;
  background: #fff;
  border-radius: 6px;
}

.aurora-data-table.show-bottom-border {
  border-bottom: 1px solid #e0e0e0;
}

.table-toolbar {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: transparent;
}

.table-header-container {
  flex-shrink: 0;
  background: #f0f2f4;
  border-bottom: 1px solid #e0e0e0;
  overflow: hidden;
}

/* 分组级表头单元格 */
.group-header-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0px 8px;
  font-size: 12px;
  font-weight: 600;
  color: #4d4e55;
  background: #f0f2f4;
  border-right: 1px solid #e0e0e0;
  flex-shrink: 0;
  box-sizing: border-box;
  height: 26px;
  line-height: 26px;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.table-header-container:first-child {
  border-radius: 6px 6px 0 0;
}

.table-body-container {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  position: relative;
  scrollbar-width: thin;
  scrollbar-color: #c3c6cd transparent;
}

.table-body-container::-webkit-scrollbar {
  width: 6px;
  height: 6px;
  background-color: transparent;
}

.table-body-container::-webkit-scrollbar-button {
  display: none;
}

.table-body-container::-webkit-scrollbar-track {
  background: transparent;
  border-radius: 3px;
}

.table-body-container::-webkit-scrollbar-thumb {
  border-radius: 3px;
  background: #c3c6cd;
}

.table-body-container::-webkit-scrollbar-thumb:hover {
  background: #a0a2a8;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  display: block;
  table-layout: fixed;
}

.data-table thead tr,
.virtual-row {
  display: flex;
  width: 100%;
  align-items: center;
}

.data-table thead tr {
  display: flex;
  width: 100%;
  align-items: stretch;
}

.selection-column {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  flex-shrink: 0;
  box-sizing: border-box;
  padding: 0;
}

.data-table thead .selection-column {
  height: auto;
  align-self: stretch;
}

.expand-column {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  flex-shrink: 0;
  box-sizing: border-box;
  padding: 0;
}

.data-table thead .expand-column {
  height: auto;
  align-self: stretch;
}

.expand-button {
  width: 22px;
  height: 22px;
  border: none;
  background: transparent;
  color: #374151;
  line-height: 18px;
  cursor: pointer;
  padding: 0;
}

.expand-button:hover {
  color: #111827;
}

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

.virtual-row {
  position: relative;
  width: 100%;
  display: flex;
  align-items: center;
  cursor: pointer;
  transition: background-color 0.2s;
  border-bottom: 1px solid #f0f0f0;
}

.virtual-row:hover {
  background-color: #e6f0ff !important;
}

.virtual-row.row-selected {
  background-color: #e6f0ff;
}

.virtual-row.row-expanded {
  background-color: #fff3e0;
}

.virtual-row.row-highlighted {
  background-color: transparent;
}

.table-cell {
  padding: 0px 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: flex;
  align-items: center;
  height: 100%;
  flex-shrink: 0;
  box-sizing: border-box;
  font-size: 12px;
  color: #676768;
}

.table-cell.cell-editing {
  position: relative;
  overflow: visible;
  z-index: 20;
}

.table-cell.text-right {
  text-align: right;
  justify-content: flex-end;
}

.expanded-row {
  position: relative;
  width: 100%;
  background-color: #f9f9f9;
  border-bottom: 2px solid #e0e0e0;
}

.expanded-cell {
  padding: 0;
  border-top: 1px solid #e0e0e0;
  height: 100%;
}

.expanded-inner-table {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
}

.expanded-inner-table tr {
  display: flex;
  width: 100%;
}

.expanded-inner-table td {
  display: flex;
  align-items: center;
  box-sizing: border-box;
  min-width: 0;
  padding: 0 12px;
  color: #4b5563;
  background: #f9fafb;
}

.expanded-inner-table td.text-right {
  justify-content: flex-end;
  text-align: right;
}

.editable-cell-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 32px;
  min-width: 0;
  padding: 2px 4px;
}

.table-cell.text-right .editable-cell-wrapper {
  justify-content: flex-end;
}

.editable-cell-wrapper:not(.editing):hover .editable-cell-value {
  color: #1b5dfe;
  text-decoration: underline;
  text-decoration-color: #1b5dfe;
  text-underline-offset: 2px;
}

.editable-cell-wrapper.editing {
  padding: 0;
}

.editable-cell-icon {
  margin-left: 4px;
  color: #1b5dfe;
  font-size: 13px;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease;
  flex-shrink: 0;
}

.editable-cell-wrapper:not(.editing):hover .editable-cell-icon {
  opacity: 1;
}

.editable-cell-value {
  display: inline-flex;
  align-items: center;
  width: auto;
  max-width: 100%;
  height: 28px;
  min-width: 0;
  padding: 0;
  color: inherit;
  text-align: inherit;
  background: transparent;
  border: none;
  cursor: pointer;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.loading-indicator,
.no-data-indicator {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  color: #c1c4c8;
  font-size: 14px;
}

.loading-default,
.empty-default {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.no-data-indicator {
  top: 0;
}

.empty-default {
  flex-direction: column;
  color: #898b8f;
}

/* ========== 默认右键菜单样式 ========== */

.context-menu-dropdown {
  position: fixed;
  min-width: 140px;
  max-width: 220px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow:
    0 4px 12px rgba(0, 0, 0, 0.08),
    0 2px 4px rgba(0, 0, 0, 0.04);
  padding: 4px 0;
  z-index: 9999;
  animation: context-menu-fade-in 0.12s ease-out;
}

@keyframes context-menu-fade-in {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.context-menu-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  font-size: 13px;
  color: #374151;
  cursor: pointer;
  transition: background-color 0.15s;
  white-space: nowrap;
  user-select: none;
}

.context-menu-item:hover {
  background-color: #f3f4f6;
}

.context-menu-item i {
  font-size: 14px;
  width: 16px;
  text-align: center;
  flex-shrink: 0;
}

.context-menu-item span {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
}

.context-menu-item--disabled {
  color: #d1d5db;
  cursor: not-allowed;
  pointer-events: none;
}

.context-menu-item--disabled:hover {
  background-color: transparent;
}

/* 颜色变体（通过 ContextMenuOption.color 传入的 Tailwind/DaisyUI 语义色类） */
.context-menu-item.text-error,
.context-menu-item.text-error i,
.context-menu-item.text-error span {
  color: #ef4444;
}

.context-menu-item.text-warning,
.context-menu-item.text-warning i,
.context-menu-item.text-warning span {
  color: #f59e0b;
}

.context-menu-item.text-success,
.context-menu-item.text-success i,
.context-menu-item.text-success span {
  color: #10b981;
}
</style>
