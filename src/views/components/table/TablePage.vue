<script setup lang="ts">
import { ref } from 'vue'
import AuroraDataTable from '@/components/aurora-plus/table/AuroraDataTable.vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { highlightVueCode } from '@/utils/highlight-vue-code'

// 源代码显示控制
const showSource = ref<Record<string, boolean>>({})

function toggleSource(key: string) {
  showSource.value[key] = !showSource.value[key]
}

const decodeSourceCode = (code: string | undefined) => {
  return code?.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
}

// 代码高亮：示例源码历史上已做实体转义，先还原再交给公共高亮工具统一转义。
const highlightCode = (code: string | undefined) =>
  highlightVueCode(decodeSourceCode(code), 'code-')

// ===== Table 组件数据 =====
const tableIntro = {
  title: 'Table 表格',
  description:
    'AuroraDataTable 是基于 TanStack Table 封装的高性能数据表格组件，支持虚拟滚动、列拖拽排序、列宽调整、筛选排序、行选择等丰富功能。适用于大数据量展示场景。',
  usage: [
    '金融数据、交易列表等大数据量展示',
    '需要列拖拽排序和宽度调整的场景',
    '需要行选择和批量操作的场景',
    '需要虚拟滚动优化性能的场景',
  ],
  features: [
    '基于 TanStack Table，支持排序、筛选、分页',
    '虚拟滚动，支持海量数据流畅展示',
    '列拖拽排序，支持持久化配置',
    '状态缓存可开关，支持缓存排序、筛选、列宽、列顺序/位置、列显隐',
    '列宽调整（相邻列权重分配）',
    '行选择（单选/多选）',
    '行展开（子表格/详情展示）',
    '单元格编辑，支持输入、下拉、搜索下拉、日期选择等编辑类型',
    '无限滚动加载',
    '右键菜单支持',
    '支持自定义单元格和表头插槽',
    '支持两层分组表头',
  ],
}

const tablePropsData = [
  { prop: 'data', desc: '表格数据', type: 'T[]', default: '[]' },
  {
    prop: 'columns',
    desc: '列定义（基于 TanStack Table 的 ColumnDef）',
    type: 'ColumnDef<T, any>[]',
    default: '[]',
  },
  { prop: 'height', desc: '表格高度', type: 'number | string', default: "'100%'" },
  { prop: 'rowHeight', desc: '行高（像素）', type: 'number', default: '40' },
  {
    prop: 'expandedRowHeight',
    desc: '展开子行行高（像素），默认与 rowHeight 一致',
    type: 'number',
    default: 'rowHeight',
  },
  { prop: 'loading', desc: '加载状态', type: 'boolean', default: 'false' },
  { prop: 'showRowSelection', desc: '是否显示行选择列', type: 'boolean', default: 'false' },
  { prop: 'showRowExpand', desc: '是否显示行展开列', type: 'boolean', default: 'false' },
  { prop: 'enableVirtualScroll', desc: '是否启用虚拟滚动', type: 'boolean', default: 'true' },
  { prop: 'enableColumnDrag', desc: '是否启用列拖拽排序', type: 'boolean', default: 'true' },
  { prop: 'enableColumnResize', desc: '是否启用列宽调整', type: 'boolean', default: 'true' },
  { prop: 'columnWeights', desc: '列宽权重配置', type: 'Record<string, number>', default: '{}' },
  { prop: 'emptyText', desc: '空数据提示文本', type: 'string', default: "'暂无数据'" },
  { prop: 'tableId', desc: '表格唯一标识（用于本地存储配置）', type: 'string', default: '-' },
  {
    prop: 'persistConfig',
    desc: '是否持久化表格配置，支持按项开关列宽、列顺序、列显隐、排序、筛选',
    type: 'boolean | PersistConfig',
    default: 'false',
  },
  {
    prop: 'showToolbar',
    desc: '是否显示工具栏（刷新、设置按钮）',
    type: 'boolean',
    default: 'false',
  },
  {
    prop: 'enableHeaderGroups',
    desc: '是否启用分组表头（多层 thead）。需配合列定义的嵌套结构或 meta.group 使用',
    type: 'boolean',
    default: 'false',
  },
  {
    prop: 'columnGroupMap',
    desc: '列分组映射，用于列拖拽边界校验。key 为叶子列 id，value 为分组标识。不传时自动从 meta.group 推导',
    type: 'Record<string, string | undefined>',
    default: '-',
  },
  {
    prop: 'contextMenuOptions',
    desc: '右键菜单配置项。支持静态数组或按行动态函数 (row, rowIndex) => ContextMenuOption[]',
    type: 'ContextMenuOption[] | ((row: T, rowIndex: number) => ContextMenuOption[])',
    default: '-',
  },
]

const tableEventsData = [
  { event: 'selection-change', desc: '行选择变化时触发', params: '(selectedRows: T[])' },
  {
    event: 'row-click',
    desc: '行点击时触发',
    params: '(row: T, index: number, event: MouseEvent)',
  },
  {
    event: 'row-right-click',
    desc: '行右键点击时触发',
    params: '(row: T, index: number, event: MouseEvent)',
  },
  {
    event: 'sort-change',
    desc: '排序变化时触发',
    params: '(sort: { field: string | null, desc: boolean | null })',
  },
  {
    event: 'filter-change',
    desc: '筛选变化时触发',
    params: '(filter: { column: string, values: string[] })',
  },
  { event: 'load-more', desc: '滚动到底部加载更多时触发', params: '()' },
  { event: 'column-order-change', desc: '列顺序变化时触发', params: '(order: string[])' },
  { event: 'refresh', desc: '点击刷新按钮时触发', params: '()' },
  { event: 'column-settings', desc: '点击设置按钮时触发', params: '()' },
  { event: 'cell-edit-end', desc: '单元格编辑结束时触发', params: 'CellEditEndPayload' },
  {
    event: 'context-menu-action',
    desc: '右键菜单项点击时触发（配置式菜单）',
    params: '(payload: { action, option, row, rowIndex })',
  },
]

// 表格演示数据
interface DemoTableItem {
  id: string
  name: string
  age: number
  role: string
  status: string
  salary: number
  department: string
  hireDate?: string
}

const demoTableData = ref<DemoTableItem[]>([
  {
    id: '1',
    name: '张三',
    age: 28,
    role: '前端工程师',
    status: '在职',
    salary: 25000,
    department: '技术部',
  },
  {
    id: '2',
    name: '李四',
    age: 32,
    role: '后端工程师',
    status: '在职',
    salary: 30000,
    department: '技术部',
  },
  {
    id: '3',
    name: '王五',
    age: 25,
    role: '产品经理',
    status: '试用期',
    salary: 20000,
    department: '产品部',
  },
  {
    id: '4',
    name: '赵六',
    age: 35,
    role: '技术总监',
    status: '在职',
    salary: 50000,
    department: '技术部',
  },
  {
    id: '5',
    name: '孙七',
    age: 29,
    role: 'UI设计师',
    status: '在职',
    salary: 22000,
    department: '设计部',
  },
  {
    id: '6',
    name: '周八',
    age: 27,
    role: '测试工程师',
    status: '在职',
    salary: 18000,
    department: '技术部',
  },
  {
    id: '7',
    name: '吴九',
    age: 31,
    role: '运维工程师',
    status: '在职',
    salary: 26000,
    department: '技术部',
  },
  {
    id: '8',
    name: '郑十',
    age: 26,
    role: '数据分析师',
    status: '试用期',
    salary: 23000,
    department: '数据部',
  },
])

type DemoFilterColumn = keyof Pick<
  DemoTableItem,
  'name' | 'age' | 'role' | 'status' | 'salary' | 'department'
>

const demoFilterColumns: DemoFilterColumn[] = [
  'name',
  'age',
  'role',
  'status',
  'salary',
  'department',
]

const activeDemoFilters = ref<Partial<Record<DemoFilterColumn, string[]>>>({})
const filteredDemoTableData = ref<DemoTableItem[]>([...demoTableData.value])

const isDemoFilterColumn = (column: string): column is DemoFilterColumn => {
  return demoFilterColumns.includes(column as DemoFilterColumn)
}

const applyDemoFilters = () => {
  filteredDemoTableData.value = demoTableData.value.filter((row) => {
    return demoFilterColumns.every((column) => {
      const values = activeDemoFilters.value[column]
      if (!values?.length) return true

      // 数值范围筛选（年龄、薪资）
      if (column === 'age' || column === 'salary') {
        const numValue = Number(row[column])
        if (values.length >= 2) {
          const min = Number(values[0])
          const max = Number(values[1])
          if (!isNaN(min) && numValue < min) return false
          if (!isNaN(max) && numValue > max) return false
          return true
        }
        // 只有一个值时，按包含匹配（兼容回退）
        return String(row[column]).includes(values[0] || '')
      }

      // 文本 / checkbox 筛选：字符串包含匹配
      const rowValue = String(row[column]).toLowerCase()
      return values.some((value) => rowValue.includes(String(value).toLowerCase()))
    })
  })
}

