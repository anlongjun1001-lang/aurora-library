<template>
  <AuroraModal
    :model-value="show"
    @update:model-value="handleClose"
    title="表格展示设置"
    width="600"
    :show-close-button="true"
  >
    <div class="flex flex-col h-full">
      <div class="bg-[#F7F9FF] rounded-[8px] px-[20px] py-[16px] border border-[#E6E7EA]">
        <div class="column-list">
          <div
            v-for="column in localColumns"
            :key="column.id"
            class="column-item"
            :class="{ 'column-disabled': column.disabled }"
            @click="handleItemClick(column)"
          >
            <div class="column-checkbox">
              <input
                type="checkbox"
                :id="`column-${column.id}`"
                :checked="column.visible"
                :disabled="column.disabled"
                @change="handleToggleColumn(column.id)"
              />
              <label class="checkbox-label" :for="`column-${column.id}`">
                <span class="checkbox-custom mb-[2px]"></span>
                <span class="column-name">{{ column.name }}</span>
                <span v-if="column.disabled" class="column-hint">(必选)</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <div class="panel-footer">
        <div class="column-count">
          已选择： <span class="text-[#1A1B1E]">{{ visibleCount }}</span> /
          <span class="text-[#1A1B1E]">{{ localColumns.length }}</span> 列
        </div>
        <div class="flex items-center">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <img :src="InfoSvg" class="help-icon" />
              </TooltipTrigger>
              <TooltipContent class="w-[204px]">
                点击重置，将恢复列的显示状态、排序顺序和宽度至系统默认值
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <AuroraButton
            class="text-[12px] w-[84px] ml-[12px]"
            size="small"
            variant="outline"
            @click="handleResetShowSettings"
          >
            重置列设置
          </AuroraButton>
          <AuroraButton
            class="confirm-button w-[72px] ml-[12px]"
            size="small"
            variant="gradient"
            @click="handleConfirm"
          >
            确定
          </AuroraButton>
        </div>
      </div>
    </div>
  </AuroraModal>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import AuroraButton from '@/components/aurora-plus/button/AuroraButton.vue'
import AuroraModal from '@/components/aurora-plus/modal/AuroraModal.vue'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import InfoSvg from '@/assets/icons/iconfont/info-circle.svg'

export interface ColumnSettingItem {
  id: string
  name: string
  visible: boolean
  disabled: boolean
}

interface Props {
  show: boolean
  columns: ColumnSettingItem[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:show': [value: boolean]
  'update:columns': [columns: ColumnSettingItem[]]
  confirm: [columns: ColumnSettingItem[]]
  reset: []
}>()

const localColumns = ref<ColumnSettingItem[]>([])

watch(
  () => props.columns,
  (newColumns) => {
    localColumns.value = JSON.parse(JSON.stringify(newColumns))
  },
  { immediate: true, deep: true }
)

const visibleCount = computed(() => {
  return localColumns.value.filter((col) => col.visible).length
})

const handleClose = () => {
  emit('update:show', false)
}

const handleResetShowSettings = () => {
  // 发射重置事件，通知父组件清空 Store 中的配置
  emit('reset')
  handleClose()
}

const handleItemClick = (column: ColumnSettingItem) => {
  if (column.disabled) {
    return
  }
  column.visible = !column.visible
}

const handleToggleColumn = (columnId: string) => {
  const column = localColumns.value.find((col) => col.id === columnId)
  if (column && !column.disabled) {
    column.visible = !column.visible
  }
}

const handleConfirm = () => {
  emit('update:columns', localColumns.value)
  emit('confirm', localColumns.value)
  handleClose()
}
</script>

<style scoped>
.help-icon {
  width: 16px;
  height: 16px;
  opacity: 0.6;
  cursor: pointer;
}

.column-list {
  flex: 1;
  overflow-y: auto;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px 16px;
  align-content: start;
}

.column-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  border-radius: 4px;
  transition: background-color 0.2s;
  cursor: pointer;
}

.column-item:hover {
  background-color: #eaf3ff;
}

.column-item.column-disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.column-checkbox {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.column-checkbox input[type='checkbox'] {
  display: none;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  cursor: pointer;
}

.checkbox-custom {
  width: 16px;
  height: 16px;
  border: 2px solid #cfd3dc;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  position: relative;
  flex-shrink: 0;
}

.column-checkbox input[type='checkbox']:checked + .checkbox-label .checkbox-custom {
  background-color: #1b5dfe;
  border-color: #1b5dfe;
}

.column-checkbox input[type='checkbox']:checked + .checkbox-label .checkbox-custom::after {
  content: '';
  position: absolute;
  width: 4px;
  height: 8px;
  border: solid white;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
  top: 2px;
}

.column-checkbox input[type='checkbox']:disabled + .checkbox-label .checkbox-custom {
  background-color: #f0f0f0;
  border-color: #d0d7de;
  cursor: not-allowed;
}

.column-checkbox input[type='checkbox']:disabled + .checkbox-label {
  cursor: not-allowed;
}

.column-name {
  font-size: 12px;
  color: #1a1b1e;
}

.column-hint {
  font-size: 11px;
  color: #676768;
}

.panel-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 0 0 0;
}

.column-count {
  font-size: 12px;
  color: #676768;
}

.confirm-button {
  min-width: 80px;
}
</style>
