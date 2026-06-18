<script setup lang="ts">
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import type { TooltipProps } from './types'

const props = withDefaults(defineProps<TooltipProps>(), {
  side: 'top',
  delay: 0,
  disabled: false,
})
</script>

<template>
  <TooltipProvider v-if="!props.disabled" :delay-duration="props.delay">
    <Tooltip>
      <TooltipTrigger as-child>
        <slot />
      </TooltipTrigger>
      <TooltipContent :side="props.side">
        <p>{{ props.content }}</p>
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
  <slot v-else />
</template>
