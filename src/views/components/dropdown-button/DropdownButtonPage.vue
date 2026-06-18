<script setup lang="ts">
import { ref } from 'vue'
import AuroraDropdownButton from '@/components/aurora-plus/dropdown-button/AuroraDropdownButton.vue'
import {
  dropdownButtonSourceCodes,
  highlightVueCode as highlightDropdownButtonCode,
} from '@/components/aurora-plus/dropdown-button/source-codes'

// 源代码显示控制
const showSource = ref<Record<string, boolean>>({})

function toggleSource(key: string) {
  showSource.value[key] = !showSource.value[key]
}

// ===== 演示数据 =====
const basicValue = ref('')
const primaryValue = ref('')
const iconValue = ref('')
const tooltipValue = ref('')
const customValue = ref('')
const sizeValue = ref('')

const options = [
  { label: '指令列表', value: 'order' },
  { label: '询价反馈列表', value: 'inquiry' },
  { label: '对话报价清单', value: 'dialogue' },
]

const tooltipOptions = [
  { label: '指令列表', value: 'order', tooltip: '取自恒生O32中经理已下单的指令' },
  { label: '询价反馈列表', value: 'inquiry', tooltip: '查看所有询价反馈记录' },
  { label: '对话报价清单', value: 'dialogue', tooltip: '查看对话报价详情清单' },
]

const intentOptions = [
  { label: '下达意向', value: 'intent' },
  { label: '意向列表', value: 'list' },
  { label: '规则配置', value: 'config' },
]

// ===== DropdownButton 组件数据 =====
const dropdownButtonIntro = {
  title: 'DropdownButton 下拉按钮',
  description:
    'AuroraDropdownButton 是一个下拉切换按钮组件，点击后弹出选项列表，支持选中高亮、勾选图标、选项提示等丰富功能。按钮支持多种样式和图标配置。',
  usage: ['视图/列表切换场景', '功能模块快速切换', '操作类型选择', '配置项切换'],
  features: [
    '支持 v-model 双向绑定',
    '支持 6 种按钮类型：default、primary、success、info、warning、danger',
    '支持朴素按钮样式',
    '支持前缀图标和自定义触发图标',
    '选项支持鼠标移入 tooltip 提示',
    '选中项支持高亮 + 勾选图标',
    '支持禁用状态和禁用选项',
    '支持三种尺寸：large、default、small',
    '支持自定义选项内容（slot）',
  ],
}

