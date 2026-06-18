export interface CheckboxOption {
  /** 选项值 */
  value: string | number
  /** 选项显示文本 */
  label: string
  /** 是否禁用 */
  disabled?: boolean
}

export interface CheckboxProps {
  /** 当前选中的值（原子组件用布尔值，组合组件用数组值） */
  modelValue?: boolean | (string | number)[]
  /** 选项值 */
  value: string | number
  /** 显示文本 */
  label: string
  /** 是否禁用 */
  disabled?: boolean
  /** 复选框尺寸 */
  size?: 'sm' | 'md' | 'lg'
  /** 是否半选状态 */
  indeterminate?: boolean
  /** 自定义类名 */
  customClass?: string
}

export interface CheckboxGroupProps {
  /** 当前选中的值数组（支持 v-model） */
  modelValue?: (string | number)[]
  /** 选项列表 */
  options: CheckboxOption[]
  /** 是否禁用整个复选组 */
  disabled?: boolean
  /** 复选框尺寸 */
  size?: 'sm' | 'md' | 'lg'
  /** 排列方向 */
  direction?: 'horizontal' | 'vertical'
  /** 自定义类名 */
  customClass?: string
}

export interface CheckboxEmits {
  (e: 'update:modelValue', value: boolean | (string | number)[]): void
  (e: 'change', value: boolean | (string | number)[]): void
}
