import { ref, type Ref } from 'vue'

export interface DragState {
  draggedColumnId: string
  isDragging: boolean
  dropTargetId: string
  isResizing: boolean
  insertPosition: 'left' | 'right'
}

export interface UseTableColumnInteractionOptions {
  onColumnOrderChange?: (order: string[]) => void
  onColumnResizeStart?: () => void
  onColumnResizeEnd?: () => void
}

export interface UseTableColumnInteractionReturn {
  dragState: Ref<DragState>
  handleDragStart: (event: DragEvent, columnId: string) => void
  handleDragOver: (event: DragEvent) => void
  handleDragEnter: (event: DragEvent) => void
  handleDragLeave: (event: DragEvent) => void
  handleDrop: (event: DragEvent, dropColumnId: string, columnOrder: Ref<string[]>) => void
  handleDragEnd: (event: DragEvent) => void
  handleResizeStart: (
    event: MouseEvent | TouchEvent,
    resizeHandler?: (event: MouseEvent | TouchEvent) => void
  ) => void
  finishResize: () => void
  clearAllDragOverStyles: () => void
  getReorderedColumns: (
    draggedColumnId: string,
    dropColumnId: string,
    insertPosition: 'left' | 'right',
    currentOrder: string[],
    columnGroupMap?: Record<string, string | undefined>
  ) => string[] | null
}

