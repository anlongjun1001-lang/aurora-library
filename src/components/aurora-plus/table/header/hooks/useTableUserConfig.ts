import { ref, type Ref } from 'vue'
import type { Table } from '@tanstack/vue-table'

type TableUserConfigKey =
  | 'columnWidths'
  | 'columnOrder'
  | 'columnVisibility'
  | 'sortState'
  | 'filterState'

export interface UseTableUserConfigOptions {
  moduleName: string
  configKeys?: {
    columnWidths?: string
    columnOrder?: string
    columnVisibility?: string
    sortState?: string
    filterState?: string
  }
  canPersist?: (key: TableUserConfigKey) => boolean
  defaultColumnWeights?: Record<string, number>
  defaultColumnVisibility?: Record<string, boolean>
  columnDefinitions?: Array<{ id?: string; accessorKey?: string | number | symbol }>
  /** 列从隐藏变为可见时的默认权重值，默认为40 */
  defaultVisibleColumnWeight?: number
}

export interface ColumnSetting {
  id: string
  name: string
  visible: boolean
  disabled: boolean
}

export interface UseTableUserConfigReturn {
  // 状态
  savedColumnWeights: Ref<Record<string, number>>
  columnOrder: Ref<string[]>
  columnVisibility: Ref<Record<string, boolean>>

  // 列宽管理
  saveColumnSizes: (sizes: Record<string, number>) => void
  loadColumnSizes: () => Record<string, number>
  resetColumnSizes: () => void

  // 列排序管理
  saveColumnOrder: (order: string[]) => void
  loadColumnOrder: () => string[]
  resetColumnOrder: () => void

  // 列可见性管理
  saveColumnVisibility: (visibility: Record<string, boolean>) => void
  loadColumnVisibility: () => Record<string, boolean>
  resetColumnVisibility: () => void

  // 排序状态管理
  saveSortState: (state: { field: string | null; desc: boolean | null }) => void
  loadSortState: () => { field: string | null; desc: boolean | null }
  resetSortState: () => void

  // 筛选状态管理
  saveFilterState: (state: Record<string, unknown>) => void
  loadFilterState: () => Record<string, unknown>
  resetFilterState: () => void

  // 获取列设置（用于列设置面板）
  getColumnSettings: (table: Table<any>) => ColumnSetting[]
  setColumnVisibility: (table: Table<any>, visibility: Record<string, boolean>) => void

  // 列配置变化处理（用于 TanStack Table 回调）
  handleColumnSizingChange: (updater: any, table: Table<any>) => Record<string, number>
  handleColumnOrderChange: (updater: any, table: Table<any>) => string[]
  handleColumnVisibilityChange: (updater: any, table: Table<any>) => Record<string, boolean>
}

function getStorageKey(moduleName: string, key: string): string {
  return `table_config_${moduleName}_${key}`
}

