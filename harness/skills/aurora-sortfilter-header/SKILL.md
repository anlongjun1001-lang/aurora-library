---
name: aurora-sortfilter-header
triggers:
  - aurora-sfh
  - aurora-sortfilter-header
description: Aurora SortFilter 表头组件体系。基于 Template 驱动架构为 TanStack Table 提供排序和筛选功能，包含 SortFilterHeaderCell 组件、业务 Hook 单例模式、6 种筛选类型、以及与 AuroraSearchSelect 的双向同步。
---

# Aurora SortFilter Header

为 TanStack Table 提供**表头排序/筛选能力**的组件与 Hook 体系。核心组件 `SortFilterHeaderCell` 采用 Template 驱动架构，替代已废弃的 `createSortFilterColumn()` VNode 方案，解决筛选弹窗因组件重建而关闭的问题。

## 快速开始

### 1. 列配置

在 TanStack Table 列定义的 `meta` 中声明排序/筛选能力：

```typescript
import { createColumnHelper } from '@tanstack/vue-table'
const columnHelper = createColumnHelper<DataType>()

const columns = [
  // checkbox — 固定枚举
  columnHelper.accessor('orderState', {
    header: '委托状态',
    meta: { title: '委托状态', sortable: true, filterable: true, filterType: 'checkbox', filterColumn: 'orderState' },
  }),
  // textinput — 文本搜索
  columnHelper.accessor('stockName', {
    header: '股票名称',
    meta: { title: '股票名称', sortable: true, filterable: true, filterType: 'textinput', searchField: 'stockName' },
  }),
  // inputRange — 数值范围
  columnHelper.accessor('netPrice', {
    header: '净价价格',
    meta: { title: '净价价格', unit: '(元)', alignRight: true, sortable: true, filterable: true, filterType: 'inputRange', filterColumn: 'netPrice', precision: 4 },
  }),
  // asyncCheckbox — 异步加载选项
  columnHelper.accessor('traderName', {
    header: '交易员',
    meta: {
      title: '交易员', filterable: true, filterType: 'asyncCheckbox', filterColumn: 'executorId',
      asyncFilterConfig: {
        fetchFn: async (keyword) => { const res = await fetchTraders({ keyword, pageSize: 50 }); return res.data.map(item => ({ id: String(item.id), label: item.name })) },
        placeholder: '搜索交易员', maxDisplayCount: 50,
      },
    },
  }),
  // dateRange — 日期时间范围
  columnHelper.accessor('directionDate', {
    header: '委托日期',
    meta: { title: '委托日期', filterable: true, filterType: 'dateRange', filterColumn: 'directionDate', dateFormat: 'YYYY-MM-DD HH:mm:ss' },
  }),
]
```

### 2. Table 组件中使用 SortFilterHeaderCell

```vue
<SortFilterHeaderCell
  v-for="header in table.getFlatHeaders()"
  :key="header.id"
  :header="header"
  :drag-state="dragState"
  :sortable="header.column.columnDef.meta?.sortable"
  :filterable="header.column.columnDef.meta?.filterable"
  :filter-type="header.column.columnDef.meta?.filterType"
  :filter-value="getFilterState(header)"
  :sort-state="sortState"
  :filter-open-state="getFilterOpenState(header)"
  @filter-change="handleFilterChange(header, $event)"
  @sort-change="handleSortChange"
  @update:filter-open="handleFilterOpenChange(header, $event)"
  @dragstart="handleDragStart" @drop="handleDrop" @resizestart="handleResizeStart"
/>
```

### 3. 选择 Hook 模式

根据请求交互方式选择 Hook 模式：

| 场景 | 适用条件 | 详见 |
|------|---------|------|
| **桥接型** | `index.vue` 的 `buildFilters()` 直接读取 Hook 状态构建查询参数 | [references/scenario-a-bridge.md](references/scenario-a-bridge.md) |
| **通用分发型** | Hook 提供按字段名分发的通用方法，Table 组件不需类型分支 | [references/scenario-b-generic.md](references/scenario-b-generic.md) |

---

## 筛选类型

