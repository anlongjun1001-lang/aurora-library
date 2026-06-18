<script setup lang="ts">
import { computed } from 'vue'
import { FlexRender } from '@tanstack/vue-table'
import type { Header } from '@tanstack/vue-table'

export interface DragState {
  draggedColumnId: string
  isDragging: boolean
  dropTargetId: string
  isResizing: boolean
  insertPosition: 'left' | 'right'
}

interface Props {
  header: Header<any, any>
  draggable?: boolean
  dragState?: DragState
  resizable?: boolean
  customClass?: string
}

const props = withDefaults(defineProps<Props>(), {
  draggable: true,
  resizable: true,
})

const emit = defineEmits<{
  dragstart: [event: DragEvent, columnId: string]
  dragover: [event: DragEvent]
  dragenter: [event: DragEvent]
  dragleave: [event: DragEvent]
  drop: [event: DragEvent, columnId: string]
  dragend: [event: DragEvent]
  resizestart: [
    event: MouseEvent | TouchEvent,
    resizeHandler?: (event: MouseEvent | TouchEvent) => void,
  ]
}>()

// 对齐方式计算：meta.align > meta.alignRight > 默认左对齐
const alignClass = computed(() => {
  const meta = props.header.column.columnDef.meta as any

  if (meta?.align) {
    return `text-${meta.align}`
  }
  if (meta?.alignRight) {
    return 'text-right'
  }
  return 'text-left'
})

// 拖拽状态计算
const isDragging = computed(() => {
  return props.dragState?.draggedColumnId === props.header.id && props.dragState?.isDragging
})

const isDragOverLeft = computed(() => {
  return (
    props.dragState?.dropTargetId === props.header.id && props.dragState?.insertPosition === 'left'
  )
})

const isDragOverRight = computed(() => {
  return (
    props.dragState?.dropTargetId === props.header.id && props.dragState?.insertPosition === 'right'
  )
})

// 事件处理
const handleDragStart = (event: DragEvent) => {
  emit('dragstart', event, props.header.id)
}

const handleDragOver = (event: DragEvent) => {
  emit('dragover', event)
}

const handleDragEnter = (event: DragEvent) => {
  emit('dragenter', event)
}

const handleDragLeave = (event: DragEvent) => {
  emit('dragleave', event)
}

const handleDrop = (event: DragEvent) => {
  emit('drop', event, props.header.id)
}

const handleDragEnd = (event: DragEvent) => {
  emit('dragend', event)
}

const handleResizeStart = (event: MouseEvent | TouchEvent) => {
  // 直接调用 TanStack 的 resize handler 启动拖拽
  props.header.getResizeHandler()(event)
  emit('resizestart', event)
}
</script>

<template>
  <th
    :id="header.id"
    :class="[
      'aurora-table-header-cell',
      'table-header',
      'draggable-header',
      alignClass,
      {
        dragging: isDragging,
        'drag-over-left': isDragOverLeft,
        'drag-over-right': isDragOverRight,
      },
      customClass,
    ]"
    :style="{ width: `${header.getSize()}px` }"
    :draggable="draggable && !dragState?.isResizing"
    @dragstart="handleDragStart"
    @dragover="handleDragOver"
    @dragenter="handleDragEnter"
    @dragleave="handleDragLeave"
    @drop="handleDrop"
    @dragend="handleDragEnd"
  >
    <div class="header-content">
      <slot name="content" :header="header">
        <FlexRender :render="header.column.columnDef.header" :props="header.getContext()" />
      </slot>

      <slot name="icon" :header="header" />
    </div>

    <div
      v-if="resizable && header.column.getCanResize()"
      :class="['resize-handle', { 'resize-handle-active': header.column.getIsResizing() }]"
      @mousedown="handleResizeStart"
      @touchstart="handleResizeStart"
    />
  </th>
</template>

<style scoped>
.aurora-table-header-cell {
  color: #1a1b1e;
  font-weight: normal;
  /* padding: 12px 8px; */
  height: 60px;
  text-align: left;
  position: relative;
  user-select: none;
  display: flex;
  flex-shrink: 0;
  box-sizing: border-box;
  transition: all 0.2s ease;
}

.aurora-table-header-cell:hover {
  background: #e2e4e7;
}

.aurora-table-header-cell:hover .resize-handle {
  width: 4px !important;
}

.aurora-table-header-cell.dragging {
  cursor: grab;
  background-color: #f0f0f0;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.aurora-table-header-cell.drag-over-left::before {
  content: '';
  position: absolute;
  z-index: 1;
  top: 0;
  border-radius: 4px;
  left: -4px;
  width: 8px;
  height: 100%;
  background-color: #007acc;
  opacity: 1;
}

.aurora-table-header-cell.drag-over-right::before {
  content: '';
  position: absolute;
  z-index: 1;
  border-radius: 4px;
  top: 0;
  right: -4px;
  width: 8px;
  height: 100%;
  background-color: #007acc;
  opacity: 1;
}

.header-content {
  display: flex;
  align-items: center;
  width: 100%;
}

.resize-handle {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 2px;
  background: #fff;
  cursor: col-resize;
  transition: background-color 0.2s;
  user-select: none;
  touch-action: none;
}

.aurora-table-header-cell:last-child .resize-handle {
  width: 0px;
}

.resize-handle:hover {
  width: 4px;
  background: #007acc !important;
}

.resize-handle.resize-handle-active {
  width: 4px;
  background: #007acc !important;
  opacity: 0.8;
}

/* 对齐样式 */
.aurora-table-header-cell.text-left {
  text-align: left;
}

.aurora-table-header-cell.text-left .header-content {
  justify-content: flex-start;
}

.aurora-table-header-cell.text-center {
  text-align: center;
}

.aurora-table-header-cell.text-center .header-content {
  justify-content: center;
}

.aurora-table-header-cell.text-right {
  text-align: right;
}

.aurora-table-header-cell.text-right .header-content {
  justify-content: flex-end;
}
</style>
