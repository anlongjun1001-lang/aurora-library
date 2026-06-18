export interface SwitchProps {
  modelValue?: boolean
  thumbSize?: number
  height?: number
  width?: number
  activeText?: string
  inactiveText?: string
  disabled?: boolean
  disabledBgColor?: string
  className?: string
}

export interface SwitchEmits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'change', value: boolean): void
}
