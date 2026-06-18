export interface TooltipProps {
  /** 提示文本内容 */
  content?: string

  /** 提示框位置 */
  side?: 'top' | 'right' | 'bottom' | 'left'

  /** 显示延迟（毫秒），默认 0 */
  delay?: number

  /** 是否禁用提示 */
  disabled?: boolean
}
