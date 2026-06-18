import { reactive, markRaw } from 'vue'
import type { App } from 'vue'
import type {
  MessageType,
  MessageOptions,
  MessageGlobalConfig,
  MessageReturn,
  MessageItemState,
  MessagePlacement,
} from './types'
import MessageContainer from './MessageContainer.vue'

// 全局状态
const messageState = reactive<{
  messages: MessageItemState[]
  config: Required<MessageGlobalConfig>
}>({
  messages: [],
  config: {
    duration: 3,
    maxCount: 5,
    prefixCls: 'aurora-message',
    transitionName: 'aurora-message-move',
    top: 24,
    placement: 'top',
    grouping: false,
  },
})

// 单例容器
let containerApp: App<Element> | null = null
let containerInstance: HTMLElement | null = null

// 创建容器
async function createContainer() {
  if (containerInstance) return

  const container = document.createElement('div')
  container.id = 'aurora-message-container'
  document.body.appendChild(container)
  containerInstance = container

  // 动态导入 Vue 避免循环依赖
  const { createApp, h } = await import('vue')

  containerApp = createApp({
    data() {
      return {
        messages: messageState.messages,
        config: messageState.config,
      }
    },
    render() {
      return h(MessageContainer, {
        messages: this.messages,
        config: this.config,
      })
    },
  })

  containerApp.mount(container)
}

// 移除消息
export function removeMessage(key: string | number) {
  const index = messageState.messages.findIndex((m) => m.key === key)
  if (index >= 0 && index < messageState.messages.length) {
    const msg = messageState.messages[index]!
    if (msg.onClose) {
      msg.onClose()
    }
    messageState.messages.splice(index, 1)
  }
}

// 销毁所有消息
export function destroyAll() {
  // 触发所有关闭回调
  messageState.messages.forEach((msg) => {
    msg.onClose?.()
  })
  messageState.messages = []

  if (containerApp && containerInstance) {
    containerApp.unmount()
    containerInstance.remove()
    containerApp = null
    containerInstance = null
  }
}

// 用 options 逐字段覆盖 existing，生成新 MessageItemState
function mergeMessage(
  existing: MessageItemState,
  options: MessageOptions,
  type: MessageType,
  key: string | number,
  placement: MessagePlacement
): MessageItemState {
  return markRaw({
    message: options.message ?? existing.message,
    type,
    duration: options.duration ?? existing.duration,
    onClose: options.onClose ?? existing.onClose,
    showClose: options.showClose ?? existing.showClose,
    key,
    style: options.style ?? existing.style,
    className: options.className ?? existing.className,
    placement,
    grouping: options.grouping ?? existing.grouping,
    createdAt: Date.now(),
  })
}

// 创建返回值
function createMessageReturn(key: string | number): MessageReturn {
  const close = () => {
    removeMessage(key)
  }

  return { close }
}

// 添加消息
export function addMessage(type: MessageType, config: MessageOptions | string): MessageReturn {
  // 确保容器存在
  createContainer()

  // 处理字符串参数
  const options: MessageOptions = typeof config === 'string' ? { message: config } : config

  // 生成唯一 key
  const randomSuffix = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) =>
    b.toString(36)
  ).join('')
  const key = options.key ?? `msg_${Date.now()}_${randomSuffix}`

  // 分组：检查是否已存在相同内容的消息
  if (options.grouping ?? messageState.config.grouping) {
    const existingIndex = messageState.messages.findIndex(
      (m) =>
        m.message === options.message &&
        m.placement === (options.placement ?? messageState.config.placement)
    )
    if (existingIndex !== -1) {
      // 更新现有消息
      const existing = messageState.messages[existingIndex]!
      messageState.messages[existingIndex] = mergeMessage(
        existing,
        options,
        type,
        existing.key,
        options.placement ?? existing.placement
      )
      return createMessageReturn(existing.key)
    }
  }

  // 检查是否已存在相同 key 的消息
  const existingKeyIndex = messageState.messages.findIndex((m) => m.key === key)

  if (existingKeyIndex !== -1) {
    // 更新现有消息
    const existing = messageState.messages[existingKeyIndex]!
    messageState.messages[existingKeyIndex] = mergeMessage(
      existing,
      options,
      type,
      key,
      options.placement ?? existing.placement
    )
  } else {
    // 添加新消息，检查最大数量限制
    const placement = options.placement ?? messageState.config.placement
    const placementMessages = messageState.messages.filter(
      (m) => (m.placement ?? messageState.config.placement) === placement
    )

    if (placementMessages.length >= messageState.config.maxCount) {
      // 移除该位置最旧的消息
      const oldMessage = placementMessages[0]
      if (oldMessage) {
        const oldIndex = messageState.messages.findIndex((m) => m.key === oldMessage.key)
        if (oldIndex >= 0) {
          messageState.messages[oldIndex]?.onClose?.()
          messageState.messages.splice(oldIndex, 1)
        }
      }
    }

    // 使用 markRaw 避免 Vue 深度响应式带来的性能问题
    messageState.messages.push(
      markRaw({
        ...options,
        type,
        key,
        createdAt: Date.now(),
        duration: options.duration ?? messageState.config.duration,
        placement,
      })
    )
  }

  return createMessageReturn(key)
}

// 更新配置
export function updateConfig(options: MessageGlobalConfig) {
  Object.assign(messageState.config, options)
}

// 导出状态供组件使用
export { messageState }
