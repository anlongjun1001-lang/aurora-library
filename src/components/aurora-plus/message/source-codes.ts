export const messageSourceCodes: Record<string, string> = {
  basic: `<script setup lang="ts">
import { AuroraMessage } from '@/components/aurora-plus/message'

const openMessage = () => {
  AuroraMessage('这是一条普通消息')
}
</script>

<template>
  <AuroraButton @click="openMessage">显示消息</AuroraButton>
</template>`,

  types: `<script setup lang="ts">
import { AuroraMessage } from '@/components/aurora-plus/message'

const openInfo = () => {
  AuroraMessage.info('这是一条信息消息')
}

const openSuccess = () => {
  AuroraMessage.success('操作成功！')
}

const openWarning = () => {
  AuroraMessage.warning('请注意，这是一条警告')
}

const openError = () => {
  AuroraMessage.error('操作失败，请重试')
}
</script>

<template>
  <div class="demo-row">
    <AuroraButton @click="openInfo">Info</AuroraButton>
    <AuroraButton type="success" @click="openSuccess">Success</AuroraButton>
    <AuroraButton type="warning" @click="openWarning">Warning</AuroraButton>
    <AuroraButton type="danger" @click="openError">Error</AuroraButton>
  </div>
</template>`,

  closable: `<script setup lang="ts">
import { AuroraMessage } from '@/components/aurora-plus/message'

const openClosable = () => {
  AuroraMessage({
    message: '这条消息可以手动关闭',
    type: 'info',
    showClose: true,
  })
}

const openPersistent = () => {
  AuroraMessage({
    message: '这条消息不会自动关闭',
    showClose: true,
    duration: 0,
  })
}
</script>

<template>
  <div class="demo-row">
    <AuroraButton @click="openClosable">可关闭</AuroraButton>
    <AuroraButton @click="openPersistent">不自动关闭</AuroraButton>
  </div>
</template>`,

  placement: `<script setup lang="ts">
import { AuroraMessage } from '@/components/aurora-plus/message'
import type { MessagePlacement } from '@/components/aurora-plus/message'

const openAt = (placement: MessagePlacement) => {
  AuroraMessage({
    message: \`消息显示在 \${placement}\`,
    type: 'success',
    placement,
  })
}
</script>

<template>
  <div class="demo-row">
    <AuroraButton @click="openAt('top')">顶部居中</AuroraButton>
    <AuroraButton @click="openAt('top-left')">左上</AuroraButton>
    <AuroraButton @click="openAt('top-right')">右上</AuroraButton>
    <AuroraButton @click="openAt('bottom')">底部居中</AuroraButton>
    <AuroraButton @click="openAt('bottom-left')">左下</AuroraButton>
    <AuroraButton @click="openAt('bottom-right')">右下</AuroraButton>
  </div>
</template>`,

  grouping: `<script setup lang="ts">
import { AuroraMessage } from '@/components/aurora-plus/message'

const openGrouping = () => {
  AuroraMessage({
    message: '相同内容的消息会合并',
    type: 'success',
    grouping: true,
  })
}
</script>

<template>
  <AuroraButton @click="openGrouping">快速点击多次，观察合并效果</AuroraButton>
</template>`,

  closeAll: `<script setup lang="ts">
import { AuroraMessage } from '@/components/aurora-plus/message'

const openMultiple = () => {
  AuroraMessage.info('消息 1')
  AuroraMessage.success('消息 2')
  AuroraMessage.warning('消息 3')
}

const closeAllMessages = () => {
  AuroraMessage.closeAll()
}
</script>

<template>
  <div class="demo-row">
    <AuroraButton @click="openMultiple">显示多条消息</AuroraButton>
    <AuroraButton type="danger" @click="closeAllMessages">关闭所有</AuroraButton>
  </div>
</template>`,
}

import { highlightVueCode } from '@/utils/highlight-vue-code'
export { highlightVueCode as highlightTsCode }
