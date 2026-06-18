<script setup lang="ts">
import { ref } from 'vue'
import AuroraSwitch from '@/components/aurora-plus/switch/AuroraSwitch.vue'
import {
  switchSourceCodes,
  highlightVueCode as highlightSwitchCode,
} from '@/components/aurora-plus/switch/source-codes'

// 源代码显示控制
const showSource = ref<Record<string, boolean>>({})

function toggleSource(key: string) {
  showSource.value[key] = !showSource.value[key]
}

// 演示数据
const basicValue = ref(false)
const disabledValue = ref(true)
const textValue = ref(true)
const sizeValue1 = ref(true)
const sizeValue2 = ref(true)
const sizeValue3 = ref(true)

// ===== Switch 组件数据 =====
const switchIntro = {
  title: 'Switch 开关',
  description:
    'AuroraSwitch 是 Aurora Plus 组件库的开关组件，用于在两个互斥的状态之间切换。支持自定义尺寸、文字标签和禁用状态。',
  usage: [
    '设置项的开启/关闭控制',
    '功能模块的启用/禁用切换',
    '表单中的布尔值输入',
    '偏好设置的状态切换',
  ],
  features: [
    '支持 v-model 双向绑定',
    '支持自定义滑块尺寸（thumbSize、height、width）',
    '支持开关文字标签（activeText、inactiveText）',
    '支持禁用状态（disabled）',
    '支持自定义禁用背景色（disabledBgColor）',
    '平滑的过渡动画效果',
  ],
}

const switchPropsData = [
  {
    prop: 'modelValue',
    desc: '开关状态（支持 v-model）',
    type: 'boolean',
    default: 'false',
  },
  {
    prop: 'thumbSize',
    desc: '滑块大小（像素）',
    type: 'number',
    default: '18',
  },
  {
    prop: 'height',
    desc: '开关高度（像素）',
    type: 'number',
    default: '24',
  },
  {
    prop: 'width',
    desc: '开关宽度（像素），默认按高度自动计算',
    type: 'number',
    default: 'height * 1.83',
  },
  {
    prop: 'activeText',
    desc: '开启状态的文本标签',
    type: 'string',
    default: "''",
  },
  {
    prop: 'inactiveText',
    desc: '关闭状态的文本标签',
    type: 'string',
    default: "''",
  },
  {
    prop: 'disabled',
    desc: '是否禁用',
    type: 'boolean',
    default: 'false',
  },
  {
    prop: 'disabledBgColor',
    desc: '禁用状态下的背景色',
    type: 'string',
    default: "'transparent'",
  },
  {
    prop: 'className',
    desc: '自定义类名',
    type: 'string',
    default: "''",
  },
]

const switchEventsData = [
  {
    event: 'update:modelValue',
    desc: '开关状态变更事件（v-model）',
    params: '(value: boolean)',
  },
  {
    event: 'change',
    desc: '开关状态变更时触发',
    params: '(value: boolean)',
  },
]
</script>

<template>
  <div>
    <!-- 组件介绍 -->
    <div class="intro-section">
      <p class="intro-desc">{{ switchIntro.description }}</p>
      <div class="intro-grid">
        <div class="intro-block">
          <h4>使用场景</h4>
          <ul>
            <li v-for="(item, i) in switchIntro.usage" :key="i">{{ item }}</li>
          </ul>
        </div>
        <div class="intro-block">
          <h4>功能特性</h4>
          <ul>
            <li v-for="(item, i) in switchIntro.features" :key="i">{{ item }}</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 基础用法 -->
    <div class="demo-block">
      <h3>基础用法</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <div class="switch-demo-item">
            <AuroraSwitch v-model="basicValue" />
            <span class="switch-value">{{ basicValue ? '开启' : '关闭' }}</span>
          </div>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('basic')">
            {{ showSource.basic ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.basic"
          class="source-code"
          v-html="highlightSwitchCode(switchSourceCodes.basic)"
        ></pre>
      </div>
    </div>

    <!-- 文字标签 -->
    <div class="demo-block">
      <h3>文字标签</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <div class="switch-demo-item">
            <AuroraSwitch v-model="textValue" active-text="开" inactive-text="关" />
            <span class="switch-value">{{ textValue ? '开启' : '关闭' }}</span>
          </div>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('text')">
            {{ showSource.text ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.text"
          class="source-code"
          v-html="highlightSwitchCode(switchSourceCodes.text)"
        ></pre>
      </div>
    </div>

    <!-- 禁用状态 -->
    <div class="demo-block">
      <h3>禁用状态</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <div class="switch-demo-item">
            <AuroraSwitch v-model="disabledValue" disabled />
            <span class="switch-value">禁用（开启状态）</span>
          </div>
          <div class="switch-demo-item">
            <AuroraSwitch :model-value="false" disabled />
            <span class="switch-value">禁用（关闭状态）</span>
          </div>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('disabled')">
            {{ showSource.disabled ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.disabled"
          class="source-code"
          v-html="highlightSwitchCode(switchSourceCodes.disabled)"
        ></pre>
      </div>
    </div>

    <!-- 不同尺寸 -->
    <div class="demo-block">
      <h3>不同尺寸</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <div class="switch-demo-item">
            <AuroraSwitch v-model="sizeValue1" :thumb-size="14" :height="20" />
            <span class="switch-value">小尺寸（20px）</span>
          </div>
          <div class="switch-demo-item">
            <AuroraSwitch v-model="sizeValue2" :thumb-size="18" :height="24" />
            <span class="switch-value">默认（24px）</span>
          </div>
          <div class="switch-demo-item">
            <AuroraSwitch v-model="sizeValue3" :thumb-size="22" :height="32" />
            <span class="switch-value">大尺寸（32px）</span>
          </div>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('size')">
            {{ showSource.size ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.size"
          class="source-code"
          v-html="highlightSwitchCode(switchSourceCodes.size)"
        ></pre>
      </div>
    </div>

    <!-- Props 表格 -->
    <div class="doc-section">
      <h3 class="doc-title">Attributes</h3>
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
            <tr v-for="row in switchPropsData" :key="row.prop">
              <td class="prop-name">{{ row.prop }}</td>
              <td>{{ row.desc }}</td>
              <td class="prop-type">{{ row.type }}</td>
              <td class="prop-default">{{ row.default }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Events 表格 -->
    <div class="doc-section">
      <h3 class="doc-title">Events</h3>
      <div class="doc-table-wrapper">
        <table class="doc-table">
          <thead>
            <tr>
              <th>事件名</th>
              <th>说明</th>
              <th>回调参数</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in switchEventsData" :key="row.event">
              <td class="prop-name">{{ row.event }}</td>
              <td>{{ row.desc }}</td>
              <td class="prop-type">{{ row.params }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.switch-demo-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.switch-value {
  font-size: 13px;
  color: #6b7280;
  min-width: 120px;
}
</style>
