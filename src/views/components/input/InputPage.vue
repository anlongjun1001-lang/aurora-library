<script setup lang="ts">
import { ref } from 'vue'
import { AuroraInput } from '@/components/aurora-plus/input'
import {
  inputSourceCodes,
  highlightVueCode as highlightInputCode,
} from '@/components/aurora-plus/input/source-codes'

// 源代码显示控制
const showSource = ref<Record<string, boolean>>({})

function toggleSource(key: string) {
  showSource.value[key] = !showSource.value[key]
}

// ===== Input 组件数据 =====
const inputIntro = {
  title: 'Input 输入框',
  description:
    'AuroraInput 是 Aurora Plus 组件库的基础输入框组件，支持文本、密码、数字和文本域等多种输入类型。提供丰富的功能如清空按钮、密码可见性切换、字数统计、错误提示等，适用于表单输入、搜索框、评论框等各类场景。',
  usage: [
    '表单中的文本输入字段',
    '搜索框、筛选条件输入',
    '密码输入框',
    '多行文本编辑（评论、备注等）',
  ],
  features: [
    '支持 text / password / number / textarea 多种类型',
    '支持 v-model 双向绑定',
    '支持清空按钮（clearable）',
    '支持密码显示/隐藏切换',
    '支持字数统计与限制',
    '支持错误状态提示',
    '支持前缀/后缀图标',
    '支持三种尺寸：sm、md、lg',
  ],
}

// 示例数据
const basicValue = ref('')
const sizeValue1 = ref('')
const sizeValue2 = ref('')
const sizeValue3 = ref('')
const disabledValue1 = ref('禁用状态')
const disabledValue2 = ref('')
const clearableValue = ref('可清空的内容')
const passwordValue = ref('123456')
const textareaValue = ref('')
const limitValue = ref('')
const errorValue = ref('')
const prefixValue = ref('')
const suffixValue = ref('')

const inputPropsData = [
  {
    prop: 'modelValue',
    desc: '输入值（支持 v-model）',
    type: 'string',
    default: "''",
  },
  {
    prop: 'type',
    desc: '输入类型',
    type: "'text' | 'password' | 'number' | 'textarea'",
    default: "'text'",
  },
  { prop: 'placeholder', desc: '占位符文本', type: 'string', default: "''" },
  { prop: 'disabled', desc: '是否禁用', type: 'boolean', default: 'false' },
  { prop: 'readonly', desc: '是否只读', type: 'boolean', default: 'false' },
  { prop: 'clearable', desc: '是否可清空', type: 'boolean', default: 'false' },
  { prop: 'size', desc: '输入框尺寸', type: "'sm' | 'md' | 'lg'", default: "'md'" },
  { prop: 'prefixIcon', desc: '前缀图标类名（iconfont）', type: 'string', default: "''" },
  { prop: 'suffixIcon', desc: '后缀图标类名（iconfont）', type: 'string', default: "''" },
  { prop: 'maxLength', desc: '最大输入长度', type: 'number', default: 'undefined' },
  { prop: 'showWordLimit', desc: '是否显示字数统计', type: 'boolean', default: 'false' },
  { prop: 'error', desc: '是否为错误状态', type: 'boolean', default: 'false' },
  { prop: 'errorMessage', desc: '错误提示文本', type: 'string', default: "''" },
  { prop: 'rows', desc: '文本域行数', type: 'number', default: '3' },
  { prop: 'autofocus', desc: '是否自动聚焦', type: 'boolean', default: 'false' },
  { prop: 'customClass', desc: '自定义类名', type: 'string', default: "''" },
]

const inputEventsData = [
  {
    event: 'update:modelValue',
    desc: '值更新事件（v-model）',
    params: '(value: string)',
  },
  { event: 'input', desc: '输入事件', params: '(value: string)' },
  { event: 'focus', desc: '聚焦事件', params: '(event: FocusEvent)' },
  { event: 'blur', desc: '失焦事件', params: '(event: FocusEvent)' },
  { event: 'change', desc: '值变化事件', params: '(value: string)' },
  { event: 'clear', desc: '清空事件', params: '()' },
  { event: 'keydown', desc: '键盘按下事件', params: '(event: KeyboardEvent)' },
]

const inputMethodsData = [
  { method: 'focus', desc: '聚焦输入框', params: '()' },
  { method: 'blur', desc: '失焦输入框', params: '()' },
  { method: 'select', desc: '选中输入框内容', params: '()' },
  { method: 'clear', desc: '清空输入框内容', params: '()' },
]
</script>

