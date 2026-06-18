# 场景 A：桥接型

## 适用条件

`index.vue` 的 `buildFilters()` 需要**直接读取** Hook 响应式状态来构建 API 查询条件。

## 数据流

```
Table 组件 @filter-change
  → index.vue handleTableFilterChange()
    → reloadData()
      → buildFilters() 直接读 Hook 状态（filterValues/textSearchStates/inputRangeStates）
        → 构建查询条件 → API 请求
```

Hook 回调仅用于触发 `reloadData()`，筛选值由 `index.vue` 从 Hook 状态直接读取。

## 使用页面

- ExecutionDetails（执行明细）
- InquiryList（询价反馈列表）

## Hook 接口形态

暴露**按类型区分的分散状态和方法**：

```typescript
// 状态
filterStates, filterValues, sortState, textSearchStates, inputRangeStates
filterPopoverOpenStates, textSearchPopoverOpenStates, inputRangePopoverOpenStates

// 方法
handleFilterConfirm, handleTextSearchChange, handleInputRangeChange,
handleSortChange, openFilterPopover, closeFilterPopover,
openTextSearchPopover, closeTextSearchPopover,
openInputRangePopover, closeInputRangePopover,
loadConfigs, resetAllConfigs, setCallbacks
```

## Table 组件胶水代码

Table 组件需要根据 `filterType` 将事件分发到 Hook 的不同方法：

```typescript
// 每种方法约 10 行 × 4 方法 = ~40 行 if/else
const getFilterState = (header) => {
  if (meta?.filterType === 'inputRange') return getInputRangeValue(column)
  if (meta?.filterType === 'textinput')  return getTextSearchValue(column)
  return filterStates.value[column]   // checkbox / asyncCheckbox
}
const handleFilterChange = (header, value) => {
  if (meta?.filterType === 'inputRange') { handleInputRangeChange(column, value); return }
  if (meta?.filterType === 'textinput')  { handleTextSearchChange(column, value); return }
  handleFilterConfirm(column, value)
}
// getFilterOpenState / handleFilterOpenChange 同理
```

## index.vue buildFilters 示例

```typescript
function buildFilters() {
  const children = []

  // 页面级筛选
  if (showUnexecutedOnly.value) { ... }

  // 表头 checkbox 筛选 — 直接读 filterValues
  if (filterValues.value.orderState.length > 0) {
    children.push(buildAtomicCondition('orderState', 'IN', buildListValue(filterValues.value.orderState)))
  }

  // 表头 textinput — 直接读 textSearchStates
  textSearchFields.forEach(({ key, field }) => {
    if (textSearchStates.value[key]) {
      children.push(buildAtomicCondition(field, 'LIKE', buildStringValue(textSearchStates.value[key])))
    }
  })

  // 表头 inputRange — 直接读 inputRangeStates，注意单位转换
  const netPriceRange = inputRangeStates.value.netPrice
  if (netPriceRange.min !== null || netPriceRange.max !== null) {
    children.push(buildAtomicCondition('netPrice', 'BETWEEN', buildRangeValue(netPriceRange.min, netPriceRange.max)))
  }

  return { logicType: LogicType.AND, children }
}
```

## 新增筛选类型的改动点

1. Hook：添加状态 + 方法 + 字段类型 + 持久化配置
2. Table 组件胶水代码：每个分发方法新增 1 个 `else if` 分支
3. `index.vue` 的 `buildFilters()`：添加查询条件构建
