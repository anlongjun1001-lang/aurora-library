export const buttonSourceCodes: Record<string, string> = {
  basic: `<script setup lang="ts">
import AuroraButton from '@/components/aurora-plus/button/AuroraButton.vue'
</script>

<template>
  <AuroraButton>Default</AuroraButton>
  <AuroraButton type="primary">Primary</AuroraButton>
  <AuroraButton type="success">Success</AuroraButton>
  <AuroraButton type="info">Info</AuroraButton>
  <AuroraButton type="warning">Warning</AuroraButton>
  <AuroraButton type="danger">Danger</AuroraButton>
</template>`,
  plain: `<script setup lang="ts">
import AuroraButton from '@/components/aurora-plus/button/AuroraButton.vue'
</script>

<template>
  <AuroraButton plain>Default</AuroraButton>
  <AuroraButton type="primary" plain>Primary</AuroraButton>
  <AuroraButton type="success" plain>Success</AuroraButton>
  <AuroraButton type="info" plain>Info</AuroraButton>
  <AuroraButton type="warning" plain>Warning</AuroraButton>
  <AuroraButton type="danger" plain>Danger</AuroraButton>
</template>`,
  circle: `<script setup lang="ts">
import AuroraButton from '@/components/aurora-plus/button/AuroraButton.vue'
</script>

<template>
  <AuroraButton circle prefix-icon="icon-search" icon-type="font" />
  <AuroraButton circle prefix-icon="icon-edit" icon-type="font" type="primary" />
  <AuroraButton circle prefix-icon="icon-check" icon-type="font" type="success" />
  <AuroraButton circle prefix-icon="icon-message" icon-type="font" type="info" />
  <AuroraButton circle prefix-icon="icon-ongoing" icon-type="font" type="warning" />
  <AuroraButton circle prefix-icon="icon-close" icon-type="font" type="danger" />
</template>`,
  text: `<script setup lang="ts">
import AuroraButton from '@/components/aurora-plus/button/AuroraButton.vue'
</script>

<template>
  <AuroraButton text>Default</AuroraButton>
  <AuroraButton type="primary" text>Primary</AuroraButton>
  <AuroraButton type="success" text>Success</AuroraButton>
  <AuroraButton type="info" text>Info</AuroraButton>
  <AuroraButton type="warning" text>Warning</AuroraButton>
  <AuroraButton type="danger" text>Danger</AuroraButton>
</template>`,
  disabled: `<script setup lang="ts">
import AuroraButton from '@/components/aurora-plus/button/AuroraButton.vue'
</script>

<template>
  <AuroraButton disabled>Default</AuroraButton>
  <AuroraButton type="primary" disabled>Primary</AuroraButton>
  <AuroraButton type="success" disabled>Success</AuroraButton>
  <AuroraButton type="primary" plain disabled>Plain</AuroraButton>
</template>`,

  loading: `<script setup lang="ts">
import { ref } from 'vue'
import AuroraButton from '@/components/aurora-plus/button/AuroraButton.vue'

const loading = ref(true)
</script>

<template>
  <AuroraButton type="primary" loading>Loading</AuroraButton>
  <AuroraButton type="primary" :loading="loading" @click="loading = !loading">
    {{ loading ? 'Loading' : 'Click Me' }}
  </AuroraButton>
  <AuroraButton type="success" loading>Loading</AuroraButton>
</template>`,
  size: `<script setup lang="ts">
import AuroraButton from '@/components/aurora-plus/button/AuroraButton.vue'
</script>

<template>
  <AuroraButton size="large" type="primary">Large</AuroraButton>
  <AuroraButton type="primary">Default</AuroraButton>
  <AuroraButton size="small" type="primary">Small</AuroraButton>
</template>`,

  icon: `<script setup lang="ts">
import AuroraButton from '@/components/aurora-plus/button/AuroraButton.vue'
</script>

<template>
  <AuroraButton prefix-icon="icon-search" icon-type="font" type="primary">搜索</AuroraButton>
  <AuroraButton suffix-icon="icon-arrow-right" icon-type="font" type="success">下一步</AuroraButton>
  <AuroraButton prefix-icon="icon-search" suffix-icon="icon-arrow-right" icon-type="font" type="warning">前后图标</AuroraButton>
  <AuroraButton prefix-icon="/icons/custom-icon.svg" icon-type="img">多色图标</AuroraButton>
</template>`,
}

import { highlightVueCode } from '@/utils/highlight-vue-code'
export { highlightVueCode }
