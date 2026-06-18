export interface TabOption<T extends string | number = string | number> {
  value: T
  label: string
  disabled?: boolean
  icon?: string // SVG图标内容
  className?: string // 自定义类名
}
