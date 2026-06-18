<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import AuroraButton from '@/components/aurora-plus/button/AuroraButton.vue'

/**
 * 表头筛选选项通用接口
 */
export interface TableSelectFilterOption {
  id: string
  label: string
  checked: boolean
  customFilterValue?: string | null
}

/**
 * 组件Props
 */
interface Props {
  /** 选项列表 */
  options: TableSelectFilterOption[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'change', selected: TableSelectFilterOption[]): void
}>()

// 内部状态 - 复制一份options用于本地操作
const localOptions = ref<TableSelectFilterOption[]>(JSON.parse(JSON.stringify(props.options)))

// 监听props变化，同步更新本地状态
watch(
  () => props.options,
  (newVal) => {
    localOptions.value = JSON.parse(JSON.stringify(newVal))
  },
  { deep: true }
)

// 搜索关键词
const searchQuery = ref('')

// 计算属性：根据搜索词过滤后的选项
const filteredOptions = computed(() => {
  if (!searchQuery.value.trim()) {
    return localOptions.value
  }
  const query = searchQuery.value.toLowerCase()
  return localOptions.value.filter((opt) => opt.label.toLowerCase().includes(query))
})

// 点击"全部" - 只清空选中项
const toggleAll = () => {
  localOptions.value.forEach((opt) => {
    opt.checked = false
  })
  emitChange()
}

// 切换单个选项
const toggleOption = (option: TableSelectFilterOption) => {
  option.checked = !option.checked
  emitChange()
}

// 全选
const selectAll = () => {
  localOptions.value.forEach((opt) => {
    opt.checked = true
  })
  emitChange()
}

// 触发change事件
const emitChange = () => {
  emit('change', localOptions.value)
}
</script>

<template>
  <div class="checkbox-filter-content">
    <!-- 搜索输入框 -->
    <div class="px-4 pt-3">
      <div class="flex items-center gap-2 border-b border-[#E0E3EB] pb-1">
        <i class="iconfont icon-search text-sm text-gray-400 flex-shrink-0" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="请输入"
          class="flex-1 bg-transparent text-[12px] text-[#1A1B1E] placeholder-[#898B8F] placeholder:text-[12px] outline-none py-1"
        />
      </div>
    </div>

    <!-- 选项列表 -->
    <div class="max-h-[280px] overflow-y-auto">
      <!-- 普通选项 -->
      <div
        v-for="option in filteredOptions"
        :key="option.id"
        @click="toggleOption(option)"
        class="flex items-center gap-2 px-4 py-[6px] cursor-pointer transition-colors hover:bg-[#F3F8FF]"
      >
        <!-- 复选框 -->
        <input
          type="checkbox"
          tabindex="-1"
          :checked="option.checked"
          class="checkbox-custom"
          readonly
        />

        <!-- 选项文本 -->
        <span class="text-[12px] pt-[2px] text-[#1A1B1E] select-none">
          {{ option.label }}
        </span>
      </div>
    </div>

    <!-- 底部操作栏 -->
    <div
      class="h-[40px] px-4 py-2 flex items-center justify-center gap-3 border-t border-[#E0E3EB]"
    >
      <AuroraButton
        type="primary"
        size="small"
        class="!w-[62px] !h-[24px] !rounded-[4px] !text-[12px] !px-0 !py-0"
        @click="selectAll"
      >
        全选
      </AuroraButton>
      <AuroraButton
        plain
        size="small"
        class="!w-[62px] !h-[24px] !rounded-[4px] !text-[12px] !px-0 !py-0"
        @click="toggleAll"
      >
        清空
      </AuroraButton>
    </div>
  </div>
</template>

<style scoped>
/* 复选框样式 - 参考 BatchActionModal.vue */
.checkbox-custom {
  margin: 0;
  appearance: none;
  -webkit-appearance: none;
  width: 16px;
  height: 16px;
  border: 2px solid #c3c6cd;
  border-radius: 4px;
  background-color: #fff;
  cursor: pointer;
  position: relative;
  transition: all 0.2s;
  flex-shrink: 0;
  vertical-align: middle;
}

.checkbox-custom:hover {
  border-color: #1b5dfe;
}

.checkbox-custom:checked {
  background-color: #1b5dfe;
  border-color: #1b5dfe;
}

.checkbox-custom:checked::after {
  content: '';
  position: absolute;
  left: 3px;
  top: 0px;
  width: 6px;
  height: 9px;
  border: solid white;
  border-width: 0 1.5px 1.5px 0;
  transform: rotate(45deg);
}

.checkbox-custom:indeterminate {
  background-color: #1b5dfe;
  border-color: #1b5dfe;
}

.checkbox-custom:indeterminate::after {
  content: '';
  position: absolute;
  left: 3px;
  top: 5px;
  width: 6px;
  height: 1.5px;
  background-color: white;
}

/* Firefox 滚动条样式 */
.overflow-y-auto {
  scrollbar-width: thin;
  scrollbar-color: #e0e3eb transparent;
}

.overflow-y-auto:hover {
  scrollbar-color: #cfd3dc transparent;
}
</style>
