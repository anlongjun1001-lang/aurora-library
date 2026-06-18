---
name: aurora-table-harness
description: Aurora项目表格开发标准操作手册。基于@tanstack/vue-table和@visactor/vtable，提供表格开发的标准模板、配置规范和常见场景解决方案。
trigger:
  - aurora-table-harness
  - 表格开发
  - table
  - tanstack table
---

# Aurora 表格开发Harness - 表格组件标准操作手册

## 核心理念

表格是金融系统的核心展示组件。好的表格应该**高性能、易配置、类型安全**。本Harness提供基于TanStack Table和VTable的表格开发规范，防止AI生成低效、难以维护的表格代码。

## 一、技术选型

### 1.1 选型矩阵

| 场景 | 推荐方案 | 说明 |
|------|----------|------|
| 常规数据表格 | @tanstack/vue-table | 功能丰富，生态完善 |
| 大数据量表格 | @visactor/vtable | 高性能渲染 |
| 需要排序筛选 | TanStack + SortFilterHeader | 已有封装 |
| 实时数据表格 | WebSocket + HTTP混合 | 使用aurora-ws-http-table |

### 1.2 基础依赖

```typescript
import {
  useVueTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel
} from '@tanstack/vue-table'
import type { ColumnDef, SortingState } from '@tanstack/vue-table'
```

## 二、表格开发标准流程

### 2.1 开发步骤

```
1. 定义列配置（ColumnDef）
2. 定义数据类型
3. 创建表格实例（useVueTable）
4. 渲染表格模板
5. 添加交互功能（排序、筛选、分页）
6. 优化性能（虚拟滚动等）
```

### 2.2 标准模板

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  useVueTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  FlexRender
} from '@tanstack/vue-table'
import type { ColumnDef, SortingState, ColumnFiltersState } from '@tanstack/vue-table'
import SortFilterHeaderCell from '@/components/SortFilterHeaderCell.vue'
import type { OrderItem } from '../service'

// ========== Props ==========
interface Props {
  data: OrderItem[]
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
})

const emit = defineEmits<{
  'row-click': [item: OrderItem]
}>()

// ========== 状态 ==========
const sorting = ref<SortingState>([])
const columnFilters = ref<ColumnFiltersState>([])

// ========== 列定义 ==========
const columns = computed<ColumnDef<OrderItem>[]>(() => [
  {
    accessorKey: 'orderNo',
    header: '订单编号',
    cell: ({ row }) => row.original.orderNo
  },
  {
    accessorKey: 'status',
    header: '状态',
    cell: ({ row }) => {
      const statusMap = {
        pending: '待处理',
        processing: '处理中',
        completed: '已完成'
      }
      return statusMap[row.original.status] || row.original.status
    }
  },
  {
    accessorKey: 'amount',
    header: '金额',
    cell: ({ row }) => `¥${row.original.amount.toFixed(2)}`
  },
  {
    accessorKey: 'createTime',
    header: '创建时间',
    cell: ({ row }) => formatDate(row.original.createTime)
  },
  {
    id: 'actions',
    header: '操作',
    cell: ({ row }) => h('div', [
      h('button', {
        class: 'btn btn-sm btn-primary',
        onClick: () => handleView(row.original)
      }, '查看')
    ])
  }
])

// ========== 表格实例 ==========
const table = useVueTable({
  get data() { return props.data },
  get columns() { return columns.value },
  state: {
    get sorting() { return sorting.value },
    get columnFilters() { return columnFilters.value }
  },
  onSortingChange: (updater) => {
    sorting.value = typeof updater === 'function' ? updater(sorting.value) : updater
  },
  onColumnFiltersChange: (updater) => {
    columnFilters.value = typeof updater === 'function' ? updater(columnFilters.value) : updater
  },
  getCoreRowModel: getCoreRowModel(),
  getSortedRowModel: getSortedRowModel(),
  getFilteredRowModel: getFilteredRowModel(),
  getPaginationRowModel: getPaginationRowModel()
})

// ========== 方法 ==========
function handleView(item: OrderItem) {
  emit('row-click', item)
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleString('zh-CN')
}
</script>

