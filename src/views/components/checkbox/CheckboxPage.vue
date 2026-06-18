<script setup lang="ts">
import { ref, computed } from 'vue'
import { AuroraCheckbox, AuroraCheckboxGroup } from '@/components/aurora-plus/checkbox'
import {
  checkboxSourceCodes,
  highlightVueCode as highlightCheckboxCode,
} from '@/components/aurora-plus/checkbox/source-codes'

// 源代码显示控制
const showSource = ref<Record<string, boolean>>({})

function toggleSource(key: string) {
  showSource.value[key] = !showSource.value[key]
}

// ===== Checkbox 组件数据 =====
const checkboxIntro = {
  title: 'Checkbox 多选框',
  description:
    'AuroraCheckbox 是 Aurora Plus 组件库的多选框组件，提供原子组件 AuroraCheckbox 和组合组件 AuroraCheckboxGroup 两种使用方式。支持多选、半选状态、不同尺寸和排列方向，适用于表单多选、列表筛选等场景。',
  usage: [
    '表单中的多选字段（兴趣爱好、技能标签等）',
    '表格行的批量选择操作',
    '筛选条件的多选组合',
    '配置项的多选开关',
  ],
  features: [
    '支持 AuroraCheckbox 原子组件和 AuroraCheckboxGroup 组合组件',
    '支持多选值的数组绑定（v-model）',
    '支持半选状态（indeterminate）',
    '支持横向 / 纵向排列',
    '支持三种尺寸：sm、md、lg',
    '支持整组禁用和单项禁用',
    '原生 checkbox 语义，accessibility 友好',
  ],
}

// 示例数据
const basicValue = ref(['beijing', 'shanghai'])
const sizeValue1 = ref(['sm'])
const sizeValue2 = ref(['md'])
const sizeValue3 = ref(['lg'])
const disabledValue = ref(['beijing', 'guangzhou'])
const hDirValue = ref(['a'])
const vDirValue = ref(['a'])
const atomicValue1 = ref(false)
const atomicValue2 = ref(true)
const atomicValue3 = ref(false)

// 半选状态示例
const allOptions = [
  { label: '选项 A', value: 'a' },
  { label: '选项 B', value: 'b' },
  { label: '选项 C', value: 'c' },
]
const selected = ref(['a', 'b'])

const isAllChecked = computed(() => allOptions.every((opt) => selected.value.includes(opt.value)))

const isIndeterminate = computed(() => {
  const count = allOptions.filter((opt) => selected.value.includes(opt.value)).length
  return count > 0 && count < allOptions.length
})

const handleSelectAll = () => {
  if (isAllChecked.value) {
    selected.value = []
  } else {
    selected.value = allOptions.map((opt) => opt.value)
  }
}

const cityOptions = [
  { label: '北京', value: 'beijing' },
  { label: '上海', value: 'shanghai' },
  { label: '广州', value: 'guangzhou' },
  { label: '深圳', value: 'shenzhen' },
]

const sizeOptions = [
  { label: '小型', value: 'sm' },
  { label: '默认', value: 'md' },
  { label: '大型', value: 'lg' },
]

const disabledOptions = [
  { label: '北京', value: 'beijing' },
  { label: '上海', value: 'shanghai', disabled: true },
  { label: '广州', value: 'guangzhou' },
]

const dirOptions = [
  { label: '选项 A', value: 'a' },
  { label: '选项 B', value: 'b' },
  { label: '选项 C', value: 'c' },
]

const checkboxPropsData = [
  {
    prop: 'modelValue',
    desc: '当前选中的值（支持 v-model）',
    type: 'boolean | (string | number)[]',
    default: 'undefined',
  },
  { prop: 'value', desc: '选项值', type: 'string | number', default: '-' },
  { prop: 'label', desc: '显示文本', type: 'string', default: "''" },
  { prop: 'disabled', desc: '是否禁用', type: 'boolean', default: 'false' },
  { prop: 'size', desc: '复选框尺寸', type: "'sm' | 'md' | 'lg'", default: "'md'" },
  { prop: 'indeterminate', desc: '是否半选状态', type: 'boolean', default: 'false' },
  { prop: 'customClass', desc: '自定义类名', type: 'string', default: "''" },
]

const checkboxGroupPropsData = [
  {
    prop: 'modelValue',
    desc: '当前选中的值数组（支持 v-model）',
    type: '(string | number)[]',
    default: '[]',
  },
  { prop: 'options', desc: '选项列表', type: 'CheckboxOption[]', default: '[]' },
  { prop: 'disabled', desc: '是否禁用整个复选组', type: 'boolean', default: 'false' },
  { prop: 'size', desc: '复选框尺寸', type: "'sm' | 'md' | 'lg'", default: "'md'" },
  {
    prop: 'direction',
    desc: '排列方向',
    type: "'horizontal' | 'vertical'",
    default: "'horizontal'",
  },
  { prop: 'customClass', desc: '自定义类名', type: 'string', default: "''" },
]

const checkboxEventsData = [
  {
    event: 'update:modelValue',
    desc: '值更新事件（v-model）',
    params: '(value: boolean | (string | number)[])',
  },
  {
    event: 'change',
    desc: '选中值变化时触发',
    params: '(value: boolean | (string | number)[])',
  },
]
</script>