const demoTableColumns: ColumnDef<DemoTableItem, any>[] = [
  {
    accessorKey: 'name',
    header: '姓名',
    size: 120,
    meta: { title: '姓名', sortable: true, filterable: true, filterType: 'textinput' as const },
  },
  {
    accessorKey: 'age',
    header: '年龄',
    size: 80,
    meta: { title: '年龄', sortable: true, filterable: true, filterType: 'inputRange' as const },
  },
  {
    accessorKey: 'role',
    header: '职位',
    size: 150,
    meta: {
      title: '职位',
      sortable: true,
      filterable: true,
      filterType: 'checkbox' as const,
      filterOptions: [
        { id: '前端工程师', label: '前端工程师' },
        { id: '后端工程师', label: '后端工程师' },
        { id: '产品经理', label: '产品经理' },
        { id: '技术总监', label: '技术总监' },
        { id: 'UI设计师', label: 'UI设计师' },
        { id: '测试工程师', label: '测试工程师' },
        { id: '运维工程师', label: '运维工程师' },
        { id: '数据分析师', label: '数据分析师' },
      ],
    },
  },
  {
    accessorKey: 'department',
    header: '部门',
    size: 120,
    meta: {
      title: '部门',
      sortable: true,
      filterable: true,
      filterType: 'checkbox' as const,
      filterOptions: [
        { id: '技术部', label: '技术部' },
        { id: '产品部', label: '产品部' },
        { id: '设计部', label: '设计部' },
        { id: '数据部', label: '数据部' },
      ],
    },
  },
  {
    accessorKey: 'salary',
    header: '薪资',
    size: 120,
    meta: {
      title: '薪资',
      sortable: true,
      alignRight: true,
      filterable: true,
      filterType: 'inputRange' as const,
    },
  },
  {
    accessorKey: 'status',
    header: '状态',
    size: 100,
    meta: {
      title: '状态',
      sortable: true,
      filterable: true,
      filterType: 'checkbox' as const,
      filterOptions: [
        { id: '在职', label: '在职' },
        { id: '试用期', label: '试用期' },
      ],
    },
  },
]

const demoColumnWeights = { name: 15, age: 10, role: 20, department: 15, salary: 20, status: 10 }

// ===== 分组表头演示列定义 =====
const groupDemoTableColumns: ColumnDef<DemoTableItem, any>[] = [
  {
    id: 'basic-info-group',
    header: '基本信息',
    columns: [
      {
        accessorKey: 'name',
        header: '姓名',
        size: 120,
        meta: {
          title: '姓名',
          sortable: true,
          filterable: true,
          filterType: 'textinput' as const,
          group: '基本信息',
        },
      },
      {
        accessorKey: 'age',
        header: '年龄',
        size: 80,
        meta: {
          title: '年龄',
          sortable: true,
          filterable: true,
          filterType: 'inputRange' as const,
          group: '基本信息',
        },
      },
      {
        accessorKey: 'role',
        header: '职位',
        size: 150,
        meta: {
          title: '职位',
          sortable: true,
          filterable: true,
          filterType: 'checkbox' as const,
          filterOptions: [
            { id: '前端工程师', label: '前端工程师' },
            { id: '后端工程师', label: '后端工程师' },
            { id: '产品经理', label: '产品经理' },
            { id: '技术总监', label: '技术总监' },
            { id: 'UI设计师', label: 'UI设计师' },
            { id: '测试工程师', label: '测试工程师' },
            { id: '运维工程师', label: '运维工程师' },
            { id: '数据分析师', label: '数据分析师' },
          ],
          group: '基本信息',
        },
      },
      {
        accessorKey: 'department',
        header: '部门',
        size: 120,
        meta: {
          title: '部门',
          sortable: true,
          filterable: true,
          filterType: 'checkbox' as const,
          filterOptions: [
            { id: '技术部', label: '技术部' },
            { id: '产品部', label: '产品部' },
            { id: '设计部', label: '设计部' },
            { id: '数据部', label: '数据部' },
          ],
          group: '基本信息',
        },
      },
    ],
  },
  {
    id: 'salary-info-group',
    header: '薪酬信息',
    meta: { groupHeaderClassName: 'salary-group-header' },
    columns: [
      {
        accessorKey: 'salary',
        header: '薪资',
        size: 120,
        meta: {
          title: '薪资',
          sortable: true,
          alignRight: true,
          filterable: true,
          filterType: 'inputRange' as const,
          group: '薪酬信息',
        },
      },
      {
        accessorKey: 'status',
        header: '状态',
        size: 100,
        meta: {
          title: '状态',
          sortable: true,
          filterable: true,
          filterType: 'checkbox' as const,
          filterOptions: [
            { id: '在职', label: '在职' },
            { id: '试用期', label: '试用期' },
          ],
          group: '薪酬信息',
        },
      },
    ],
  },
]

const groupDemoColumnWeights = {
  name: 15,
  age: 10,
  role: 20,
  department: 15,
  salary: 20,
  status: 10,
}

// ===== 分组表头演示筛选状态 =====
type GroupDemoFilterColumn = keyof Pick<
  DemoTableItem,
  'name' | 'age' | 'role' | 'status' | 'salary' | 'department'
>

const groupDemoFilterColumns: GroupDemoFilterColumn[] = [
  'name',
  'age',
  'role',
  'status',
  'salary',
  'department',
]

const activeGroupDemoFilters = ref<Partial<Record<GroupDemoFilterColumn, string[]>>>({})
const filteredGroupDemoTableData = ref<DemoTableItem[]>([...demoTableData.value])

const isGroupDemoFilterColumn = (column: string): column is GroupDemoFilterColumn => {
  return groupDemoFilterColumns.includes(column as GroupDemoFilterColumn)
}

const applyGroupDemoFilters = () => {
  filteredGroupDemoTableData.value = demoTableData.value.filter((row) => {
    return groupDemoFilterColumns.every((column) => {
      const values = activeGroupDemoFilters.value[column]
      if (!values?.length) return true

      if (column === 'age' || column === 'salary') {
        const numValue = Number(row[column])
        if (values.length >= 2) {
          const min = Number(values[0])
          const max = Number(values[1])
          if (!isNaN(min) && numValue < min) return false
          if (!isNaN(max) && numValue > max) return false
          return true
        }
        return String(row[column]).includes(values[0] || '')
      }

      const rowValue = String(row[column]).toLowerCase()
      return values.some((value) => rowValue.includes(String(value).toLowerCase()))
    })
  })
}

const groupLastFilterAction = ref('')

const handleGroupTableFilterChange = (filter: { column: string; values: string[] }) => {
  const columnLabel = filterColumnLabels[filter.column] ?? filter.column
  const filterValue = filter.values.length ? filter.values.join(', ') : '全部'
  groupLastFilterAction.value = `${columnLabel} = ${filterValue}`

  if (!isGroupDemoFilterColumn(filter.column)) return

  if (filter.values.length) {
    activeGroupDemoFilters.value = {
      ...activeGroupDemoFilters.value,
      [filter.column]: filter.values,
    }
  } else {
    const restFilters = { ...activeGroupDemoFilters.value }
    delete restFilters[filter.column]
    activeGroupDemoFilters.value = restFilters
  }

  applyGroupDemoFilters()
}

const groupLastSortAction = ref('')
const groupCurrentSort = ref<{ field: string | null; desc: boolean | null }>({
  field: null,
  desc: null,
})

const handleGroupTableSortChange = (sort: { field: string | null; desc: boolean | null }) => {
  groupCurrentSort.value = sort
  if (sort.field) {
    groupLastSortAction.value = `${filterColumnLabels[sort.field] ?? sort.field} ${sort.desc ? '↓ 降序' : '↑ 升序'}`
  } else {
    groupLastSortAction.value = '默认排序'
  }
}

const groupDemoSortMethod = (
  data: DemoTableItem[],
  sort: { field: string | null; desc: boolean | null }
) => {
  if (!sort.field || sort.desc === null) return data

  return [...data].sort((a, b) => {
    const aValue = a[sort.field as keyof DemoTableItem]
    const bValue = b[sort.field as keyof DemoTableItem]

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sort.desc ? bValue - aValue : aValue - bValue
    }

    return sort.desc
      ? String(bValue).localeCompare(String(aValue), 'zh-CN')
      : String(aValue).localeCompare(String(bValue), 'zh-CN')
  })
}