<template>
  <div class="overflow-x-auto">
    <!-- 加载状态 -->
    <div v-if="loading" class="flex justify-center py-8">
      <span class="loading loading-spinner loading-lg"></span>
    </div>
    
    <!-- 空数据 -->
    <div v-else-if="!data.length" class="text-center py-8 text-gray-500">
      暂无数据
    </div>
    
    <!-- 表格 -->
    <table v-else class="table w-full">
      <thead>
        <tr 
          v-for="headerGroup in table.getHeaderGroups()" 
          :key="headerGroup.id"
        >
          <th 
            v-for="header in headerGroup.headers" 
            :key="header.id"
            :class="{ 'cursor-pointer': header.column.getCanSort() }"
            @click="header.column.getToggleSortingHandler()?.($event)"
          >
            <FlexRender
              v-if="!header.isPlaceholder"
              :render="header.column.columnDef.header"
              :props="header.getContext()"
            />
            <!-- 排序指示器 -->
            <span v-if="header.column.getIsSorted()" class="ml-1">
              {{ header.column.getIsSorted() === 'asc' ? '↑' : '↓' }}
            </span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr 
          v-for="row in table.getRowModel().rows" 
          :key="row.id"
          class="hover:bg-base-200"
          @click="emit('row-click', row.original)"
        >
          <td 
            v-for="cell in row.getVisibleCells()" 
            :key="cell.id"
          >
            <FlexRender
              :render="cell.column.columnDef.cell"
              :props="cell.getContext()"
            />
          </td>
        </tr>
      </tbody>
    </table>
    
    <!-- 分页 -->
    <div class="flex justify-between items-center mt-4">
      <div class="text-sm text-gray-500">
        共 {{ table.getRowCount() }} 条
      </div>
      <div class="join">
        <button 
          class="join-item btn btn-sm"
          :disabled="!table.getCanPreviousPage()"
          @click="table.previousPage()"
        >
          上一页
        </button>
        <button class="join-item btn btn-sm">
          {{ table.getState().pagination.pageIndex + 1 }} / {{ table.getPageCount() }}
        </button>
        <button 
          class="join-item btn btn-sm"
          :disabled="!table.getCanNextPage()"
          @click="table.nextPage()"
        >
          下一页
        </button>
      </div>
    </div>
  </div>
</template>
```

## 三、列配置规范

### 3.1 列定义类型

```typescript
type ColumnDef<TData> = {
  // 数据字段名（用于 accessorKey）
  accessorKey?: string
  // 唯一标识（用于自定义列）
  id?: string
  // 表头显示
  header?: string | ((props: HeaderContext<TData>) => VNode)
  // 单元格渲染
  cell?: (props: CellContext<TData>) => VNode | string | number
  // 是否启用排序
  enableSorting?: boolean
  // 是否启用筛选
  enableColumnFilter?: boolean
  // 列宽
  size?: number
  // 最小列宽
  minSize?: number
}
```

### 3.2 常见列类型模板

```typescript
// 文本列
{
  accessorKey: 'name',
  header: '名称'
}

// 状态列（带映射）
{
  accessorKey: 'status',
  header: '状态',
  cell: ({ row }) => {
    const map = { active: '启用', inactive: '禁用' }
    return map[row.original.status] || row.original.status
  }
}

// 金额列（格式化）
{
  accessorKey: 'amount',
  header: '金额',
  cell: ({ row }) => `¥${row.original.amount.toFixed(2)}`
}

// 时间列（格式化）
{
  accessorKey: 'createTime',
  header: '创建时间',
  cell: ({ row }) => formatDate(row.original.createTime)
}

// 操作列（自定义渲染）
{
  id: 'actions',
  header: '操作',
  cell: ({ row }) => h('div', [
    h('button', { class: 'btn btn-sm' }, '编辑'),
    h('button', { class: 'btn btn-sm btn-error ml-2' }, '删除')
  ])
}
```

## 四、排序与筛选

### 4.1 基础排序

```typescript
const sorting = ref<SortingState>([])

const table = useVueTable({
  // ...
  state: {
    get sorting() { return sorting.value }
  },
  onSortingChange: (updater) => {
    sorting.value = typeof updater === 'function' ? updater(sorting.value) : updater
  },
  getSortedRowModel: getSortedRowModel()
})
```

### 4.2 使用SortFilterHeaderCell

```typescript
import SortFilterHeaderCell from '@/components/SortFilterHeaderCell.vue'

const columns = computed<ColumnDef<OrderItem>[]>(() => [
  {
    accessorKey: 'status',
    header: ({ column }) => h(SortFilterHeaderCell, {
      column,
      title: '状态',
      filterType: 'select',
      filterOptions: [
        { label: '待处理', value: 'pending' },
        { label: '处理中', value: 'processing' },
        { label: '已完成', value: 'completed' }
      ]
    })
  }
])
```

### 4.3 筛选状态管理

```typescript
const columnFilters = ref<ColumnFiltersState>([])

