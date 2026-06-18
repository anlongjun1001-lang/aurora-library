<script setup lang="ts">
import { ref } from 'vue'
import AuroraButton from '@/components/aurora-plus/button/AuroraButton.vue'
import {
  buttonSourceCodes,
  highlightVueCode as highlightButtonCode,
} from '@/components/aurora-plus/button/source-codes'

// 源代码显示控制
const showSource = ref<Record<string, boolean>>({})

function toggleSource(key: string) {
  showSource.value[key] = !showSource.value[key]
}

const loading = ref(true)
const types = ['default', 'primary', 'success', 'info', 'warning', 'danger'] as const

// ===== Button 组件数据 =====
const buttonIntro = {
  title: 'Button 按钮',
  description:
    'AuroraButton 是 Aurora Plus 组件库的基础按钮组件，用于触发操作或导航。支持多种类型、尺寸、状态和样式变体，可通过主题切换动态改变配色。',
  usage: [
    '表单提交、数据确认等主操作场景',
    '列表项的编辑、删除等辅助操作',
    '页面导航、链接跳转',
    '工具栏、操作按钮组',
  ],
  features: [
    '6 种预设类型：default、primary、success、info、warning、danger',
    '支持朴素、文字、图标等多种样式',
    '支持加载状态和禁用状态',
    '三种尺寸：large、default、small',
    'CSS 变量驱动，支持主题动态切换',
    '支持前后图标：prefix-icon / suffix-icon，兼容 FontIcon 和多色图片',
  ],
}

const buttonPropsData = [
  {
    prop: 'type',
    desc: '按钮类型，决定颜色主题',
    type: "'default' | 'primary' | 'success' | 'info' | 'warning' | 'danger'",
    default: "'default'",
  },
  { prop: 'size', desc: '按钮尺寸', type: "'large' | 'default' | 'small'", default: "'default'" },
  { prop: 'plain', desc: '是否为朴素按钮', type: 'boolean', default: 'false' },
  {
    prop: 'circle',
    desc: '是否为图标按钮（圆角矩形虚线边框样式）',
    type: 'boolean',
    default: 'false',
  },
  { prop: 'text', desc: '是否为文字按钮', type: 'boolean', default: 'false' },
  { prop: 'disabled', desc: '是否禁用', type: 'boolean', default: 'false' },
  { prop: 'loading', desc: '是否显示加载状态', type: 'boolean', default: 'false' },
  {
    prop: 'nativeType',
    desc: '原生 button 的 type 属性',
    type: "'button' | 'submit' | 'reset'",
    default: "'button'",
  },
  {
    prop: 'prefixIcon',
    desc: '前缀图标 - 纯色传 iconfont 类名，多色传图片路径',
    type: 'string',
    default: '-',
  },
  {
    prop: 'suffixIcon',
    desc: '后缀图标 - 纯色传 iconfont 类名，多色传图片路径',
    type: 'string',
    default: '-',
  },
  {
    prop: 'iconType',
    desc: '图标类型：font=FontIcon, img=图片',
    type: "'font' | 'img'",
    default: "'font'",
  },
]

const buttonEventsData = [{ event: 'click', desc: '点击按钮时触发', params: '(event: MouseEvent)' }]
</script>