const editableColumnWeights = { name: 18, role: 24, department: 20, hireDate: 20, salary: 18 }

const editableTableData = ref<DemoTableItem[]>(
  demoTableData.value.map((row, index) => ({
    ...row,
    hireDate: `2026-06-${String(index + 1).padStart(2, '0')}`,
  }))
)

const editableTableColumns: ColumnDef<DemoTableItem, any>[] = [
  {
    accessorKey: 'name',
    header: '姓名',
    size: 120,
    meta: { title: '姓名', sortable: true, editable: true, editType: 'text' as const },
  },
  {
    accessorKey: 'role',
    header: '职位',
    size: 150,
    meta: {
      title: '职位',
      sortable: true,
      editable: true,
      editType: 'select' as const,
      editOptions: [
        { value: '前端工程师', label: '前端工程师' },
        { value: '后端工程师', label: '后端工程师' },
        { value: '产品经理', label: '产品经理' },
        { value: '技术总监', label: '技术总监' },
      ],
    },
  },
  {
    accessorKey: 'department',
    header: '部门',
    size: 120,
    meta: {
      title: '部门',
      sortable: true,
      editable: true,
      editType: 'select' as const,
      editOptions: [
        { value: '技术部', label: '技术部' },
        { value: '产品部', label: '产品部' },
        { value: '设计部', label: '设计部' },
        { value: '数据部', label: '数据部' },
      ],
    },
  },
  {
    accessorKey: 'hireDate',
    header: '入职日期',
    size: 140,
    meta: {
      title: '入职日期',
      sortable: true,
      editable: true,
      editType: 'date' as const,
      dateFormat: 'YYYY-MM-DD',
    },
  },
  {
    accessorKey: 'salary',
    header: '薪资',
    size: 120,
    meta: { title: '薪资', sortable: true, alignRight: true },
  },
]

const lastEditAction = ref('')

const handleCellEditEnd = (payload: {
  row: DemoTableItem
  columnId: string
  oldValue: unknown
  newValue: unknown
  editType: string
}) => {
  editableTableData.value = editableTableData.value.map((row) => {
    if (row.id !== payload.row.id) return row
    return { ...row, [payload.columnId]: payload.newValue }
  })
  lastEditAction.value = `${payload.columnId}: ${String(payload.oldValue ?? '')} → ${String(
    payload.newValue ?? ''
  )}（${payload.editType}）`
}

// ===== 右键菜单演示 =====

const contextMenuDemoData = ref<DemoTableItem[]>([
  {
    id: 'c1',
    name: '张三',
    age: 28,
    role: '前端工程师',
    status: '在职',
    salary: 25000,
    department: '技术部',
  },
  {
    id: 'c2',
    name: '李四',
    age: 32,
    role: '后端工程师',
    status: '在职',
    salary: 30000,
    department: '技术部',
  },
  {
    id: 'c3',
    name: '王五',
    age: 25,
    role: '产品经理',
    status: '试用期',
    salary: 20000,
    department: '产品部',
  },
])

const contextMenuDemoColumns: ColumnDef<DemoTableItem, any>[] = [
  {
    accessorKey: 'name',
    header: '姓名',
    size: 120,
    meta: { title: '姓名', sortable: true },
  },
  {
    accessorKey: 'role',
    header: '职位',
    size: 150,
    meta: { title: '职位', sortable: true },
  },
  {
    accessorKey: 'status',
    header: '状态',
    size: 100,
    meta: { title: '状态', sortable: true },
  },
  {
    accessorKey: 'department',
    header: '部门',
    size: 120,
    meta: { title: '部门', sortable: true },
  },
  {
    accessorKey: 'salary',
    header: '薪资',
    size: 120,
    meta: { title: '薪资', sortable: true, alignRight: true },
  },
]

const contextMenuDemoColumnWeights = {
  name: 2,
  role: 2,
  status: 1,
  department: 2,
  salary: 2,
}

const contextMenuDemoOptions = [
  { label: '查看详情', action: 'view', icon: 'icon-eye' },
  { label: '编辑', action: 'edit', icon: 'icon-edit' },
  {
    label: '删除',
    action: 'delete',
    icon: 'icon-delete',
    color: 'text-error',
  },
  { label: '禁用操作(示例)', action: 'disabled-demo', disabled: true },
]

const lastContextMenuAction = ref('')

const handleContextMenuAction = (payload: {
  action: string
  option: { label: string }
  row: DemoTableItem
  rowIndex: number
}) => {
  lastContextMenuAction.value = `操作: ${payload.option.label} → ${payload.row.name}（第 ${payload.rowIndex + 1} 行）`
}

const virtualPageSize = 30
const virtualPageIndex = ref(1)
const virtualLoading = ref(false)
const virtualHasMore = ref(true)

const createVirtualRows = (start: number, count: number): DemoTableItem[] => {
  const roles = ['前端工程师', '后端工程师', '产品经理', '测试工程师', '数据分析师']
  const departments = ['技术部', '产品部', '设计部', '数据部']
  return Array.from({ length: count }, (_, index) => {
    const id = start + index
    return {
      id: String(id),
      name: `用户${id}`,
      age: 22 + (id % 18),
      role: roles[id % roles.length] ?? '前端工程师',
      status: id % 4 === 0 ? '试用期' : '在职',
      salary: 15000 + (id % 30) * 1000,
      department: departments[id % departments.length] ?? '技术部',
    }
  })
}

const virtualTableData = ref<DemoTableItem[]>(createVirtualRows(1, virtualPageSize))

const handleVirtualLoadMore = () => {
  if (virtualLoading.value || !virtualHasMore.value) return

  virtualLoading.value = true
  window.setTimeout(() => {
    const nextPage = virtualPageIndex.value + 1
    const nextStart = (nextPage - 1) * virtualPageSize + 1
    virtualTableData.value = [
      ...virtualTableData.value,
      ...createVirtualRows(nextStart, virtualPageSize),
    ]
    virtualPageIndex.value = nextPage
    virtualHasMore.value = nextPage < 5
    virtualLoading.value = false
  }, 500)
}

const getDemoExpandedRows = (row: DemoTableItem): DemoTableItem[] => {
  return [
    {
      ...row,
      id: `${row.id}-child`,
      name: `${row.name} - 子行`,
    },
  ]
}

const demoSelectedRows = ref<string[]>([])

const handleTableSelectionChange = (rows: DemoTableItem[]) => {
  demoSelectedRows.value = rows.map((r) => r.name)
}

const handleTableRowClick = (row: DemoTableItem, index: number) => {
  console.log('行点击:', row, index)
}

const lastAction = ref('')

const handleRefresh = () => {
  lastAction.value = '刷新表格'
  console.log('刷新表格')
}

const handleColumnSettings = () => {
  lastAction.value = '打开列设置'
  console.log('打开列设置')
}

const filterColumnLabels: Record<string, string> = {
  name: '姓名',
  age: '年龄',
  role: '职位',
  department: '部门',
  salary: '薪资',
  status: '状态',
}

const lastFilterAction = ref('')

const persistEnabled = ref(true)

const persistConfigExample = {
  columnSizes: true,
  columnOrder: true,
  columnVisibility: true,
  sort: true,
  filter: true,
}

const handleTableFilterChange = (filter: { column: string; values: string[] }) => {
  const columnLabel = filterColumnLabels[filter.column] ?? filter.column
  const filterValue = filter.values.length ? filter.values.join(', ') : '全部'
  lastFilterAction.value = `${columnLabel} = ${filterValue}`

  if (!isDemoFilterColumn(filter.column)) return

  if (filter.values.length) {
    activeDemoFilters.value = { ...activeDemoFilters.value, [filter.column]: filter.values }
  } else {
    const restFilters = { ...activeDemoFilters.value }
    delete restFilters[filter.column]
    activeDemoFilters.value = restFilters
  }

  applyDemoFilters()
}

// 排序状态
const currentSort = ref<{ field: string | null; desc: boolean | null }>({
  field: null,
  desc: null,
})
const lastSortAction = ref('')

const handleTableSortChange = (sort: { field: string | null; desc: boolean | null }) => {
  currentSort.value = sort
  if (sort.field) {
    lastSortAction.value = `${filterColumnLabels[sort.field]} ${sort.desc ? '↓ 降序' : '↑ 升序'}`
  } else {
    lastSortAction.value = '默认排序'
  }
  console.log('排序变化:', sort)
}

