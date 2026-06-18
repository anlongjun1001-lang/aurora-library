# 双向同步模式

本文档详细说明表格列筛选与页面级搜索框（AuroraSearchSelect）的双向同步实现。

## 目录

1. [架构设计](#架构设计)
2. [数据格式](#数据格式)
3. [双向同步实现](#双向同步实现)
4. [数据流图解](#数据流图解)
5. [关键方法说明](#关键方法说明)

---

## 架构设计

当表格列的 textinput 筛选需要与页面顶部的 `AuroraSearchSelect` 搜索框联动时：

```
index.vue
├── AuroraSearchSelect (页面顶部搜索框)
│   └── v-model="searchSelectValue"
│
├── DetailsTable.vue
│   └── SortFilterHeaderCell
│       └── TextInputFilterContent (表头搜索弹窗)
│           └── 更新 textSearchStates
│
└── useExecutionTableFilters.ts (统一管理搜索状态)
    ├── checkbox 筛选状态
    └── textinput 搜索状态管理
        └── searchSelectValue (computed)
```

---

## 数据格式

### AuroraSearchSelect 使用的格式

```typescript
interface SelectedOption {
  value: string        // 字段名（如 'securityId', 'fundName'）
  label: string        // 显示文本，格式: "标签名: 搜索内容"
  searchField: string  // 中文标签名（如 '债券代码'）
  searchContent: string // 实际搜索内容
}

// 示例
{
  value: 'securityId',
  label: '债券代码: 019547',
  searchField: '债券代码',
  searchContent: '019547'
}
```

### 表头搜索生成的格式

```typescript
// Hook 中的 computed
const searchSelectValue = computed(() => {
  const result: { value: string; searchContent: string }[] = []
  
  TEXT_SEARCH_FIELDS.forEach(field => {
    const content = textSearchStates.value[field]
    if (content && content.trim()) {
      result.push({
        value: field,
        searchContent: content.trim()
      })
    }
  })
  
  return result
})
```

### 搜索选项配置

```typescript
const searchOptions = [
  { value: 'instructionId', label: '指令序号' },
  { value: 'fundName', label: '组合名称' },
  { value: 'securityId', label: '债券代码' },
  { value: 'symbol', label: '债券简称' },
  { value: 'rivalName', label: '对手产品' },
]
```

---

## 双向同步实现

### 1. DetailsTable.vue 发送变更

```typescript
// 监听 searchSelectValue 变化，通知父组件
watch(searchSelectValue, (newVal) => {
  emit('search-change', newVal)
}, { deep: true })
```

### 2. index.vue 接收并转换

```typescript
<script setup lang="ts">
import { useExecutionTableFilters, type FilterColumn, type InputRangeField } from "./composables/useExecutionTableFilters";

// 从 useExecutionTableFilters 解构出相关方法
const {
  filterStates,
  filterValues,
  sortState,
  handleFilterConfirm,
  handleFilterReset,
  loadConfigs: loadTableConfigs,
  // 文本搜索相关
  textSearchStates,
  handleTextSearchChange,
  // InputRange 相关
  inputRangeStates,
} = useExecutionTableFilters({
  moduleName: MODULE_NAME,
  tableConfigModuleName: 'autoOrder',
  onFilterChange: () => {
    reloadData();
  },
  onSortChange: () => {
    reloadData();
  },
});

// 搜索选项配置（用于标签映射）
const searchOptions = [
  { value: 'instructionId', label: '指令序号' },
  { value: 'fundName', label: '组合名称' },
  { value: 'securityId', label: '债券代码' },
  { value: 'symbol', label: '债券简称' },
  { value: 'rivalName', label: '对手产品' },
];

// 处理搜索变更（从 DetailsTable 表头搜索弹窗接收）
// 方向: 表头 → AuroraSearchSelect
const handleSearchChange = (value: { value: string; searchContent: string }[]) => {
  // 转换为 SelectedOption 格式
  const selectedOptions: SelectedOption[] = value.map(item => {
    const option = searchOptions.find(opt => opt.value === item.value);
    const label = option?.label || item.value;
    return {
      value: item.value,
      label: `${label}: ${item.searchContent}`,
      searchField: label,
      searchContent: item.searchContent
    };
  });
  searchSelectValue.value = selectedOptions;
  reloadData();
};

// 处理 AuroraSearchSelect 变更（反向同步到表头筛选和 user-show-info）
// 方向: AuroraSearchSelect → 表头
const handleSearchSelectChange = () => {
  // 支持的文本搜索字段列表
  const textSearchFields: string[] = ['instructionId', 'fundName', 'securityId', 'symbol', 'rivalName'];

  // 重置所有文本搜索字段为空
  textSearchFields.forEach(field => {
    textSearchStates.value[field] = '';
  });

  // 根据 searchSelectValue 更新对应的字段
  searchSelectValue.value.forEach((item: SelectedOption) => {
    const field = item.value as string;
    if (textSearchFields.includes(field)) {
      // 同步到 hook 的 state（这会同时保存到 user-show-info）
      handleTextSearchChange(field as TextSearchField, item.searchContent || '');
    }
  });

  // 触发数据重新加载
  reloadData();
};

// 处理表格列筛选变化（从 DetailsTable 组件接收）
const handleTableFilterChange = (filter: { column: string; values: string[] }) => {
  const column = filter.column;
  const selectedIds = filter.values;

  // 检查是否为 checkbox 类型的列
  const checkboxColumns: FilterColumn[] = ['orderState', 'settleSpeed', 'autoExecPrivilege', 'autoExecState'];
  if (checkboxColumns.includes(column as FilterColumn)) {
    const currentOptions = filterStates.value[column as FilterColumn];
    const updatedOptions = currentOptions.map(opt => ({
      ...opt,
      checked: selectedIds.includes(opt.id)
    }));
    filterStates.value[column as FilterColumn] = updatedOptions;
    userShowInfoStore.setConfigValue(MODULE_NAME, `${column}Filter`, updatedOptions);
  }

  // 检查是否为 InputRange 类型的列
  const inputRangeColumns: InputRangeField[] = ['netPrice', 'yield', 'orderQty'];
  if (inputRangeColumns.includes(column as InputRangeField)) {
    let min: number | null = null;
    let max: number | null = null;

    selectedIds.forEach((item: string) => {
      if (item.startsWith('min:')) {
        min = parseFloat(item.substring(4));
      } else if (item.startsWith('max:')) {
        max = parseFloat(item.substring(4));
      }
    });

    inputRangeStates.value[column as InputRangeField] = { min, max };
  }

  reloadData();
};
</script>

<template>
  <!-- AuroraSearchSelect 使用新的 change 处理器 -->
  <AuroraSearchSelect
    v-model="searchSelectValue"
    :options="searchOptions"
    @change="handleSearchSelectChange"
  />
  
  <!-- DetailsTable 添加事件监听 -->
  <DetailsTable
    @search-change="handleSearchChange"
    @filter-change="handleTableFilterChange"
    ...
  />
</template>
```

---

## 数据流图解

```
┌─────────────────────────────────────────────────────────────┐
│                     双向同步流程                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  表头搜索弹窗输入                                            │
│       ↓                                                      │
│  TextInputFilterContent @change                              │
│       ↓                                                      │
│  DetailsTable handleFilterChange                             │
│       ↓                                                      │
│  useExecutionTableFilters.handleTextSearchChange             │
│       ↓                                                      │
│  textSearchStates[字段] = 值                                 │
│       ↓                                                      │
│  userShowInfoStore.setConfigValue() 持久化                    │
│       ↓                                                      │
│  searchSelectValue (computed)                                │
│       ↓                                                      │
│  DetailsTable @search-change                                 │
│       ↓                                                      │
│  index.vue handleSearchChange                                │
│       ↓                                                      │
│  searchSelectValue = 转换后的 SelectedOption[]               │
│       ↓                                                      │
│  AuroraSearchSelect 显示更新                                 │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  AuroraSearchSelect 操作                                     │
│       ↓                                                      │
│  @change="handleSearchSelectChange"                          │
│       ↓                                                      │
│  遍历 searchSelectValue：                                    │
│    - 重置所有 textSearchStates 为空                          │
│    - 对每个选中项调用 handleTextSearchChange                 │
│       ↓                                                      │
│  textSearchStates 更新 + userShowInfoStore 持久化            │
│       ↓                                                      │
│  reloadData() 触发查询                                       │
│       ↓                                                      │
│  表头搜索弹窗状态同步更新                                     │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 关键方法说明

### `handleSearchChange`（表头 → AuroraSearchSelect）

接收表头搜索的变更，转换为 SelectedOption 格式。

**输入**：`{ value, searchContent }[]`
**输出**：更新 `searchSelectValue`（SelectedOption 格式）

```typescript
const handleSearchChange = (value: { value: string; searchContent: string }[]) => {
  const selectedOptions: SelectedOption[] = value.map(item => {
    const option = searchOptions.find(opt => opt.value === item.value);
    const label = option?.label || item.value;
    return {
      value: item.value,
      label: `${label}: ${item.searchContent}`,
      searchField: label,
      searchContent: item.searchContent
    };
  });
  searchSelectValue.value = selectedOptions;
  reloadData();
};
```

### `handleSearchSelectChange`（AuroraSearchSelect → 表头）

监听 AuroraSearchSelect 的变更，反向同步到表头筛选。

**流程**：
1. 重置所有文本搜索字段为空
2. 根据当前选中的搜索条件更新对应字段
3. 通过 `handleTextSearchChange` 同步到 hook 并持久化

```typescript
const handleSearchSelectChange = () => {
  const textSearchFields = ['instructionId', 'fundName', 'securityId', 'symbol', 'rivalName'];
  
  // 重置
  textSearchFields.forEach(field => {
    textSearchStates.value[field] = '';
  });
  
  // 更新
  searchSelectValue.value.forEach((item: SelectedOption) => {
    const field = item.value as string;
    if (textSearchFields.includes(field)) {
      handleTextSearchChange(field as TextSearchField, item.searchContent || '');
    }
  });
  
  reloadData();
};
```

---

## 注意事项

1. **单例模式优势**：使用单例 Hook 后，父子组件自动共享状态，简化了双向同步逻辑
2. **持久化时机**：每次状态变更都会自动保存到 user-show-info，确保刷新后状态保留
3. **防抖处理**：文本输入使用 300ms 防抖，避免频繁触发查询
4. **类型安全**：确保所有类型定义正确，特别是 FilterColumn 和 TextSearchField 的联合类型
