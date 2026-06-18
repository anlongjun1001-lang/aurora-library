<script setup lang="ts">
import { computed } from 'vue'
import { SwitchRoot, SwitchThumb } from 'reka-ui'
import { cn } from '@/lib/utils'
import { useLibraryThemeStore } from '@/stores/library-theme'
import { getThemeColor } from '@/styles/theme-colors'
import type { SwitchProps, SwitchEmits } from './types'

const props = withDefaults(defineProps<SwitchProps>(), {
  modelValue: false,
  thumbSize: 18,
  height: 24,
  disabled: false,
})

const emit = defineEmits<SwitchEmits>()

const handleChange = (value: boolean) => {
  emit('update:modelValue', value)
  emit('change', value)
}

const widthValue = computed(() => props.width ?? props.height * 1.83)

const themeStore = useLibraryThemeStore()

const themeColors = computed(() => ({
  primary: getThemeColor(themeStore.theme, 'Primary') || '#1B5DFE',
  border: getThemeColor(themeStore.theme, 'Border') || '#E5E7EB',
  switchDisabled: getThemeColor(themeStore.theme, 'Switch Disabled') || '#D9D9D9',
  card: getThemeColor(themeStore.theme, 'Card') || '#FFFFFF',
}))

const cssVars = computed(() => ({
  '--switch-thumb-size': `${props.thumbSize}px`,
  '--switch-height': `${props.height}px`,
  '--switch-width': `${widthValue.value}px`,
  '--switch-padding': `${(props.height - props.thumbSize) / 2 - 1}px`,
  '--switch-disabled-bg': props.disabledBgColor || 'transparent',
  '--switch-primary': themeColors.value.primary,
  '--switch-border': themeColors.value.border,
  '--switch-disabled': themeColors.value.switchDisabled,
  '--switch-card': themeColors.value.card,
}))
</script>

<template>
  <SwitchRoot
    :model-value="modelValue"
    :disabled="disabled"
    @update:model-value="handleChange"
    :style="cssVars"
    :class="
      cn(
        'aurora-switch peer inline-flex shrink-0 items-center rounded-full border border-transparent shadow-xs transition-colors outline-none focus-visible:ring-[3px] cursor-pointer disabled:cursor-not-allowed relative group',
        props.className
      )
    "
  >
    <span
      v-if="activeText"
      class="absolute left-0 top-0 bottom-0 flex items-center justify-center text-[10px] font-medium text-white transition-opacity duration-200 opacity-0 group-data-[state=checked]:opacity-100 pointer-events-none leading-none"
      :style="{ width: 'calc(100% - var(--switch-thumb-size))' }"
    >
      {{ activeText }}
    </span>
    <span
      v-if="inactiveText"
      class="absolute right-0 top-0 bottom-0 flex items-center justify-center text-[10px] font-medium text-white transition-opacity duration-200 opacity-0 group-data-[state=unchecked]:opacity-100 pointer-events-none leading-none"
      :style="{ width: 'calc(100% - var(--switch-thumb-size))' }"
    >
      {{ inactiveText }}
    </span>
    <SwitchThumb
      class="aurora-switch-thumb pointer-events-none block rounded-full ring-0 transition-transform shadow-sm"
    />
  </SwitchRoot>
</template>

<style scoped>
.aurora-switch {
  height: var(--switch-height);
  width: var(--switch-width);
  background-color: var(--switch-border); /* tailwind gray-200 equivalent default */
}

.aurora-switch[data-state='checked'] {
  background-color: var(--switch-primary);
}

.aurora-switch[data-state='unchecked'] {
  background-color: var(--switch-disabled);
}

.aurora-switch[disabled] {
  background-color: var(--switch-disabled-bg);
}

.aurora-switch-thumb {
  width: var(--switch-thumb-size);
  height: var(--switch-thumb-size);
  background-color: var(--switch-card);
  transform: translateX(var(--switch-padding));
}

.aurora-switch-thumb[data-state='checked'] {
  transform: translateX(
    calc(
      var(--switch-width) - var(--switch-thumb-size) - var(--switch-padding) - var(--switch-padding)
    )
  );
}

.aurora-switch-thumb[data-state='unchecked'] {
  transform: translateX(var(--switch-padding));
}
</style>
