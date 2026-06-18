export interface InputProps {
  /** 输入值（支持 v-model） */
  modelValue?: string
  /** 输入类型 */
  type?: 'text' | 'password' | 'number' | 'textarea'
  /** 占位符文本 */
  placeholder?: string
  /** 是否禁用 */
  disabled?: boolean
  /** 是否只读 */
  readonly?: boolean
  /** 是否可清空 */
  clearable?: boolean
  /** 输入框尺寸 */
  size?: 'sm' | 'md' | 'lg'
  /** 前缀图标类名（iconfont） */
  prefixIcon?: string
  /** 后缀图标类名（iconfont） */
  suffixIcon?: string
  /** 最大输入长度 */
  maxLength?: number
  /** 是否显示字数统计 */
  showWordLimit?: boolean
  /** 是否为错误状态 */
  error?: boolean
  /** 错误提示文本 */
  errorMessage?: string
  /** 文本域行数（仅 textarea 有效） */
  rows?: number
  /** 是否自动聚焦 */
  autofocus?: boolean
  /** 自定义类名 */
  customClass?: string
}

export interface InputEmits {
  (e: 'update:modelValue', value: string): void
  (e: 'input', value: string): void
  (e: 'focus', event: FocusEvent): void
  (e: 'blur', event: FocusEvent): void
  (e: 'change', value: string): void
  (e: 'clear'): void
  (e: 'keydown', event: KeyboardEvent): void
}
