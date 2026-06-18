export interface SegmentedOption {
  label: string
  value: string | number
  disabled?: boolean
}

export interface SegmentedProps {
  modelValue?: string | number
  options: SegmentedOption[]
  disabled?: boolean
  className?: string
}

export interface SegmentedEmits {
  (e: 'update:modelValue', value: string | number): void
  (e: 'change', option: SegmentedOption): void
}
