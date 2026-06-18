# InputRange 完整实现指南

本文档详细介绍如何在表格中添加 InputRange（数值范围）筛选功能。

## 目录

1. [列定义配置](#1-列定义配置)
2. [构建查询条件](#2-构建查询条件)
3. [状态同步流程](#3-状态同步流程)
4. [查询条件格式](#4-查询条件格式)
5. [常见问题与解决方案](#5-常见问题与解决方案)

---

## 1. 列定义配置

在 `meta` 字段中配置 InputRange 筛选：

```typescript
import { createColumnHelper } from '@tanstack/vue-table'

const columnHelper = createColumnHelper<DataType>()

const columns = [
  columnHelper.accessor('netPrice', {
    header: '净价价格',
    size: getSize('netPrice'),
    meta: {
      title: '净价价格',
      unit: '(元)',
      alignRight: true,
      sortable: true,
      filterable: true,           // 启用筛选
      filterType: 'inputRange',   // 筛选类型
      filterColumn: 'netPrice',   // 对应字段名
      precision: 4,               // 数值精度
    },
    cell: info => Number(info.getValue()).toFixed(4),
  }),
  
  columnHelper.accessor('yield', {
    header: '收益率',
    size: getSize('yield'),
    meta: {
      title: '收益率',
      unit: '(%)',
      alignRight: true,
      sortable: true,
      filterable: true,
      filterType: 'inputRange',
      filterColumn: 'yield',
      precision: 4,
    },
  }),
  
  columnHelper.accessor('orderQty', {
    header: '券面总额',
    size: getSize('orderQty'),
    meta: {
      title: '券面总额',
      unit: '(万元)',
      alignRight: true,
      sortable: true,
      filterable: true,
      filterType: 'inputRange',
      filterColumn: 'orderQty',
      precision: 0,               // 整数
    },
    cell: info => (Number(info.getValue())/10000).toLocaleString(),
  })
]
```

---

## 2. 构建查询条件

在 `index.vue` 的 `buildFilters` 函数中添加 InputRange 查询条件构建：

```typescript
// 辅助函数：构建Range值
const buildRangeValue = (min: number | null, max: number | null) => {
  const value: any = {
    type: ValueType.RANGE
  };
  if (min !== null) {
    value.from = { type: ValueType.NUMBER, value: min };
  }
  if (max !== null) {
    value.to = { type: ValueType.NUMBER, value: max };
  }
  return value;
};

// 筛选参数构建
const buildFilters = () => {
  const children: any[] = [];

  // ... 其他筛选条件

  // InputRange 查询条件构建
  const netPriceRange = inputRangeStates.value.netPrice;
  const yieldRange = inputRangeStates.value.yield;
  const orderQtyRange = inputRangeStates.value.orderQty;

  // 净价价格范围筛选
  if (netPriceRange.min !== null || netPriceRange.max !== null) {
    children.push(buildAtomicCondition(
      'netPrice',
      'BETWEEN',
      buildRangeValue(netPriceRange.min, netPriceRange.max)
    ));
  }

  // 收益率范围筛选
  if (yieldRange.min !== null || yieldRange.max !== null) {
    children.push(buildAtomicCondition(
      'yield',
      'BETWEEN',
      buildRangeValue(yieldRange.min, yieldRange.max)
    ));
  }

  // 券面总额范围筛选
  if (orderQtyRange.min !== null || orderQtyRange.max !== null) {
    children.push(buildAtomicCondition(
      'orderQty',
      'BETWEEN',
      buildRangeValue(orderQtyRange.min, orderQtyRange.max)
    ));
  }

  return {
    logicType: LogicType.AND as const,
    children
  };
};
```

---

## 3. 状态同步流程

InputRange 筛选的状态同步涉及多个组件之间的协作：

```
用户修改 InputRange 值
    ↓
InputRangeFilterContent @change
    ↓
DetailsTable handleFilterChange
    ↓
Hook handleInputRangeChange
    ↓
更新 DetailsTable 的 inputRangeStates
保存到 user-show-info（detailsTableNetPrice 等）
    ↓
emit('filter-change', { 
  column: 'netPrice', 
  values: ['min:100', 'max:200'] 
})
    ↓
index.vue handleTableFilterChange
    ↓
解析 values 字符串数组
更新 index.vue 的 inputRangeStates
    ↓
reloadData()
    ↓
buildFilters() 读取到最新的值
构建 BETWEEN 查询条件
```

---

## 4. 查询条件格式

### 同时有 min、max

```json
{
  "logicType": "ATOMIC",
  "field": "netPrice",
  "operator": "BETWEEN",
  "value": {
    "type": "RANGE",
    "from": { "type": "NUMBER", "value": 100.5 },
    "to": { "type": "NUMBER", "value": 200.75 }
  }
}
```

### 只有 min

```json
{
  "logicType": "ATOMIC",
  "field": "netPrice",
  "operator": "BETWEEN",
  "value": {
    "type": "RANGE",
    "from": { "type": "NUMBER", "value": 100.5 }
  }
}
```

### 只有 max

```json
{
  "logicType": "ATOMIC",
  "field": "netPrice",
  "operator": "BETWEEN",
  "value": {
    "type": "RANGE",
    "to": { "type": "NUMBER", "value": 200.75 }
  }
}
```

---

## 5. 常见问题与解决方案

### 问题1：InputRange 修改后不触发 reloadData

**现象**：InputRange 弹窗修改值后，没有触发 index.vue 的 reloadData。

**原因**：`handleTableFilterChange` 函数只处理 checkbox 类型的筛选，对于 InputRange 类型访问 `filterStates.value[column]` 返回 `undefined`，导致 `.map()` 报错，函数中断。

**解决方案**：在 `handleTableFilterChange` 中区分处理 checkbox 和 InputRange：

```typescript
const handleTableFilterChange = (filter: { column: string; values: string[] }) => {
  const column = filter.column;

  // 检查是否为 checkbox 类型的列
  const checkboxColumns: FilterColumn[] = ['orderState', 'settleSpeed', 'autoExecPrivilege', 'autoExecState'];
  if (checkboxColumns.includes(column as FilterColumn)) {
    const selectedIds = filter.values;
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
    // 解析 values 数组，格式为 ['min:xxx', 'max:xxx']
    let min: number | null = null;
    let max: number | null = null;

    filter.values.forEach((item: string) => {
      if (item.startsWith('min:')) {
        min = parseFloat(item.substring(4));
      } else if (item.startsWith('max:')) {
        max = parseFloat(item.substring(4));
      }
    });

    // 更新 index.vue 的 inputRangeStates（与 DetailsTable 同步）
    inputRangeStates.value[column as InputRangeField] = { min, max };
  }

  reloadData();
};
```

### 问题2：buildFilters 读取不到最新值

**现象**：InputRange 修改后触发了 reloadData，但在 buildFilters 中打印的永远是初始值。

**原因**：**状态不共享**！DetailsTable.vue 和 index.vue 各自使用了独立的 `useExecutionTableFilters` hook 实例，两者状态不互通。

**解决方案**：

**方案A：手动同步（旧版方案）**

在 `handleTableFilterChange` 中手动同步 index.vue 的 inputRangeStates（见问题1的解决方案）。

**方案B：单例模式（推荐方案）**

将 Hook 改造为单例模式，使父子组件自动共享同一状态，详见 [hook-patterns.md](./hook-patterns.md#单例模式)。

### 问题3：筛选图标不显示蓝色激活状态

**现象**：设置了 InputRange 值后，表头筛选图标没有变为蓝色。

**原因**：`hasFilterValue` 计算属性未正确处理 `inputRange` 类型。

**解决方案**：在 SortFilterHeaderCell 中添加 inputRange 类型判断：

```typescript
const hasFilterValue = computed(() => {
  // ... 其他类型判断
  
  // inputRange 类型
  if (props.filterType === 'inputRange') {
    const rangeValue = props.filterValue as RangeValue
    return rangeValue.min !== null || rangeValue.max !== null
  }
  
  // ...
})
```

### 问题4：持久化失效

**现象**：刷新页面后 InputRange 筛选值丢失。

**原因**：持久化键名配置错误或加载逻辑缺失。

**解决方案**：

1. 确认持久化键名正确：
```typescript
const configKey = `detailsTable${field.charAt(0).toUpperCase() + field.slice(1)}`
// 结果: detailsTableNetPrice, detailsTableYield, detailsTableOrderQty
```

2. 确认加载逻辑正确：
```typescript
const loadConfigs = () => {
  // ... 其他加载逻辑
  
  INPUT_RANGE_FIELDS.forEach(field => {
    const configKey = `detailsTable${field.charAt(0).toUpperCase() + field.slice(1)}`
    const savedValue = userShowInfoStore.getConfigValue<InputRangeValue>(
      TABLE_CONFIG_MODULE_NAME,
      configKey,
      { min: null, max: null }
    )
    if (savedValue) {
      inputRangeStates.value[field] = savedValue
    }
  })
}
```

---

## 快速参考

### InputRange 配置字段

| 配置项 | 说明 | 示例 |
|--------|------|------|
| filterable | 启用筛选 | `true` |
| filterType | 筛选类型 | `'inputRange'` |
| filterColumn | 对应字段名 | `'netPrice'` |
| precision | 小数位数 | `4` |
| unit | 显示单位 | `'(元)'` |
| alignRight | 右对齐 | `true` |

### InputRange 类型定义

```typescript
export type InputRangeField = 'netPrice' | 'yield' | 'orderQty'

export interface InputRangeValue {
  min: number | null
  max: number | null
}

export type InputRangeStates = Record<InputRangeField, InputRangeValue>
```

### 持久化键名

| 字段 | 持久化键名 |
|------|-----------|
| netPrice | `detailsTableNetPrice` |
| yield | `detailsTableYield` |
| orderQty | `detailsTableOrderQty` |
