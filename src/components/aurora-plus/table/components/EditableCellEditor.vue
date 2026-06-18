<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import AuroraDateRangePicker from '@/components/aurora-plus/date-range-picker/AuroraDateRangePicker.vue'
import type { DateRangeValue } from '@/components/aurora-plus/date-range-picker/types'
import AuroraInput from '@/components/aurora-plus/input/AuroraInput.vue'
import AuroraInputSelect from '@/components/aurora-plus/input-select/AuroraInputSelect.vue'
import type { InputSelectOption } from '@/components/aurora-plus/input-select/types'
import AuroraSearchSelect from '@/components/aurora-plus/search-select/AuroraSearchSelect.vue'
import type { SearchOption, SelectedOption } from '@/components/aurora-plus/search-select/types'
import type { TableCellEditOption, TableCellEditType } from '../types'

interface Props {
  editType: TableCellEditType
  modelValue: unknown
  options?: TableCellEditOption[]
  placeholder?: string
  dateFormat?: string
}

const props = withDefaults(defineProps<Props>(), {
  options: () => [],
  placeholder: undefined,
  dateFormat: 'YYYY-MM-DD',
})

const emit = defineEmits<{
  confirm: [value: unknown]
  cancel: []
}>()

const textValue = ref(String(props.modelValue ?? ''))
const textInputRef = ref<InstanceType<typeof AuroraInput> | null>(null)
const selectRef = ref<InstanceType<typeof AuroraInputSelect> | null>(null)
const searchSelectRef = ref<InstanceType<typeof AuroraSearchSelect> | null>(null)
const datePickerRef = ref<InstanceType<typeof AuroraDateRangePicker> | null>(null)

const selectValue = computed<string | number>(() =>
  typeof props.modelValue === 'number' ? props.modelValue : String(props.modelValue ?? '')
)

const selectOptions = computed<InputSelectOption[]>(() =>
  props.options.map((option) => ({
    label: option.label,
    value: option.value,
    disabled: option.disabled,
  }))
)

const searchOptions = computed<SearchOption[]>(() =>
  props.options.map((option) => ({
    label: option.label,
    value: option.value,
    disabled: option.disabled,
  }))
)

const searchSelectValue = computed<SelectedOption[]>(() => {
  const value = props.modelValue
  const matched = props.options.find((option) => option.value === value)
  if (!matched && (value === null || value === undefined || value === '')) return []

  return [
    {
      value: matched?.value ?? String(value),
      label: matched?.label ?? String(value),
    },
  ]
})

const dateValue = computed<DateRangeValue>(() => ({
  start: typeof props.modelValue === 'string' && props.modelValue ? props.modelValue : null,
  end: null,
}))

watch(
  () => props.modelValue,
  (value) => {
    if (props.editType === 'text') {
      textValue.value = String(value ?? '')
    }
  }
)

const confirmTextEdit = () => {
  emit('confirm', textValue.value)
}

const handleTextKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Enter') {
    event.preventDefault()
    confirmTextEdit()
  }

  if (event.key === 'Escape') {
    event.preventDefault()
    emit('cancel')
  }
}

const handleSelectChange = (option: InputSelectOption) => {
  emit('confirm', option.value)
}

const handleSearchSelectChange = (selected: SelectedOption[]) => {
  emit('confirm', selected[0]?.value ?? null)
}

const handleDateChange = (value: DateRangeValue) => {
  emit('confirm', value.start)
}

const focusEditor = () => {
  switch (props.editType) {
    case 'text':
      textInputRef.value?.focus()
      break
    case 'select':
      selectRef.value?.focus()
      break
    case 'searchSelect':
      if (searchSelectRef.value?.focusAndOpen) {
        searchSelectRef.value.focusAndOpen()
      } else {
        searchSelectRef.value?.focus()
      }
      break
    case 'date':
      if (datePickerRef.value?.open) {
        datePickerRef.value.open()
      } else if (datePickerRef.value?.focus) {
        datePickerRef.value.focus()
      }
      break
  }
}

onMounted(() => {
  nextTick(() => focusEditor())
})
</script>

<template>
  <div class="editable-cell-editor" @mousedown.stop @click.stop>
    <AuroraInput
      v-if="editType === 'text'"
      ref="textInputRef"
      v-model="textValue"
      :placeholder="placeholder || '请输入'"
      autofocus
      custom-class="editable-cell-editor__input"
      size="sm"
      @blur="confirmTextEdit"
      @keydown="handleTextKeydown"
    />

    <AuroraInputSelect
      ref="selectRef"
      v-else-if="editType === 'select'"
      :model-value="selectValue"
      :options="selectOptions"
      :placeholder="placeholder || '请选择'"
      :filterable="false"
      :clearable="false"
      append-to-body
      width="100%"
      @change="handleSelectChange"
    />

    <AuroraSearchSelect
      ref="searchSelectRef"
      v-else-if="editType === 'searchSelect'"
      :model-value="searchSelectValue"
      :options="searchOptions"
      :placeholder="placeholder || '请选择'"
      class-name="editable-cell-editor__search"
      mode="auto"
      :max-selected="1"
      :dropdown-min-width="150"
      @change="handleSearchSelectChange"
    />

    <AuroraDateRangePicker
      ref="datePickerRef"
      v-else-if="editType === 'date'"
      mode="single"
      :value="dateValue"
      :date-format="dateFormat || 'YYYY-MM-DD'"
      :placeholder="placeholder || '请选择日期'"
      append-to-body
      @change="handleDateChange"
    />
  </div>
</template>

<style scoped>
.editable-cell-editor {
  position: relative;
  width: 100%;
  min-width: 0;
  z-index: 30;
}

:deep(.ap-input-wrapper),
:deep(.ap-input-select),
:deep(.search-select-container),
:deep(.aurora-date-range-picker) {
  width: 100%;
  min-width: 0;
}

:deep(.editable-cell-editor__search) {
  width: 100%;
  min-width: 0;
}

:deep(.aurora-date-range-picker) {
  padding: 0;
}

:deep(.datetime-input) {
  width: 100%;
}

:deep(.ap-input-select__dropdown) {
  z-index: 100;
  background-color: #fff;
}
</style>
