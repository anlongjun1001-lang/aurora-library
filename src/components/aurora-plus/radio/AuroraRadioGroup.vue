<script setup lang="ts">
import { provide, computed } from 'vue'
import AuroraRadio from './AuroraRadio.vue'
import type { RadioGroupProps, RadioEmits } from './types'

const props = withDefaults(defineProps<RadioGroupProps>(), {
  disabled: false,
  size: 'md',
  direction: 'horizontal',
  variant: 'default',
  customClass: '',
})

const emit = defineEmits<RadioEmits>()

const groupName = computed(() => `radio-group-${Math.random().toString(36).slice(2, 9)}`)

provide('radio-group-value', computed(() => props.modelValue).value)
provide('radio-group-disabled', props.disabled)
provide('radio-group-size', props.size)
provide('radio-group-variant', props.variant)
provide('radio-group-direction', props.direction)
provide('radio-group-name', groupName.value)

const handleChange = (value: string | number) => {
  emit('update:modelValue', value)
  emit('change', value)
}

const groupClasses = computed(() => {
  const classes = ['ap-radio-group']

  if (props.direction === 'horizontal') {
    classes.push('ap-radio-group--horizontal')
  } else {
    classes.push('ap-radio-group--vertical')
  }

  if (props.variant === 'capsule') {
    classes.push('ap-radio-group--capsule')
  }

  if (props.customClass) {
    classes.push(props.customClass)
  }

  return classes
})
</script>

<template>
  <div :class="groupClasses" role="radiogroup" :aria-disabled="props.disabled">
    <AuroraRadio
      v-for="option in props.options"
      :key="option.value"
      :value="option.value"
      :label="option.label"
      :disabled="option.disabled"
      :size="props.size"
      :model-value="props.modelValue"
      @change="handleChange"
    />
  </div>
</template>

<style scoped>
.ap-radio-group {
  display: flex;
}

.ap-radio-group--horizontal {
  flex-direction: row;
  align-items: center;
  flex-wrap: wrap;
  gap: 0;
}

.ap-radio-group--vertical {
  flex-direction: column;
  align-items: flex-start;
}

.ap-radio-group--capsule.ap-radio-group--horizontal {
  gap: 8px;
}

.ap-radio-group--capsule.ap-radio-group--vertical {
  gap: 0;
}
</style>
