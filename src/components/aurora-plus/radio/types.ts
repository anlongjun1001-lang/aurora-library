export interface RadioOption {
  /** 选项值 */
  value: string | number
  /** 选项显示文本 */
  label: string
  /** 是否禁用 */
  disabled?: boolean
}

export interface RadioProps {
  /** 当前选中的值 */
  modelValue?: string | number
  /** 选项值 */
  value: string | number
  /** 显示文本 */
  label: string
  /** 是否禁用 */
  disabled?: boolean
  /** 单选框尺寸 */
  size?: 'sm' | 'md' | 'lg'
  /** 自定义类名 */
  customClass?: string
}

export interface RadioGroupProps {
  /** 当前选中的值（支持 v-model） */
  modelValue?: string | number
  /** 选项列表 */
  options: RadioOption[]
  /** 是否禁用整个单选组 */
  disabled?: boolean
  /** 单选框尺寸 */
  size?: 'sm' | 'md' | 'lg'
  /** 排列方向 */
  direction?: 'horizontal' | 'vertical'
  /** 样式变体 */
  variant?: 'default' | 'capsule'
  /** 自定义类名 */
  customClass?: string
}

export interface RadioEmits {
  (e: 'update:modelValue', value: string | number): void
  (e: 'change', value: string | number): void
}
