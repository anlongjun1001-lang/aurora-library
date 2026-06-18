<script setup lang="ts">
import { ref } from 'vue'
import AuroraButton from '@/components/aurora-plus/button/AuroraButton.vue'
import { AuroraMessage } from '@/components/aurora-plus/message'
import { messageSourceCodes, highlightTsCode } from '@/components/aurora-plus/message/source-codes'
import type { MessagePlacement } from '@/components/aurora-plus/message'

// 源代码显示控制
const showSource = ref<Record<string, boolean>>({})

function toggleSource(key: string) {
  showSource.value[key] = !showSource.value[key]
}

// ===== Message 组件数据 =====
const messageIntro = {
  title: 'Message 消息提示',
  description:
    'AuroraMessage 用于主动操作后的反馈提示。支持多种类型、位置、关闭方式和分组合并。通过函数式调用，无需在模板中声明组件。',
  usage: [
    '表单提交后的成功/失败反馈',
    '操作确认提示（如删除成功）',
    '系统状态通知',
    '异步任务完成提示',
  ],
  features: [
    '4 种预设类型：info、success、warning、error',
    '6 种显示位置：top、top-left、top-right、bottom、bottom-left、bottom-right',
    '支持手动关闭和自动关闭（可配置时长）',
    '支持分组合并相同内容的消息',
    '鼠标悬停暂停计时，离开后恢复',
    '支持最大显示数量限制，超出自动移除最旧消息',
  ],
}

// 基础用法
const openBasic = () => {
  AuroraMessage('这是一条普通消息')
}

// 不同状态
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

// 可关闭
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

// 不同位置
const openAt = (placement: MessagePlacement) => {
  AuroraMessage({
    message: `消息显示在 ${placement}`,
    type: 'success',
    placement,
  })
}

// 分组
const openGrouping = () => {
  AuroraMessage({
    message: '相同内容的消息会合并',
    type: 'success',
    grouping: true,
  })
}

// 关闭所有
const openMultiple = () => {
  AuroraMessage.info('消息 1')
  AuroraMessage.success('消息 2')
  AuroraMessage.warning('消息 3')
}
const closeAllMessages = () => {
  AuroraMessage.closeAll()
}

const messagePropsData = [
  { prop: 'message', desc: '消息文字', type: 'string', default: "''" },
  {
    prop: 'type',
    desc: '消息类型',
    type: "'info' | 'success' | 'warning' | 'error'",
    default: "'info'",
  },
  { prop: 'duration', desc: '显示时间（秒），设为 0 不自动关闭', type: 'number', default: '3' },
  { prop: 'showClose', desc: '是否显示关闭按钮', type: 'boolean', default: 'false' },
  {
    prop: 'placement',
    desc: '消息位置',
    type: "'top' | 'top-left' | 'top-right' | 'bottom' | 'bottom-left' | 'bottom-right'",
    default: "'top'",
  },
  { prop: 'grouping', desc: '合并内容相同的消息', type: 'boolean', default: 'false' },
  { prop: 'customClass', desc: '自定义类名', type: 'string', default: "''" },
  { prop: 'onClose', desc: '关闭时的回调函数', type: '() => void', default: '-' },
]

const messageMethodsData = [
  {
    method: 'AuroraMessage(message)',
    desc: '显示消息，默认 info 类型',
    params: 'string | MessageOptions',
  },
  { method: 'AuroraMessage.info()', desc: '信息消息', params: '(message: string, options?)' },
  { method: 'AuroraMessage.success()', desc: '成功消息', params: '(message: string, options?)' },
  { method: 'AuroraMessage.warning()', desc: '警告消息', params: '(message: string, options?)' },
  { method: 'AuroraMessage.error()', desc: '错误消息', params: '(message: string, options?)' },
  { method: 'AuroraMessage.closeAll()', desc: '关闭所有消息', params: '()' },
]
</script>

