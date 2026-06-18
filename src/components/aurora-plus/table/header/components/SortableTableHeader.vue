<script setup lang="ts">
import { computed, h } from 'vue'
import HeaderTwoLineEllipsisSpan from './HeaderTwoLineEllipsisSpan.vue'
import HeaderTwoLineEllipsisWithUnitSpan from './HeaderTwoLineEllipsisWithUnitSpan.vue'
// 使用 iconfont 排序图标

interface SortState {
  field: string | null
  desc: boolean | null
}

interface Props {
  field: string
  title: string
  unit?: string
  align?: 'left' | 'center' | 'right'
  sortState: SortState | null
  onSortChange: (field: string | null, desc: boolean | null) => void
}

const props = defineProps<Props>()

// 计算对齐方式
const alignment = computed(() => props.align || 'left')

// 是否为右对齐
const isRightAligned = computed(() => alignment.value === 'right')

// 当前是否处于排序状态
const isSorted = computed(() => props.sortState?.field === props.field)

// 是否为降序
const isDesc = computed(() => props.sortState?.desc === true)

// 处理点击事件
const handleClick = () => {
  if (!isSorted.value) {
    // 未排序 -> 降序
    props.onSortChange(props.field, true)
  } else if (isDesc.value) {
    // 降序 -> 升序
    props.onSortChange(props.field, false)
  } else {
    // 升序 -> 取消排序
    props.onSortChange(null, null)
  }
}

// 渲染标题部分
const renderTitle = () => {
  if (props.unit) {
    return h(HeaderTwoLineEllipsisWithUnitSpan, {
      text: props.title,
      unit: props.unit,
    })
  }
  return h(HeaderTwoLineEllipsisSpan, { text: props.title })
}

// 渲染排序图标
const renderSortIcon = () => {
  if (!isSorted.value) {
    return null
  }

  const iconClass = 'icon-table-sort-asc'
  return h('i', {
    class: `iconfont ${iconClass} text-xs`,
    style: {
      flexShrink: '0',
    },
  })
}
</script>

<template>
  <!-- 外层容器：完全撑满父容器，用于触发点击事件 -->
  <div
    class="flex items-center cursor-pointer select-none px-[8px] w-full h-full"
    @click="handleClick"
  >
    <!-- 内层容器：用于内容布局和样式 -->
    <div
      class="flex items-center"
      :class="{
        'justify-start': alignment === 'left',
        'justify-center': alignment === 'center',
        'justify-end': alignment === 'right',
      }"
      :style="{
        gap: '0px',
        width: '100%',
        minWidth: '0',
      }"
    >
      <!-- 右对齐时图标在左侧 -->
      <template v-if="isRightAligned">
        <component :is="renderSortIcon" />
        <component :is="renderTitle" />
      </template>
      <!-- 其他对齐时图标在右侧 -->
      <template v-else>
        <component :is="renderTitle" />
        <component :is="renderSortIcon" />
      </template>
    </div>
  </div>
</template>
