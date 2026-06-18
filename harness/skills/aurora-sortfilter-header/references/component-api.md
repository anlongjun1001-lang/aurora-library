# 组件 API 参考

本文档详细说明 SortFilter 表头相关组件的 Props、Events 和 Slots。

## 目录

1. [SortFilterHeaderCell](#sortfilterheadercell)
2. [SortFilterTableHeader](#sortfiltertableheader)
3. [CheckboxFilterContent](#checkboxfiltercontent)
4. [TextInputFilterContent](#textinputfiltercontent)
5. [InputRangeFilterContent](#inputrangefiltercontent)

---

## SortFilterHeaderCell

**文件位置**: `src/components/table/header/SortFilterHeaderCell.vue`

整合拖拽排序、列宽调整、排序、筛选功能的表头单元格组件。

### Props

```typescript
interface Props {
  // 基础属性
  header: Header<any, any>           // TanStack Table 表头对象
  dragState?: DragState              // 拖拽状态
  draggable?: boolean                // 是否可拖拽 (默认: true)
  resizable?: boolean                // 是否可调整宽度 (默认: true)
  customClass?: string               // 自定义类名

  // 排序/筛选相关
  filterable?: boolean               // 是否启用筛选 (默认: false)
  sortable?: boolean                 // 是否启用排序 (默认: false)
  filterType?: FilterType | string   // 筛选类型
  filterValue?: FilterValue          // 筛选值
  sortState?: SortState | null       // 排序状态
  filterOpenState?: boolean          // 筛选弹窗打开状态
  textInputPlaceholder?: string      // 文本输入筛选的占位符
}

type FilterType = 'checkbox' | 'textinput' | 'inputRange' | 'dateRange' | 'numberRange' | 'custom'

export type FilterValue = 
  | TableSelectFilterOption[]    // checkbox
  | string                        // textinput
  | RangeValue                    // inputRange
  | any                          // custom

export interface RangeValue {
  min: number | null
  max: number | null
}
```

### Events

```typescript
// 拖拽事件
dragstart: [event: DragEvent, columnId: string]
dragover: [event: DragEvent]
dragenter: [event: DragEvent]
dragleave: [event: DragEvent]
drop: [event: DragEvent, columnId: string]
dragend: [event: DragEvent]
resizestart: [event: MouseEvent | TouchEvent, resizeHandler?: (event: MouseEvent | TouchEvent) => void]

// 筛选/排序事件
filterChange: [value: FilterValue]
sortChange: [field: string | null, desc: boolean | null]
update:filterOpen: [value: boolean]
```

### Slots

```typescript
// 自定义筛选内容插槽
<slot :name="customSlotName" 
      :close="close" 
      :value="filterValue" 
      :on-change="handleFilterChange" 
      :field="fieldId" />

// 标题额外内容插槽
<slot name="title-extra" :header="header" />
```

### 使用示例

```vue
<template>
  <SortFilterHeaderCell
    v-for="header in table.getFlatHeaders()"
    :key="header.id"
    :header="header"
    :drag-state="dragState"
    :draggable="true"
    :resizable="true"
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
    @drop="handleDrop"
    @resizestart="handleResizeStart"
  />
</template>
```

---

## SortFilterTableHeader

**文件位置**: `src/components/table/header/components/SortFilterTableHeader.vue`

处理排序图标、筛选图标、标题渲染、弹窗控制。

### Props

```typescript
interface Props {
  field: string                      // 字段标识
  title: string                      // 标题文本
  unit?: string                      // 单位
  align?: 'left' | 'center' | 'right' // 对齐方式 (默认: 'left')
  
  sortable?: boolean                 // 是否启用排序 (默认: false)
  sortState?: SortState | null       // 排序状态
  onSortChange?: (field: string | null, desc: boolean | null) => void
  
  filterable?: boolean               // 是否启用筛选 (默认: false)
  hasFilterValue?: boolean           // 是否有筛选值
  modelValue?: boolean               // 弹窗打开状态 (v-model)
}
```

### 排序状态循环

排序状态遵循循环：null → desc → asc → null

```
首次点击：null → desc（降序）
再次点击：desc → asc（升序）
第三次点击：asc → null（取消排序）
```

---

## CheckboxFilterContent

**文件位置**: `src/components/table/header-filter/CheckboxFilterContent.vue`

复选框筛选内容组件，支持搜索、全选、清空功能。

### Props

```typescript
interface Props {
  options: TableSelectFilterOption[]  // 选项列表
}

interface TableSelectFilterOption {
  id: string
  label: string
  checked: boolean
}
```

### 功能特性

- **搜索过滤选项**：支持实时搜索过滤选项列表
- **全选/清空功能**：一键全选或清空所有选项
- **选中数量显示**：显示当前选中项数量
- **实时更新**：不关闭弹窗即可看到更新结果

### UI 布局

```
┌─────────────────────────────┐
│ 🔍 搜索选项...               │
├─────────────────────────────┤
│ ☑️ 选项1                    │
│ ☐ 选项2                     │
│ ☑️ 选项3                    │
├─────────────────────────────┤
│ 全选    清空    已选3项     │
└─────────────────────────────┘
```

---

## TextInputFilterContent

**文件位置**: `src/components/table/header-filter/TextInputFilterContent.vue`

文本输入筛选内容组件，支持防抖输入。

### Props

```typescript
interface Props {
  /** 搜索占位符 */
  placeholder?: string;
  
  /** 当前搜索值 */
  value?: string;
}
```

### Events

```typescript
interface Emits {
  /** 值变更事件（防抖触发，300ms） */
  (e: 'change', value: string): void;
}
```

### 功能特性

- **实时触发**：输入即变更，类似 CheckboxFilterContent
- **防抖处理**：使用 300ms 防抖，避免频繁触发
- **搜索图标**：输入框左侧显示搜索图标
- **清空按钮**：输入框右侧显示清空按钮（当有值时）

### UI 设计

```
┌─────────────────────────────┐
│  🔍  请输入搜索内容...    ✕  │
└─────────────────────────────┘
```

- 宽度: 200px
- 内边距: 12px
- 输入框高度: 32px
- 圆角: 4px
- 边框: 1px solid #D9D9D9
- 聚焦边框: #1B5DFE

### 实现示例

```vue
<script setup lang="ts">
import { ref, watch, onUnmounted } from 'vue'

const props = defineProps<{
  value?: string
  placeholder?: string
}>()

const emit = defineEmits<{
  (e: 'change', value: string): void
}>()

const localValue = ref(props.value || '')
let debounceTimer: number | null = null

const handleInput = () => {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = window.setTimeout(() => {
    emit('change', localValue.value)
  }, 300)
}

const handleClear = () => {
  localValue.value = ''
  emit('change', '')
}

watch(() => props.value, (newVal) => {
  localValue.value = newVal || ''
})

onUnmounted(() => {
  if (debounceTimer) clearTimeout(debounceTimer)
})
</script>
```

---

## InputRangeFilterContent

**文件位置**: `src/components/table/header-filter/InputRangeFilterContent.vue`

数值范围筛选组件，支持最小值和最大值输入。

### Props

```typescript
interface Props {
  /** 当前范围值 */
  value?: RangeValue;
  
  /** 输入框占位符 [最小值占位符, 最大值占位符] */
  placeholder?: [string, string];
  
  /** 数值精度（小数位数） */
  precision?: number;
  
  /** 最小值限制 */
  min?: number;
  
  /** 最大值限制 */
  max?: number;
  
  /** 分隔符 */
  separator?: string;
}

interface RangeValue {
  min: number | null
  max: number | null
}
```

### Events

```typescript
interface Emits {
  /** 值变更事件 */
  (e: 'change', value: RangeValue): void;
}
```

### 功能特性

- **双输入框**：分别输入最小值和最大值
- **精度控制**：支持设置小数位数（如价格精度4位）
- **范围限制**：支持设置全局最小/最大值限制
- **实时触发**：值变更立即触发，不关闭弹窗
- **清空功能**：支持一键清空

### UI 设计

```
┌─────────────────────────────┐
│  [最小值]  ~  [最大值]    ✕  │
└─────────────────────────────┘
```

- 宽度: 224px
- 内边距: 12px
- 输入框宽度: 200px（整体）
- 分隔符: ~

### 在 SortFilterHeaderCell 中使用

```typescript
// 导入
import InputRangeFilterContent from '../header-filter/InputRangeFilterContent.vue'
import type { RangeValue } from '@/components/aurora-ui/range-input'

// 在 hasFilterValue 计算属性中添加判断
const hasFilterValue = computed(() => {
  if (props.filterType === 'inputRange') {
    const rangeValue = props.filterValue as RangeValue
    return rangeValue.min !== null || rangeValue.max !== null
  }
  // ... 其他类型判断
})
```

```vue
<!-- 模板中添加 inputRange 分支 -->
<template v-else-if="filterType === 'inputRange' && !useCustomSlot">
  <InputRangeFilterContent
    :value="(filterValue as RangeValue) || { min: null, max: null }"
    @change="handleFilterChange"
  />
</template>
```

---

## 组件层次结构

```
DetailsTable.vue (容器)
├── 固定表头区域
│   └── SortFilterHeaderCell.vue (整合组件)
│       ├── 拖拽排序逻辑 (来自 AuroraTableHeaderCell)
│       ├── 列宽调整逻辑 (来自 AuroraTableHeaderCell)
│       └── SortFilterTableHeader (嵌入：排序、筛选 UI)
│           ├── CheckboxFilterContent (复选框筛选)
│           ├── TextInputFilterContent (文本输入筛选)
│           └── InputRangeFilterContent (数值范围筛选)
└── 可滚动表体区域
```

---

## 职责分离

| 层级 | 职责 | 数据流 |
|------|------|--------|
| **列配置 (table-columns.ts)** | 纯元数据定义 | `meta: { filterable: true, sortable: true, filterType: 'checkbox' }` |
| **Hook (useExecutionTableFilters.ts)** | 状态管理 | 筛选状态、排序状态、弹窗状态 |
| **SortFilterHeaderCell.vue** | 渲染协调 | 根据 meta 决定是否渲染筛选/排序，绑定状态 |
| **原子组件** | UI 展示 | CheckboxFilterContent, TextInputFilterContent, InputRangeFilterContent |
