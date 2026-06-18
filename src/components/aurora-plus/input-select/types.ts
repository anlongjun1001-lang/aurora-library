export interface InputSelectOption {
  label: string
  value: string | number
  disabled?: boolean
}

export interface InputSelectProps {
  modelValue?: string | number
  options?: InputSelectOption[]
  placeholder?: string
  disabled?: boolean
  filterable?: boolean
  clearable?: boolean
  dropdownMaxHeight?: number
  width?: string
  /** 是否将下拉层渲染到 body，避免被滚动容器裁剪；默认 false */
  appendToBody?: boolean
}

export interface InputSelectEmits {
  (e: 'update:modelValue', value: string | number): void
  (e: 'input', value: string): void
  (e: 'change', option: InputSelectOption): void
  (e: 'focus'): void
  (e: 'clear'): void
}

export interface DualInputSelectProps {
  /** 左侧选中值 */
  leftModelValue?: string | number
  /** 右侧选中值 */
  rightModelValue?: string | number
  /** 左侧选项列表 */
  leftOptions?: InputSelectOption[]
  /** 右侧选项列表 */
  rightOptions?: InputSelectOption[]
  /** 左侧占位符 */
  leftPlaceholder?: string
  /** 右侧占位符 */
  rightPlaceholder?: string
  /** 是否禁用 */
  disabled?: boolean
  /** 是否支持输入筛选 */
  filterable?: boolean
  /** 是否显示清除按钮 */
  clearable?: boolean
  /** 下拉列表最大高度（像素） */
  dropdownMaxHeight?: number
  /** 组件整体宽度 */
  width?: string
  /** 自定义类名 */
  customClass?: string
}
