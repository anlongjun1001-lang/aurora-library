<script setup lang="ts">
import { ref } from 'vue'
import { AuroraDateRangePicker } from '@/components/aurora-plus/date-range-picker'
import type { DateRangeValue } from '@/components/aurora-plus/date-range-picker'
import {
  dateRangePickerSourceCodes,
  highlightVueCode as highlightDateRangePickerCode,
} from '@/components/aurora-plus/date-range-picker/source-codes'

// 源代码显示控制
const showSource = ref<Record<string, boolean>>({})

function toggleSource(key: string) {
  showSource.value[key] = !showSource.value[key]
}

// 演示数据
const basicValue = ref<DateRangeValue>({ start: null, end: null })
const singleValue = ref<DateRangeValue>({ start: null, end: null })
const presetValue = ref<DateRangeValue>({
  start: '2024-01-01 00:00:00',
  end: '2024-01-31 23:59:59',
})

// ===== DateRangePicker 组件数据 =====
const dateRangePickerIntro = {
  title: 'DateRangePicker 日期范围选择器',
  description:
    'AuroraDateRangePicker 是 Aurora Plus 组件库的日期范围选择器组件，支持日期和时间选择，可用于筛选条件、表单输入等场景。基于 Reka UI Calendar 组件构建。',
  usage: [
    '表格筛选条件的日期范围选择',
    '表单中的日期范围输入',
    '数据查询的时间范围条件',
    '报表统计的时间区间选择',
  ],
  features: [
    '支持范围选择和单时间选择两种模式',
    '支持日期和时间选择（时、分、秒）',
    '支持自定义日期格式',
    '支持开始时间和结束时间分别设置',
    '支持清空和确认操作',
    '基于 Reka UI Calendar，无障碍支持',
  ],
}

const dateRangePickerPropsData = [
  {
    prop: 'mode',
    desc: '选择模式：range=范围选择（默认），single=单时间选择',
    type: "'range' | 'single'",
    default: "'range'",
  },
  {
    prop: 'value',
    desc: '当前值',
    type: 'DateRangeValue',
    default: '{ start: null, end: null }',
  },
  {
    prop: 'placeholder',
    desc: '占位符文本（range 模式传 [开始, 结束]，single 模式传字符串）',
    type: '[string, string] | string',
    default: "['选择开始时间', '选择结束时间']",
  },
  {
    prop: 'dateFormat',
    desc: '日期格式，支持 YYYY-MM-DD HH:mm:ss 或 YYYY-MM-DD HH:mm',
    type: 'string',
    default: "'YYYY-MM-DD HH:mm:ss'",
  },
]

const dateRangePickerEventsData = [
  {
    event: 'change',
    desc: '日期范围变化时触发',
    params: '(value: DateRangeValue)',
  },
]

const dateRangePickerTypesData = [
  {
    name: 'DateRangeValue',
    desc: '日期范围值类型',
    type: '{ start: string | null; end: string | null }',
  },
]
</script>

<template>
  <div>
    <!-- 组件介绍 -->
    <div class="intro-section">
      <p class="intro-desc">{{ dateRangePickerIntro.description }}</p>
      <div class="intro-grid">
        <div class="intro-block">
          <h4>使用场景</h4>
          <ul>
            <li v-for="(item, i) in dateRangePickerIntro.usage" :key="i">{{ item }}</li>
          </ul>
        </div>
        <div class="intro-block">
          <h4>功能特性</h4>
          <ul>
            <li v-for="(item, i) in dateRangePickerIntro.features" :key="i">{{ item }}</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 基础用法 -->
    <div class="demo-block">
      <h3>基础用法</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraDateRangePicker :value="basicValue" @change="basicValue = $event" />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('basic')">
            {{ showSource.basic ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.basic"
          class="source-code"
          v-html="highlightDateRangePickerCode(dateRangePickerSourceCodes.basic)"
        ></pre>
      </div>
    </div>

    <!-- 单时间选择 -->
    <div class="demo-block">
      <h3>单时间选择</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraDateRangePicker
            mode="single"
            :value="singleValue"
            placeholder="请选择时间"
            @change="singleValue = $event"
          />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('single')">
            {{ showSource.single ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.single"
          class="source-code"
          v-html="highlightDateRangePickerCode(dateRangePickerSourceCodes.single)"
        ></pre>
      </div>
    </div>

    <!-- 预设值 -->
    <div class="demo-block">
      <h3>预设值</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraDateRangePicker :value="presetValue" @change="presetValue = $event" />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('withValue')">
            {{ showSource.withValue ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.withValue"
          class="source-code"
          v-html="highlightDateRangePickerCode(dateRangePickerSourceCodes.withValue)"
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
            <tr v-for="row in dateRangePickerPropsData" :key="row.prop">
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
            <tr v-for="row in dateRangePickerEventsData" :key="row.event">
              <td class="prop-name">{{ row.event }}</td>
              <td>{{ row.desc }}</td>
              <td class="prop-type">{{ row.params }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Types 表格 -->
    <div class="doc-section">
      <h3 class="doc-title">Types</h3>
      <div class="doc-table-wrapper">
        <table class="doc-table">
          <thead>
            <tr>
              <th>类型名</th>
              <th>说明</th>
              <th>定义</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in dateRangePickerTypesData" :key="row.name">
              <td class="prop-name">{{ row.name }}</td>
              <td>{{ row.desc }}</td>
              <td class="prop-type">{{ row.type }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
