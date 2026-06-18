<script setup lang="ts">
import { ref } from 'vue'
import { AuroraTooltip } from '@/components/aurora-plus/tooltip'
import {
  tooltipSourceCodes,
  highlightVueCode as highlightTooltipCode,
} from '@/components/aurora-plus/tooltip/source-codes'

// 源代码显示控制
const showSource = ref<Record<string, boolean>>({})

function toggleSource(key: string) {
  showSource.value[key] = !showSource.value[key]
}

// ===== Tooltip 组件数据 =====
const tooltipIntro = {
  title: 'Tooltip 文本提示',
  description:
    'AuroraTooltip 是 Aurora Plus 组件库的文本提示组件，基于 Reka UI Tooltip 封装。用于在鼠标悬停时展示额外的说明信息，支持自定义位置和显示延迟。',
  usage: [
    '按钮、图标的功能说明',
    '表格列头、表单标签的详细解释',
    '数据项的补充描述',
    '操作按钮的快捷提示',
  ],
  features: [
    '基于 Reka UI Tooltip，无障碍支持',
    '支持 4 个方向：top、right、bottom、left',
    '支持显示延迟配置',
    '支持禁用状态',
    '黑色半透明背景，自动箭头指向',
    '平滑的显示/隐藏动画',
  ],
}

const tooltipPropsData = [
  {
    prop: 'content',
    desc: '提示文本内容',
    type: 'string',
    default: "''",
  },
  {
    prop: 'side',
    desc: '提示框位置',
    type: "'top' | 'right' | 'bottom' | 'left'",
    default: "'top'",
  },
  {
    prop: 'delay',
    desc: '显示延迟（毫秒）',
    type: 'number',
    default: '0',
  },
  {
    prop: 'disabled',
    desc: '是否禁用提示',
    type: 'boolean',
    default: 'false',
  },
]
</script>

<template>
  <div>
    <!-- 组件介绍 -->
    <div class="intro-section">
      <p class="intro-desc">{{ tooltipIntro.description }}</p>
      <div class="intro-grid">
        <div class="intro-block">
          <h4>使用场景</h4>
          <ul>
            <li v-for="(item, i) in tooltipIntro.usage" :key="i">{{ item }}</li>
          </ul>
        </div>
        <div class="intro-block">
          <h4>功能特性</h4>
          <ul>
            <li v-for="(item, i) in tooltipIntro.features" :key="i">{{ item }}</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 基础用法 -->
    <div class="demo-block">
      <h3>基础用法</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraTooltip content="这是提示文本">
            <button class="px-4 py-2 bg-primary text-white rounded">鼠标移上来</button>
          </AuroraTooltip>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('basic')">
            {{ showSource.basic ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.basic"
          class="source-code"
          v-html="highlightTooltipCode(tooltipSourceCodes.basic)"
        ></pre>
      </div>
    </div>

    <!-- 不同位置 -->
    <div class="demo-block">
      <h3>不同位置</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraTooltip content="上方提示" side="top">
            <button class="px-4 py-2 border rounded">Top</button>
          </AuroraTooltip>
          <AuroraTooltip content="右侧提示" side="right">
            <button class="px-4 py-2 border rounded">Right</button>
          </AuroraTooltip>
          <AuroraTooltip content="下方提示" side="bottom">
            <button class="px-4 py-2 border rounded">Bottom</button>
          </AuroraTooltip>
          <AuroraTooltip content="左侧提示" side="left">
            <button class="px-4 py-2 border rounded">Left</button>
          </AuroraTooltip>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('position')">
            {{ showSource.position ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.position"
          class="source-code"
          v-html="highlightTooltipCode(tooltipSourceCodes.position)"
        ></pre>
      </div>
    </div>

    <!-- 显示延迟 -->
    <div class="demo-block">
      <h3>显示延迟</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraTooltip content="延迟 500ms 显示" :delay="500">
            <button class="px-4 py-2 border rounded">延迟 500ms</button>
          </AuroraTooltip>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('delay')">
            {{ showSource.delay ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.delay"
          class="source-code"
          v-html="highlightTooltipCode(tooltipSourceCodes.delay)"
        ></pre>
      </div>
    </div>

    <!-- 禁用状态 -->
    <div class="demo-block">
      <h3>禁用状态</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraTooltip content="这个提示被禁用了" :disabled="true">
            <button class="px-4 py-2 border rounded opacity-50">禁用提示</button>
          </AuroraTooltip>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('disabled')">
            {{ showSource.disabled ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.disabled"
          class="source-code"
          v-html="highlightTooltipCode(tooltipSourceCodes.disabled)"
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
            <tr v-for="row in tooltipPropsData" :key="row.prop">
              <td class="prop-name">{{ row.prop }}</td>
              <td>{{ row.desc }}</td>
              <td class="prop-type">{{ row.type }}</td>
              <td class="prop-default">{{ row.default }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
