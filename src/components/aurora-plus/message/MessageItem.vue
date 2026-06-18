<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import type { StyleValue } from 'vue'
import { cn } from '@/lib/utils'
import { useLibraryThemeStore } from '@/stores/library-theme'
import { getThemeColor } from '@/styles/theme-colors'
import type { MessageType, MessageGlobalConfig } from './types'

interface Props {
  message: string
  type: MessageType
  duration?: number
  // eslint-disable-next-line vue/no-reserved-props
  key: string | number
  showClose?: boolean
  style?: StyleValue
  className?: string
  config: Required<MessageGlobalConfig>
}

const props = withDefaults(defineProps<Props>(), {
  duration: 3,
  showClose: false,
})

const emit = defineEmits<{
  close: []
}>()

const themeStore = useLibraryThemeStore()

// iconfont 图标映射
const iconMap: Record<MessageType, string> = {
  success: 'icon-check',
  error: 'icon-close',
  warning: 'icon-info-circle',
  info: 'icon-info-circle',
}

// 图标颜色映射（从颜色库获取）
const iconColorMap = computed<Record<MessageType, string>>(() => {
  const theme = themeStore.theme
  return {
    success: getThemeColor(theme, 'Success') || '#10B981',
    error: getThemeColor(theme, 'Error') || '#EF4444',
    warning: getThemeColor(theme, 'Warning') || '#F59E0B',
    info: getThemeColor(theme, 'Primary') || '#3B82F6',
  }
})

const itemClasses = computed(() =>
  cn(
    'pointer-events-auto inline-flex items-center gap-2',
    'px-4 py-3 rounded-lg shadow-lg',
    'bg-white border border-gray-100',
    'min-w-[120px] max-w-[400px]',
    'transition-all duration-200',
    props.className
  )
)

const customStyle = computed<StyleValue | undefined>(() => props.style)

// 自动关闭逻辑
let timer: ReturnType<typeof setTimeout> | null = null
let remainingTime = (props.duration || 3) * 1000
let startTime = 0
let isPaused = false

const startTimer = () => {
  if (props.duration === 0 || isPaused) return

  startTime = Date.now()
  timer = setTimeout(() => {
    if (!isPaused) {
      emit('close')
    }
  }, remainingTime)
}

const clearTimer = () => {
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
}

const handleMouseEnter = () => {
  if (props.duration !== 0) {
    isPaused = true
    remainingTime -= Date.now() - startTime
    clearTimer()
  }
}

const handleMouseLeave = () => {
  if (props.duration !== 0 && remainingTime > 0) {
    isPaused = false
    startTimer()
  }
}

const handleClose = () => {
  clearTimer()
  emit('close')
}

onMounted(() => {
  startTimer()
})

onUnmounted(() => {
  clearTimer()
})
</script>

<template>
  <div
    :class="itemClasses"
    :style="customStyle"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <!-- 图标 -->
    <i
      :class="['iconfont', iconMap[type]]"
      :style="{ color: iconColorMap[type] || '#3B82F6', fontSize: '16px' }"
      class="flex-shrink-0"
    />

    <!-- 内容 -->
    <div class="flex-1 min-w-0">
      <span class="text-sm text-gray-800">{{ message }}</span>
    </div>

    <!-- 关闭按钮 -->
    <button
      v-if="showClose"
      class="ml-2 p-0.5 rounded hover:bg-black/5 transition-colors flex-shrink-0 curs cursor-pointer"
      @click="handleClose"
    >
      <i class="iconfont icon-close text-xs text-gray-400 hover:text-gray-600" />
    </button>
  </div>
</template>
