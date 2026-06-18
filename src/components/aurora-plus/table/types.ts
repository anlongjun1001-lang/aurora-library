import type {
  ColumnDef,
  SortingState,
  ColumnSizingState,
  ColumnOrderState,
  VisibilityState,
  RowSelectionState,
} from '@tanstack/vue-table'
import type { FilterValue, FilterType } from './header/SortFilterHeaderCell.vue'

/**
 * 表格排序配置
 */
export interface TableSortConfig {
  field: string | null
  desc: boolean | null
}

/**
 * 表格筛选配置
 */
export interface TableFilterConfig {
  column: string
  values: string[]
}

/**
 * 表格列权重配置
 */
export interface ColumnWeightConfig {
  [key: string]: number
}

/**
 * 表格状态持久化配置
 *
 * 支持 boolean 和对象两种模式：
 * - true：缓存列宽、列顺序、列显隐、排序、筛选
 * - false：关闭状态缓存
 * - 对象：按能力开关缓存项，未声明项默认开启
 */
export interface PersistConfig {
  /** 是否缓存列宽，默认 true */
  columnSizes?: boolean
  /** 是否缓存列顺序/位置，默认 true */
  columnOrder?: boolean
  /** 是否缓存列显隐，默认 true */
  columnVisibility?: boolean
  /** 是否缓存排序状态，默认 true */
  sort?: boolean
  /** 是否缓存筛选状态，默认 true */
  filter?: boolean
}

/**
 * 表格排序方法
 */
export type TableSortMethod<T> = (data: T[], sort: TableSortConfig) => T[]

export type TableCellEditType = 'text' | 'select' | 'searchSelect' | 'date'

export interface TableCellEditOption {
  value: string | number
  label: string
  disabled?: boolean
}

export interface TableCellEditConfig {
  editable?: boolean
  editType?: TableCellEditType
  editOptions?: TableCellEditOption[]
  placeholder?: string
  dateFormat?: string
}

/**
 * 表格行数据扩展
 */
export interface TableRowData {
  [key: string]: any
}

/**
 * 单元格插槽上下文
 */
export interface CellSlotContext<T = any> {
  row: T
  value: any
  cell: any
}

/**
 * 表头插槽上下文
 */
export interface HeaderSlotContext {
  header: any
  title: string
}

/**
 * 右键菜单选项
 */
export interface ContextMenuOption {
  label: string
  action: string
  icon?: string
  color?: string
  disabled?: boolean
}

/**
 * 右键菜单事件数据
 */
export interface ContextMenuEventData<T = any> {
  row: T
  rowIndex: number
  event: MouseEvent
  options: ContextMenuOption[]
}

/**
 * 右键菜单点击动作载荷
 *
 * 当用户点击默认菜单项时，表格组件通过 context-menu-action 事件
 * 将当前操作、菜单项配置、行数据和行索引回传给调用方。
 */
export interface ContextMenuActionPayload<T = any> {
  /** 菜单项声明的 action 标识 */
  action: string
  /** 被点击的菜单项配置 */
  option: ContextMenuOption
  /** 右键所在行的原始数据 */
  row: T
  /** 右键所在行的数据索引 */
  rowIndex: number
}

/**
 * AuroraDataTable 组件 Props
 */
