# 场景 B：通用分发型

## 适用条件

希望 Table 组件**避免类型判断胶水代码**，由 Hook 内部按字段名自动分发到正确的处理方法。

## 数据流

```
Table 组件调用 Hook 通用方法 (field + value)
  → Hook 内部分发（检查 field 属于哪种筛选类型列表）
    → 更新状态 + 持久化 + 回调通知
      → 回调到容器组件 → reloadData()
```

## 使用页面

- RepeatTrade（疑似重复交易）

## Hook 接口形态

提供**统一的通用方法**，屏蔽类型差异：

```typescript
// 通用方法（Table 组件只需这些）
getFilterValue(field): any
getFilterOpenState(field): boolean
setFilterOpenState(field, value): void
handleFilterChange(field, value): void

// 专用方法（容器组件需要）
handleFilterConfirm, handleTextSearchChange, handleInputRangeChange,
handleAsyncCheckboxChange, handleDateRangeChange,
getTextSearchValue, getInputRangeValue, ...
```

## Table 组件（零胶水代码）

```typescript
const {
  getFilterValue: getFilterValueFromHook,
  getFilterOpenState: getFilterOpenStateFromHook,
  setFilterOpenState,
  handleFilterChange: handleFilterChangeFromHook,
} = useRepeatTradeTableFilters({
  onFilterChange: (field, values) => emit('filter-change', field, values),
})

// 四个方法全部透传，无类型分支
const getFilterValue = (header) => getFilterValueFromHook(header.column.id)
const getFilterOpenState = (header) => getFilterOpenStateFromHook(header.column.id)
const handleFilterChange = (header, value) => handleFilterChangeFromHook(header.column.id, value)
const handleFilterOpenChange = (header, value) => setFilterOpenState(header.column.id, value)
```

## Hook 内部分发

通过字段在各类型列表中的成员关系来分发：

```typescript
const handleFilterChange = (field, value) => {
  if (field in FILTER_CONFIGS)       → handleFilterConfirm       // checkbox
  else if TEXT_SEARCH_FIELDS          → handleTextSearchChange    // textinput
  else if INPUT_RANGE_FIELDS          → handleInputRangeChange    // inputRange
  else if ASYNC_CHECKBOX_FIELDS       → handleAsyncCheckboxChange // asyncCheckbox
  else if DATE_RANGE_FIELDS           → handleDateRangeChange     // dateRange
}
// getFilterValue / getFilterOpenState / setFilterOpenState 同理
```

## 弹窗互斥

使用 `closeAllPopovers()` 统一关闭所有类型弹窗：

```typescript
const closeAllPopovers = () => {
  // 重置 filterPopoverOpenStates、textSearchPopoverOpenStates、
  // inputRangePopoverOpenStates、asyncCheckboxPopoverOpenStates、
  // dateRangePopoverOpenStates 全部为 false
}
```

## 新增筛选类型的改动点

1. Hook：添加字段列表 + 状态 + 专用方法 + 在通用分发方法中新增分支
2. Table 组件：**无需修改**（通用方法自动覆盖）
3. 容器组件 `buildFilters()`：添加查询条件构建
