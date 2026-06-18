export const switchSourceCodes: Record<string, string> = {
  basic: `<script setup lang="ts">
import { ref } from 'vue'
import AuroraSwitch from '@/components/aurora-plus/switch/AuroraSwitch.vue'

const value = ref(false)
</script>

<template>
  <AuroraSwitch v-model="value" />
</template>`,

  disabled: `<script setup lang="ts">
import { ref } from 'vue'
import AuroraSwitch from '@/components/aurora-plus/switch/AuroraSwitch.vue'

const value = ref(true)
</script>

<template>
  <AuroraSwitch v-model="value" disabled />
</template>`,

  text: `<script setup lang="ts">
import { ref } from 'vue'
import AuroraSwitch from '@/components/aurora-plus/switch/AuroraSwitch.vue'

const value = ref(true)
</script>

<template>
  <AuroraSwitch v-model="value" active-text="开" inactive-text="关" />
</template>`,

  size: `<script setup lang="ts">
import { ref } from 'vue'
import AuroraSwitch from '@/components/aurora-plus/switch/AuroraSwitch.vue'

const value1 = ref(true)
const value2 = ref(true)
const value3 = ref(true)
</script>

<template>
  <AuroraSwitch v-model="value1" :thumb-size="14" :height="20" />
  <AuroraSwitch v-model="value2" :thumb-size="18" :height="24" />
  <AuroraSwitch v-model="value3" :thumb-size="22" :height="32" />
</template>`,
}

import { highlightVueCode } from '@/utils/highlight-vue-code'
export { highlightVueCode }