export function useTableColumnInteraction(
  options: UseTableColumnInteractionOptions = {}
): UseTableColumnInteractionReturn {
  let resizeCleanup: (() => void) | null = null

  const dragState = ref<DragState>({
    draggedColumnId: '',
    isDragging: false,
    dropTargetId: '',
    isResizing: false,
    insertPosition: 'right',
  })

  // 拖拽开始事件
  const handleDragStart = (event: DragEvent, columnId: string) => {
    // 如果正在调整列宽，则不触发列排序
    if (dragState.value.isResizing) {
      event.preventDefault()
      return
    }

    if (!event.dataTransfer) return

    dragState.value = {
      draggedColumnId: columnId,
      isDragging: true,
      dropTargetId: '',
      isResizing: false,
      insertPosition: 'right',
    }

    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', columnId)

    // 添加拖拽样式
    const target = event.target as HTMLElement
    target.classList.add('dragging')
  }

  // 拖拽悬停事件
  const handleDragOver = (event: DragEvent) => {
    event.preventDefault()
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move'
    }

    const target = event.target as HTMLElement
    const headerElement = target.closest('th')

    if (headerElement && headerElement.id) {
      // 使用 header.column.id（DOM id 已统一为 header.column.id）
      const columnId = headerElement.id

      // 计算插入位置（基于鼠标位置）
      const rect = headerElement.getBoundingClientRect()
      const mouseX = event.clientX
      const headerCenterX = rect.left + rect.width / 2

      const insertPosition = mouseX < headerCenterX ? 'left' : 'right'

      // 如果目标列或插入位置发生变化，更新样式
      if (
        dragState.value.dropTargetId !== columnId ||
        dragState.value.insertPosition !== insertPosition
      ) {
        clearAllDragOverStyles()

        dragState.value.dropTargetId = columnId
        dragState.value.insertPosition = insertPosition

        headerElement.classList.add(`drag-over-${insertPosition}`)
      }
    }
  }

  // 拖拽进入事件
  const handleDragEnter = (event: DragEvent) => {
    event.preventDefault()
  }

  // 拖拽离开事件
  const handleDragLeave = (event: DragEvent) => {
    const target = event.target as HTMLElement
    const headerElement = target.closest('th')

    // 检查鼠标是否真的离开了表头元素
    if (headerElement && headerElement.id === dragState.value.dropTargetId) {
      const rect = headerElement.getBoundingClientRect()
      if (
        event.clientX <= rect.left ||
        event.clientX >= rect.right ||
        event.clientY <= rect.top ||
        event.clientY >= rect.bottom
      ) {
        headerElement.classList.remove('drag-over-left', 'drag-over-right')
        dragState.value.dropTargetId = ''
      }
    }
  }

  // 获取重新排列后的列顺序
  const getReorderedColumns = (
    draggedColumnId: string,
    dropColumnId: string,
    insertPosition: 'left' | 'right',
    currentOrder: string[],
    columnGroupMap?: Record<string, string | undefined>
  ): string[] | null => {
    if (!draggedColumnId || draggedColumnId === dropColumnId) {
      return null
    }

    // 分组边界校验：当传入 columnGroupMap 且两列 group 不一致时，阻止跨组拖拽
    if (columnGroupMap) {
      const draggedGroup = columnGroupMap[draggedColumnId]
      const dropGroup = columnGroupMap[dropColumnId]
      if (draggedGroup && dropGroup && draggedGroup !== dropGroup) {
        return null
      }
    }

    const draggedIndex = currentOrder.indexOf(draggedColumnId)
    const dropIndex = currentOrder.indexOf(dropColumnId)

    if (draggedIndex === -1 || dropIndex === -1) {
      return null
    }

    const newOrder = [...currentOrder]
    newOrder.splice(draggedIndex, 1) // 移除拖拽的列

    // 根据插入位置确定插入索引
    let insertIndex = dropIndex
    if (insertPosition === 'right' && draggedIndex > dropIndex) {
      // 如果从右侧插入且拖拽列在目标列之后，需要调整索引
      insertIndex = dropIndex + 1
    } else if (insertPosition === 'left' && draggedIndex < dropIndex) {
      // 如果从左侧插入且拖拽列在目标列之前，需要调整索引
      insertIndex = dropIndex - 1
    } else if (insertPosition === 'right') {
      insertIndex = dropIndex + 1
    }

    // 确保插入索引在有效范围内
    insertIndex = Math.max(0, Math.min(insertIndex, newOrder.length))

    newOrder.splice(insertIndex, 0, draggedColumnId) // 插入到目标位置

    return newOrder
  }

  // 拖拽放置事件
  const handleDrop = (event: DragEvent, dropColumnId: string, columnOrder: Ref<string[]>) => {
    event.preventDefault()
    const draggedColumnId = dragState.value.draggedColumnId
    const insertPosition = dragState.value.insertPosition

    const newOrder = getReorderedColumns(
      draggedColumnId,
      dropColumnId,
      insertPosition,
      columnOrder.value
    )

    if (!newOrder) {
      clearAllDragOverStyles()
      return
    }

    // 更新列排序状态
    columnOrder.value = newOrder

    if (options.onColumnOrderChange) {
      options.onColumnOrderChange(newOrder)
    }

    // 移除所有拖拽样式
    clearAllDragOverStyles()
  }

  // 清除所有拖拽悬停样式
  const clearAllDragOverStyles = () => {
    const headers = document.querySelectorAll('.aurora-table-header-cell')
    headers.forEach((header) => {
      header.classList.remove('drag-over-left', 'drag-over-right')
    })
  }

  // 拖拽结束事件
  const handleDragEnd = () => {
    // 重置所有拖拽状态
    dragState.value = {
      draggedColumnId: '',
      isDragging: false,
      dropTargetId: '',
      isResizing: false,
      insertPosition: 'right',
    }

    // 移除所有拖拽相关样式
    clearAllDragOverStyles()
    const headers = document.querySelectorAll('.aurora-table-header-cell')
    headers.forEach((header) => {
      header.classList.remove('dragging')
    })
  }

  const clearResizeListeners = () => {
    resizeCleanup?.()
    resizeCleanup = null
  }

  const finishResize = () => {
    const wasResizing = dragState.value.isResizing
    clearResizeListeners()
    if (!wasResizing) return

    dragState.value.isResizing = false

    if (options.onColumnResizeEnd) {
      options.onColumnResizeEnd()
    }
  }

  // 列宽调整开始事件
  const handleResizeStart = (
    event: MouseEvent | TouchEvent,
    resizeHandler?: (event: MouseEvent | TouchEvent) => void
  ) => {
    finishResize()

    // 标记正在调整列宽，防止触发列排序
    dragState.value.isResizing = true

    // 阻止事件冒泡到表头元素
    event.stopPropagation()

    if (options.onColumnResizeStart) {
      options.onColumnResizeStart()
    }

    // 监听鼠标/触摸释放事件，重置 isResizing 状态
    const handleResizeEnd = () => {
      finishResize()
    }

    document.addEventListener('mouseup', handleResizeEnd, { once: true })
    document.addEventListener('touchend', handleResizeEnd, { once: true })
    document.addEventListener('touchcancel', handleResizeEnd, { once: true })

    resizeCleanup = () => {
      document.removeEventListener('mouseup', handleResizeEnd)
      document.removeEventListener('touchend', handleResizeEnd)
      document.removeEventListener('touchcancel', handleResizeEnd)
    }

    // 调用原始的调整手柄处理函数
    if (resizeHandler) {
      resizeHandler(event)
    }
  }

  return {
    dragState,
    handleDragStart,
    handleDragOver,
    handleDragEnter,
    handleDragLeave,
    handleDrop,
    handleDragEnd,
    handleResizeStart,
    finishResize,
    clearAllDragOverStyles,
    getReorderedColumns,
  }
}

// 辅助函数：监听列宽调整结束
export function useColumnResizeEnd(callback?: () => void) {
  const handleResizeEnd = () => {
    // 延迟一小段时间后重置调整状态，确保拖拽事件已经处理完毕
    setTimeout(() => {
      if (callback) {
        callback()
      }
    }, 100)
  }

  return {
    handleResizeEnd,
  }
}
