<script setup lang="ts">
import { ref } from 'vue'
import { AuroraRadioGroup, AuroraRadio } from '@/components/aurora-plus/radio'
import {
  radioSourceCodes,
  highlightVueCode as highlightRadioCode,
} from '@/components/aurora-plus/radio/source-codes'

// 源代码显示控制
const showSource = ref<Record<string, boolean>>({})

function toggleSource(key: string) {
  showSource.value[key] = !showSource.value[key]
}

// ===== Radio 组件数据 =====
const radioIntro = {
  title: 'Radio 单选框',
  description:
    'AuroraRadio 是 Aurora Plus 组件库的单选框组件，提供原子组件 AuroraRadio 和组合组件 AuroraRadioGroup 两种使用方式。支持默认样式和项目特有的胶囊样式，适用于视图切换、状态选择等场景。',
  usage: [
    '视图模式切换（对照视图 / 意向视图）',
    '表单中的单选字段',
    '配置项的状态选择',
    '筛选条件的单选切换',
  ],
  features: [
    '支持 AuroraRadio 原子组件和 AuroraRadioGroup 组合组件',
    '支持默认样式和胶囊（capsule）样式',
    '支持横向 / 纵向排列',
    '支持三种尺寸：sm、md、lg',
    '支持整组禁用和单项禁用',
    '原生 radio 语义， accessibility 友好',
  ],
}

// 示例数据
const basicValue = ref('control')
const capsuleValue = ref('control')
const sizeValue1 = ref('md')
const sizeValue2 = ref('md')
const sizeValue3 = ref('md')
const disabledValue = ref('beijing')
const hDirValue = ref('a')
const vDirValue = ref('a')
const atomicValue = ref('vue')

const viewOptions = [
  { label: '对照视图', value: 'control' },
  { label: '意向视图', value: 'intent' },
]

const sizeOptions = [
  { label: '小型', value: 'sm' },
  { label: '默认', value: 'md' },
  { label: '大型', value: 'lg' },
]

const cityOptions = [
  { label: '北京', value: 'beijing' },
  { label: '上海', value: 'shanghai', disabled: true },
  { label: '广州', value: 'guangzhou' },
]

const dirOptions = [
  { label: '选项 A', value: 'a' },
  { label: '选项 B', value: 'b' },
  { label: '选项 C', value: 'c' },
]

const radioPropsData = [
  {
    prop: 'modelValue',
    desc: '当前选中的值（支持 v-model）',
    type: 'string | number',
    default: 'undefined',
  },
  { prop: 'value', desc: '选项值', type: 'string | number', default: '-' },
  { prop: 'label', desc: '显示文本', type: 'string', default: "''" },
  { prop: 'disabled', desc: '是否禁用', type: 'boolean', default: 'false' },
  { prop: 'size', desc: '单选框尺寸', type: "'sm' | 'md' | 'lg'", default: "'md'" },
  { prop: 'customClass', desc: '自定义类名', type: 'string', default: "''" },
]

const radioGroupPropsData = [
  {
    prop: 'modelValue',
    desc: '当前选中的值（支持 v-model）',
    type: 'string | number',
    default: 'undefined',
  },
  { prop: 'options', desc: '选项列表', type: 'RadioOption[]', default: '[]' },
  { prop: 'disabled', desc: '是否禁用整个单选组', type: 'boolean', default: 'false' },
  { prop: 'size', desc: '单选框尺寸', type: "'sm' | 'md' | 'lg'", default: "'md'" },
  {
    prop: 'direction',
    desc: '排列方向',
    type: "'horizontal' | 'vertical'",
    default: "'horizontal'",
  },
  { prop: 'variant', desc: '样式变体', type: "'default' | 'capsule'", default: "'default'" },
  { prop: 'customClass', desc: '自定义类名', type: 'string', default: "''" },
]

const radioEventsData = [
  {
    event: 'update:modelValue',
    desc: '值更新事件（v-model）',
    params: '(value: string | number)',
  },
  { event: 'change', desc: '选中值变化时触发', params: '(value: string | number)' },
]
</script>

