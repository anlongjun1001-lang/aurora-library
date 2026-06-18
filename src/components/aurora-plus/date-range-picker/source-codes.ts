export const dateRangePickerSourceCodes: Record<string, string> = {
  basic: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraDateRangePicker } from '@/components/aurora-plus/date-range-picker'
import type { DateRangeValue } from '@/components/aurora-plus/date-range-picker'

const value = ref<DateRangeValue>({ start: null, end: null })

function handleChange(val: DateRangeValue) {
  // 日期范围变化：val
}
</script>

<template>
  <AuroraDateRangePicker
    :value="value"
    @change="handleChange"
  />
</template>`,

  single: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraDateRangePicker } from '@/components/aurora-plus/date-range-picker'
import type { DateRangeValue } from '@/components/aurora-plus/date-range-picker'

const value = ref<DateRangeValue>({ start: null, end: null })
</script>

<template>
  <AuroraDateRangePicker
    mode="single"
    :value="value"
    placeholder="请选择时间"
    @change="value = $event"
  />
</template>`,

  withValue: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraDateRangePicker } from '@/components/aurora-plus/date-range-picker'
import type { DateRangeValue } from '@/components/aurora-plus/date-range-picker'

const value = ref<DateRangeValue>({
  start: '2024-01-01 00:00:00',
  end: '2024-01-31 23:59:59',
})
</script>

<template>
  <AuroraDateRangePicker
    :value="value"
    date-format="YYYY-MM-DD HH:mm:ss"
  />
</template>`,

  dateOnly: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraDateRangePicker } from '@/components/aurora-plus/date-range-picker'

const value = ref({ start: null, end: null })
</script>

<template>
  <AuroraDateRangePicker
    v-model:value="value"
    date-format="YYYY-MM-DD"
  />
</template>`,
}

import { highlightVueCode } from '@/utils/highlight-vue-code'
export { highlightVueCode }
