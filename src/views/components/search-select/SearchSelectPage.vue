<script setup lang="ts">
import { ref } from 'vue'
import AuroraSearchSelect from '@/components/aurora-plus/search-select/AuroraSearchSelect.vue'
import {
  searchSelectSourceCodes,
  highlightVueCode as highlightSearchSelectCode,
} from '@/components/aurora-plus/search-select/source-codes'
import type { SelectedOption, SearchOption } from '@/components/aurora-plus/search-select/types'

// 源代码显示控制
const showSource = ref<Record<string, boolean>>({})

function toggleSource(key: string) {
  showSource.value[key] = !showSource.value[key]
}

// ===== SearchSelect 组件数据 =====
const searchSelectIntro = {
  title: 'SearchSelect 搜索选择器',
  description:
    'AuroraSearchSelect 是一个支持触发字符搜索和自动搜索的选择器组件，适用于多条件组合搜索场景。支持标签展示、键盘导航和下拉定位。',
  usage: [
    '多字段组合查询（如：名称@xxx、代码@xxx）',
    '智能搜索场景（输入即搜索）',
    '标签式条件筛选器',
    '高级查询构建器',
  ],
  features: [
    '触发字符模式：输入 @ 等字符触发下拉选择搜索字段',
    '自动搜索模式：输入任意内容即触发搜索',
    '支持标签展示已选条件，自动折叠超出内容',
    '支持键盘上下导航和回车选择',
    '支持下拉框跟随光标定位',
    '支持默认搜索字段，未选择时自动使用',
  ],
}

const searchSelectValue = ref<SelectedOption[]>([])
const searchSelectAutoValue = ref<SelectedOption[]>([])
const searchSelectDefaultValue = ref<SelectedOption[]>([])
const searchSelectDisabledValue = ref<SelectedOption[]>([
  { value: 'name', label: '名称: 测试', searchField: '名称', searchContent: '测试' },
])

const searchFieldOptions: SearchOption[] = [
  { value: 'name', label: '名称' },
  { value: 'code', label: '代码' },
  { value: 'type', label: '类型' },
  { value: 'status', label: '状态' },
  { value: 'date', label: '日期' },
]

const autoSearchOptions: SearchOption[] = [
  { value: 'beijing', label: '北京' },
  { value: 'shanghai', label: '上海' },
  { value: 'guangzhou', label: '广州' },
  { value: 'shenzhen', label: '深圳' },
  { value: 'hangzhou', label: '杭州' },
]

const defaultSearchField: SearchOption = { value: 'keyword', label: '关键词' }

const searchSelectPropsData = [
  {
    prop: 'modelValue',
    desc: '当前选中的值（支持 v-model）',
    type: 'SelectedOption[]',
    default: '[]',
  },
  { prop: 'options', desc: '搜索字段选项列表', type: 'SearchOption[]', default: '[]' },
  { prop: 'disabled', desc: '是否禁用', type: 'boolean', default: 'false' },
  { prop: 'placeholder', desc: '占位符文本', type: 'string', default: "'请输入搜索内容...'" },
  {
    prop: 'triggerChar',
    desc: '触发搜索的字符（仅 trigger 模式）',
    type: 'string',
    default: "'@'",
  },
  {
    prop: 'searchFields',
    desc: '可搜索的字段列表',
    type: 'string[]',
    default: "['name', 'label', 'value']",
  },
  {
    prop: 'defaultField',
    desc: '默认搜索字段，未选中任何项时生效',
    type: 'SearchOption',
    default: '-',
  },
  { prop: 'maxSelected', desc: '最大选择数量', type: 'number', default: 'Infinity' },
  { prop: 'dropdownMinWidth', desc: '下拉框最小宽度', type: 'number | string', default: '200' },
  {
    prop: 'maxContentWidth',
    desc: '搜索内容最大显示宽度',
    type: 'number | string',
    default: '150',
  },
  {
    prop: 'mode',
    desc: '搜索模式：trigger / auto',
    type: "'trigger' | 'auto'",
    default: "'trigger'",
  },
  { prop: 'className', desc: '自定义类名', type: 'string', default: "''" },
]

const searchSelectEventsData = [
  {
    event: 'update:modelValue',
    desc: '值更新事件（v-model）',
    params: '(value: SelectedOption[])',
  },
  { event: 'change', desc: '选择选项时触发', params: '(value: SelectedOption[])' },
  { event: 'search', desc: '搜索事件', params: '(query: string)' },
]
</script>

<template>
  <div>
    <!-- 组件介绍 -->
    <div class="intro-section">
      <p class="intro-desc">{{ searchSelectIntro.description }}</p>
      <div class="intro-grid">
        <div class="intro-block">
          <h4>使用场景</h4>
          <ul>
            <li v-for="(item, i) in searchSelectIntro.usage" :key="i">{{ item }}</li>
          </ul>
        </div>
        <div class="intro-block">
          <h4>功能特性</h4>
          <ul>
            <li v-for="(item, i) in searchSelectIntro.features" :key="i">{{ item }}</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 触发字符模式 -->
    <div class="demo-block">
      <h3>触发字符模式</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraSearchSelect
            v-model="searchSelectValue"
            :options="searchFieldOptions"
            mode="trigger"
            trigger-char="@"
            placeholder="输入 @ 触发搜索..."
            style="width: 360px"
          />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('ssTrigger')">
            {{ showSource.ssTrigger ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.ssTrigger"
          class="source-code"
          v-html="highlightSearchSelectCode(searchSelectSourceCodes.trigger)"
        ></pre>
      </div>
    </div>

    <!-- 自动搜索模式 -->
    <div class="demo-block">
      <h3>自动搜索模式</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraSearchSelect
            v-model="searchSelectAutoValue"
            :options="autoSearchOptions"
            mode="auto"
            placeholder="输入关键词自动搜索..."
            style="width: 360px"
          />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('ssAuto')">
            {{ showSource.ssAuto ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.ssAuto"
          class="source-code"
          v-html="highlightSearchSelectCode(searchSelectSourceCodes.auto)"
        ></pre>
      </div>
    </div>

    <!-- 默认搜索字段 -->
    <div class="demo-block">
      <h3>默认搜索字段</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraSearchSelect
            v-model="searchSelectDefaultValue"
            :options="searchFieldOptions"
            :default-field="defaultSearchField"
            placeholder="未选择字段时默认搜索关键词..."
            style="width: 360px"
          />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('ssDefault')">
            {{ showSource.ssDefault ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.ssDefault"
          class="source-code"
          v-html="highlightSearchSelectCode(searchSelectSourceCodes.defaultField)"
        ></pre>
      </div>
    </div>

    <!-- 禁用状态 -->
    <div class="demo-block">
      <h3>禁用状态</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraSearchSelect
            v-model="searchSelectDisabledValue"
            :options="searchFieldOptions"
            disabled
            placeholder="禁用状态"
            style="width: 360px"
          />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('ssDisabled')">
            {{ showSource.ssDisabled ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.ssDisabled"
          class="source-code"
          v-html="highlightSearchSelectCode(searchSelectSourceCodes.disabled)"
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
            <tr v-for="row in searchSelectPropsData" :key="row.prop">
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
            <tr v-for="row in searchSelectEventsData" :key="row.event">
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