const demoSortMethod = (
  data: DemoTableItem[],
  sort: { field: string | null; desc: boolean | null }
) => {
  if (!sort.field || sort.desc === null) return data

  return [...data].sort((a, b) => {
    const aValue = a[sort.field as keyof DemoTableItem]
    const bValue = b[sort.field as keyof DemoTableItem]

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sort.desc ? bValue - aValue : aValue - bValue
    }

    return sort.desc
      ? String(bValue).localeCompare(String(aValue), 'zh-CN')
      : String(aValue).localeCompare(String(bValue), 'zh-CN')
  })
}

// 源码示例
const basicSourceCode = `&lt;script setup lang="ts"&gt;
import { ref } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import AuroraDataTable from '@/components/aurora-plus/table/AuroraDataTable.vue'

interface TableItem {
  id: string
  name: string
  age: number
  role: string
  status: string
  salary: number
  department: string
}

// 列定义 - 支持排序、筛选、拖拽、宽度调整
const columns: ColumnDef&lt;TableItem, any&gt;[] = [
  {
    accessorKey: 'name',
    header: '姓名',
    size: 120,
    meta: {
      title: '姓名',
      sortable: true,
      filterable: true,
      filterType: 'textinput'
    }
  },
  {
    accessorKey: 'age',
    header: '年龄',
    size: 80,
    meta: {
      title: '年龄',
      sortable: true,
      filterable: true,
      filterType: 'inputRange'
    }
  },
  {
    accessorKey: 'role',
    header: '职位',
    size: 150,
    meta: {
      title: '职位',
      sortable: true,
      filterable: true,
      filterType: 'checkbox',
      // checkbox 筛选项：在 meta.filterOptions 中配置
      filterOptions: [
        { id: '前端工程师', label: '前端工程师' },
        { id: '后端工程师', label: '后端工程师' },
        { id: '产品经理', label: '产品经理' },
        { id: '技术总监', label: '技术总监' },
        { id: 'UI设计师', label: 'UI设计师' },
        { id: '测试工程师', label: '测试工程师' },
        { id: '运维工程师', label: '运维工程师' },
        { id: '数据分析师', label: '数据分析师' },
      ]
    }
  },
  {
    accessorKey: 'department',
    header: '部门',
    size: 120,
    meta: {
      title: '部门',
      sortable: true,
      filterable: true,
      filterType: 'checkbox',
      // checkbox 筛选项：在 meta.filterOptions 中配置
      filterOptions: [
        { id: '技术部', label: '技术部' },
        { id: '产品部', label: '产品部' },
        { id: '设计部', label: '设计部' },
        { id: '数据部', label: '数据部' },
      ]
    }
  },
  {
    accessorKey: 'salary',
    header: '薪资',
    size: 120,
    meta: {
      title: '薪资',
      sortable: true,
      alignRight: true,
      filterable: true,
      filterType: 'inputRange'
    }
  },
  {
    accessorKey: 'status',
    header: '状态',
    size: 100,
    meta: {
      title: '状态',
      sortable: true,
      filterable: true,
      filterType: 'checkbox',
      // checkbox 筛选项：在 meta.filterOptions 中配置
      filterOptions: [
        { id: '在职', label: '在职' },
        { id: '试用期', label: '试用期' },
      ]
    }
  }
]

// 列宽权重配置
const columnWeights = {
  name: 15,
  age: 10,
  role: 20,
  department: 15,
  salary: 20,
  status: 10
}

const tableData = ref&lt;TableItem[]&gt;([
  { id: '1', name: '张三', age: 28, role: '前端工程师', status: '在职', salary: 25000, department: '技术部' },
  { id: '2', name: '李四', age: 32, role: '后端工程师', status: '在职', salary: 30000, department: '技术部' },
  { id: '3', name: '王五', age: 25, role: '产品经理', status: '试用期', salary: 20000, department: '产品部' },
  { id: '4', name: '赵六', age: 35, role: '技术总监', status: '在职', salary: 50000, department: '技术部' },
  { id: '5', name: '孙七', age: 29, role: 'UI设计师', status: '在职', salary: 22000, department: '设计部' },
  { id: '6', name: '周八', age: 27, role: '测试工程师', status: '在职', salary: 18000, department: '技术部' },
  { id: '7', name: '吴九', age: 31, role: '运维工程师', status: '在职', salary: 26000, department: '技术部' },
  { id: '8', name: '郑十', age: 26, role: '数据分析师', status: '试用期', salary: 23000, department: '数据部' },
])

// 筛选状态
const activeFilters = ref&lt;Partial&lt;Record&lt;keyof TableItem, string[]&gt;&gt;&gt;({})

// 排序状态
const currentSort = ref&lt;{ field: string | null; desc: boolean | null }&gt;({
  field: null,
  desc: null
})

// 自定义排序方法：使用方可传入；不传时组件会按当前 data 做默认排序
const sortMethod = (data: TableItem[], sort: { field: string | null; desc: boolean | null }) =&gt; {
  if (!sort.field || sort.desc === null) return data

  return [...data].sort((a, b) =&gt; {
    const aValue = a[sort.field as keyof TableItem]
    const bValue = b[sort.field as keyof TableItem]

    if (typeof aValue === 'number' &amp;&amp; typeof bValue === 'number') {
      return sort.desc ? bValue - aValue : aValue - bValue
    }

    return sort.desc
      ? String(bValue).localeCompare(String(aValue), 'zh-CN')
      : String(aValue).localeCompare(String(bValue), 'zh-CN')
  })
}

// 应用筛选 + 排序
const filteredTableData = ref&lt;TableItem[]&gt;([...tableData.value])

const applyFilters = () =&gt; {
  let result = [...tableData.value]

  // 应用筛选
  const filterColumns: (keyof TableItem)[] = ['name', 'age', 'role', 'status', 'salary', 'department']
  result = result.filter((row) =&gt; {
    return filterColumns.every((column) =&gt; {
      const values = activeFilters.value[column]
      if (!values?.length) return true

      // 数值范围筛选（年龄、薪资）
      if (column === 'age' || column === 'salary') {
        const numValue = Number(row[column])
        if (values.length &gt;= 2) {
          const min = Number(values[0])
          const max = Number(values[1])
          if (!isNaN(min) &amp;&amp; numValue &lt; min) return false
          if (!isNaN(max) &amp;&amp; numValue &gt; max) return false
          return true
        }
      }

      // 文本 / checkbox 筛选
      const rowValue = String(row[column]).toLowerCase()
      return values.some((value) =&gt; rowValue.includes(String(value).toLowerCase()))
    })
  })

  // 应用排序
  const sort = currentSort.value
  if (sort.field) {
    result.sort((a, b) =&gt; {
      const aVal = a[sort.field as keyof TableItem]
      const bVal = b[sort.field as keyof TableItem]
      if (typeof aVal === 'number' &amp;&amp; typeof bVal === 'number') {
        return sort.desc ? bVal - aVal : aVal - bVal
      }
      return sort.desc
        ? String(bVal).localeCompare(String(aVal))
        : String(aVal).localeCompare(String(bVal))
    })
  }

  filteredTableData.value = result
}

// 排序事件
const onSortChange = (sort: { field: string | null; desc: boolean | null }) =&gt; {
  currentSort.value = sort
  applyFilters()
}

// 筛选事件
const onFilterChange = (filter: { column: string; values: string[] }) =&gt; {
  if (filter.values.length) {
    activeFilters.value = { ...activeFilters.value, [filter.column]: filter.values }
  } else {
    const rest = { ...activeFilters.value }
    delete rest[filter.column as keyof TableItem]
    activeFilters.value = rest
  }
  applyFilters()
}

const handleRefresh = () =&gt; {
  // 重新加载数据
  console.log('刷新表格')
}

const handleColumnSettings = () =&gt; {
  // 打开列设置弹框
  console.log('打开列设置')
}
&lt;/script&gt;

&lt;template&gt;
  &lt;AuroraDataTable
    :data="filteredTableData"
    :columns="columns"
    :column-weights="columnWeights"
    :height="400"
    :enable-column-drag="true"
    :enable-column-resize="true"
    :show-toolbar="true"
    :sort-method="sortMethod"
    table-id="demo-table"
    :persist-config="true"
    @refresh="handleRefresh"
    @column-settings="handleColumnSettings"
    @sort-change="onSortChange"
    @filter-change="onFilterChange"
  /&gt;
&lt;/template&gt;`