export function useTableUserConfig(options: UseTableUserConfigOptions): UseTableUserConfigReturn {
  const {
    moduleName,
    configKeys = {
      columnWidths: 'columnWidths',
      columnOrder: 'columnOrder',
      columnVisibility: 'columnVisibility',
      sortState: 'sortState',
      filterState: 'filterState',
    },
    canPersist = () => true,
    defaultColumnWeights = {},
    defaultColumnVisibility = {},
    columnDefinitions = [],
    defaultVisibleColumnWeight = 40,
  } = options

  // 响应式状态
  const savedColumnWeights = ref<Record<string, number>>({ ...defaultColumnWeights })
  const columnOrder = ref<string[]>([])
  const columnVisibility = ref<Record<string, boolean>>({})

  // ========== localStorage 辅助函数 ==========

  function getItem<T>(key: string, defaultValue: T): T {
    try {
      const stored = localStorage.getItem(getStorageKey(moduleName, key))
      if (stored) {
        return JSON.parse(stored) as T
      }
    } catch {
      // ignore parse error
    }
    return defaultValue
  }

  function setItem(key: string, value: unknown): void {
    try {
      localStorage.setItem(getStorageKey(moduleName, key), JSON.stringify(value))
    } catch {
      // ignore storage error
    }
  }

  function removeItem(key: string): void {
    try {
      localStorage.removeItem(getStorageKey(moduleName, key))
    } catch {
      // ignore
    }
  }

  // ========== 列宽管理 ==========

  const saveColumnSizes = (sizes: Record<string, number>) => {
    if (!canPersist('columnWidths')) return
    setItem(configKeys.columnWidths!, sizes)
    console.log(`[${moduleName}] 列宽已保存:`, sizes)
  }

  const loadColumnSizes = (): Record<string, number> => {
    if (!canPersist('columnWidths')) return {}
    const sizes = getItem<Record<string, number>>(configKeys.columnWidths!, {})

    if (Object.keys(sizes).length > 0) {
      savedColumnWeights.value = sizes
      console.log(`[${moduleName}] 列宽权重已加载:`, sizes)
    }
    return sizes
  }

  const resetColumnSizes = () => {
    savedColumnWeights.value = { ...defaultColumnWeights }
    if (!canPersist('columnWidths')) return
    removeItem(configKeys.columnWidths!)
    console.log(`[${moduleName}] 列宽已重置`)
  }

  // ========== 列排序管理 ==========

  const saveColumnOrder = (order: string[]) => {
    if (!canPersist('columnOrder')) return
    setItem(configKeys.columnOrder!, order)
    console.log(`[${moduleName}] 列排序已保存:`, order)
  }

  const loadColumnOrder = (): string[] => {
    if (!canPersist('columnOrder')) return []
    const order = getItem<string[]>(configKeys.columnOrder!, [])

    if (order.length > 0 && columnDefinitions.length > 0) {
      const validIds = columnDefinitions.map((col: any) => col.id || col.accessorKey)
      const hasInvalidIds = order.some((id: string) => !validIds.includes(id))

      if (!hasInvalidIds) {
        const missingIds = validIds.filter((id: string) => !order.includes(id))
        const finalOrder = [...order, ...missingIds]

        columnOrder.value = finalOrder
        console.log(`[${moduleName}] 列排序已加载:`, finalOrder)
        return finalOrder
      } else {
        console.warn(`[${moduleName}] 存储中的列排序包含无效ID，已重置`)
      }
    }
    return []
  }

  const resetColumnOrder = () => {
    columnOrder.value = []
    if (!canPersist('columnOrder')) return
    removeItem(configKeys.columnOrder!)
    console.log(`[${moduleName}] 列排序已重置`)
  }

  // ========== 列可见性管理 ==========

  const saveColumnVisibility = (visibility: Record<string, boolean>) => {
    if (!canPersist('columnVisibility')) return
    setItem(configKeys.columnVisibility!, visibility)
    console.log(`[${moduleName}] 列可见性已保存:`, visibility)
  }

  const loadColumnVisibility = (): Record<string, boolean> => {
    if (!canPersist('columnVisibility')) return columnVisibility.value
    const visibility = getItem<Record<string, boolean>>(configKeys.columnVisibility!, {})

    if (Object.keys(visibility).length > 0) {
      columnVisibility.value = visibility
      console.log(`[${moduleName}] 列可见性已加载:`, visibility)
    } else if (Object.keys(defaultColumnVisibility).length > 0) {
      columnVisibility.value = { ...defaultColumnVisibility }
      console.log(`[${moduleName}] 使用默认列可见性配置:`, defaultColumnVisibility)
    }
    return columnVisibility.value
  }

  const resetColumnVisibility = () => {
    columnVisibility.value = { ...defaultColumnVisibility }
    if (!canPersist('columnVisibility')) return
    removeItem(configKeys.columnVisibility!)
    console.log(`[${moduleName}] 列可见性已重置为默认值:`, defaultColumnVisibility)
  }

  // ========== 排序状态管理 ==========

  const saveSortState = (state: { field: string | null; desc: boolean | null }) => {
    if (!canPersist('sortState')) return
    setItem(configKeys.sortState!, state)
    console.log(`[${moduleName}] 排序状态已保存:`, state)
  }

  const loadSortState = (): { field: string | null; desc: boolean | null } => {
    if (!canPersist('sortState')) return { field: null, desc: null }
    const state = getItem<{ field: string | null; desc: boolean | null }>(configKeys.sortState!, {
      field: null,
      desc: null,
    })
    if (state.field !== null) {
      console.log(`[${moduleName}] 排序状态已加载:`, state)
    }
    return state
  }

  const resetSortState = () => {
    if (!canPersist('sortState')) return
    removeItem(configKeys.sortState!)
    console.log(`[${moduleName}] 排序状态已重置`)
  }

  // ========== 筛选状态管理 ==========

  const saveFilterState = (state: Record<string, unknown>) => {
    if (!canPersist('filterState')) return
    setItem(configKeys.filterState!, state)
    console.log(`[${moduleName}] 筛选状态已保存:`, state)
  }

  const loadFilterState = (): Record<string, unknown> => {
    if (!canPersist('filterState')) return {}
    const state = getItem<Record<string, unknown>>(configKeys.filterState!, {})
    if (Object.keys(state).length > 0) {
      console.log(`[${moduleName}] 筛选状态已加载:`, state)
    }
    return state
  }

  const resetFilterState = () => {
    if (!canPersist('filterState')) return
    removeItem(configKeys.filterState!)
    console.log(`[${moduleName}] 筛选状态已重置`)
  }

  // ========== 列设置面板相关 ==========

  const getColumnSettings = (table: Table<any>): ColumnSetting[] => {
    const allColumns = table.getAllLeafColumns()
    return allColumns.map((column) => {
      const isSelectColumn = column.id === 'select'

      let columnName = column.id
      if (column.columnDef.meta?.title) {
        columnName = column.columnDef.meta.title
      } else {
        const header = column.columnDef.header
        if (typeof header === 'function') {
          // @ts-expect-error header function may require arguments
          const result = header()
          if (typeof result === 'string') {
            columnName = result
          }
        } else if (typeof header === 'string') {
          columnName = header
        }
      }

      return {
        id: column.id,
        name: columnName,
        visible: columnVisibility.value[column.id] !== false,
        disabled: isSelectColumn,
      }
    })
  }

  const setColumnVisibility = (table: Table<any>, visibility: Record<string, boolean>) => {
    table.setColumnVisibility(visibility)
  }

  // ========== TanStack Table 回调处理 ==========

  const handleColumnSizingChange = (updater: any, table: Table<any>): Record<string, number> => {
    const currentSizes = table.getAllLeafColumns().reduce(
      (acc, col) => {
        const id = col.id as string
        const size = col.getSize()
        if (size > 0) {
          acc[id] = size
        }
        return acc
      },
      {} as Record<string, number>
    )

    let newSizing: Record<string, number> = {}
    if (typeof updater === 'function') {
      newSizing = updater(currentSizes)
    } else {
      newSizing = updater
    }

    savedColumnWeights.value = newSizing
    saveColumnSizes(newSizing)

    return newSizing
  }

  const handleColumnOrderChange = (updater: any, _table: Table<any>): string[] => {
    if (typeof updater === 'function') {
      columnOrder.value = updater(columnOrder.value)
    } else {
      columnOrder.value = updater
    }

    saveColumnOrder(columnOrder.value)

    return columnOrder.value
  }

  const handleColumnVisibilityChange = (
    updater: any,
    _table: Table<any>
  ): Record<string, boolean> => {
    const newVisibility = typeof updater === 'function' ? updater(columnVisibility.value) : updater

    for (const columnId in newVisibility) {
      if (newVisibility[columnId] === true && columnVisibility.value[columnId] !== true) {
        savedColumnWeights.value[columnId] = defaultVisibleColumnWeight
      }
    }

    columnVisibility.value = newVisibility
    saveColumnVisibility(columnVisibility.value)
    saveColumnSizes(savedColumnWeights.value)

    return newVisibility
  }

  return {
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
    saveSortState,
    loadSortState,
    resetSortState,
    saveFilterState,
    loadFilterState,
    resetFilterState,
    getColumnSettings,
    setColumnVisibility,
    handleColumnSizingChange,
    handleColumnOrderChange,
    handleColumnVisibilityChange,
  }
}
