export const paginationSourceCodes: Record<string, string> = {
  basic: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraPagination } from '@/components/aurora-plus/pagination'

const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(95)

function handleChange(page: number, size: number) {
  // 页码变化处理
}
</script>

<template>
  <AuroraPagination
    v-model:current-page="currentPage"
    v-model:page-size="pageSize"
    :total="total"
    @change="handleChange"
  />
</template>`,

  sizeChanger: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraPagination } from '@/components/aurora-plus/pagination'

const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(200)
</script>

<template>
  <AuroraPagination
    v-model:current-page="currentPage"
    v-model:page-size="pageSize"
    :total="total"
    show-size-changer
  />
</template>`,

  quickJumper: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraPagination } from '@/components/aurora-plus/pagination'

const currentPage = ref(1)
const total = ref(500)
</script>

<template>
  <AuroraPagination
    v-model:current-page="currentPage"
    :total="total"
    show-quick-jumper
  />
</template>`,

  disabled: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraPagination } from '@/components/aurora-plus/pagination'

const currentPage = ref(3)
const total = ref(100)
</script>

<template>
  <AuroraPagination
    v-model:current-page="currentPage"
    :total="total"
    disabled
  />
</template>`,

  manyPages: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraPagination } from '@/components/aurora-plus/pagination'

const currentPage = ref(50)
const total = ref(1000)
</script>

<template>
  <AuroraPagination
    v-model:current-page="currentPage"
    :total="total"
  />
</template>`,
}

import { highlightVueCode } from '@/utils/highlight-vue-code'
export { highlightVueCode }
