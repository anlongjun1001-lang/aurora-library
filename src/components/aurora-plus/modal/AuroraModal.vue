<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-300 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-200 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div v-if="modelValue" class="fixed inset-0 z-50 flex items-center justify-center">
        <!-- 遮罩层 -->
        <div v-if="showMask" class="absolute inset-0 bg-black/50" @click="handleMaskClick" />

        <!-- Modal内容 -->
        <Transition
          enter-active-class="transition-all duration-300 ease-out"
          enter-from-class="opacity-0 scale-95"
          enter-to-class="opacity-100 scale-100"
          leave-active-class="transition-all duration-200 ease-in"
          leave-from-class="opacity-100 scale-100"
          leave-to-class="opacity-0 scale-95"
        >
          <div
            v-if="modelValue"
            ref="modalRef"
            class="relative z-[100] mx-4"
            :class="[!props.width ? 'w-full max-w-md' : '', props.customClass]"
            :style="modalDragStyle"
            role="dialog"
            aria-modal="true"
          >
            <!-- 背景图片 -->
            <div class="absolute inset-0 z-0">
              <img
                src="/modal-bg.jpg"
                class="w-full object-top"
                :style="{ ...backgroundImageHeightStyle, maxHeight: '100%' }"
                alt=""
              />
            </div>

            <!-- Modal内容区域 -->
            <div class="relative z-20">
              <!-- 顶部标题栏 -->
              <div
                v-if="showCloseButton || title || $slots.header"
                class="flex items-center leading-[24px] px-[24px] pt-[20px]"
                :class="[
                  props.headerClass ?? 'pb-[24px]',
                  { 'cursor-grab': draggable, 'cursor-grabbing': isDragging },
                ]"
                @mousedown="handleDragStart"
              >
                <slot name="header">
                  <div v-if="title" class="text-[16px] text-gray-900 custom-font-bold flex-1">
                    {{ title }}
                  </div>
                  <!-- 当没有标题但有关闭按钮时，使用占位符填充左侧空间 -->
                  <div v-if="!title && showCloseButton" class="flex-1"></div>
                </slot>
                <button
                  v-if="showCloseButton"
                  type="button"
                  @click="handleClose"
                  @mousedown.stop
                  class="pb-[2px] rounded-full cursor-pointer transition-colors ml-auto"
                >
                  <i class="iconfont icon-close text-gray-500 text-[20px]"></i>
                </button>
              </div>
              <!-- 内容插槽 -->
              <div
                class="modal-content px-[24px]"
                :class="{
                  'py-[20px]': !showCloseButton && !title && !$slots.header && !$slots.footer,
                  'pt-[20px]': !showCloseButton && !title && !$slots.header,
                  'pb-[20px]': !$slots.footer,
                }"
              >
                <slot />
              </div>
              <!-- 底部插槽 -->
              <div v-if="$slots.footer" class="px-[24px] pb-[20px] pt-[20px]">
                <slot name="footer" />
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, ref, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useLibraryThemeStore } from '@/stores/library-theme'
import { getThemeColor } from '@/styles/theme-colors'

interface Props {
  modelValue: boolean
  title?: string
  maskClosable?: boolean
  showMask?: boolean
  showCloseButton?: boolean
  width?: string | number
  height?: string | number
  headerClass?: string
  backgroundImageHeight?: string | number
  draggable?: boolean
  closeOnEscape?: boolean
  customClass?: string
}

