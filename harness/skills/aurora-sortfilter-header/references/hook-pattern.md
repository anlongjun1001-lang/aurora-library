# Hook 模式

## 单例模式

所有业务 Hook 使用**惰性初始化单例**：

```typescript
let globalInstance = null

export function useXxxTableFilters(options?) {
  if (!globalInstance) globalInstance = createGlobalInstance()
  if (options?.onFilterChange || options?.onSortChange) {
    globalInstance.setCallbacks({...})
  }
  return globalInstance
}
```

### 原因

- **惰性初始化**：避免模块加载时 Pinia 未就绪错误
- **单例**：父子组件自动共享状态，无需手动同步

### 生命周期

- 创建：首次调用 `useXxxTableFilters()`
- 存活：直到页面刷新（SPA 路由切换不清除）
- 清理：路由离开时调用 `resetAllConfigs()`

## 状态类型体系

| 筛选类型 | 状态管理 | 值类型 | 弹窗状态 |
|---------|---------|--------|---------|
| checkbox | `filterStates[field]` | `TableSelectFilterOption[]`（含 checked） | `filterPopoverOpenStates[field]` |
| textinput | `textSearchStates[field]` | `string` | `textSearchPopoverOpenStates[field]` |
| inputRange | `inputRangeStates[field]` | `{ min, max }` | `inputRangePopoverOpenStates[field]` |
| asyncCheckbox | 同 checkbox `filterStates[field]` | 同上 | 同 checkbox |
| dateRange | `dateRangeStates[field]` | `{ start, end }` | `dateRangePopoverOpenStates[field]` |

每种类型有独立的**字段名联合类型**和**状态 Record 类型**。

## 持久化键名约定

| 筛选类型 | 键名格式 | 示例 |
|---------|---------|------|
| checkbox | `{pagePrefix}{FieldName}Filter` | `executionDetailsOrderStateFilter` |
| textinput | `textSearch_{field}` | `textSearch_instructionId` |
| inputRange | `{pagePrefix}{FieldName}` | `detailsTableNetPrice`、`repeatTradeOrderQty` |
| asyncCheckbox | `{pagePrefix}{FieldName}Filter` | `executionDetailsRivalOrgNameFilter` |
| dateRange | `{pagePrefix}{FieldName}` | `repeatTradeDirectionDate` |
| sort | `{moduleName}SortField` / `SortDesc` | `executionDetailsSortField` |

**注意**：ExecutionDetails/InquiryList 的 inputRange 使用 `detailsTable`/`inquiryTable` 前缀（历史原因），新页面建议统一用页面模块名。

## 配置加载

1. 等待 `userShowInfoStore.isInitialized`
2. `loadConfigs()` 逐字段从 Store 恢复已保存的筛选值
3. checkbox 恢复时做 checked ID 校验
4. asyncCheckbox 恢复时仅恢复 ID 列表（label 由 `fetchFn('')` 补充）

## 弹窗互斥

所有场景确保**同一时间只有一个弹窗打开**。打开新弹窗时关闭所有其他类型弹窗。

## 回调机制

- ExecutionDetails：回调数组（`onFilterChangeCallbacks[]`），支持多监听器
- InquiryList / RepeatTrade：单回调（`onFilterChangeCallback`），后注册覆盖前注册