| filterType | 适用场景 | 值类型 | 详情 |
|-----------|---------|-------|------|
| `checkbox` | 固定枚举值（状态、方向等） | `TableSelectFilterOption[]` | [references/filter-types.md#checkbox](references/filter-types.md#checkbox) |
| `textinput` | 文本模糊搜索（代码、名称等） | `string` | [references/filter-types.md#textinput](references/filter-types.md#textinput) |
| `inputRange` | 数值范围（价格、数量等） | `RangeValue{min,max}` | [references/filter-types.md#inputrange](references/filter-types.md#inputrange) |
| `asyncCheckbox` | 大数据量多选（需异步加载选项） | `TableSelectFilterOption[]` | [references/filter-types.md#asynccheckbox](references/filter-types.md#asynccheckbox) |
| `dateRange` | 日期时间范围 | `DateRangeValue{start,end}` | [references/filter-types.md#daterange](references/filter-types.md#daterange) |
| `custom` | 特殊业务场景 | `any`（通过具名插槽） | [references/filter-types.md#custom](references/filter-types.md#custom) |

自定义筛选通过具名插槽实现：`<template #filter-{fieldId}="{ close, value, onChange, field }">`。

---

## 组件选择

| 组件 | 拖拽 | 列宽 | 排序 | 筛选 |
|------|------|------|------|------|
| `AuroraTableHeaderCell` | ✅ | ✅ | — | — |
| `SortableTableHeader` | ✅ | ✅ | ✅ | — |
| `SortFilterHeaderCell` | ✅ | ✅ | ✅ | ✅ |

- 纯展示表格 → `AuroraTableHeaderCell`
- 仅需排序 → `SortableTableHeader`
- 排序+筛选 → `SortFilterHeaderCell`

---

## 核心架构

### 组件层次

```
<th> SortFilterHeaderCell（整合层）
  ├── SortFilterTableHeader（排序图标 + 筛选图标 + Popover）
  │   └── PopoverContent → 按 filterType 选择筛选内容组件
  │       ├── CheckboxFilterContent      (checkbox)
  │       ├── TextInputFilterContent     (textinput)
  │       ├── InputRangeFilterContent    (inputRange)
  │       ├── AsyncCheckboxFilterContent (asyncCheckbox)
  │       ├── DateRangeFilterContent     (dateRange)
  │       └── Custom Slot               (custom)
  └── resize-handle（列宽调整手柄）
```

### Hook 单例模式

所有业务 Hook 采用**惰性初始化单例模式**，确保父子组件共享同一状态：

```typescript
let globalInstance = null
export function useXxxTableFilters(options?) {
  if (!globalInstance) globalInstance = createGlobalInstance()
  if (options?.onFilterChange) globalInstance.setCallbacks({...})
  return globalInstance
}
```

优势：自动状态共享、零 Pinia Store、路由级生命周期。详见 [references/hook-pattern.md](references/hook-pattern.md)。

### 双向同步（AuroraSearchSelect）

`index.vue` 中 watch Hook 的 `textSearchStates`，自动转换格式同步到 `AuroraSearchSelect`。详见 [references/sync-pattern.md](references/sync-pattern.md)。

---

## 关键文件

### 通用组件
- `src/components/table/header/SortFilterHeaderCell.vue`
- `src/components/table/header/AuroraTableHeaderCell.vue`
- `src/components/table/header/components/SortFilterTableHeader.vue`
- `src/components/table/header/components/SortableTableHeader.vue`
- `src/components/table/header/components/createSortableColumn.ts`
- `src/components/table/header/components/createSortFilterColumn.ts`（已废弃）

### 筛选内容组件
- `src/components/table/header-filter/CheckboxFilterContent.vue`
- `src/components/table/header-filter/TextInputFilterContent.vue`
- `src/components/table/header-filter/InputRangeFilterContent.vue`
- `src/components/table/header-filter/AsyncCheckboxFilterContent.vue`
- `src/components/table/header-filter/DateRangeFilterContent.vue`

### 通用 Hooks
- `src/components/table/header/hooks/useTableColumnInteraction.ts`
- `src/components/table/header/hooks/useTableUserConfig.ts`

### 业务 Hooks（各页面独立）
- `src/views/autoOrder/tabPages/ExecutionDetails/composables/useExecutionTableFilters.ts`
- `src/views/autoOrder/tabPages/InquiryList/composables/useInquiryTableFilters.ts`
- `src/views/autoOrder/tabPages/ExecutionManagement/composables/useRepeatTradeTableFilters.ts`

## 完成标准（Scripts验证）

代码生成完成后，必须通过以下验证：

### 必须通过的Scripts验证

1. **类型检查**：`npm run type-check` 通过（0个类型错误）
2. **代码规范**：`npm run lint` 通过（0个lint错误）
3. **代码格式**：`npm run format:check` 通过（格式正确）
4. **单元测试**：`npm run test` 通过（所有测试通过，如有）
5. **构建验证**：`npm run build` 通过（构建成功）

### SortFilterHeader特定检查

- [ ] 列meta配置完整（title, sortable, filterable, filterType等）
- [ ] filterType选择正确（checkbox/textinput/numberrange/daterange/select/multiselect）
- [ ] 业务Hook正确实现（单例模式）
- [ ] 排序和筛选功能正常工作
- [ ] 与AuroraSearchSelect双向同步正常（如使用）

### 禁止行为

- ❌ 不得修改tsconfig.json/eslintrc放宽规则
- ❌ 不得使用@ts-ignore或eslint-disable绕过检查
- ❌ 不得删除或跳过失败的测试

**只有所有验证通过，才算完成本Skill的开发任务。**