<template>
  <div>
    <!-- 组件介绍 -->
    <div class="intro-section">
      <p class="intro-desc">{{ inputIntro.description }}</p>
      <div class="intro-grid">
        <div class="intro-block">
          <h4>使用场景</h4>
          <ul>
            <li v-for="(item, i) in inputIntro.usage" :key="i">{{ item }}</li>
          </ul>
        </div>
        <div class="intro-block">
          <h4>功能特性</h4>
          <ul>
            <li v-for="(item, i) in inputIntro.features" :key="i">{{ item }}</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 基础用法 -->
    <div class="demo-block">
      <h3>基础用法</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraInput v-model="basicValue" placeholder="请输入内容..." style="width: 280px" />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('basic')">
            {{ showSource.basic ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.basic"
          class="source-code"
          v-html="highlightInputCode(inputSourceCodes.basic)"
        ></pre>
      </div>
    </div>

    <!-- 不同尺寸 -->
    <div class="demo-block">
      <h3>不同尺寸</h3>
      <div class="demo-wrapper">
        <div class="demo-row flex-col items-start gap-4">
          <AuroraInput
            v-model="sizeValue1"
            size="sm"
            placeholder="小型输入框"
            style="width: 280px"
          />
          <AuroraInput
            v-model="sizeValue2"
            size="md"
            placeholder="默认输入框"
            style="width: 280px"
          />
          <AuroraInput
            v-model="sizeValue3"
            size="lg"
            placeholder="大型输入框"
            style="width: 280px"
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
          v-html="highlightInputCode(inputSourceCodes.size)"
        ></pre>
      </div>
    </div>

    <!-- 禁用状态 -->
    <div class="demo-block">
      <h3>禁用状态</h3>
      <div class="demo-wrapper">
        <div class="demo-row flex-col items-start gap-4">
          <AuroraInput
            v-model="disabledValue1"
            disabled
            placeholder="禁用状态"
            style="width: 280px"
          />
          <span class="text-sm text-gray-500">禁用</span>
          <AuroraInput
            v-model="disabledValue2"
            readonly
            placeholder="只读状态"
            style="width: 280px"
          />
          <span class="text-sm text-gray-500">只读</span>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('disabled')">
            {{ showSource.disabled ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.disabled"
          class="source-code"
          v-html="highlightInputCode(inputSourceCodes.disabled)"
        ></pre>
      </div>
    </div>

    <!-- 可清空 -->
    <div class="demo-block">
      <h3>可清空</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraInput
            v-model="clearableValue"
            clearable
            placeholder="输入后可点击清空..."
            style="width: 280px"
          />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('clearable')">
            {{ showSource.clearable ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.clearable"
          class="source-code"
          v-html="highlightInputCode(inputSourceCodes.clearable)"
        ></pre>
      </div>
    </div>

    <!-- 密码输入 -->
    <div class="demo-block">
      <h3>密码输入</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraInput
            v-model="passwordValue"
            type="password"
            placeholder="请输入密码..."
            style="width: 280px"
          />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('password')">
            {{ showSource.password ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.password"
          class="source-code"
          v-html="highlightInputCode(inputSourceCodes.password)"
        ></pre>
      </div>
    </div>

    <!-- 文本域 -->
    <div class="demo-block">
      <h3>文本域</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraInput
            v-model="textareaValue"
            type="textarea"
            :rows="4"
            placeholder="请输入多行文本..."
            style="width: 400px"
          />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('textarea')">
            {{ showSource.textarea ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.textarea"
          class="source-code"
          v-html="highlightInputCode(inputSourceCodes.textarea)"
        ></pre>
      </div>
    </div>

    <!-- 字数限制 -->
    <div class="demo-block">
      <h3>字数限制</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraInput
            v-model="limitValue"
            :max-length="100"
            show-word-limit
            placeholder="最多输入100个字符..."
            style="width: 400px"
          />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('limit')">
            {{ showSource.limit ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.limit"
          class="source-code"
          v-html="highlightInputCode(inputSourceCodes.limit)"
        ></pre>
      </div>
    </div>

    <!-- 错误状态 -->
    <div class="demo-block">
      <h3>错误状态</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraInput
            v-model="errorValue"
            error
            error-message="请输入正确的邮箱格式"
            placeholder="请输入邮箱..."
            style="width: 280px"
          />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('error')">
            {{ showSource.error ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.error"
          class="source-code"
          v-html="highlightInputCode(inputSourceCodes.error)"
        ></pre>
      </div>
    </div>

    <!-- 前缀/后缀图标 -->
    <div class="demo-block">
      <h3>前缀/后缀图标</h3>
      <div class="demo-wrapper">
        <div class="demo-row flex-col items-start gap-4">
          <AuroraInput
            v-model="prefixValue"
            prefix-icon="icon-search"
            placeholder="搜索..."
            style="width: 280px"
          />
          <AuroraInput
            v-model="suffixValue"
            suffix-icon="icon-calendar"
            placeholder="选择日期..."
            style="width: 280px"
          />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('icon')">
            {{ showSource.icon ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.icon"
          class="source-code"
          v-html="highlightInputCode(inputSourceCodes.icon)"
        ></pre>
      </div>
    </div>

    <!-- Props 表格 -->
    <div class="doc-section">
      <h3 class="doc-title">AuroraInput Attributes</h3>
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
            <tr v-for="row in inputPropsData" :key="row.prop">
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
            <tr v-for="row in inputEventsData" :key="row.event">
              <td class="prop-name">{{ row.event }}</td>
              <td>{{ row.desc }}</td>
              <td class="prop-type">{{ row.params }}</td>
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
            <tr v-for="row in inputMethodsData" :key="row.method">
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
