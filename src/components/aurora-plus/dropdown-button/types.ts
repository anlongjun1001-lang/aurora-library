export interface DropdownOption {
  label: string
  value: string | number
  tooltip?: string
  disabled?: boolean
}

export type ButtonType = 'default' | 'primary' | 'success' | 'info' | 'warning' | 'danger'
export type ButtonSize = 'large' | 'default' | 'small'
export type IconType = 'font' | 'img'

export interface DropdownButtonProps {
  modelValue?: string | number
  options: DropdownOption[]
  placeholder?: string
  type?: ButtonType
  size?: ButtonSize
  plain?: boolean
  disabled?: boolean
  prefixIcon?: string
  iconType?: IconType
  triggerIcon?: string
  dropdownWidth?: number | string
  dropdownMaxHeight?: number
  showCheckmark?: boolean
  highlightSelected?: boolean
  showTooltip?: boolean
  className?: string
}

export interface DropdownButtonEmits {
  (e: 'update:modelValue', value: string | number): void
  (e: 'change', option: DropdownOption): void
  (e: 'visibleChange', visible: boolean): void
}
