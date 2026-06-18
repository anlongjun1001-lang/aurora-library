export type ButtonType =
  | 'default'
  | 'primary'
  | 'outline'
  | 'success'
  | 'info'
  | 'warning'
  | 'danger'
export type ButtonSize = 'large' | 'default' | 'small'

/** 图标类型：'font' 使用 FontIcon 类名, 'img' 使用图片路径 */
export type IconType = 'font' | 'img'

export interface ButtonProps {
  type?: ButtonType
  size?: ButtonSize
  plain?: boolean
  circle?: boolean
  text?: boolean
  disabled?: boolean
  loading?: boolean
  nativeType?: 'button' | 'submit' | 'reset'

  /** 前缀图标 - 纯色图标传 iconfont 类名（如 'icon-search'），多色图标传图片路径（如 '/icons/custom.svg'） */
  prefixIcon?: string

  /** 后缀图标 - 纯色图标传 iconfont 类名（如 'icon-arrow-right'），多色图标传图片路径（如 '/icons/custom.svg'） */
  suffixIcon?: string

  /** 图标类型，默认 'font' 表示使用 FontIcon 渲染 */
  iconType?: IconType

  /** 图标大小，单位 px，默认跟随尺寸（large=16, default=14, small=12） */
  iconSize?: number | string
}
