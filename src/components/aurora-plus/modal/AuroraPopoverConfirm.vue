<script setup lang="ts">
import { computed, ref, watch, onUnmounted, nextTick } from 'vue'
import { cn } from '@/lib/utils'
import { useLibraryThemeStore } from '@/stores/library-theme'
import { getThemeColor } from '@/styles/theme-colors'

interface Props {
  modelValue: boolean
  mouseX?: number
  mouseY?: number
  width?: string | number
  offsetX?: number
  offsetY?: number
  closeOnEscape?: boolean
  closeOnClickOutside?: boolean
  customClass?: string
}

const props = withDefaults(defineProps<Props>(), {
  mouseX: 0,
  mouseY: 0,
  width: 280,
  offsetX: 12,
  offsetY: 12,
  closeOnEscape: true,
  closeOnClickOutside: true,
  customClass: '',
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  close: []
}>()

const themeStore = useLibraryThemeStore()

const themeColors = computed(() => ({
  card: getThemeColor(themeStore.theme, 'Card') || '#FFFFFF',
  border: getThemeColor(themeStore.theme, 'Border') || '#E5E7EB',
  textPrimary: getThemeColor(themeStore.theme, 'Text Primary') || '#1A1B1E',
  textSecondary: getThemeColor(themeStore.theme, 'Text Secondary') || '#4B5563',
}))

const popoverRef = ref<HTMLElement | null>(null)
const position = ref({ x: 0, y: 0 })
const isReady = ref(false)

const handleClose = () => {
  emit('update:modelValue', false)
  emit('close')
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && props.closeOnEscape) {
    handleClose()
  }
}

const handleClickOutside = (event: MouseEvent) => {
  if (!props.closeOnClickOutside) return
  if (popoverRef.value && !popoverRef.value.contains(event.target as Node)) {
    handleClose()
  }
}

// 计算实际弹出位置（边界检测）
const calculatePosition = async () => {
  await nextTick()
  if (!popoverRef.value) return

  const rect = popoverRef.value.getBoundingClientRect()
  const { innerWidth, innerHeight } = window

  let x = props.mouseX + props.offsetX
  let y = props.mouseY + props.offsetY

  // 右侧边界
  if (x + rect.width > innerWidth - 8) {
    x = props.mouseX - rect.width - props.offsetX
  }
  // 底部边界
  if (y + rect.height > innerHeight - 8) {
    y = props.mouseY - rect.height - props.offsetY
  }
  // 左侧边界
  if (x < 8) x = 8
  // 顶部边界
  if (y < 8) y = 8

  position.value = { x, y }
}

watch(
  () => props.modelValue,
  async (val) => {
    if (val) {
      isReady.value = false
      // 先同步定位到鼠标附近，避免从 (0,0) 开始
      position.value = {
        x: props.mouseX + props.offsetX,
        y: props.mouseY + props.offsetY,
      }
      await calculatePosition()
      isReady.value = true
      document.addEventListener('keydown', handleKeydown)
      if (props.closeOnClickOutside) {
        // 延迟绑定，避免当前点击触发关闭
        setTimeout(() => {
          document.addEventListener('click', handleClickOutside)
        }, 0)
      }
    } else {
      isReady.value = false
      document.removeEventListener('keydown', handleKeydown)
      document.removeEventListener('click', handleClickOutside)
    }
  }
)

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
  document.removeEventListener('click', handleClickOutside)
})

const popoverStyle = computed(() => ({
  position: 'fixed' as const,
  left: `${position.value.x}px`,
  top: `${position.value.y}px`,
  width: typeof props.width === 'number' ? `${props.width}px` : props.width,
  zIndex: '100',
  '--popover-card': themeColors.value.card,
  '--popover-border': themeColors.value.border,
  '--popover-text-primary': themeColors.value.textPrimary,
  '--popover-text-secondary': themeColors.value.textSecondary,
}))
</script>

<template>
  <Teleport to="body">
    <div
      v-show="modelValue"
      ref="popoverRef"
      :class="cn('ap-popover-confirm', isReady && 'is-ready', props.customClass)"
      :style="popoverStyle"
      role="dialog"
      aria-modal="true"
    >
      <!-- 头部插槽 -->
      <div v-if="$slots.header" class="ap-popover-confirm__header">
        <slot name="header" />
      </div>

      <!-- 内容插槽 -->
      <div class="ap-popover-confirm__content">
        <slot />
      </div>

      <!-- 底部插槽 -->
      <div v-if="$slots.footer" class="ap-popover-confirm__footer">
        <slot name="footer" />
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.ap-popover-confirm {
  background: var(--popover-card);
  border-radius: 8px;
  box-shadow: 0px 4px 20px rgba(0, 0, 0, 0.15);
  border: 1px solid var(--popover-border);
  min-width: 200px;
  opacity: 0;
  transition: opacity 0.2s ease-out;
}

.ap-popover-confirm.is-ready {
  opacity: 1;
}

.ap-popover-confirm__header {
  padding: 16px 20px 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--popover-text-primary);
}

.ap-popover-confirm__content {
  padding: 12px 20px;
  font-size: 13px;
  color: var(--popover-text-secondary);
  line-height: 1.5;
}

.ap-popover-confirm__footer {
  padding: 0 20px 16px;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
