<template>
  <div
    :class="cn('flex', $attrs.class as any)"
    :style="height ? { height: typeof height === 'number' ? `${height}px` : height } : {}"
  >
    <RadioGroup
      :model-value="modelValue"
      @update:model-value="(v: any) => handleValueChange(v as T)"
      class="flex gap-0 h-full"
    >
      <div v-for="option in options" :key="option.value" class="relative">
        <!-- Tab Header样式 -->
        <button
          type="button"
          :class="[
            'relative flex items-center justify-center gap-2 px-4 text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-full',
            checked(option.value as T) ? 'text-white' : 'text-white/80 bg-transparent',
            option.className,
          ]"
          :style="
            checked(option.value as T)
              ? {
                  background: 'linear-gradient(180deg, #27395D 20%, #184491 100%)',
                  boxShadow: 'inset 0 -3px 0 #2578ED',
                }
              : {}
          "
          :disabled="option.disabled"
          @click="handleTabClick(option.value as T)"
        >
          <!-- 图标 -->
          <span v-if="option.icon" class="shrink-0 mr-2">
            <!-- 如果是data URL格式的SVG，使用img标签 -->
            <img
              v-if="typeof option.icon === 'string' && option.icon.startsWith('data:image/svg+xml')"
              :src="option.icon"
              class="w-4 h-4"
            />
            <!-- 如果是SVG字符串代码，使用v-html渲染 -->
            <span v-else-if="typeof option.icon === 'string'" v-html="option.icon" />
            <!-- 如果是模块导入，使用img标签 -->
            <img v-else-if="typeof option.icon === 'object'" :src="option.icon" class="w-4 h-4" />
          </span>
          {{ option.label }}
        </button>

        <!-- 隐藏的RadioGroupItem用于状态管理 -->
        <RadioGroupItem :value="option.value" :disabled="option.disabled" class="hidden" />
      </div>
    </RadioGroup>
  </div>
</template>

<script setup lang="ts" generic="T extends string | number">
import { computed } from 'vue'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { cn } from '@/lib/utils'
import type { TabOption } from './data'

type Props = {
  modelValue?: T
  options: TabOption[]
  class?: string
  height?: number | string // 自定义高度
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: undefined,
  height: 39,
})

const emit = defineEmits<{
  'update:modelValue': [value: T]
}>()

// 计算当前选中状态
const checked = computed(() => {
  return (value: T) => value === props.modelValue
})

// 处理值变化
const handleValueChange = (value: T) => {
  emit('update:modelValue', value)
}

// 处理Tab点击
const handleTabClick = (value: T) => {
  if (!props.options.find((opt) => opt.value === value)?.disabled) {
    handleValueChange(value)
  }
}
</script>

<style scoped>
/* 隐藏RadioGroupItem的默认样式 */
.radio-group-item {
  display: none !important;
}

/* Tab Header样式 */
button {
  transition: all 0.3s ease-in-out;
}

/* 未选中项hover效果 */
button:not([data-state='checked']):hover {
  background: linear-gradient(
    180deg,
    var(--tab-bg-start, #27395d) 20%,
    var(--tab-bg-end, #184491) 100%
  ) !important;
  color: white !important;
}
</style>