<template>
  <div>
    <!-- 组件介绍 -->
    <div class="intro-section">
      <p class="intro-desc">{{ checkboxIntro.description }}</p>
      <div class="intro-grid">
        <div class="intro-block">
          <h4>使用场景</h4>
          <ul>
            <li v-for="(item, i) in checkboxIntro.usage" :key="i">{{ item }}</li>
          </ul>
        </div>
        <div class="intro-block">
          <h4>功能特性</h4>
          <ul>
            <li v-for="(item, i) in checkboxIntro.features" :key="i">{{ item }}</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 基础用法 -->
    <div class="demo-block">
      <h3>基础用法</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraCheckboxGroup v-model="basicValue" :options="cityOptions" />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('basic')">
            {{ showSource.basic ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.basic"
          class="source-code"
          v-html="highlightCheckboxCode(checkboxSourceCodes.basic)"
        ></pre>
      </div>
    </div>

    <!-- 不同尺寸 -->
    <div class="demo-block">
      <h3>不同尺寸</h3>
      <div class="demo-wrapper">
        <div class="demo-row flex-col items-start gap-4">
          <AuroraCheckboxGroup v-model="sizeValue1" :options="sizeOptions" size="sm" />
          <AuroraCheckboxGroup v-model="sizeValue2" :options="sizeOptions" size="md" />
          <AuroraCheckboxGroup v-model="sizeValue3" :options="sizeOptions" size="lg" />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('size')">
            {{ showSource.size ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.size"
          class="source-code"
          v-html="highlightCheckboxCode(checkboxSourceCodes.size)"
        ></pre>
      </div>
    </div>

    <!-- 禁用状态 -->
    <div class="demo-block">
      <h3>禁用状态</h3>
      <div class="demo-wrapper">
        <div class="demo-row flex-col items-start gap-4">
          <AuroraCheckboxGroup v-model="disabledValue" :options="disabledOptions" disabled />
          <span class="text-sm text-gray-500">整组禁用</span>
          <AuroraCheckboxGroup v-model="disabledValue" :options="disabledOptions" />
          <span class="text-sm text-gray-500">单项禁用（上海不可选）</span>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('disabled')">
            {{ showSource.disabled ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.disabled"
          class="source-code"
          v-html="highlightCheckboxCode(checkboxSourceCodes.disabled)"
        ></pre>
      </div>
    </div>

    <!-- 排列方向 -->
    <div class="demo-block">
      <h3>排列方向</h3>
      <div class="demo-wrapper">
        <div class="demo-row flex-col items-start gap-4">
          <AuroraCheckboxGroup v-model="hDirValue" :options="dirOptions" direction="horizontal" />
          <span class="text-sm text-gray-500">横向排列</span>
          <AuroraCheckboxGroup v-model="vDirValue" :options="dirOptions" direction="vertical" />
          <span class="text-sm text-gray-500">纵向排列</span>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('direction')">
            {{ showSource.direction ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.direction"
          class="source-code"
          v-html="highlightCheckboxCode(checkboxSourceCodes.direction)"
        ></pre>
      </div>
    </div>

    <!-- 原子组件 -->
    <div class="demo-block">
      <h3>原子组件</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraCheckbox v-model="atomicValue1" value="vue" label="Vue" />
          <AuroraCheckbox v-model="atomicValue2" value="react" label="React" />
          <AuroraCheckbox v-model="atomicValue3" value="angular" label="Angular" />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('atomic')">
            {{ showSource.atomic ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.atomic"
          class="source-code"
          v-html="highlightCheckboxCode(checkboxSourceCodes.atomic)"
        ></pre>
      </div>
    </div>

    <!-- 半选状态 -->
    <div class="demo-block">
      <h3>半选状态</h3>
      <div class="demo-wrapper">
        <div class="demo-row flex-col items-start gap-2">
          <AuroraCheckbox
            :model-value="isAllChecked"
            value="all"
            label="全选"
            :indeterminate="isIndeterminate"
            @change="handleSelectAll"
          />
          <AuroraCheckboxGroup v-model="selected" :options="allOptions" direction="vertical" />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('indeterminate')">
            {{ showSource.indeterminate ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.indeterminate"
          class="source-code"
          v-html="highlightCheckboxCode(checkboxSourceCodes.indeterminate)"
        ></pre>
      </div>
    </div>

    <!-- AuroraCheckbox Props 表格 -->
    <div class="doc-section">
      <h3 class="doc-title">AuroraCheckbox Attributes</h3>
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
            <tr v-for="row in checkboxPropsData" :key="row.prop">
              <td class="prop-name">{{ row.prop }}</td>
              <td>{{ row.desc }}</td>
              <td class="prop-type">{{ row.type }}</td>
              <td class="prop-default">{{ row.default }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- AuroraCheckboxGroup Props 表格 -->
    <div class="doc-section">
      <h3 class="doc-title">AuroraCheckboxGroup Attributes</h3>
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
            <tr v-for="row in checkboxGroupPropsData" :key="row.prop">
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
            <tr v-for="row in checkboxEventsData" :key="row.event">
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
