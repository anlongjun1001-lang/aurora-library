export const tooltipSourceCodes: Record<string, string> = {
  basic: `<script setup lang="ts">
import { AuroraTooltip } from '@/components/aurora-plus/tooltip'
</script>

<template>
  <AuroraTooltip content="这是提示文本">
    <button class="px-4 py-2 bg-primary text-white rounded">鼠标移上来</button>
  </AuroraTooltip>
</template>`,

  position: `<script setup lang="ts">
import { AuroraTooltip } from '@/components/aurora-plus/tooltip'
</script>

<template>
  <div class="flex gap-4">
    <AuroraTooltip content="上方提示" side="top">
      <button class="px-4 py-2 border rounded">Top</button>
    </AuroraTooltip>
    <AuroraTooltip content="右侧提示" side="right">
      <button class="px-4 py-2 border rounded">Right</button>
    </AuroraTooltip>
    <AuroraTooltip content="下方提示" side="bottom">
      <button class="px-4 py-2 border rounded">Bottom</button>
    </AuroraTooltip>
    <AuroraTooltip content="左侧提示" side="left">
      <button class="px-4 py-2 border rounded">Left</button>
    </AuroraTooltip>
  </div>
</template>`,

  delay: `<script setup lang="ts">
import { AuroraTooltip } from '@/components/aurora-plus/tooltip'
</script>

<template>
  <AuroraTooltip content="延迟 500ms 显示" :delay="500">
    <button class="px-4 py-2 border rounded">延迟显示</button>
  </AuroraTooltip>
</template>`,

  disabled: `<script setup lang="ts">
import { AuroraTooltip } from '@/components/aurora-plus/tooltip'
</script>

<template>
  <AuroraTooltip content="这个提示被禁用了" :disabled="true">
    <button class="px-4 py-2 border rounded opacity-50">禁用提示</button>
  </AuroraTooltip>
</template>`,
}

import { highlightVueCode } from '@/utils/highlight-vue-code'
export { highlightVueCode }
