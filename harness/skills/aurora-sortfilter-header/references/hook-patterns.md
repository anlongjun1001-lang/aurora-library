# Hook 实现模式

本文件详细说明 `useExecutionTableFilters` Hook 的各种实现模式。

## 目录

1. [单例模式（推荐）](#单例模式)
2. [多实例模式（旧版）](#多实例模式)
3. [状态类型定义](#状态类型定义)
4. [配置持久化](#配置持久化)

---

## 单例模式

### 背景

当父组件 (`index.vue`) 和子组件 (`DetailsTable.vue`) 各自使用 Hook 的独立实例时，会导致：
- 筛选状态需要手动通过事件同步
- 代码冗余且容易出错

### 解决方案

将 Hook 改造为**单实例模式**，使父子组件自动共享同一状态。

### 核心原理

```typescript
// 惰性初始化：首次调用时才创建实例
let globalInstance: ReturnType<typeof createInstance> | null = null

export function useExecutionTableFilters() {
  if (!globalInstance) {
    globalInstance = createInstance()
  }
  return globalInstance
}
```

### 完整实现

```typescript
import { ref, computed } from 'vue'
import { useUserShowInfoStore } from '@/stores/user-show-info'

// ============================================
// 类型定义
// ============================================
export interface TableSelectFilterOption {
  id: string
  label: string
  checked: boolean
}

export type TextSearchField = 'instructionId' | 'fundName' | 'securityId' | 'symbol' | 'rivalName'
export type TextSearchStates = Record<TextSearchField, string>
export type FilterColumn = 'orderState' | 'settleSpeed' | 'autoExecPrivilege' | 'autoExecState'
export type InputRangeField = 'netPrice' | 'yield' | 'orderQty'

export interface InputRangeValue {
  min: number | null
  max: number | null
}

export type InputRangeStates = Record<InputRangeField, InputRangeValue>

export interface SortState {
  field: string | null
  desc: boolean | null
}

// ============================================
// 筛选配置
// ============================================
interface FilterConfig {
  key: string
  getDefaultOptions: () => TableSelectFilterOption[]
}

export const FILTER_CONFIGS: Record<FilterColumn, FilterConfig> = {
  orderState: {
    key: 'executionDetailsOrderStateFilter',
    getDefaultOptions: () => [
      { id: '1', label: '未报', checked: false },
      { id: '2', label: '待报', checked: false },
      // ... 更多选项
    ]
  },
  settleSpeed: {
    key: 'executionDetailsSettleSpeedFilter',
    getDefaultOptions: () => [
      { id: '1', label: 'T+0', checked: false },
      { id: '2', label: 'T+1', checked: false },
    ]
  },
  // ... 其他配置
}

// ============================================
// 单实例创建函数
// ============================================
function createGlobalInstance() {
  const userShowInfoStore = useUserShowInfoStore()

  const TEXT_SEARCH_FIELDS: TextSearchField[] = [
    'instructionId', 'fundName', 'securityId', 'symbol', 'rivalName'
  ]

  const INPUT_RANGE_FIELDS: InputRangeField[] = ['netPrice', 'yield', 'orderQty']

  // ========== 筛选状态 ==========
  const filterStates = ref<Record<FilterColumn, TableSelectFilterOption[]>>({
    orderState: FILTER_CONFIGS.orderState.getDefaultOptions(),
    settleSpeed: FILTER_CONFIGS.settleSpeed.getDefaultOptions(),
    autoExecPrivilege: FILTER_CONFIGS.autoExecPrivilege.getDefaultOptions(),
    autoExecState: FILTER_CONFIGS.autoExecState.getDefaultOptions()
  })

  const filterValues = computed<Record<FilterColumn, string[]>>(() => ({
    orderState: filterStates.value.orderState.filter(opt => opt.checked).map(opt => opt.id),
    settleSpeed: filterStates.value.settleSpeed.filter(opt => opt.checked).map(opt => opt.id),
    autoExecPrivilege: filterStates.value.autoExecPrivilege.filter(opt => opt.checked).map(opt => opt.id),
    autoExecState: filterStates.value.autoExecState.filter(opt => opt.checked).map(opt => opt.id)
  }))

  // ========== 排序状态 ==========
  const sortState = ref<SortState>({ field: null, desc: null })

  // ========== 弹窗状态 ==========
  const filterPopoverOpenStates = ref<Record<FilterColumn, boolean>>({
    orderState: false, settleSpeed: false, autoExecPrivilege: false, autoExecState: false
  })

  // ========== 文本搜索状态 ==========
  const textSearchStates = ref<TextSearchStates>({
    instructionId: '', fundName: '', securityId: '', symbol: '', rivalName: ''
  })

  const searchSelectValue = computed(() => {
    const result: { value: string; searchContent: string }[] = []
    TEXT_SEARCH_FIELDS.forEach(field => {
      const content = textSearchStates.value[field]
      if (content?.trim()) {
        result.push({ value: field, searchContent: content.trim() })
      }
    })
    return result
  })

  const textSearchPopoverOpenStates = ref<Record<TextSearchField, boolean>>({
    instructionId: false, fundName: false, securityId: false, symbol: false, rivalName: false
  })

  // ========== InputRange 状态 ==========
  const inputRangeStates = ref<InputRangeStates>({
    netPrice: { min: null, max: null },
    yield: { min: null, max: null },
    orderQty: { min: null, max: null }
  })

  const inputRangePopoverOpenStates = ref<Record<InputRangeField, boolean>>({
    netPrice: false, yield: false, orderQty: false
  })

  // ========== 回调存储 ==========
  let onFilterChangeCallback: ((column: FilterColumn, values: string[]) => void) | undefined
  let onSortChangeCallback: ((sort: SortState) => void) | undefined

  // ========== 弹窗控制 ==========
  const openFilterPopover = (column: FilterColumn) => {
    Object.keys(filterPopoverOpenStates.value).forEach(key => {
      if (key !== column) filterPopoverOpenStates.value[key as FilterColumn] = false
    })
    Object.keys(textSearchPopoverOpenStates.value).forEach(key => {
      textSearchPopoverOpenStates.value[key as TextSearchField] = false
    })
    Object.keys(inputRangePopoverOpenStates.value).forEach(key => {
      inputRangePopoverOpenStates.value[key as InputRangeField] = false
    })
    filterPopoverOpenStates.value[column] = true
  }

  const closeFilterPopover = (column: FilterColumn) => {
    filterPopoverOpenStates.value[column] = false
  }

  const toggleFilterPopover = (column: FilterColumn) => {
    const isCurrentlyOpen = filterPopoverOpenStates.value[column]
    isCurrentlyOpen ? closeFilterPopover(column) : openFilterPopover(column)
  }

  // ========== 文本搜索操作 ==========
  const handleTextSearchChange = (field: TextSearchField, value: string) => {
    textSearchStates.value[field] = value
    userShowInfoStore.setConfigValue('autoOrder', `textSearch_${field}`, value)
    onFilterChangeCallback?.(field as FilterColumn, value ? [value] : [])
  }

  const getTextSearchValue = (field: TextSearchField): string => textSearchStates.value[field]

  const openTextSearchPopover = (field: TextSearchField) => {
    Object.keys(filterPopoverOpenStates.value).forEach(key => {
      filterPopoverOpenStates.value[key as FilterColumn] = false
    })
    Object.keys(textSearchPopoverOpenStates.value).forEach(key => {
      if (key !== field) textSearchPopoverOpenStates.value[key as TextSearchField] = false
    })
    Object.keys(inputRangePopoverOpenStates.value).forEach(key => {
      inputRangePopoverOpenStates.value[key as InputRangeField] = false
    })
    textSearchPopoverOpenStates.value[field] = true
  }

  const closeTextSearchPopover = (field: TextSearchField) => {
    textSearchPopoverOpenStates.value[field] = false
  }

  // ========== InputRange 操作 ==========
  const handleInputRangeChange = (field: InputRangeField, value: InputRangeValue) => {
    inputRangeStates.value[field] = value
    const configKey = `detailsTable${field.charAt(0).toUpperCase() + field.slice(1)}`
    userShowInfoStore.setConfigValue('autoOrder', configKey, value)
    const rangeValues: string[] = []
    if (value.min !== null) rangeValues.push(`min:${value.min}`)
    if (value.max !== null) rangeValues.push(`max:${value.max}`)
    onFilterChangeCallback?.(field as FilterColumn, rangeValues)
  }

  const getInputRangeValue = (field: InputRangeField): InputRangeValue => inputRangeStates.value[field]

  const openInputRangePopover = (field: InputRangeField) => {
    Object.keys(filterPopoverOpenStates.value).forEach(key => {
      filterPopoverOpenStates.value[key as FilterColumn] = false
    })
    Object.keys(textSearchPopoverOpenStates.value).forEach(key => {
      textSearchPopoverOpenStates.value[key as TextSearchField] = false
    })
    Object.keys(inputRangePopoverOpenStates.value).forEach(key => {
      if (key !== field) inputRangePopoverOpenStates.value[key as InputRangeField] = false
    })
    inputRangePopoverOpenStates.value[field] = true
  }

  const closeInputRangePopover = (field: InputRangeField) => {
    inputRangePopoverOpenStates.value[field] = false
  }

  // ========== 筛选操作 ==========
  const handleFilterConfirm = (column: FilterColumn, selected: TableSelectFilterOption[]) => {
    filterStates.value[column] = selected
    userShowInfoStore.setConfigValue('autoOrder', FILTER_CONFIGS[column].key, selected)
    const selectedIds = selected.filter(opt => opt.checked).map(opt => opt.id)
    onFilterChangeCallback?.(column, selectedIds)
  }

  const handleFilterReset = (column: FilterColumn) => {
    const defaultOptions = FILTER_CONFIGS[column].getDefaultOptions()
    filterStates.value[column] = defaultOptions
    userShowInfoStore.setConfigValue('autoOrder', FILTER_CONFIGS[column].key, defaultOptions)
    onFilterChangeCallback?.(column, [])
  }

  // ========== 排序操作 ==========
  const handleSortChange = (field: string | null, desc: boolean | null) => {
    sortState.value = { field, desc }
    userShowInfoStore.setConfigValue('executionDetails', 'executionDetailsSortField', field)
    userShowInfoStore.setConfigValue('executionDetails', 'executionDetailsSortDesc', desc)
    onSortChangeCallback?.({ field, desc })
  }

  const handleHeaderSort = (field: string) => {
    const { field: currentField, desc: currentDesc } = sortState.value
    if (currentField !== field) handleSortChange(field, true)
    else if (currentDesc === true) handleSortChange(field, false)
    else if (currentDesc === false) handleSortChange(null, null)
    else handleSortChange(field, true)
  }

  // ========== 配置加载 ==========
  const loadConfigs = () => {
    Object.entries(FILTER_CONFIGS).forEach(([column, config]) => {
      const savedFilter = userShowInfoStore.getConfigValue<TableSelectFilterOption[]>(
        'autoOrder', config.key, config.getDefaultOptions()
      )
      if (savedFilter) filterStates.value[column as FilterColumn] = savedFilter
    })

    TEXT_SEARCH_FIELDS.forEach(field => {
      const savedValue = userShowInfoStore.getConfigValue<string>('autoOrder', `textSearch_${field}`, '')
      textSearchStates.value[field] = savedValue || ''
    })

    INPUT_RANGE_FIELDS.forEach(field => {
      const configKey = `detailsTable${field.charAt(0).toUpperCase() + field.slice(1)}`
      const savedValue = userShowInfoStore.getConfigValue<InputRangeValue>('autoOrder', configKey, { min: null, max: null })
      if (savedValue) inputRangeStates.value[field] = savedValue
    })

    const savedSortField = userShowInfoStore.getConfigValue<string | null>('executionDetails', 'executionDetailsSortField', null)
    if (savedSortField !== undefined) sortState.value.field = savedSortField

    const savedSortDesc = userShowInfoStore.getConfigValue<boolean | null>('executionDetails', 'executionDetailsSortDesc', null)
    if (savedSortDesc !== undefined) sortState.value.desc = savedSortDesc
  }

  // ========== 重置配置 ==========
  const resetAllConfigs = () => {
    Object.entries(FILTER_CONFIGS).forEach(([column, config]) => {
      const defaultOptions = config.getDefaultOptions()
      filterStates.value[column as FilterColumn] = defaultOptions
      userShowInfoStore.setConfigValue('autoOrder', config.key, defaultOptions)
    })

    TEXT_SEARCH_FIELDS.forEach(field => {
      textSearchStates.value[field] = ''
      userShowInfoStore.setConfigValue('autoOrder', `textSearch_${field}`, '')
    })

    INPUT_RANGE_FIELDS.forEach(field => {
      inputRangeStates.value[field] = { min: null, max: null }
      const configKey = `detailsTable${field.charAt(0).toUpperCase() + field.slice(1)}`
      userShowInfoStore.setConfigValue('autoOrder', configKey, { min: null, max: null })
    })

    sortState.value = { field: null, desc: null }
    userShowInfoStore.setConfigValue('executionDetails', 'executionDetailsSortField', null)
    userShowInfoStore.setConfigValue('executionDetails', 'executionDetailsSortDesc', null)
  }

  // ========== 工具方法 ==========
  const getFilterOptions = (column: FilterColumn): TableSelectFilterOption[] => filterStates.value[column]
  const getFilterValue = (column: FilterColumn): string[] => filterValues.value[column]
  const isSortedBy = (field: string): boolean => sortState.value.field === field
  const getSortDirection = (field: string): 'asc' | 'desc' | null => {
    if (sortState.value.field !== field) return null
    return sortState.value.desc === true ? 'desc' : 'asc'
  }

  // ========== 设置回调 ==========
  const setCallbacks = (callbacks: {
    onFilterChange?: (column: FilterColumn, values: string[]) => void
    onSortChange?: (sort: SortState) => void
  }) => {
    onFilterChangeCallback = callbacks.onFilterChange
    onSortChangeCallback = callbacks.onSortChange
  }

  return {
    filterStates, filterValues, sortState,
    filterPopoverOpenStates, textSearchStates, searchSelectValue,
    textSearchPopoverOpenStates, inputRangeStates, inputRangePopoverOpenStates,
    handleFilterConfirm, handleFilterReset, handleTextSearchChange,
    getTextSearchValue, openTextSearchPopover, closeTextSearchPopover,
    handleInputRangeChange, getInputRangeValue, openInputRangePopover, closeInputRangePopover,
    handleSortChange, handleHeaderSort, openFilterPopover, closeFilterPopover, toggleFilterPopover,
    loadConfigs, resetAllConfigs, getFilterOptions, getFilterValue, isSortedBy, getSortDirection, setCallbacks
  }
}

// ============================================
// 单例导出（惰性初始化）
// ============================================
let globalInstance: ReturnType<typeof createGlobalInstance> | null = null

export function useExecutionTableFilters(options?: {
  onFilterChange?: (column: FilterColumn, values: string[]) => void
  onSortChange?: (sort: SortState) => void
}) {
  if (!globalInstance) {
    globalInstance = createGlobalInstance()
  }

  if (options?.onFilterChange || options?.onSortChange) {
    globalInstance.setCallbacks({
      onFilterChange: options.onFilterChange,
      onSortChange: options.onSortChange
    })
  }

  return globalInstance
}

export default useExecutionTableFilters
```

### 使用方式

#### index.vue（父组件）

```typescript
const {
  filterValues,
  inputRangeStates,
  sortState,
  loadConfigs,
} = useExecutionTableFilters()

// 无需手动同步，状态已自动共享
const handleTableFilterChange = (filter: { column: string; values: string[] }) => {
  reloadData()
}
```

#### DetailsTable.vue（子组件）

```typescript
const {
  filterStates,
  inputRangeStates,
} = useExecutionTableFilters()
// 自动获得共享状态
```

### 关键注意事项

1. **Pinia 初始化时机**：必须使用惰性初始化
   ```typescript
   // ❌ 错误：模块加载时立即初始化
   const globalInstance = createGlobalInstance() // 会报错：Pinia not active
   
   // ✅ 正确：首次调用时才初始化
   if (!globalInstance) globalInstance = createGlobalInstance()
   ```

2. **回调注册**：多个组件注册回调时，后者会覆盖前者。如需支持多监听器可改为数组存储。

3. **生命周期管理**：单例状态持续到页面刷新，如需清理需在路由离开时调用 `resetAllConfigs()`

---

## 多实例模式

旧版实现，每个组件独立实例，需要手动同步状态。**不推荐使用**，仅供参考。

```typescript
export function useExecutionTableFilters(options: UseExecutionTableFiltersOptions) {
  // 每个调用创建独立实例
  const filterStates = ref({...})
  // ...
}
```

---

## 状态类型定义

### Checkbox 筛选

```typescript
export interface TableSelectFilterOption {
  id: string      // 选项ID
  label: string   // 显示文本
  checked: boolean // 是否选中
}

export type FilterColumn = 'orderState' | 'settleSpeed' | 'autoExecPrivilege' | 'autoExecState'
```

### 文本搜索

```typescript
export type TextSearchField = 'instructionId' | 'fundName' | 'securityId' | 'symbol' | 'rivalName'
export type TextSearchStates = Record<TextSearchField, string>
```

### InputRange

```typescript
export type InputRangeField = 'netPrice' | 'yield' | 'orderQty'

export interface InputRangeValue {
  min: number | null
  max: number | null
}

export type InputRangeStates = Record<InputRangeField, InputRangeValue>
```

### 排序

```typescript
export interface SortState {
  field: string | null
  desc: boolean | null
}
```

---

## 配置持久化

### 持久化配置键名

| 字段 | 类型 | 配置键名 |
|------|------|---------|
| orderState | checkbox | `executionDetailsOrderStateFilter` |
| settleSpeed | checkbox | `executionDetailsSettleSpeedFilter` |
| instructionId | textinput | `textSearch_instructionId` |
| fundName | textinput | `textSearch_fundName` |
| netPrice | inputRange | `detailsTableNetPrice` |
| yield | inputRange | `detailsTableYield` |
| orderQty | inputRange | `detailsTableOrderQty` |
| sortField | sort | `executionDetailsSortField` |
| sortDesc | sort | `executionDetailsSortDesc` |

### 模块名配置

```typescript
const MODULE_NAME = 'executionDetails'           // 排序配置模块
const TABLE_CONFIG_MODULE_NAME = 'autoOrder'     // 筛选配置模块
```

### 保存配置

```typescript
userShowInfoStore.setConfigValue(
  TABLE_CONFIG_MODULE_NAME,
  FILTER_CONFIGS[column].key,
  selected
)
```

### 加载配置

```typescript
const savedFilter = userShowInfoStore.getConfigValue<TableSelectFilterOption[]>(
  TABLE_CONFIG_MODULE_NAME,
  config.key,
  config.getDefaultOptions()
)
```

---

## 实施检查清单

- [ ] 重写 `useExecutionTableFilters.ts` 为单例模式
- [ ] 验证 `index.vue` 中 `buildFilters()` 能正确读取状态
- [ ] 验证 `DetailsTable.vue` 筛选交互正常
- [ ] 验证 `handleTableFilterChange` 无需手动同步也能触发重载
- [ ] 测试持久化功能（刷新后筛选状态保留）
- [ ] 测试 Pinia 初始化时机（确保无"getActivePinia"错误）