export interface AuroraDataTableProps<T = any> {
  /** 表格数据 */
  data: T[]
  /** 列定义（基于 TanStack Table 的 ColumnDef） */
  columns: ColumnDef<T, any>[]
  /** 表格高度 */
  height?: number | string
  /** 行高（像素） */
  rowHeight?: number
  /** 展开子行行高（像素），默认与 rowHeight 一致 */
  expandedRowHeight?: number
  /** 虚拟滚动预渲染行数 */
  overscan?: number
  /** 加载状态 */
  loading?: boolean
  /** 是否还有更多数据（用于无限加载） */
  hasMore?: boolean
  /** 是否显示行选择列 */
  showRowSelection?: boolean
  /** 是否显示行展开列 */
  showRowExpand?: boolean
  /** 获取展开后的子行数据；不传时默认展示当前行 */
  getExpandedRows?: (row: T) => T[]
  /** 是否启用虚拟滚动 */
  enableVirtualScroll?: boolean
  /** 是否启用列拖拽排序 */
  enableColumnDrag?: boolean
  /** 是否启用列宽调整 */
  enableColumnResize?: boolean
  /** 列宽权重配置 */
  columnWeights?: ColumnWeightConfig
  /** 空数据提示文本 */
  emptyText?: string
  /** 获取行唯一标识的函数 */
  getRowId?: (row: T, index: number) => string
  /** 行是否可选 */
  rowSelectable?: boolean | ((row: T) => boolean)
  /** 默认选中行 */
  defaultSelectedRows?: string[]
  /** 表格唯一标识（用于本地存储配置） */
  tableId?: string
  /** 是否持久化表格配置（列宽/顺序/显隐/排序/筛选），支持按项开关 */
  persistConfig?: boolean | PersistConfig
  /** 自定义排序方法；不传时组件使用当前数据按字段默认排序 */
  sortMethod?: TableSortMethod<T>
  /** 自定义类名 */
  className?: string
  /** 表头自定义类名 */
  headerClassName?: string
  /** 表体自定义类名 */
  bodyClassName?: string
  /** 行自定义类名 */
  rowClassName?: string | ((row: T, index: number) => string)
  /** 单元格自定义类名 */
  cellClassName?: string
  /** 是否显示底部边框 */
  showBottomBorder?: boolean
  /** 滚动加载阈值（像素） */
  loadMoreThreshold?: number
  /** 是否显示工具栏（刷新、设置按钮） */
  showToolbar?: boolean
  /** 是否启用分组表头（多层 thead）。默认 false 时使用扁平表头，不影响旧调用方 */
  enableHeaderGroups?: boolean
  /**
   * 列分组映射，用于列拖拽边界校验。
   * key 为 leaf column id，value 为分组标识（如 'intention-info' | 'execution-feedback'）
   * 当两列 group 不一致时阻止跨组拖拽。
   * 不传时列拖拽无分组边界限制
   */
  columnGroupMap?: Record<string, string | undefined>
  /**
   * 右键菜单配置项
   *
   * - 静态数组：所有行使用同一套菜单
   * - 函数：根据当前行数据和索引动态返回菜单项（如根据状态显示不同操作）
   *
   * 仅当传值且未使用 context-menu slot 时生效。
   * 返回空数组或不传时右键不渲染默认菜单。
   */
  contextMenuOptions?: ContextMenuOption[] | ((row: T, rowIndex: number) => ContextMenuOption[])
}

/**
 * AuroraDataTable 组件 Emits
 */
export interface AuroraDataTableEmits<T = any> {
  /** 行选择变化 */
  (e: 'selection-change', selectedRows: T[]): void
  /** 行点击 */
  (e: 'row-click', row: T, index: number, event: MouseEvent): void
  /** 行右键点击 */
  (e: 'row-right-click', row: T, index: number, event: MouseEvent): void
  /** 排序变化 */
  (e: 'sort-change', sort: TableSortConfig): void
  /** 筛选变化 */
  (e: 'filter-change', filter: TableFilterConfig): void
  /** 加载更多 */
  (e: 'load-more'): void
  /** 列顺序变化 */
  (e: 'column-order-change', order: string[]): void
  /** 列大小变化 */
  (e: 'column-size-change', sizes: ColumnSizingState): void
  /** 列可见性变化 */
  (e: 'column-visibility-change', visibility: VisibilityState): void
  /** 行展开/收起 */
  (e: 'row-expand', row: T, expanded: boolean): void
  /** 单元格编辑结束 */
  (
    e: 'cell-edit-end',
    payload: {
      row: T
      rowIndex: number
      columnId: string
      oldValue: unknown
      newValue: unknown
      editType: TableCellEditType
    }
  ): void
  /** 右键菜单项点击（配置式菜单） */
  (e: 'context-menu-action', payload: ContextMenuActionPayload<T>): void
  /** 刷新表格 */
  (e: 'refresh'): void
  /** 打开列设置 */
  (e: 'column-settings'): void
}

/**
 * 暴露给父组件的方法
 */
export interface AuroraDataTableExpose<T = any> {
  /** 获取表格实例 */
  getTableInstance: () => any
  /** 获取选中的行数据 */
  getSelectedRows: () => T[]
  /** 清除选择 */
  clearSelection: () => void
  /** 滚动到顶部 */
  scrollToTop: () => void
  /** 滚动到指定行 */
  scrollToRow: (index: number) => void
  /** 展开指定行 */
  expandRow: (rowId: string) => void
  /** 收起指定行 */
  collapseRow: (rowId: string) => void
  /** 收起所有行 */
  collapseAllRows: () => void
  /** 获取当前列配置 */
  getColumnSettings: () => {
    order: string[]
    sizes: ColumnSizingState
    visibility: VisibilityState
  }
  /** 设置列可见性 */
  setColumnVisibility: (visibility: Record<string, boolean>) => void
  /** 重置列配置 */
  resetColumnConfig: () => void
}

export type {
  FilterValue,
  FilterType,
  SortingState,
  ColumnSizingState,
  ColumnOrderState,
  VisibilityState,
  RowSelectionState,
}
