// 搜索选项类型
export interface SearchOption {
  value: string | number
  label: string
  disabled?: boolean
  [key: string]: unknown
}

// 已选择的选项类型
export interface SelectedOption {
  value: string | number
  label: string
  searchField?: string // 搜索字段名
  searchContent?: string // 搜索内容
}

// 组件Props类型
export interface SearchSelectProps {
  modelValue?: SelectedOption[]
  options: SearchOption[]
  disabled?: boolean
  placeholder?: string
  triggerChar?: string // 触发搜索的字符，默认 '@'
  searchFields?: string[] // 可搜索的字段列表
  defaultField?: SearchOption // 默认搜索字段，当未选中任何项时生效
  maxSelected?: number // 最大选择数量
  dropdownMinWidth?: number | string // 下拉框最小宽度，默认 200
  maxContentWidth?: number | string // 搜索内容最大宽度，默认 150
  className?: string
  mode?: 'trigger' | 'auto' // 搜索模式：trigger-触发字符模式，auto-自动搜索模式
}

// 组件Emits类型
export interface SearchSelectEmits {
  (e: 'update:modelValue', value: SelectedOption[]): void
  (e: 'change', value: SelectedOption[]): void
  (e: 'search', query: string): void
}