<template>
  <div>
    <!-- 组件介绍 -->
    <div class="intro-section">
      <p class="intro-desc">{{ buttonIntro.description }}</p>
      <div class="intro-grid">
        <div class="intro-block">
          <h4>使用场景</h4>
          <ul>
            <li v-for="(item, i) in buttonIntro.usage" :key="i">{{ item }}</li>
          </ul>
        </div>
        <div class="intro-block">
          <h4>功能特性</h4>
          <ul>
            <li v-for="(item, i) in buttonIntro.features" :key="i">{{ item }}</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 基础用法 -->
    <div class="demo-block">
      <h3>基础用法</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraButton v-for="t in types" :key="t" :type="t">
            {{ t.charAt(0).toUpperCase() + t.slice(1) }}
          </AuroraButton>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('basic')">
            {{ showSource.basic ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.basic"
          class="source-code"
          v-html="highlightButtonCode(buttonSourceCodes.basic)"
        ></pre>
      </div>
    </div>

    <!-- 朴素按钮 -->
    <div class="demo-block">
      <h3>朴素按钮</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraButton v-for="t in types" :key="t" :type="t" plain>
            {{ t.charAt(0).toUpperCase() + t.slice(1) }}
          </AuroraButton>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('plain')">
            {{ showSource.plain ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.plain"
          class="source-code"
          v-html="highlightButtonCode(buttonSourceCodes.plain)"
        ></pre>
      </div>
    </div>

    <!-- 前后图标 -->
    <div class="demo-block">
      <h3>前后图标</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraButton prefix-icon="icon-search" icon-type="font" type="primary"
            >搜索</AuroraButton
          >
          <AuroraButton suffix-icon="icon-arrow-right" icon-type="font" type="success"
            >下一步</AuroraButton
          >
          <AuroraButton
            prefix-icon="icon-search"
            suffix-icon="icon-arrow-right"
            icon-type="font"
            type="warning"
            >前后图标</AuroraButton
          >
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('icon')">
            {{ showSource.icon ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.icon"
          class="source-code"
          v-html="highlightButtonCode(buttonSourceCodes.icon)"
        ></pre>
      </div>
    </div>

    <!-- 图标按钮 -->
    <div class="demo-block">
      <h3>图标按钮</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraButton circle prefix-icon="icon-search" icon-type="font" />
          <AuroraButton circle prefix-icon="icon-edit" icon-type="font" type="primary" />
          <AuroraButton circle prefix-icon="icon-check" icon-type="font" type="success" />
          <AuroraButton circle prefix-icon="icon-message" icon-type="font" type="info" />
          <AuroraButton circle prefix-icon="icon-ongoing" icon-type="font" type="warning" />
          <AuroraButton circle prefix-icon="icon-close" icon-type="font" type="danger" />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('circle')">
            {{ showSource.circle ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.circle"
          class="source-code"
          v-html="highlightButtonCode(buttonSourceCodes.circle)"
        ></pre>
      </div>
    </div>

    <!-- 禁用状态 -->
    <div class="demo-block">
      <h3>禁用状态</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraButton disabled>Default</AuroraButton>
          <AuroraButton type="primary" disabled>Primary</AuroraButton>
          <AuroraButton type="success" disabled>Success</AuroraButton>
          <AuroraButton type="primary" plain disabled>Plain</AuroraButton>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('disabled')">
            {{ showSource.disabled ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.disabled"
          class="source-code"
          v-html="highlightButtonCode(buttonSourceCodes.disabled)"
        ></pre>
      </div>
    </div>

    <!-- 文字按钮 -->
    <div class="demo-block">
      <h3>文字按钮</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraButton v-for="t in types" :key="t" :type="t" text>
            {{ t.charAt(0).toUpperCase() + t.slice(1) }}
          </AuroraButton>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('text')">
            {{ showSource.text ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.text"
          class="source-code"
          v-html="highlightButtonCode(buttonSourceCodes.text)"
        ></pre>
      </div>
    </div>

    <!-- 加载状态 -->
    <div class="demo-block">
      <h3>加载状态</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraButton type="primary" loading>Loading</AuroraButton>
          <AuroraButton type="primary" :loading="loading" @click="loading = !loading">
            {{ loading ? 'Loading' : 'Click Me' }}
          </AuroraButton>
          <AuroraButton type="success" loading>Loading</AuroraButton>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('loading')">
            {{ showSource.loading ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.loading"
          class="source-code"
          v-html="highlightButtonCode(buttonSourceCodes.loading)"
        ></pre>
      </div>
    </div>

    <!-- 尺寸 -->
    <div class="demo-block">
      <h3>不同尺寸</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraButton size="large" type="primary">Large</AuroraButton>
          <AuroraButton type="primary">Default</AuroraButton>
          <AuroraButton size="small" type="primary">Small</AuroraButton>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('size')">
            {{ showSource.size ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.size"
          class="source-code"
          v-html="highlightButtonCode(buttonSourceCodes.size)"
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
            <tr v-for="row in buttonPropsData" :key="row.prop">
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
            <tr v-for="row in buttonEventsData" :key="row.event">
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
