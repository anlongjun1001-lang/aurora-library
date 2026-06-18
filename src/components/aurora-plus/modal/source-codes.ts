export const modalSourceCodes: Record<string, string> = {
  basic: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraModal } from '@/components/aurora-plus/modal'

const visible = ref(false)
const openModal = () => {
  visible.value = true
}
const closeModal = () => {
  visible.value = false
}
</script>

<template>
  <AuroraButton @click="openModal">打开弹窗</AuroraButton>
  <AuroraModal v-model="visible" title="提示">
    <p>这是一个基础的 Modal 弹窗。</p>
  </AuroraModal>
</template>`,

  footer: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraModal } from '@/components/aurora-plus/modal'

const visible = ref(false)
</script>

<template>
  <AuroraButton @click="visible = true">打开弹窗</AuroraButton>
  <AuroraModal v-model="visible" title="确认操作">
    <p>确定要执行此操作吗？</p>
    <template #footer>
      <div class="flex justify-end gap-2">
        <AuroraButton @click="visible = false">取消</AuroraButton>
        <AuroraButton type="primary" @click="visible = false">确认</AuroraButton>
      </div>
    </template>
  </AuroraModal>
</template>`,

  noMask: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraModal } from '@/components/aurora-plus/modal'

const visible = ref(false)
</script>

<template>
  <AuroraButton @click="visible = true">无遮罩弹窗</AuroraButton>
  <AuroraModal v-model="visible" title="无遮罩" :show-mask="false">
    <p>此弹窗不显示遮罩层，仍可点击外部内容。</p>
  </AuroraModal>
</template>`,

  customSize: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraModal } from '@/components/aurora-plus/modal'

const visible = ref(false)
</script>

<template>
  <AuroraButton @click="visible = true">自定义尺寸</AuroraButton>
  <AuroraModal v-model="visible" title="自定义尺寸" :width="600" :height="300">
    <p>宽度 600px，高度 300px 的弹窗。</p>
  </AuroraModal>
</template>`,

  draggable: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraModal } from '@/components/aurora-plus/modal'

const visible = ref(false)
</script>

<template>
  <AuroraButton @click="visible = true">可拖拽弹窗</AuroraButton>
  <AuroraModal v-model="visible" title="按住标题拖拽" draggable>
    <p>按住标题栏可以拖拽此弹窗。</p>
  </AuroraModal>
</template>`,

  customHeader: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraModal } from '@/components/aurora-plus/modal'

const visible = ref(false)
</script>

<template>
  <AuroraButton @click="visible = true">自定义头部</AuroraButton>
  <AuroraModal v-model="visible">
    <template #header>
      <div class="flex items-center gap-2 text-orange-500 pb-[24px]">
        <i class="iconfont icon-info-circle text-[20px]"></i>
        <span class="font-bold">自定义警告标题</span>
      </div>
    </template>
    <p>使用 header 插槽可以完全自定义弹窗头部。</p>
  </AuroraModal>
</template>`,

  popover: `<script setup lang="ts">
import { ref } from 'vue'
import { AuroraPopoverConfirm } from '@/components/aurora-plus/modal'

const visible = ref(false)
const mousePos = ref({ x: 0, y: 0 })

const handleClick = (event: MouseEvent) => {
  mousePos.value = { x: event.clientX, y: event.clientY }
  visible.value = true
}
</script>

<template>
  <AuroraButton @click="handleClick">点击弹出</AuroraButton>
  <AuroraPopoverConfirm
    v-model="visible"
    :mouse-x="mousePos.x"
    :mouse-y="mousePos.y"
    :width="260"
  >
    <template #header>
      <div class="flex items-center gap-2 text-orange-500">
        <i class="iconfont icon-info-circle text-[18px]"></i>
        <span class="font-bold">确认删除</span>
      </div>
    </template>
    <p>确定要删除这条记录吗？删除后不可恢复。</p>
    <template #footer>
      <div class="flex justify-end gap-2">
        <AuroraButton size="small" @click="visible = false">取消</AuroraButton>
        <AuroraButton type="danger" size="small" @click="visible = false">删除</AuroraButton>
      </div>
    </template>
  </AuroraPopoverConfirm>
</template>`,
}

import { highlightVueCode } from '@/utils/highlight-vue-code'
export { highlightVueCode }