const selectionSourceCode = `&lt;script setup lang="ts"&gt;
import { ref } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import AuroraDataTable from '@/components/aurora-plus/table/AuroraDataTable.vue'

interface TableItem {
  id: string
  name: string
  age: number
  role: string
  status: string
  salary: number
  department: string
}

const columns: ColumnDef&lt;TableItem, any&gt;[] = [
  { accessorKey: 'name', header: '姓名', size: 120, meta: { title: '姓名', sortable: true } },
  { accessorKey: 'age', header: '年龄', size: 80, meta: { title: '年龄', sortable: true } },
  { accessorKey: 'role', header: '职位', size: 150, meta: { title: '职位', sortable: true } },
  { accessorKey: 'department', header: '部门', size: 120, meta: { title: '部门', sortable: true } },
  { accessorKey: 'salary', header: '薪资', size: 120, meta: { title: '薪资', sortable: true, alignRight: true } },
  { accessorKey: 'status', header: '状态', size: 100, meta: { title: '状态', sortable: true } },
]

const data = ref&lt;TableItem[]&gt;([
  { id: '1', name: '张三', age: 28, role: '前端工程师', status: '在职', salary: 25000, department: '技术部' },
  { id: '2', name: '李四', age: 32, role: '后端工程师', status: '在职', salary: 30000, department: '技术部' },
  { id: '3', name: '王五', age: 25, role: '产品经理', status: '试用期', salary: 20000, department: '产品部' },
  { id: '4', name: '赵六', age: 35, role: '技术总监', status: '在职', salary: 50000, department: '技术部' },
  { id: '5', name: '孙七', age: 29, role: 'UI设计师', status: '在职', salary: 22000, department: '设计部' },
  { id: '6', name: '周八', age: 27, role: '测试工程师', status: '在职', salary: 18000, department: '技术部' },
  { id: '7', name: '吴九', age: 31, role: '运维工程师', status: '在职', salary: 26000, department: '技术部' },
  { id: '8', name: '郑十', age: 26, role: '数据分析师', status: '试用期', salary: 23000, department: '数据部' },
])

const handleSelectionChange = (selectedRows: TableItem[]) =&gt; {
  console.log('已选择:', selectedRows)
}
&lt;/script&gt;

&lt;template&gt;
  &lt;AuroraDataTable
    :data="data"
    :columns="columns"
    :height="400"
    :show-row-selection="true"
    table-id="selection-demo-table"
    :persist-config="true"
    @selection-change="handleSelectionChange"
  /&gt;
&lt;/template&gt;`

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const toolbarSourceCode = `&lt;script setup lang="ts"&gt;
import { ref } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import AuroraDataTable from '@/components/aurora-plus/table/AuroraDataTable.vue'

interface TableItem {
  id: string
  name: string
  age: number
  role: string
  status: string
  salary: number
  department: string
}

const columns: ColumnDef&lt;TableItem, any&gt;[] = [
  { accessorKey: 'name', header: '姓名', size: 120, meta: { title: '姓名', sortable: true } },
  { accessorKey: 'age', header: '年龄', size: 80, meta: { title: '年龄', sortable: true } },
  { accessorKey: 'role', header: '职位', size: 150, meta: { title: '职位', sortable: true } },
  { accessorKey: 'department', header: '部门', size: 120, meta: { title: '部门', sortable: true } },
  { accessorKey: 'salary', header: '薪资', size: 120, meta: { title: '薪资', sortable: true, alignRight: true } },
  { accessorKey: 'status', header: '状态', size: 100, meta: { title: '状态', sortable: true } },
]

const data = ref&lt;TableItem[]&gt;([
  { id: '1', name: '张三', age: 28, role: '前端工程师', status: '在职', salary: 25000, department: '技术部' },
  { id: '2', name: '李四', age: 32, role: '后端工程师', status: '在职', salary: 30000, department: '技术部' },
  { id: '3', name: '王五', age: 25, role: '产品经理', status: '试用期', salary: 20000, department: '产品部' },
  { id: '4', name: '赵六', age: 35, role: '技术总监', status: '在职', salary: 50000, department: '技术部' },
  { id: '5', name: '孙七', age: 29, role: 'UI设计师', status: '在职', salary: 22000, department: '设计部' },
  { id: '6', name: '周八', age: 27, role: '测试工程师', status: '在职', salary: 18000, department: '技术部' },
  { id: '7', name: '吴九', age: 31, role: '运维工程师', status: '在职', salary: 26000, department: '技术部' },
  { id: '8', name: '郑十', age: 26, role: '数据分析师', status: '试用期', salary: 23000, department: '数据部' },
])

const handleRefresh = () =&gt; {
  // 重新加载数据
  console.log('刷新表格')
}

const handleColumnSettings = () =&gt; {
  // 打开列设置弹框
  console.log('打开列设置')
}
&lt;/script&gt;

&lt;template&gt;
  &lt;AuroraDataTable
    :data="data"
    :columns="columns"
    :height="400"
    :show-toolbar="true"
    table-id="toolbar-demo-table"
    :persist-config="true"
    @refresh="handleRefresh"
    @column-settings="handleColumnSettings"
  /&gt;
&lt;/template&gt;`

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const sortSourceCode = `&lt;script setup lang="ts"&gt;
import { ref } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import AuroraDataTable from '@/components/aurora-plus/table/AuroraDataTable.vue'

interface TableItem {
  id: string
  name: string
  age: number
  role: string
  status: string
  salary: number
  department: string
}

// 列定义 - 所有列启用排序
const columns: ColumnDef&lt;TableItem, any&gt;[] = [
  { accessorKey: 'name', header: '姓名', size: 120, meta: { title: '姓名', sortable: true } },
  { accessorKey: 'age', header: '年龄', size: 80, meta: { title: '年龄', sortable: true } },
  { accessorKey: 'role', header: '职位', size: 150, meta: { title: '职位', sortable: true } },
  { accessorKey: 'department', header: '部门', size: 120, meta: { title: '部门', sortable: true } },
  { accessorKey: 'salary', header: '薪资', size: 120, meta: { title: '薪资', sortable: true, alignRight: true } },
  { accessorKey: 'status', header: '状态', size: 100, meta: { title: '状态', sortable: true } },
]

const tableData = ref&lt;TableItem[]&gt;([
  { id: '1', name: '张三', age: 28, role: '前端工程师', status: '在职', salary: 25000, department: '技术部' },
  { id: '2', name: '李四', age: 32, role: '后端工程师', status: '在职', salary: 30000, department: '技术部' },
  { id: '3', name: '王五', age: 25, role: '产品经理', status: '试用期', salary: 20000, department: '产品部' },
  { id: '4', name: '赵六', age: 35, role: '技术总监', status: '在职', salary: 50000, department: '技术部' },
  { id: '5', name: '孙七', age: 29, role: 'UI设计师', status: '在职', salary: 22000, department: '设计部' },
  { id: '6', name: '周八', age: 27, role: '测试工程师', status: '在职', salary: 18000, department: '技术部' },
  { id: '7', name: '吴九', age: 31, role: '运维工程师', status: '在职', salary: 26000, department: '技术部' },
  { id: '8', name: '郑十', age: 26, role: '数据分析师', status: '试用期', salary: 23000, department: '数据部' },
])

const sortedData = ref&lt;TableItem[]&gt;([...tableData.value])
const lastSortAction = ref('')

const onSortChange = (sort: { field: string | null; desc: boolean | null }) =&gt; {
  if (sort.field) {
    lastSortAction.value = \`\${sort.field} \${sort.desc ? '↓ 降序' : '↑ 升序'}\`
    sortedData.value = [...tableData.value].sort((a, b) =&gt; {
      const aVal = a[sort.field as keyof TableItem]
      const bVal = b[sort.field as keyof TableItem]
      if (typeof aVal === 'number' &amp;&amp; typeof bVal === 'number') {
        return sort.desc ? bVal - aVal : aVal - bVal
      }
      return sort.desc
        ? String(bVal).localeCompare(String(aVal))
        : String(aVal).localeCompare(String(bVal))
    })
  } else {
    lastSortAction.value = '默认排序'
    sortedData.value = [...tableData.value]
  }
}
&lt;/script&gt;

&lt;template&gt;
  &lt;AuroraDataTable
    :data="sortedData"
    :columns="columns"
    :height="400"
    table-id="sort-demo-table"
    :persist-config="true"
    @sort-change="onSortChange"
  /&gt;
  &lt;div v-if="lastSortAction"&gt;当前排序: {{ lastSortAction }}&lt;/div&gt;
&lt;/template&gt;`

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const filterSourceCode = `&lt;script setup lang="ts"&gt;
import { ref } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import AuroraDataTable from '@/components/aurora-plus/table/AuroraDataTable.vue'

interface TableItem {
  id: string
  name: string
  age: number
  role: string
  status: string
  salary: number
  department: string
}

// 列定义 - 所有列启用筛选
// filterType 可选值: 'textinput' | 'inputRange' | 'checkbox' | 'asyncCheckbox' | 'dateRange'
const columns: ColumnDef&lt;TableItem, any&gt;[] = [
  {
    accessorKey: 'name',
    header: '姓名',
    size: 120,
    meta: {
      title: '姓名',
      sortable: true,
      filterable: true,
      filterType: 'textinput'
    }
  },
  {
    accessorKey: 'age',
    header: '年龄',
    size: 80,
    meta: {
      title: '年龄',
      sortable: true,
      filterable: true,
      filterType: 'inputRange'
    }
  },
  {
    accessorKey: 'role',
    header: '职位',
    size: 150,
    meta: {
      title: '职位',
      sortable: true,
      filterable: true,
      filterType: 'checkbox',
      // checkbox 筛选项：在 meta.filterOptions 中配置
      filterOptions: [
        { id: '前端工程师', label: '前端工程师' },
        { id: '后端工程师', label: '后端工程师' },
        { id: '产品经理', label: '产品经理' },
        { id: '技术总监', label: '技术总监' },
        { id: 'UI设计师', label: 'UI设计师' },
        { id: '测试工程师', label: '测试工程师' },
        { id: '运维工程师', label: '运维工程师' },
        { id: '数据分析师', label: '数据分析师' },
      ]
    }
  },
  {
    accessorKey: 'department',
    header: '部门',
    size: 120,
    meta: {
      title: '部门',
      sortable: true,
      filterable: true,
      filterType: 'checkbox',
      // checkbox 筛选项：在 meta.filterOptions 中配置
      filterOptions: [
        { id: '技术部', label: '技术部' },
        { id: '产品部', label: '产品部' },
        { id: '设计部', label: '设计部' },
        { id: '数据部', label: '数据部' },
      ]
    }
  },
  {
    accessorKey: 'salary',
    header: '薪资',
    size: 120,
    meta: {
      title: '薪资',
      sortable: true,
      alignRight: true,
      filterable: true,
      filterType: 'inputRange'
    }
  },
  {
    accessorKey: 'status',
    header: '状态',
    size: 100,
    meta: {
      title: '状态',
      sortable: true,
      filterable: true,
      filterType: 'checkbox',
      // checkbox 筛选项：在 meta.filterOptions 中配置
      filterOptions: [
        { id: '在职', label: '在职' },
        { id: '试用期', label: '试用期' },
      ]
    }
  }
]

const data = ref&lt;TableItem[]&gt;([
  { id: '1', name: '张三', age: 28, role: '前端工程师', status: '在职', salary: 25000, department: '技术部' },
  { id: '2', name: '李四', age: 32, role: '后端工程师', status: '在职', salary: 30000, department: '技术部' },
  { id: '3', name: '王五', age: 25, role: '产品经理', status: '试用期', salary: 20000, department: '产品部' },
  { id: '4', name: '赵六', age: 35, role: '技术总监', status: '在职', salary: 50000, department: '技术部' },
  { id: '5', name: '孙七', age: 29, role: 'UI设计师', status: '在职', salary: 22000, department: '设计部' },
  { id: '6', name: '周八', age: 27, role: '测试工程师', status: '在职', salary: 18000, department: '技术部' },
  { id: '7', name: '吴九', age: 31, role: '运维工程师', status: '在职', salary: 26000, department: '技术部' },
  { id: '8', name: '郑十', age: 26, role: '数据分析师', status: '试用期', salary: 23000, department: '数据部' },
])

const filteredData = ref&lt;TableItem[]&gt;([...data.value])

// 筛选状态
const activeFilters = ref&lt;Partial&lt;Record&lt;keyof TableItem, string[]&gt;&gt;&gt;({})

// 筛选字段列表
const filterColumns: (keyof TableItem)[] = [
  'name', 'age', 'role', 'status', 'salary', 'department'
]

// 字段中文名映射
const filterColumnLabels: Record&lt;string, string&gt; = {
  name: '姓名', age: '年龄', role: '职位',
  department: '部门', salary: '薪资', status: '状态'
}

const lastFilterAction = ref('')

// 应用筛选
const applyFilters = () =&gt; {
  filteredData.value = data.value.filter((row) =&gt; {
    return filterColumns.every((column) =&gt; {
      const values = activeFilters.value[column]
      if (!values?.length) return true

      // 数值范围筛选（年龄、薪资）
      if (column === 'age' || column === 'salary') {
        const numValue = Number(row[column])
        if (values.length &gt;= 2) {
          const min = Number(values[0])
          const max = Number(values[1])
          if (!isNaN(min) &amp;&amp; numValue &lt; min) return false
          if (!isNaN(max) &amp;&amp; numValue &gt; max) return false
          return true
        }
      }

      // 文本 / checkbox 筛选
      const rowValue = String(row[column]).toLowerCase()
      return values.some((value) =&gt; rowValue.includes(String(value).toLowerCase()))
    })
  })
}

// 筛选事件处理
const onFilterChange = (filter: { column: string; values: string[] }) =&gt; {
  const label = filterColumnLabels[filter.column] || filter.column
  lastFilterAction.value = filter.values.length
    ? \`\${label} = \${filter.values.join(', ')}\`
    : \`\${label} = 全部\`

  if (filter.values.length) {
    activeFilters.value = { ...activeFilters.value, [filter.column]: filter.values }
  } else {
    const rest = { ...activeFilters.value }
    delete rest[filter.column as keyof TableItem]
    activeFilters.value = rest
  }
  applyFilters()
}
&lt;/script&gt;

&lt;template&gt;
  &lt;AuroraDataTable
    :data="filteredData"
    :columns="columns"
    :height="400"
    table-id="filter-demo-table"
    :persist-config="true"
    @filter-change="onFilterChange"
  /&gt;
  &lt;div v-if="lastFilterAction"&gt;最后筛选: {{ lastFilterAction }}&lt;/div&gt;
&lt;/template&gt;`