const props = withDefaults(defineProps<Props>(), {
  maskClosable: true,
  showMask: true,
  showCloseButton: true,
  backgroundImageHeight: 300,
  draggable: false,
  closeOnEscape: true,
  customClass: '',
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  close: []
  open: []
}>()

const themeStore = useLibraryThemeStore()

const themeColors = computed(() => ({
  background: getThemeColor(themeStore.theme, 'Background') || '#F7F9FF',
  card: getThemeColor(themeStore.theme, 'Card') || '#FFFFFF',
}))

// 拖拽状态（参考 AuroraPopoverModal 方案）
const modalRef = ref<HTMLElement | null>(null)
const modalPosition = ref({ x: 0, y: 0 })
const isDragging = ref(false)
const dragStartPosition = ref({ x: 0, y: 0 })
const dragMouseStart = ref({ x: 0, y: 0 })
const hasPositioned = ref(false)

// 计算弹窗居中位置
const calculateCenterPosition = async () => {
  await nextTick()
  if (!modalRef.value) return

  const { width, height } = modalRef.value.getBoundingClientRect()
  const { innerWidth, innerHeight } = window

  let x = (innerWidth - width) / 2
  let y = (innerHeight - height) / 2

  // 边界检查
  if (x + width > innerWidth - 10) x = innerWidth - width - 10
  if (y + height > innerHeight - 10) y = innerHeight - height - 10
  if (x < 10) x = 10
  if (y < 10) y = 10

  modalPosition.value = { x, y }
}

// 拖拽处理函数（参考 AuroraPopoverModal）
const handleDragStart = (event: MouseEvent) => {
  if (!props.draggable || event.button !== 0) return

  event.preventDefault()
  isDragging.value = true
  dragStartPosition.value = { ...modalPosition.value }
  dragMouseStart.value = { x: event.clientX, y: event.clientY }

  document.addEventListener('mousemove', handleDragMove)
  document.addEventListener('mouseup', handleDragEnd)
}

const handleDragMove = (event: MouseEvent) => {
  if (!isDragging.value || !modalRef.value) return

  const deltaX = event.clientX - dragMouseStart.value.x
  const deltaY = event.clientY - dragMouseStart.value.y

  let newX = dragStartPosition.value.x + deltaX
  let newY = dragStartPosition.value.y + deltaY

  const { width, height } = modalRef.value.getBoundingClientRect()
  const { innerWidth, innerHeight } = window

  // 边界检查（参考 AuroraPopoverModal）
  if (newX + width > innerWidth - 10) newX = innerWidth - width - 10
  if (newY + height > innerHeight - 10) newY = innerHeight - height - 10
  if (newX < 10) newX = 10
  if (newY < 10) newY = 10

  modalPosition.value = { x: newX, y: newY }
}

const handleDragEnd = () => {
  isDragging.value = false
  document.removeEventListener('mousemove', handleDragMove)
  document.removeEventListener('mouseup', handleDragEnd)
}

// ESC 键处理
const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && props.closeOnEscape && props.modelValue) {
    handleClose()
  }
}

// 监听 modelValue 变化，打开时重置位置
watch(
  () => props.modelValue,
  async (val) => {
    if (val) {
      emit('open')
      if (props.draggable) {
        hasPositioned.value = false
        await calculateCenterPosition()
        hasPositioned.value = true
      }
      document.addEventListener('keydown', handleKeydown)
    } else {
      document.removeEventListener('keydown', handleKeydown)
    }
  }
)

onMounted(() => {
  if (props.modelValue) {
    document.addEventListener('keydown', handleKeydown)
  }
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
  document.removeEventListener('mousemove', handleDragMove)
  document.removeEventListener('mouseup', handleDragEnd)
})

// Modal样式
const modalDragStyle = computed(() => {
  const base = modalStyle.value

  if (props.draggable && hasPositioned.value) {
    const style: Record<string, string> = {
      ...base,
      position: 'fixed',
      left: `${modalPosition.value.x}px`,
      top: `${modalPosition.value.y}px`,
      margin: '0',
    }
    if (isDragging.value) {
      style.transition = 'none'
    }
    return style
  }

  return base
})

const modalStyle = computed(() => {
  const style: Record<string, string> = {
    background: themeColors.value.background,
    boxShadow: '0px 2px 14px 0px rgba(10,22,70,0.2)',
    borderRadius: '8px',
    border: `2px solid ${themeColors.value.card}`,
  }

  // 设置宽度
  if (props.width) {
    style.width = typeof props.width === 'number' ? `${props.width}px` : props.width
  }

  // 设置高度
  if (props.height) {
    style.height = typeof props.height === 'number' ? `${props.height}px` : props.height
  }

  return style
})

// 背景图片高度样式
const backgroundImageHeightStyle = computed(() => {
  return {
    height:
      typeof props.backgroundImageHeight === 'number'
        ? `${props.backgroundImageHeight}px`
        : props.backgroundImageHeight,
  }
})

// 处理关闭
const handleClose = () => {
  emit('update:modelValue', false)
  emit('close')
}

// 处理遮罩点击
const handleMaskClick = () => {
  if (props.maskClosable) {
    handleClose()
  }
}
</script>

<style scoped>
.modal-content {
}

.cursor-grab {
  cursor: grab;
}

.cursor-grab:active {
  cursor: grabbing;
}

.cursor-grabbing {
  cursor: grabbing;
}

.select-none {
  user-select: none;
}
</style>
