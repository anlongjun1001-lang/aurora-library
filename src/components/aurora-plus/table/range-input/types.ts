export interface RangeValue {
  min: number | null
  max: number | null
}

export interface RangeError {
  type: 'min' | 'max' | 'range'
  message: string
}

export interface AuroraRangeInputProps {
  modelValue?: RangeValue
  min?: number
  max?: number
  width?: string
  size?: 'small' | 'default' | 'large'
  placeholder?: [string, string]
  precision?: number
  format?: (value: number) => string
  parse?: (value: string) => number | null
  disabled?: boolean
  readonly?: boolean
  separator?: string
  clearable?: boolean
  label?: string
  unit?: string
}

export interface AuroraRangeInputEmits {
  (e: 'update:modelValue', value: RangeValue): void
  (e: 'change', value: RangeValue): void
  (e: 'error', error: RangeError): void
  (e: 'focus', event: FocusEvent): void
  (e: 'blur', event: FocusEvent): void
  (e: 'clear'): void
}