const groupSourceCode = `&lt;script setup lang="ts"&gt;
import { ref } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import AuroraDataTable from '@/components/aurora-plus/table/AuroraDataTable.vue'

interface TableItem {
  id: string
  name: string
  age: number
  role: string
  status: string
  salary: number
  department: string
}

// 分组列定义 —— 通过嵌套的 columns 数组声明分组
// 同时需要在叶子列的 meta.group 中声明对应的分组标识用于拖拽边界校验
const columns: ColumnDef&lt;TableItem, any&gt;[] = [
  {
    id: 'basic-info-group',
    header: '基本信息',
    columns: [
      {
        accessorKey: 'name',
        header: '姓名',
        size: 120,
        meta: {
          title: '姓名',
          sortable: true,
          filterable: true,
          filterType: 'textinput',
          group: '基本信息',
        },
      },
      {
        accessorKey: 'age',
        header: '年龄',
        size: 80,
        meta: {
          title: '年龄',
          sortable: true,
          filterable: true,
          filterType: 'inputRange',
          group: '基本信息',
        },
      },
      {
        accessorKey: 'role',
        header: '职位',
        size: 150,
        meta: {
          title: '职位',
          sortable: true,
          filterable: true,
          filterType: 'checkbox',
          filterOptions: [
            { id: '前端工程师', label: '前端工程师' },
            { id: '后端工程师', label: '后端工程师' },
            { id: '产品经理', label: '产品经理' },
            { id: '技术总监', label: '技术总监' },
            { id: 'UI设计师', label: 'UI设计师' },
            { id: '测试工程师', label: '测试工程师' },
            { id: '运维工程师', label: '运维工程师' },
            { id: '数据分析师', label: '数据分析师' },
          ],
          group: '基本信息',
        },
      },
      {
        accessorKey: 'department',
        header: '部门',
        size: 120,
        meta: {
          title: '部门',
          sortable: true,
          filterable: true,
          filterType: 'checkbox',
          filterOptions: [
            { id: '技术部', label: '技术部' },
            { id: '产品部', label: '产品部' },
            { id: '设计部', label: '设计部' },
            { id: '数据部', label: '数据部' },
          ],
          group: '基本信息',
        },
      },
    ],
  },
  {
    id: 'salary-info-group',
    header: '薪酬信息',
    meta: { groupHeaderClassName: 'salary-group-header' },
    columns: [
      {
        accessorKey: 'salary',
        header: '薪资',
        size: 120,
        meta: {
          title: '薪资',
          sortable: true,
          alignRight: true,
          filterable: true,
          filterType: 'inputRange',
          group: '薪酬信息',
        },
      },
      {
        accessorKey: 'status',
        header: '状态',
        size: 100,
        meta: {
          title: '状态',
          sortable: true,
          filterable: true,
          filterType: 'checkbox',
          filterOptions: [
            { id: '在职', label: '在职' },
            { id: '试用期', label: '试用期' },
          ],
          group: '薪酬信息',
        },
      },
    ],
  },
]

const columnWeights = {
  name: 15,
  age: 10,
  role: 20,
  department: 15,
  salary: 20,
  status: 10,
}

const tableData = ref&lt;TableItem[]&gt;([
  { id: '1', name: '张三', age: 28, role: '前端工程师', status: '在职', salary: 25000, department: '技术部' },
  { id: '2', name: '李四', age: 32, role: '后端工程师', status: '在职', salary: 30000, department: '技术部' },
  { id: '3', name: '王五', age: 25, role: '产品经理', status: '试用期', salary: 20000, department: '产品部' },
  { id: '4', name: '赵六', age: 35, role: '技术总监', status: '在职', salary: 50000, department: '技术部' },
  { id: '5', name: '孙七', age: 29, role: 'UI设计师', status: '在职', salary: 22000, department: '设计部' },
  { id: '6', name: '周八', age: 27, role: '测试工程师', status: '在职', salary: 18000, department: '技术部' },
  { id: '7', name: '吴九', age: 31, role: '运维工程师', status: '在职', salary: 26000, department: '技术部' },
  { id: '8', name: '郑十', age: 26, role: '数据分析师', status: '试用期', salary: 23000, department: '数据部' },
])

// 筛选/排序事件处理（与基础用法类似）
const filteredData = ref&lt;TableItem[]&gt;([...tableData.value])
const lastSortAction = ref('')
const lastFilterAction = ref('')

const onSortChange = (sort: { field: string | null; desc: boolean | null }) =&gt; {
  lastSortAction.value = sort.field
    ? \`\${sort.field} \${sort.desc ? '↓ 降序' : '↑ 升序'}\`
    : '默认排序'
}

const onFilterChange = (filter: { column: string; values: string[] }) =&gt; {
  lastFilterAction.value = filter.values.length
    ? \`\${filter.column} = \${filter.values.join(', ')}\`
    : \`\${filter.column} = 全部\`
}
&lt;/script&gt;

&lt;template&gt;
  &lt;AuroraDataTable
    :data="filteredData"
    :columns="columns"
    :column-weights="columnWeights"
    :height="400"
    :enable-header-groups="true"
    :enable-column-drag="true"
    :enable-column-resize="true"
    :show-toolbar="true"
    table-id="group-demo-table"
    :persist-config="true"
    @sort-change="onSortChange"
    @filter-change="onFilterChange"
  /&gt;
  &lt;div v-if="lastSortAction"&gt;当前排序: {{ lastSortAction }}&lt;/div&gt;
  &lt;div v-if="lastFilterAction"&gt;最后筛选: {{ lastFilterAction }}&lt;/div&gt;
&lt;/template&gt;`