<template>
  <div>
    <!-- 组件介绍 -->
    <div class="intro-section">
      <p class="intro-desc">{{ messageIntro.description }}</p>
      <div class="intro-grid">
        <div class="intro-block">
          <h4>使用场景</h4>
          <ul>
            <li v-for="(item, i) in messageIntro.usage" :key="i">{{ item }}</li>
          </ul>
        </div>
        <div class="intro-block">
          <h4>功能特性</h4>
          <ul>
            <li v-for="(item, i) in messageIntro.features" :key="i">{{ item }}</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 基础用法 -->
    <div class="demo-block">
      <h3>基础用法</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraButton type="primary" @click="openBasic">显示消息</AuroraButton>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('basic')">
            {{ showSource.basic ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.basic"
          class="source-code"
          v-html="highlightTsCode(messageSourceCodes.basic)"
        ></pre>
      </div>
    </div>

    <!-- 不同状态 -->
    <div class="demo-block">
      <h3>不同状态</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraButton @click="openInfo">Info</AuroraButton>
          <AuroraButton type="success" @click="openSuccess">Success</AuroraButton>
          <AuroraButton type="warning" @click="openWarning">Warning</AuroraButton>
          <AuroraButton type="danger" @click="openError">Error</AuroraButton>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('types')">
            {{ showSource.types ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.types"
          class="source-code"
          v-html="highlightTsCode(messageSourceCodes.types)"
        ></pre>
      </div>
    </div>

    <!-- 可关闭 -->
    <div class="demo-block">
      <h3>可关闭的消息</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraButton @click="openClosable">可关闭</AuroraButton>
          <AuroraButton @click="openPersistent">不自动关闭</AuroraButton>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('closable')">
            {{ showSource.closable ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.closable"
          class="source-code"
          v-html="highlightTsCode(messageSourceCodes.closable)"
        ></pre>
      </div>
    </div>

    <!-- 不同位置 -->
    <div class="demo-block">
      <h3>不同位置</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraButton @click="openAt('top')">顶部居中</AuroraButton>
          <AuroraButton @click="openAt('top-left')">左上</AuroraButton>
          <AuroraButton @click="openAt('top-right')">右上</AuroraButton>
          <AuroraButton @click="openAt('bottom')">底部居中</AuroraButton>
          <AuroraButton @click="openAt('bottom-left')">左下</AuroraButton>
          <AuroraButton @click="openAt('bottom-right')">右下</AuroraButton>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('placement')">
            {{ showSource.placement ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.placement"
          class="source-code"
          v-html="highlightTsCode(messageSourceCodes.placement)"
        ></pre>
      </div>
    </div>

    <!-- 分组合并 -->
    <div class="demo-block">
      <h3>分组合并</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraButton @click="openGrouping">快速点击多次，观察合并效果</AuroraButton>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('grouping')">
            {{ showSource.grouping ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.grouping"
          class="source-code"
          v-html="highlightTsCode(messageSourceCodes.grouping)"
        ></pre>
      </div>
    </div>

    <!-- 关闭所有 -->
    <div class="demo-block">
      <h3>关闭所有</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraButton @click="openMultiple">显示多条消息</AuroraButton>
          <AuroraButton type="danger" @click="closeAllMessages">关闭所有</AuroraButton>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('closeAll')">
            {{ showSource.closeAll ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.closeAll"
          class="source-code"
          v-html="highlightTsCode(messageSourceCodes.closeAll)"
        ></pre>
      </div>
    </div>

    <!-- Props 表格 -->
    <div class="doc-section">
      <h3 class="doc-title">Options</h3>
      <div class="doc-table-wrapper">
        <table class="doc-table">
          <thead>
            <tr>
              <th>属性名</th>
              <th>说明</th>
              <th>类型</th>
              <th>默认值</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in messagePropsData" :key="row.prop">
              <td class="prop-name">{{ row.prop }}</td>
              <td>{{ row.desc }}</td>
              <td class="prop-type">{{ row.type }}</td>
              <td class="prop-default">{{ row.default }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Methods 表格 -->
    <div class="doc-section">
      <h3 class="doc-title">Methods</h3>
      <div class="doc-table-wrapper">
        <table class="doc-table">
          <thead>
            <tr>
              <th>方法名</th>
              <th>说明</th>
              <th>参数</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in messageMethodsData" :key="row.method">
              <td class="prop-name">{{ row.method }}</td>
              <td>{{ row.desc }}</td>
              <td class="prop-type">{{ row.params }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
