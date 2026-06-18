// 消息样式类型：string 或 CSS 属性对象（非递归子集，避免受 reactive 数组 + 递归 StyleValue
// 触发 TS2589 Type instantiation is excessively deep）
type MessageStyle = string | Record<string, string | number | undefined>

// 消息类型
export type MessageType = 'info' | 'success' | 'warning' | 'error'

// 消息位置
export type MessagePlacement =
  | 'top'
  | 'top-left'
  | 'top-right'
  | 'bottom'
  | 'bottom-left'
  | 'bottom-right'

// 消息选项
export interface MessageOptions {
  /** 消息内容 */
  message: string
  /** 消息类型 */
  type?: MessageType
  /** 持续时间（秒），设为 0 不自动关闭 */
  duration?: number
  /** 关闭回调 */
  onClose?: () => void
  /** 是否显示关闭按钮 */
  showClose?: boolean
  /** 唯一标识，用于更新消息 */
  key?: string | number
  /** 自定义样式 */
  style?: MessageStyle
  /** 自定义类名 */
  className?: string
  /** 消息位置 */
  placement?: MessagePlacement
  /** 合并内容相同的消息 */
  grouping?: boolean
}

// 消息项状态（内部使用）
export interface MessageItemState extends MessageOptions {
  type: MessageType
  createdAt: number
  key: string | number
  placement: MessagePlacement
}

// 全局配置
export interface MessageGlobalConfig {
  /** 默认持续时间（秒） */
  duration?: number
  /** 最大显示数量 */
  maxCount?: number
  /** 类名前缀 */
  prefixCls?: string
  /** 动画类名 */
  transitionName?: string
  /** 距离边缘距离（px） */
  top?: number
  /** 默认位置 */
  placement?: MessagePlacement
  /** 默认合并相同消息 */
  grouping?: boolean
}

// 消息返回值
export interface MessageReturn {
  /** 关闭消息 */
  close: () => void
}

// Message API 接口
export interface MessageApi {
  /** 信息消息 */
  info: (message: string, options?: Omit<MessageOptions, 'message' | 'type'>) => MessageReturn
  /** 成功消息 */
  success: (message: string, options?: Omit<MessageOptions, 'message' | 'type'>) => MessageReturn
  /** 警告消息 */
  warning: (message: string, options?: Omit<MessageOptions, 'message' | 'type'>) => MessageReturn
  /** 错误消息 */
  error: (message: string, options?: Omit<MessageOptions, 'message' | 'type'>) => MessageReturn;
  /** 通用打开 */
  (options: string | MessageOptions): MessageReturn
  /** 关闭所有消息 */
  closeAll: () => void
}
