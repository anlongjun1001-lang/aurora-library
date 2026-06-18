export const inputSourceCodes: Record<string, string> = {
  basic: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraInput } from '@/components/aurora-plus/input'

const value = ref('')
<\/script>

<template>
  <AuroraInput
    v-model="value"
    placeholder="请输入内容..."
  />
</template>`,

  size: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraInput } from '@/components/aurora-plus/input'

const value1 = ref('')
const value2 = ref('')
const value3 = ref('')
<\/script>

<template>
  <div class="flex flex-col gap-4"
    <AuroraInput
      v-model="value1"
      size="sm"
      placeholder="小型输入框"
    />
    <AuroraInput
      v-model="value2"
      size="md"
      placeholder="默认输入框"
    />
    <AuroraInput
      v-model="value3"
      size="lg"
      placeholder="大型输入框"
    />
  </div>
</template>`,

  disabled: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraInput } from '@/components/aurora-plus/input'

const value1 = ref('禁用状态')
const value2 = ref('')
<\/script>

<template>
  <div class="flex flex-col gap-4"
    <AuroraInput
      v-model="value1"
      disabled
      placeholder="禁用状态"
    />
    <AuroraInput
      v-model="value2"
      readonly
      placeholder="只读状态"
    />
  </div>
</template>`,

  clearable: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraInput } from '@/components/aurora-plus/input'

const value = ref('可清空的内容')
<\/script>

<template>
  <AuroraInput
    v-model="value"
    clearable
    placeholder="输入后可点击清空..."
  />
</template>`,

  password: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraInput } from '@/components/aurora-plus/input'

const value = ref('123456')
<\/script>

<template>
  <AuroraInput
    v-model="value"
    type="password"
    placeholder="请输入密码..."
  />
</template>`,

  textarea: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraInput } from '@/components/aurora-plus/input'

const value = ref('')
<\/script>

<template>
  <AuroraInput
    v-model="value"
    type="textarea"
    :rows="4"
    placeholder="请输入多行文本..."
  />
</template>`,

  limit: `<script setup lang="ts"
import { ref } from 'vue'
import { AuroraInput } from '@/components/aurora-plus/input'

const value = ref('')
<\/script>

<template>
  <AuroraInput
    v-model="value"
    :max-length="100"
    show-word-limit
    placeholder="最多输入100个字符..."
  />
</template>`,

  error: `<script setup lang="ts"
import { ref } from 'vue'
import { AuroraInput } from '@/components/aurora-plus/input'

const value = ref('')
<\/script>

<template>
  <AuroraInput
    v-model="value"
    error
    error-message="请输入正确的邮箱格式"
    placeholder="请输入邮箱..."
  />
</template>`,

  icon: `<script setup lang="ts"
import { ref } from 'vue'
import { AuroraInput } from '@/components/aurora-plus/input'

const value1 = ref('')
const value2 = ref('')
<\/script>

<template>
  <div class="flex flex-col gap-4"
    <AuroraInput
      v-model="value1"
      prefix-icon="icon-search"
      placeholder="搜索..."
    />
    <AuroraInput
      v-model="value2"
      suffix-icon="icon-calendar"
      placeholder="选择日期..."
    />
  </div>
</template>`,
}

import { highlightVueCode } from '@/utils/highlight-vue-code'
export { highlightVueCode }