const contextMenuSourceCode = `&lt;script setup lang="ts"&gt;
import { ref } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import AuroraDataTable from '@/components/aurora-plus/table/AuroraDataTable.vue'

interface TableItem {
  id: string
  name: string
  role: string
  status: string
  department: string
  salary: number
}

const columns: ColumnDef&lt;TableItem, any&gt;[] = [
  { accessorKey: 'name', header: '姓名', size: 120, meta: { title: '姓名', sortable: true } },
  { accessorKey: 'role', header: '职位', size: 150, meta: { title: '职位', sortable: true } },
  { accessorKey: 'status', header: '状态', size: 100, meta: { title: '状态', sortable: true } },
  { accessorKey: 'department', header: '部门', size: 120, meta: { title: '部门', sortable: true } },
  { accessorKey: 'salary', header: '薪资', size: 120, meta: { title: '薪资', sortable: true, alignRight: true } },
]

const columnWeights = {
  name: 2,
  role: 2,
  status: 1,
  department: 2,
  salary: 2,
}

const data = ref&lt;TableItem[]&gt;([
  { id: '1', name: '张三', role: '前端工程师', status: '在职', department: '技术部', salary: 25000 },
  { id: '2', name: '李四', role: '后端工程师', status: '在职', department: '技术部', salary: 30000 },
  { id: '3', name: '王五', role: '产品经理', status: '试用期', department: '产品部', salary: 20000 },
])

// 支持静态数组或按行动态函数
const contextMenuOptions = [
  { label: '查看详情', action: 'view', icon: 'icon-eye' },
  { label: '编辑', action: 'edit', icon: 'icon-edit' },
  { label: '删除', action: 'delete', icon: 'icon-delete', color: 'text-error' },
  { label: '禁用操作(示例)', action: 'disabled-demo', disabled: true },
]

const lastContextMenuAction = ref('')

const handleContextMenuAction = (payload: {
  action: string
  option: { label: string }
  row: TableItem
  rowIndex: number
}) =&gt; {
  lastContextMenuAction.value = \`操作: \${payload.option.label} → \${payload.row.name}（第 \${payload.rowIndex + 1} 行）\`
}
&lt;/script&gt;

&lt;template&gt;
  &lt;AuroraDataTable
    :data="data"
    :columns="columns"
    :column-weights="columnWeights"
    :height="180"
    :context-menu-options="contextMenuOptions"
    :enable-virtual-scroll="false"
    :enable-column-drag="false"
    :enable-column-resize="false"
    table-id="context-menu-demo-table"
    :persist-config="false"
    @context-menu-action="handleContextMenuAction"
  /&gt;
  &lt;div v-if="lastContextMenuAction"&gt;最后操作: {{ lastContextMenuAction }}&lt;/div&gt;
&lt;/template&gt;`
</script>

