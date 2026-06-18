# 列拖拽与列宽管理

## useTableColumnInteraction

管理列拖拽排序和列宽调整的交互状态。所有使用 `SortFilterHeaderCell` 的 Table 组件都需要。

### 列宽调整与拖拽排序互斥

**问题**：列宽调整后 `isResizing` 状态未重置，导致拖拽排序失效。

**修复**：在 `handleResizeStart` 中监听 `mouseup`/`touchend`，鼠标释放时重置状态：

```typescript
const handleResizeStart = (event, resizeHandler?) => {
  dragState.value.isResizing = true
  event.stopPropagation()

  const handleResizeEnd = () => {
    dragState.value.isResizing = false
    document.removeEventListener('mouseup', handleResizeEnd)
    document.removeEventListener('touchend', handleResizeEnd)
  }

  document.addEventListener('mouseup', handleResizeEnd, { once: true })
  document.addEventListener('touchend', handleResizeEnd, { once: true })

  if (resizeHandler) resizeHandler(event)
}
```

### 使用

```typescript
const { dragState, handleDragStart, ..., handleResizeStart, getReorderedColumns } =
  useTableColumnInteraction({
    onColumnOrderChange: (order) => saveColumnOrder(order)
  })

// handleDrop 适配
const handleDrop = (event, dropColumnId) => {
  const newOrder = getReorderedColumns(
    dragState.value.draggedColumnId, dropColumnId,
    dragState.value.insertPosition, columnOrder.value
  )
  if (newOrder) { table.setColumnOrder(newOrder); saveColumnOrder(newOrder) }
}
```

## useTableUserConfig

管理列宽/顺序/可见性的持久化。按模块隔离配置。

### 配置

```typescript
const { savedColumnWeights, columnOrder, columnVisibility, ... } = useTableUserConfig({
  moduleName: 'autoOrder',
  configKeys: {
    columnWidths: 'executionDetailsColumnWidths',
    columnOrder: 'executionDetailsColumnOrder',
    columnVisibility: 'executionDetailsVisibleColumns',
  },
  columnDefinitions: executionDetailsColumns,
  defaultColumnVisibility: { orderId: false, adviseId: false }
})
```

### TanStack Table 集成

```typescript
const table = useVueTable({
  onColumnSizingChange: (updater) => handleColumnSizingChange(updater, table),
  onColumnOrderChange: (updater) => handleColumnOrderChange(updater, table),
  onColumnVisibilityChange: (updater) => handleColumnVisibilityChange(updater, table),
  state: {
    get columnOrder() { return columnOrder.value },
    get columnVisibility() { return columnVisibility.value },
  }
})
```