<template>
  <div>
    <!-- 组件介绍 -->
    <div class="intro-section">
      <p class="intro-desc">{{ radioIntro.description }}</p>
      <div class="intro-grid">
        <div class="intro-block">
          <h4>使用场景</h4>
          <ul>
            <li v-for="(item, i) in radioIntro.usage" :key="i">{{ item }}</li>
          </ul>
        </div>
        <div class="intro-block">
          <h4>功能特性</h4>
          <ul>
            <li v-for="(item, i) in radioIntro.features" :key="i">{{ item }}</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 基础用法 -->
    <div class="demo-block">
      <h3>基础用法</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraRadioGroup v-model="basicValue" :options="viewOptions" />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('basic')">
            {{ showSource.basic ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.basic"
          class="source-code"
          v-html="highlightRadioCode(radioSourceCodes.basic)"
        ></pre>
      </div>
    </div>

    <!-- 胶囊样式 -->
    <div class="demo-block">
      <h3>胶囊样式</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraRadioGroup v-model="capsuleValue" :options="viewOptions" variant="capsule" />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('capsule')">
            {{ showSource.capsule ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.capsule"
          class="source-code"
          v-html="highlightRadioCode(radioSourceCodes.capsule)"
        ></pre>
      </div>
    </div>

    <!-- 不同尺寸 -->
    <div class="demo-block">
      <h3>不同尺寸</h3>
      <div class="demo-wrapper">
        <div class="demo-row flex-col items-start gap-4">
          <AuroraRadioGroup v-model="sizeValue1" :options="sizeOptions" size="sm" />
          <AuroraRadioGroup v-model="sizeValue2" :options="sizeOptions" size="md" />
          <AuroraRadioGroup v-model="sizeValue3" :options="sizeOptions" size="lg" />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('size')">
            {{ showSource.size ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.size"
          class="source-code"
          v-html="highlightRadioCode(radioSourceCodes.size)"
        ></pre>
      </div>
    </div>

    <!-- 禁用状态 -->
    <div class="demo-block">
      <h3>禁用状态</h3>
      <div class="demo-wrapper">
        <div class="demo-row flex-col items-start gap-4">
          <AuroraRadioGroup v-model="disabledValue" :options="cityOptions" disabled />
          <span class="text-sm text-gray-500">整组禁用</span>
          <AuroraRadioGroup v-model="disabledValue" :options="cityOptions" />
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
          v-html="highlightRadioCode(radioSourceCodes.disabled)"
        ></pre>
      </div>
    </div>

    <!-- 排列方向 -->
    <div class="demo-block">
      <h3>排列方向</h3>
      <div class="demo-wrapper">
        <div class="demo-row flex-col items-start gap-4">
          <AuroraRadioGroup v-model="hDirValue" :options="dirOptions" direction="horizontal" />
          <span class="text-sm text-gray-500">横向排列</span>
          <AuroraRadioGroup v-model="vDirValue" :options="dirOptions" direction="vertical" />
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
          v-html="highlightRadioCode(radioSourceCodes.direction)"
        ></pre>
      </div>
    </div>

    <!-- 原子组件 -->
    <div class="demo-block">
      <h3>原子组件</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraRadio v-model="atomicValue" value="vue" label="Vue" />
          <AuroraRadio v-model="atomicValue" value="react" label="React" />
          <AuroraRadio v-model="atomicValue" value="angular" label="Angular" />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('atomic')">
            {{ showSource.atomic ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.atomic"
          class="source-code"
          v-html="highlightRadioCode(radioSourceCodes.atomic)"
        ></pre>
      </div>
    </div>

    <!-- AuroraRadio Props 表格 -->
    <div class="doc-section">
      <h3 class="doc-title">AuroraRadio Attributes</h3>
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
            <tr v-for="row in radioPropsData" :key="row.prop">
              <td class="prop-name">{{ row.prop }}</td>
              <td>{{ row.desc }}</td>
              <td class="prop-type">{{ row.type }}</td>
              <td class="prop-default">{{ row.default }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- AuroraRadioGroup Props 表格 -->
    <div class="doc-section">
      <h3 class="doc-title">AuroraRadioGroup Attributes</h3>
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
            <tr v-for="row in radioGroupPropsData" :key="row.prop">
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
            <tr v-for="row in radioEventsData" :key="row.event">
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
