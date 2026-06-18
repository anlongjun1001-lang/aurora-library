<script setup lang="ts">
import { ref } from 'vue'
import AuroraSegmented from '@/components/aurora-plus/segmented/AuroraSegmented.vue'
import {
  segmentedSourceCodes,
  highlightVueCode as highlightSegmentedCode,
} from '@/components/aurora-plus/segmented/source-codes'

const showSource = ref<Record<string, boolean>>({})

function toggleSource(key: string) {
  showSource.value[key] = !showSource.value[key]
}

const value1 = ref('quote')
const value2 = ref('quote')
const value3 = ref('buy')

const options1 = [
  { label: '行情模式', value: 'quote' },
  { label: '最优模式', value: 'best' },
  { label: '意向模式', value: 'intent' },
  { label: '持仓模式', value: 'position' },
]

const options2 = [
  { label: '行情模式', value: 'quote' },
  { label: '最优模式', value: 'best', disabled: true },
  { label: '意向模式', value: 'intent' },
  { label: '持仓模式', value: 'position' },
]

const options3 = [
  { label: '买入', value: 'buy' },
  { label: '卖出', value: 'sell' },
]

const segmentedIntro = {
  title: 'Segmented 分段控制器',
  description:
    'AuroraSegmented 是 Aurora Plus 组件库的分段控制器组件，用于在多个互斥的选项中进行切换。整体为横向圆角长条容器，选中项以蓝色背景高亮显示，未选中项为白色背景深灰文字，视觉上清晰直观。',
  usage: [
    '行情/交易模式切换',
    '视图类型切换（列表/卡片/表格）',
    '时间范围选择（日/周/月/年）',
    '买卖方向选择',
  ],
  features: [
    '支持 v-model 双向绑定',
    '选中项蓝色背景 + 白色文字高亮',
    '未选中项白色背景 + 深灰文字',
    '选项之间以细竖分隔线区分',
    '支持禁用个别选项',
    '第一个选项左侧圆角，最后一个选项右侧圆角',
    '所有颜色从项目颜色库动态获取',
    '支持主题切换',
  ],
}

const segmentedPropsData = [
  {
    prop: 'modelValue',
    desc: '当前选中的值（支持 v-model）',
    type: 'string | number',
    default: "''",
  },
  {
    prop: 'options',
    desc: '选项列表',
    type: 'SegmentedOption[]',
    default: '[]',
  },
  {
    prop: 'disabled',
    desc: '是否整体禁用',
    type: 'boolean',
    default: 'false',
  },
  {
    prop: 'className',
    desc: '自定义类名',
    type: 'string',
    default: "''",
  },
]

const segmentedEventsData = [
  {
    event: 'update:modelValue',
    desc: '值更新事件（v-model）',
    params: '(value: string | number)',
  },
  {
    event: 'change',
    desc: '选择选项时触发',
    params: '(option: SegmentedOption)',
  },
]
</script>

<template>
  <div>
    <!-- 组件介绍 -->
    <div class="intro-section">
      <p class="intro-desc">{{ segmentedIntro.description }}</p>
      <div class="intro-grid">
        <div class="intro-block">
          <h4>使用场景</h4>
          <ul>
            <li v-for="(item, i) in segmentedIntro.usage" :key="i">{{ item }}</li>
          </ul>
        </div>
        <div class="intro-block">
          <h4>功能特性</h4>
          <ul>
            <li v-for="(item, i) in segmentedIntro.features" :key="i">{{ item }}</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 基础用法 -->
    <div class="demo-block">
      <h3>基础用法（四选项）</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraSegmented v-model="value1" :options="options1" />
          <span class="demo-value">选中: {{ value1 }}</span>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('basic')">
            {{ showSource.basic ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.basic"
          class="source-code"
          v-html="highlightSegmentedCode(segmentedSourceCodes.basic)"
        ></pre>
      </div>
    </div>

    <!-- 禁用选项 -->
    <div class="demo-block">
      <h3>禁用选项</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraSegmented v-model="value2" :options="options2" />
          <span class="demo-value">选中: {{ value2 }}</span>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('disabled')">
            {{ showSource.disabled ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.disabled"
          class="source-code"
          v-html="highlightSegmentedCode(segmentedSourceCodes.disabled)"
        ></pre>
      </div>
    </div>

    <!-- 两选项 -->
    <div class="demo-block">
      <h3>两选项</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraSegmented v-model="value3" :options="options3" />
          <span class="demo-value">选中: {{ value3 }}</span>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('size')">
            {{ showSource.size ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.size"
          class="source-code"
          v-html="highlightSegmentedCode(segmentedSourceCodes.size)"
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
            <tr v-for="row in segmentedPropsData" :key="row.prop">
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
            <tr v-for="row in segmentedEventsData" :key="row.event">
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
.demo-value {
  font-size: 13px;
  color: #6b7280;
  margin-left: 12px;
}
</style>