const table = useVueTable({
  // ...
  state: {
    get columnFilters() { return columnFilters.value }
  },
  onColumnFiltersChange: (updater) => {
    columnFilters.value = typeof updater === 'function' ? updater(columnFilters.value) : updater
  },
  getFilteredRowModel: getFilteredRowModel()
})
```

## 五、分页规范

### 5.1 客户端分页

```typescript
const pagination = ref({
  pageIndex: 0,
  pageSize: 10
})

const table = useVueTable({
  // ...
  state: {
    get pagination() { return pagination.value }
  },
  onPaginationChange: (updater) => {
    pagination.value = typeof updater === 'function' ? updater(pagination.value) : updater
  },
  getPaginationRowModel: getPaginationRowModel()
})
```

### 5.2 服务端分页

```typescript
// 不使用getPaginationRowModel，手动管理分页
const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)

async function fetchData() {
  const result = await getOrderList({
    pageNum: pageNum.value,
    pageSize: pageSize.value
  })
  data.value = result.list
  total.value = result.total
}
```

## 六、性能优化

### 6.1 大数据量优化

```typescript
// 使用虚拟滚动
import { useVirtualizer } from '@tanstack/vue-virtual'

const parentRef = ref<HTMLElement>()

const virtualizer = useVirtualizer({
  count: rows.value.length,
  getScrollElement: () => parentRef.value,
  estimateSize: () => 40,
  overscan: 5
})
```

### 6.2 减少重渲染

```typescript
// 使用shallowRef减少深层响应
const data = shallowRef<OrderItem[]>([])

// 使用computed缓存列配置
const columns = computed(() => [...])

// 使用memo缓存行数据
const rowData = computed(() => {
  return data.value.map(item => ({
    ...item,
    displayAmount: formatAmount(item.amount)
  }))
})
```

## 七、表格开发检查清单

### 7.1 开发前

- [ ] 确认数据量大小（决定是否需要虚拟滚动）
- [ ] 确认是否需要排序/筛选/分页
- [ ] 确认是否有实时数据更新需求
- [ ] 搜索项目中类似表格作为参考

### 7.2 开发中

- [ ] 列定义完整，包含header和cell
- [ ] 状态列有值映射
- [ ] 金额列有格式化
- [ ] 时间列有格式化
- [ ] 操作列按钮有事件绑定
- [ ] 处理了loading状态
- [ ] 处理了空数据状态

### 7.3 开发后

- [ ] 排序功能正常
- [ ] 筛选功能正常（如有）
- [ ] 分页功能正常（如有）
- [ ] 大数据量下性能可接受
- [ ] 响应式布局正常

## 八、常见反模式

### 8.1 在cell中使用复杂逻辑

```typescript
// ❌ 错误：cell中包含大量逻辑
{
  cell: ({ row }) => {
    const data = row.original
    const formatted = formatData(data)
    const validated = validateData(formatted)
    const display = createDisplay(validated)
    return display
  }
}

// ✅ 正确：提取到computed或工具函数
const displayData = computed(() => {
  return data.value.map(item => ({
    ...item,
    displayValue: createDisplay(validateData(formatData(item)))
  }))
})
```

### 8.2 不使用类型定义

```typescript
// ❌ 错误：缺少类型
columns: [
  { accessorKey: 'name', header: '名称' }
]

// ✅ 正确：使用泛型类型
const columns = computed<ColumnDef<OrderItem>[]>(() => [
  { accessorKey: 'name', header: '名称' }
])
```

## 完成标准（Scripts验证）

代码生成完成后，必须通过以下验证：

### 必须通过的Scripts验证

1. **类型检查**：`npm run type-check` 通过（0个类型错误）
2. **代码规范**：`npm run lint` 通过（0个lint错误）
3. **代码格式**：`npm run format:check` 通过（格式正确）
4. **单元测试**：`npm run test` 通过（所有测试通过，如有）
5. **构建验证**：`npm run build` 通过（构建成功）

### 表格特定检查

- [ ] 列定义有完整的类型标注
- [ ] 大数据量（>100行）使用了虚拟滚动
- [ ] 排序/筛选功能正常工作
- [ ] 表格在浏览器中正常渲染（如可测试）
- [ ] 响应式数据更新正常

### 禁止行为

- ❌ 不得修改tsconfig.json/eslintrc放宽规则
- ❌ 不得使用@ts-ignore或eslint-disable绕过检查
- ❌ 不得删除或跳过失败的测试

**只有所有验证通过，才算完成本Skill的开发任务。**

---

**记住：表格是数据密集型组件。类型安全、性能优化、状态管理规范是表格开发的三大核心。遵循本Harness，让AI生成高效、可维护的表格代码。**