<template>
  <div>
    <!-- 组件介绍 -->
    <div class="intro-section">
      <p class="intro-desc">{{ tableIntro.description }}</p>
      <div class="intro-grid">
        <div class="intro-block">
          <h4>使用场景</h4>
          <ul>
            <li v-for="(item, i) in tableIntro.usage" :key="i">{{ item }}</li>
          </ul>
        </div>
        <div class="intro-block">
          <h4>功能特性</h4>
          <ul>
            <li v-for="(item, i) in tableIntro.features" :key="i">{{ item }}</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 基础用法 -->
    <div class="demo-block">
      <h3>基础用法</h3>
      <div class="demo-wrapper">
        <div class="event-tip">
          筛选演示：点击“姓名”列表头的筛选入口，输入姓名关键字后点击弹框外部触发筛选。
        </div>
        <div class="event-tip flex items-center gap-3">
          <label class="flex cursor-pointer items-center gap-2">
            <input v-model="persistEnabled" type="checkbox" class="checkbox checkbox-sm" />
            <span>启用状态缓存</span>
          </label>
          <span>开启后会缓存排序、筛选、列宽和列位置；关闭后不读写缓存。</span>
        </div>
        <div class="event-tip">
          组件能力：通过 <code>table-id</code> 隔离缓存，通过 <code>persist-config</code>
          打开/关闭；也可传对象按项控制，例如
          <code>{{ persistConfigExample }}</code>
        </div>
        <div class="demo-row" style="display: block; padding: 0">
          <AuroraDataTable
            :data="filteredDemoTableData"
            :columns="demoTableColumns"
            :column-weights="demoColumnWeights"
            :height="400"
            :enable-column-drag="true"
            :enable-column-resize="true"
            :show-toolbar="true"
            :sort-method="demoSortMethod"
            table-id="demo-table"
            :persist-config="persistEnabled ? persistConfigExample : false"
            @refresh="handleRefresh"
            @column-settings="handleColumnSettings"
            @selection-change="handleTableSelectionChange"
            @sort-change="handleTableSortChange"
            @filter-change="handleTableFilterChange"
            @row-click="handleTableRowClick"
          />
        </div>
        <div v-if="lastAction" class="event-tip">最后操作: {{ lastAction }}</div>
        <div v-if="lastFilterAction" class="event-tip">最后筛选: {{ lastFilterAction }}</div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('basic')">
            {{ showSource.basic ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.basic"
          class="source-code"
        ><code v-html="highlightCode(basicSourceCode)"></code></pre>
      </div>
    </div>

    <!-- 行选择 -->
    <div class="demo-block">
      <h3>行选择</h3>
      <div class="demo-wrapper">
        <div class="demo-row" style="display: block; padding: 0">
          <AuroraDataTable
            :data="filteredDemoTableData"
            :columns="demoTableColumns"
            :column-weights="demoColumnWeights"
            :height="400"
            :show-row-selection="true"
            table-id="demo-table-select"
            :persist-config="persistEnabled ? persistConfigExample : false"
            @selection-change="handleTableSelectionChange"
          />
        </div>
        <div v-if="demoSelectedRows.length" class="event-tip">
          已选择: {{ demoSelectedRows.join(', ') }}
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('selection')">
            {{ showSource.selection ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.selection"
          class="source-code"
        ><code v-html="highlightCode(selectionSourceCode)"></code></pre>
      </div>
    </div>

    <!-- 行展开 -->
    <div class="demo-block">
      <h3>行展开</h3>
      <div class="demo-wrapper">
        <div class="event-tip">每行最左侧显示展开按钮，点击后可展示或收起当前行的子行详情。</div>
        <div class="demo-row" style="display: block; padding: 0">
          <AuroraDataTable
            :data="filteredDemoTableData"
            :columns="demoTableColumns"
            :column-weights="demoColumnWeights"
            :height="400"
            :show-row-expand="true"
            :expanded-row-height="40"
            :get-expanded-rows="getDemoExpandedRows"
            table-id="demo-table-expand"
            :persist-config="persistEnabled ? persistConfigExample : false"
          />
        </div>
      </div>
    </div>

    <!-- 单元格编辑 -->
    <div class="demo-block">
      <h3>单元格编辑</h3>
      <div class="demo-wrapper">
        <div class="event-tip">
          可编辑单元格 hover 后显示蓝色边框和 <i class="iconfont icon-edit"></i>
          图标；点击进入编辑模式。输入框失焦结束编辑，输入选择器/日期选择在选中后结束编辑。
        </div>
        <div class="demo-row" style="display: block; padding: 0">
          <AuroraDataTable
            :data="editableTableData"
            :columns="editableTableColumns"
            :column-weights="editableColumnWeights"
            :height="400"
            table-id="demo-table-editable"
            :persist-config="false"
            @cell-edit-end="handleCellEditEnd"
          />
        </div>
        <div v-if="lastEditAction" class="event-tip">最后编辑: {{ lastEditAction }}</div>
      </div>
    </div>

    <!-- 虚拟滚动加载翻页 -->
    <div class="demo-block">
      <h3>虚拟滚动加载翻页</h3>
      <div class="demo-wrapper">
        <div class="event-tip">
          向下滚动到表格底部触发 <code>load-more</code>，模拟按页追加数据；当前已加载
          {{ virtualTableData.length }} 条。
        </div>
        <div class="demo-row" style="display: block; padding: 0">
          <AuroraDataTable
            :data="virtualTableData"
            :columns="demoTableColumns"
            :column-weights="demoColumnWeights"
            :height="400"
            :loading="virtualLoading"
            :has-more="virtualHasMore"
            :enable-virtual-scroll="true"
            :load-more-threshold="80"
            table-id="demo-table-virtual-load"
            :persist-config="persistEnabled ? persistConfigExample : false"
            @load-more="handleVirtualLoadMore"
          />
        </div>
        <div class="event-tip">
          {{ virtualHasMore ? '继续向下滚动可加载下一页' : '已加载全部模拟数据' }}
        </div>
      </div>
    </div>

    <!-- 分组表头 -->
    <div class="demo-block">
      <h3>分组表头</h3>
      <div class="demo-wrapper">
        <div class="event-tip">
          通过列定义的嵌套 <code>columns</code> 数组声明分组层级，配合
          <code>:enable-header-groups="true"</code> 启用多层表头渲染。 叶子列需在
          <code>meta.group</code> 中声明分组标识，用于拖拽边界校验。
        </div>
        <div class="demo-row" style="display: block; padding: 0">
          <AuroraDataTable
            :data="filteredGroupDemoTableData"
            :columns="groupDemoTableColumns"
            :column-weights="groupDemoColumnWeights"
            :height="400"
            :enable-header-groups="true"
            :enable-column-drag="true"
            :enable-column-resize="true"
            :show-toolbar="true"
            :sort-method="groupDemoSortMethod"
            table-id="group-demo-table"
            :persist-config="true"
            @sort-change="handleGroupTableSortChange"
            @filter-change="handleGroupTableFilterChange"
          />
        </div>
        <div v-if="groupLastSortAction" class="event-tip">当前排序: {{ groupLastSortAction }}</div>
        <div v-if="groupLastFilterAction" class="event-tip">
          最后筛选: {{ groupLastFilterAction }}
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('group')">
            {{ showSource.group ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.group"
          class="source-code"
        ><code v-html="highlightCode(groupSourceCode)"></code></pre>
      </div>
    </div>

    <!-- 右键菜单 -->
    <div class="demo-block">
      <h3>右键菜单</h3>
      <div class="demo-wrapper">
        <div class="event-tip">
          通过
          <code>:context-menu-options</code> 配置右键菜单项，支持静态数组和按行动态函数两种方式。
          点击菜单项后通过 <code>@context-menu-action</code> 事件接收操作信息。 disabled
          项不可点击，<code>color</code> 可传入 Tailwind 语义色类名。 如需完全自定义菜单样式，可使用
          <code>#context-menu</code> slot（slot 优先于默认菜单）。
        </div>
        <div class="demo-row" style="display: block; padding: 0">
          <AuroraDataTable
            :data="contextMenuDemoData"
            :columns="contextMenuDemoColumns"
            :column-weights="contextMenuDemoColumnWeights"
            :height="180"
            :context-menu-options="contextMenuDemoOptions"
            :enable-virtual-scroll="false"
            :enable-column-drag="false"
            :enable-column-resize="false"
            table-id="context-menu-demo-table"
            :persist-config="false"
            @context-menu-action="handleContextMenuAction"
          />
        </div>
        <div v-if="lastContextMenuAction" class="event-tip">
          最后操作: {{ lastContextMenuAction }}
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('context-menu')">
            {{ showSource['context-menu'] ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource['context-menu']"
          class="source-code"
        ><code v-html="highlightCode(contextMenuSourceCode)"></code></pre>
      </div>
    </div>

    <!-- Props 表格 -->
    <div class="doc-section">
      <h3 class="doc-title">Attributes</h3>
      <div class="doc-table-wrapper">
        <table class="doc-table">
          <thead>
            <tr>
              <th>属性名</th>
              <th>说明</th>
              <th>类型</th>
              <th>默认值</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in tablePropsData" :key="row.prop">
              <td class="prop-name">{{ row.prop }}</td>
              <td>{{ row.desc }}</td>
              <td class="prop-type">{{ row.type }}</td>
              <td class="prop-default">{{ row.default }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Events 表格 -->
    <div class="doc-section">
      <h3 class="doc-title">Events</h3>
      <div class="doc-table-wrapper">
        <table class="doc-table">
          <thead>
            <tr>
              <th>事件名</th>
              <th>说明</th>
              <th>回调参数</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in tableEventsData" :key="row.event">
              <td class="prop-name">{{ row.event }}</td>
              <td>{{ row.desc }}</td>
              <td class="prop-type">{{ row.params }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.event-tip {
  font-size: 13px;
  color: #4b5563;
  padding: 8px 16px;
  background: #f9fafb;
  border-top: 1px solid #e5e7eb;
}

/* 代码展示样式 —— 浅色背景 */
.source-code {
  margin: 0;
  padding: 16px 20px;
  background: #f5f7fa;
  color: #2c3e50;
  font-family: 'JetBrains Mono', 'Fira Code', 'Consolas', monospace;
  font-size: 13px;
  line-height: 1.6;
  overflow-x: auto;
  border-top: 1px solid #e5e7eb;
  white-space: pre;
}

.source-code code {
  font-family: inherit;
}

/* 代码高亮 —— 浅色主题配色 */
:deep(.code-sfc) {
  color: #22863a;
  font-weight: 600;
}

:deep(.code-component) {
  color: #d73a49;
}

:deep(.code-tag) {
  color: #d73a49;
}

:deep(.code-attr) {
  color: #6f42c1;
}

:deep(.code-string) {
  color: #032f62;
}

:deep(.code-keyword) {
  color: #d73a49;
}

:deep(.code-comment) {
  color: #6a737d;
  font-style: italic;
}

:deep(.code-number) {
  color: #005cc5;
}

:deep(.code-interpolation) {
  color: #e36209;
}
</style>

<style>
.salary-group-header {
  /* 使用 !important 覆盖 scoped .group-header-cell { background: #f0f2f4 } 的更高 specificity */
  background: url('/light_blue_banner_bg.png') center / cover no-repeat #f0f2f4 !important;
}
</style>
