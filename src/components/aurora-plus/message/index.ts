import { addMessage, destroyAll, updateConfig, removeMessage } from './message-manager'
import type {
  MessageOptions,
  MessageGlobalConfig,
  MessageApi,
  MessageReturn,
  MessageType,
  MessagePlacement,
  MessageItemState,
} from './types'

// 创建 API
const AuroraMessage: MessageApi = ((options: string | MessageOptions) => {
  if (typeof options === 'string') {
    return addMessage('info', { message: options })
  }
  const { type = 'info', ...rest } = options
  return addMessage(type, rest)
}) as MessageApi

// 便捷方法
AuroraMessage.info = (message: string, options?: Omit<MessageOptions, 'message' | 'type'>) =>
  addMessage('info', { message, ...options })

AuroraMessage.success = (message: string, options?: Omit<MessageOptions, 'message' | 'type'>) =>
  addMessage('success', { message, ...options })

AuroraMessage.warning = (message: string, options?: Omit<MessageOptions, 'message' | 'type'>) =>
  addMessage('warning', { message, ...options })

AuroraMessage.error = (message: string, options?: Omit<MessageOptions, 'message' | 'type'>) =>
  addMessage('error', { message, ...options })

AuroraMessage.closeAll = () => {
  destroyAll()
}

// 默认导出
export default AuroraMessage
export { AuroraMessage }

// 类型导出
export type {
  MessageOptions,
  MessageGlobalConfig,
  MessageApi,
  MessageReturn,
  MessageType,
  MessagePlacement,
  MessageItemState,
}

// 命名导出
export { default as MessageContainer } from './MessageContainer.vue'
export { default as MessageItem } from './MessageItem.vue'
export { addMessage, destroyAll, updateConfig, removeMessage }