const dropdownButtonPropsData = [
  {
    prop: 'modelValue',
    desc: '当前选中的值（支持 v-model）',
    type: 'string | number',
    default: "''",
  },
  {
    prop: 'options',
    desc: '选项列表',
    type: 'DropdownOption[]',
    default: '[]',
  },
  {
    prop: 'placeholder',
    desc: '按钮默认文字',
    type: 'string',
    default: "'请选择'",
  },
  {
    prop: 'type',
    desc: '按钮类型',
    type: "'default' | 'primary' | 'success' | 'info' | 'warning' | 'danger'",
    default: "'default'",
  },
  {
    prop: 'size',
    desc: '按钮尺寸',
    type: "'large' | 'default' | 'small'",
    default: "'default'",
  },
  {
    prop: 'plain',
    desc: '是否为朴素按钮',
    type: 'boolean',
    default: 'false',
  },
  {
    prop: 'disabled',
    desc: '是否禁用',
    type: 'boolean',
    default: 'false',
  },
  {
    prop: 'prefixIcon',
    desc: '前缀图标 - 纯色传 iconfont 类名，多色传图片路径',
    type: 'string',
    default: '-',
  },
  {
    prop: 'iconType',
    desc: '图标类型：font=FontIcon, img=图片',
    type: "'font' | 'img'",
    default: "'font'",
  },
  {
    prop: 'triggerIcon',
    desc: '自定义触发图标，不传则使用默认下拉箭头',
    type: 'string',
    default: '-',
  },
  {
    prop: 'dropdownWidth',
    desc: '下拉菜单宽度',
    type: 'number | string',
    default: '按钮宽度',
  },
  {
    prop: 'dropdownMaxHeight',
    desc: '下拉菜单最大高度（像素）',
    type: 'number',
    default: '240',
  },
  {
    prop: 'showCheckmark',
    desc: '是否显示勾选图标',
    type: 'boolean',
    default: 'true',
  },
  {
    prop: 'highlightSelected',
    desc: '是否高亮选中项',
    type: 'boolean',
    default: 'true',
  },
  {
    prop: 'showTooltip',
    desc: '选项是否显示 tooltip',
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

const dropdownButtonEventsData = [
  {
    event: 'update:modelValue',
    desc: '值更新事件（v-model）',
    params: '(value: string | number)',
  },
  {
    event: 'change',
    desc: '选择选项时触发',
    params: '(option: DropdownOption)',
  },
  {
    event: 'visibleChange',
    desc: '下拉菜单显示/隐藏时触发',
    params: '(visible: boolean)',
  },
]

const dropdownButtonSlotsData = [
  {
    slot: 'option',
    desc: '自定义选项内容',
    params: '{ option: DropdownOption, selected: boolean }',
  },
]
</script>

<template>
  <div>
    <!-- 组件介绍 -->
    <div class="intro-section">
      <p class="intro-desc">{{ dropdownButtonIntro.description }}</p>
      <div class="intro-grid">
        <div class="intro-block">
          <h4>使用场景</h4>
          <ul>
            <li v-for="(item, i) in dropdownButtonIntro.usage" :key="i">{{ item }}</li>
          </ul>
        </div>
        <div class="intro-block">
          <h4>功能特性</h4>
          <ul>
            <li v-for="(item, i) in dropdownButtonIntro.features" :key="i">{{ item }}</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 基础用法 -->
    <div class="demo-block">
      <h3>基础用法</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraDropdownButton v-model="basicValue" :options="options" placeholder="切换列表" />
          <span class="demo-value">选中: {{ basicValue || '无' }}</span>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('basic')">
            {{ showSource.basic ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.basic"
          class="source-code"
          v-html="highlightDropdownButtonCode(dropdownButtonSourceCodes.basic)"
        ></pre>
      </div>
    </div>

    <!-- 主题色 -->
    <div class="demo-block">
      <h3>主题色</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraDropdownButton
            v-model="primaryValue"
            :options="options"
            type="primary"
            placeholder="切换列表"
          />
          <span class="demo-value">选中: {{ primaryValue || '无' }}</span>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('primary')">
            {{ showSource.primary ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.primary"
          class="source-code"
          v-html="highlightDropdownButtonCode(dropdownButtonSourceCodes.primary)"
        ></pre>
      </div>
    </div>

    <!-- 带图标 -->
    <div class="demo-block">
      <h3>带图标</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraDropdownButton
            v-model="iconValue"
            :options="intentOptions"
            type="primary"
            prefix-icon="icon-add"
            icon-type="font"
            placeholder="下达意向"
          />
          <span class="demo-value">选中: {{ iconValue || '无' }}</span>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('withIcon')">
            {{ showSource.withIcon ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.withIcon"
          class="source-code"
          v-html="highlightDropdownButtonCode(dropdownButtonSourceCodes.withIcon)"
        ></pre>
      </div>
    </div>

    <!-- 选项提示 -->
    <div class="demo-block">
      <h3>选项提示（Tooltip）</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraDropdownButton
            v-model="tooltipValue"
            :options="tooltipOptions"
            type="primary"
            placeholder="切换列表"
            :show-tooltip="true"
          />
          <span class="demo-value">选中: {{ tooltipValue || '无' }}</span>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('tooltip')">
            {{ showSource.tooltip ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.tooltip"
          class="source-code"
          v-html="highlightDropdownButtonCode(dropdownButtonSourceCodes.tooltip)"
        ></pre>
      </div>
    </div>

    <!-- 自定义样式 -->
    <div class="demo-block">
      <h3>自定义样式组合</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraDropdownButton
            v-model="customValue"
            :options="intentOptions"
            type="primary"
            prefix-icon="icon-add"
            icon-type="font"
            placeholder="下达意向"
          />
          <AuroraDropdownButton
            v-model="customValue"
            :options="intentOptions"
            prefix-icon="icon-edit"
            icon-type="font"
            placeholder="意向列表"
          />
          <AuroraDropdownButton
            v-model="customValue"
            :options="intentOptions"
            type="success"
            prefix-icon="icon-check"
            icon-type="font"
            placeholder="规则配置"
          />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('customStyle')">
            {{ showSource.customStyle ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.customStyle"
          class="source-code"
          v-html="highlightDropdownButtonCode(dropdownButtonSourceCodes.customStyle)"
        ></pre>
      </div>
    </div>

    <!-- 不同尺寸 -->
    <div class="demo-block">
      <h3>不同尺寸</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraDropdownButton
            v-model="sizeValue"
            :options="options"
            size="large"
            type="primary"
            placeholder="大尺寸"
          />
          <AuroraDropdownButton
            v-model="sizeValue"
            type="primary"
            :options="options"
            placeholder="默认尺寸"
          />
          <AuroraDropdownButton
            v-model="sizeValue"
            :options="options"
            size="small"
            type="primary"
            placeholder="小尺寸"
          />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('size')">
            {{ showSource.size ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.size"
          class="source-code"
          v-html="highlightDropdownButtonCode(dropdownButtonSourceCodes.size)"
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
            <tr v-for="row in dropdownButtonPropsData" :key="row.prop">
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
            <tr v-for="row in dropdownButtonEventsData" :key="row.event">
              <td class="prop-name">{{ row.event }}</td>
              <td>{{ row.desc }}</td>
              <td class="prop-type">{{ row.params }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Slots 表格 -->
    <div class="doc-section">
      <h3 class="doc-title">Slots</h3>
      <div class="doc-table-wrapper">
        <table class="doc-table">
          <thead>
            <tr>
              <th>插槽名</th>
              <th>说明</th>
              <th>参数</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in dropdownButtonSlotsData" :key="row.slot">
              <td class="prop-name">{{ row.slot }}</td>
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
