<script setup lang="ts">
import { computed } from 'vue'
import MessageItem from './MessageItem.vue'
import { removeMessage } from './message-manager'
import type { MessageItemState, MessageGlobalConfig } from './types'

interface Props {
  messages: MessageItemState[]
  config: Required<MessageGlobalConfig>
}

const props = defineProps<Props>()

// 按位置分组的消息
const messagesByPlacement = computed(() => {
  const map = new Map<string, MessageItemState[]>()
  props.messages.forEach((msg) => {
    const p = msg.placement ?? props.config.placement
    const list = map.get(p) || []
    list.push(msg)
    map.set(p, list)
  })
  return map
})

const placements = [
  'top',
  'top-left',
  'top-right',
  'bottom',
  'bottom-left',
  'bottom-right',
] as const

function getContainerClasses(placement: string) {
  const base = 'fixed pointer-events-none flex gap-2 aurora-message-placement'
  switch (placement) {
    case 'top':
      return `${base} top-6 left-1/2 -translate-x-1/2 flex-col items-center`
    case 'top-left':
      return `${base} top-6 left-6 flex-col items-start`
    case 'top-right':
      return `${base} top-6 right-6 flex-col items-end`
    case 'bottom':
      return `${base} bottom-6 left-1/2 -translate-x-1/2 flex-col-reverse items-center`
    case 'bottom-left':
      return `${base} bottom-6 left-6 flex-col-reverse items-start`
    case 'bottom-right':
      return `${base} bottom-6 right-6 flex-col-reverse items-end`
    default:
      return `${base} top-6 left-1/2 -translate-x-1/2 flex-col items-center`
  }
}

const handleClose = (key: string | number) => {
  removeMessage(key)
}
</script>

<template>
  <Teleport to="body">
    <div
      v-for="placement in placements"
      :key="placement"
      v-show="messagesByPlacement.get(placement)?.length"
      :class="getContainerClasses(placement)"
      :style="{ zIndex: 2147483647 }"
    >
      <TransitionGroup :name="config.transitionName" tag="div" class="aurora-message-list">
        <MessageItem
          v-for="msg in messagesByPlacement.get(placement) || []"
          :key="msg.key"
          :message="msg.message"
          :type="msg.type"
          :duration="msg.duration"
          :show-close="msg.showClose"
          :style="msg.style"
          :class-name="msg.className"
          :config="config"
          @close="handleClose(msg.key)"
        />
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.aurora-message-list {
  display: flex;
  flex-direction: inherit;
  align-items: inherit;
  gap: 8px;
}

/* Transition 动画 */
.aurora-message-move-enter-active,
.aurora-message-move-leave-active {
  transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
}

.aurora-message-move-enter-from {
  opacity: 0;
  transform: translateY(-100%) scale(0.8);
}

.aurora-message-move-leave-to {
  opacity: 0;
  transform: translateY(-100%) scale(0.8);
}

/* 列表移动动画 */
.aurora-message-move-move {
  transition: transform 0.3s ease;
}
</style>
