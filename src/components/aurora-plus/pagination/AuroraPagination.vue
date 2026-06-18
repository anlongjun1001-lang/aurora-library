<script setup lang="ts">
import { computed } from 'vue'
import type { PaginationProps } from './types'

const props = withDefaults(defineProps<PaginationProps>(), {
  currentPage: 1,
  pageSize: 10,
  total: 0,
  pageSizes: () => [10, 20, 50, 100],
  showSizeChanger: false,
  showQuickJumper: false,
  showTotal: true,
  disabled: false,
})

const emit = defineEmits<{
  (e: 'update:currentPage', page: number): void
  (e: 'update:pageSize', size: number): void
  (e: 'change', page: number, pageSize: number): void
  (e: 'sizeChange', pageSize: number): void
}>()

const totalPages = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))

const canPrev = computed(() => props.currentPage > 1)
const canNext = computed(() => props.currentPage < totalPages.value)

const pageList = computed(() => {
  const pages: (number | string)[] = []
  const current = props.currentPage
  const total = totalPages.value

  if (total <= 7) {
    for (let i = 1; i <= total; i++) pages.push(i)
  } else {
    if (current <= 4) {
      for (let i = 1; i <= 5; i++) pages.push(i)
      pages.push('...')
      pages.push(total)
    } else if (current >= total - 3) {
      pages.push(1)
      pages.push('...')
      for (let i = total - 4; i <= total; i++) pages.push(i)
    } else {
      pages.push(1)
      pages.push('...')
      for (let i = current - 1; i <= current + 1; i++) pages.push(i)
      pages.push('...')
      pages.push(total)
    }
  }

  return pages
})

function goToPage(page: number) {
  if (props.disabled || page < 1 || page > totalPages.value || page === props.currentPage) return
  emit('update:currentPage', page)
  emit('change', page, props.pageSize)
}

function handlePrev() {
  if (canPrev.value) goToPage(props.currentPage - 1)
}

function handleNext() {
  if (canNext.value) goToPage(props.currentPage + 1)
}

function handleSizeChange(event: Event) {
  const target = event.target as HTMLSelectElement
  const newSize = Number(target.value)
  emit('update:pageSize', newSize)
  emit('sizeChange', newSize)
  // 切换页大小后重置到第一页
  emit('update:currentPage', 1)
  emit('change', 1, newSize)
}

function handleQuickJump(event: KeyboardEvent) {
  const target = event.target as HTMLInputElement
  const page = Number(target.value)
  if (event.key === 'Enter' && !Number.isNaN(page)) {
    goToPage(Math.max(1, Math.min(page, totalPages.value)))
    target.value = ''
  }
}
</script>

<template>
  <div class="aurora-pagination" :class="{ disabled: props.disabled }">
    <!-- 总条数 -->
    <span v-if="props.showTotal" class="pagination-total"> 共 {{ props.total }} 条 </span>

    <!-- 每页条数选择器 -->
    <select
      v-if="props.showSizeChanger"
      :value="props.pageSize"
      class="pagination-size-changer"
      :disabled="props.disabled"
      @change="handleSizeChange"
    >
      <option v-for="size in props.pageSizes" :key="size" :value="size">{{ size }} 条/页</option>
    </select>

    <!-- 上一页 -->
    <button
      class="pagination-btn pagination-prev"
      :class="{ disabled: !canPrev }"
      :disabled="!canPrev || props.disabled"
      @click="handlePrev"
    >
      <i class="iconfont icon-arrow-left" />
    </button>

    <!-- 页码 -->
    <div class="pagination-pages">
      <button
        v-for="(page, index) in pageList"
        :key="`${page}-${index}`"
        class="pagination-btn"
        :class="{
          active: page === props.currentPage,
          ellipsis: page === '...',
        }"
        :disabled="page === '...' || props.disabled"
        @click="typeof page === 'number' ? goToPage(page) : undefined"
      >
        {{ page }}
      </button>
    </div>

    <!-- 下一页 -->
    <button
      class="pagination-btn pagination-next"
      :class="{ disabled: !canNext }"
      :disabled="!canNext || props.disabled"
      @click="handleNext"
    >
      <i class="iconfont icon-arrow-right" />
    </button>

    <!-- 快速跳转 -->
    <div v-if="props.showQuickJumper" class="pagination-jumper">
      <span>跳至</span>
      <input
        type="number"
        class="pagination-jumper-input"
        :disabled="props.disabled"
        @keydown="handleQuickJump"
      />
      <span>页</span>
    </div>
  </div>
</template>

<style scoped>
.aurora-pagination {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #4b5563;
}

.aurora-pagination.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.pagination-total {
  color: #6b7280;
  margin-right: 4px;
}

.pagination-size-changer {
  padding: 4px 8px;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  font-size: 13px;
  color: #4b5563;
  background: #fff;
  cursor: pointer;
  outline: none;
}

.pagination-size-changer:focus {
  border-color: #1b5dfe;
}

.pagination-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 28px;
  padding: 1px 6px 0;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  background: #fff;
  font-size: 13px;
  color: #4b5563;
  cursor: pointer;
  transition: all 0.2s;
  outline: none;
}

.pagination-btn:hover:not(:disabled):not(.active) {
  border-color: #1b5dfe;
  color: #1b5dfe;
}

.pagination-btn.active {
  background: #1b5dfe;
  border-color: #1b5dfe;
  color: #fff;
}

.pagination-btn.disabled,
.pagination-btn:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.pagination-btn.ellipsis {
  cursor: default;
  border: none;
  background: transparent;
  padding: 0 4px;
}

.pagination-prev,
.pagination-next {
  padding: 0 8px;
}

.pagination-pages {
  display: flex;
  gap: 4px;
}

.pagination-jumper {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-left: 4px;
}

.pagination-jumper-input {
  width: 40px;
  height: 28px;
  padding: 0 4px;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  font-size: 13px;
  text-align: center;
  outline: none;
}

.pagination-jumper-input:focus {
  border-color: #1b5dfe;
}

.pagination-jumper-input::-webkit-outer-spin-button,
.pagination-jumper-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.pagination-jumper-input[type='number'] {
  -moz-appearance: textfield;
}
</style>
