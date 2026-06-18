<script setup lang="ts">
import { ref, computed } from 'vue'
import AuroraInputSelect from '@/components/aurora-plus/input-select/AuroraInputSelect.vue'
import { AuroraDualInputSelect } from '@/components/aurora-plus/input-select'
import {
  inputSelectSourceCodes,
  highlightVueCode as highlightInputSelectCode,
} from '@/components/aurora-plus/input-select/source-codes'
import type { InputSelectOption } from '@/components/aurora-plus/input-select/types'

// 源代码显示控制
const showSource = ref<Record<string, boolean>>({})

function toggleSource(key: string) {
  showSource.value[key] = !showSource.value[key]
}

// ===== InputSelect 组件数据 =====
const inputSelectIntro = {
  title: 'InputSelect 输入选择器',
  description:
    'AuroraInputSelect 是一个结合输入框和下拉选择的组件，支持输入筛选、键盘导航、清除功能。适用于需要快速选择又支持模糊匹配的场景。',
  usage: [
    '城市选择、地址选择等地理信息输入',
    '职位、部门等业务选项选择',
    '标签、分类等需要快速检索的场景',
    '表单中的下拉选择项',
  ],
  features: [
    '支持输入筛选，实时过滤选项',
    '支持键盘上下导航和回车选择',
    '支持清除按钮和禁用状态',
    '支持自定义占位符和选项列表',
    '支持主题动态切换配色',
  ],
}

const inputSelectValue = ref('')
const inputSelectFilterValue = ref('')
const inputSelectAppendOffValue = ref('')
const inputSelectAppendOnValue = ref('')
const inputSelectEventValue = ref('')
const inputSelectLastEvent = ref('')

const dualLeftValue = ref<string | number>('')
const dualRightValue = ref<string | number>('')

const bondList = [
  { code: '019547', name: '国债 24 续发 17' },
  { code: '019548', name: '国债 24 续发 18' },
  { code: '230001', name: '国开 23 01' },
  { code: '230002', name: '国开 23 02' },
  { code: '240001', name: '国开 24 01' },
]

const codeOptions = computed(() => bondList.map((item) => ({ label: item.code, value: item.code })))

const nameOptions = computed(() => bondList.map((item) => ({ label: item.name, value: item.code })))

const cityOptions = [
  { label: '北京', value: 'beijing' },
  { label: '上海', value: 'shanghai' },
  { label: '广州', value: 'guangzhou' },
  { label: '深圳', value: 'shenzhen' },
  { label: '杭州', value: 'hangzhou' },
]

const jobOptions = [
  { label: '前端开发工程师', value: 'frontend' },
  { label: '后端开发工程师', value: 'backend' },
  { label: '全栈开发工程师', value: 'fullstack' },
  { label: 'UI 设计师', value: 'ui_designer' },
  { label: '产品经理', value: 'product_manager' },
  { label: '测试工程师', value: 'qa_engineer' },
  { label: '运维工程师', value: 'devops' },
  { label: '数据分析师', value: 'data_analyst' },
]

const frameworkOptions = [
  { label: 'Vue', value: 'vue' },
  { label: 'React', value: 'react' },
  { label: 'Angular', value: 'angular' },
  { label: 'Svelte', value: 'svelte' },
]

const inputSelectPropsData = [
  {
    prop: 'modelValue',
    desc: '当前选中的值（支持 v-model）',
    type: 'string | number',
    default: "''",
  },
  { prop: 'options', desc: '选项列表', type: 'InputSelectOption[]', default: '[]' },
  { prop: 'placeholder', desc: '占位符文本', type: 'string', default: "'请选择或输入...'" },
  { prop: 'disabled', desc: '是否禁用', type: 'boolean', default: 'false' },
  { prop: 'filterable', desc: '是否支持输入筛选', type: 'boolean', default: 'true' },
  { prop: 'clearable', desc: '是否显示清除按钮', type: 'boolean', default: 'true' },
  { prop: 'dropdownMaxHeight', desc: '下拉列表最大高度（像素）', type: 'number', default: '240' },
  { prop: 'width', desc: '组件宽度', type: 'string', default: "'100%'" },
  {
    prop: 'appendToBody',
    desc: '是否将下拉层渲染到 body，适用于表格、弹窗、滚动容器等可能裁剪下拉层的场景',
    type: 'boolean',
    default: 'false',
  },
]

const inputSelectEventsData = [
  {
    event: 'update:modelValue',
    desc: '值更新事件（v-model）',
    params: '(value: string | number)',
  },
  { event: 'input', desc: '输入事件', params: '(value: string)' },
  { event: 'change', desc: '选择选项时触发', params: '(option: InputSelectOption)' },
  { event: 'focus', desc: '聚焦事件', params: '()' },
  { event: 'clear', desc: '清除事件', params: '()' },
]

const dualInputSelectPropsData = [
  {
    prop: 'leftModelValue',
    desc: '左侧选中值（支持 v-model）',
    type: 'string | number',
    default: "''",
  },
  {
    prop: 'rightModelValue',
    desc: '右侧选中值（支持 v-model）',
    type: 'string | number',
    default: "''",
  },
  { prop: 'leftOptions', desc: '左侧选项列表', type: 'InputSelectOption[]', default: '[]' },
  { prop: 'rightOptions', desc: '右侧选项列表', type: 'InputSelectOption[]', default: '[]' },
  { prop: 'leftPlaceholder', desc: '左侧占位符', type: 'string', default: "'请选择'" },
  { prop: 'rightPlaceholder', desc: '右侧占位符', type: 'string', default: "'请选择'" },
  { prop: 'disabled', desc: '是否禁用', type: 'boolean', default: 'false' },
  { prop: 'filterable', desc: '是否支持输入筛选', type: 'boolean', default: 'true' },
  { prop: 'clearable', desc: '是否显示清除按钮', type: 'boolean', default: 'true' },
  { prop: 'dropdownMaxHeight', desc: '下拉列表最大高度（像素）', type: 'number', default: '240' },
  { prop: 'width', desc: '组件整体宽度', type: 'string', default: "'100%'" },
  { prop: 'customClass', desc: '自定义类名', type: 'string', default: "''" },
]

const dualInputSelectEventsData = [
  { event: 'update:leftModelValue', desc: '左侧值更新', params: '(value: string | number)' },
  { event: 'update:rightModelValue', desc: '右侧值更新', params: '(value: string | number)' },
  { event: 'leftChange', desc: '左侧选择选项时触发', params: '(option: InputSelectOption)' },
  { event: 'rightChange', desc: '右侧选择选项时触发', params: '(option: InputSelectOption)' },
  { event: 'change', desc: '任意一侧选择时触发', params: '({ side, option })' },
]

// InputSelect 事件处理
const handleInputSelectChange = (option: InputSelectOption) => {
  inputSelectLastEvent.value = `选择了: ${option.label}`
}

const handleInputSelectClear = () => {
  inputSelectLastEvent.value = '已清除'
}

// DualInputSelect 联动处理
const handleDualChange = (payload: { side: 'left' | 'right'; option: InputSelectOption }) => {
  const { side, option } = payload
  if (side === 'left') {
    dualRightValue.value = option.value
  } else {
    dualLeftValue.value = option.value
  }
}
</script>

<template>
  <div>
    <!-- 组件介绍 -->
    <div class="intro-section">
      <p class="intro-desc">{{ inputSelectIntro.description }}</p>
      <div class="intro-grid">
        <div class="intro-block">
          <h4>使用场景</h4>
          <ul>
            <li v-for="(item, i) in inputSelectIntro.usage" :key="i">{{ item }}</li>
          </ul>
        </div>
        <div class="intro-block">
          <h4>功能特性</h4>
          <ul>
            <li v-for="(item, i) in inputSelectIntro.features" :key="i">{{ item }}</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 基础用法 -->
    <div class="demo-block">
      <h3>基础用法</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraInputSelect
            v-model="inputSelectValue"
            :options="cityOptions"
            placeholder="请选择城市"
            style="width: 200px"
          />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('isBasic')">
            {{ showSource.isBasic ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.isBasic"
          class="source-code"
          v-html="highlightInputSelectCode(inputSelectSourceCodes.basic)"
        ></pre>
      </div>
    </div>

    <!-- 输入筛选 -->
    <div class="demo-block">
      <h3>输入筛选</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraInputSelect
            v-model="inputSelectFilterValue"
            :options="jobOptions"
            placeholder="输入关键词筛选职位"
            :filterable="true"
            style="width: 240px"
          />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('isFilter')">
            {{ showSource.isFilter ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.isFilter"
          class="source-code"
          v-html="highlightInputSelectCode(inputSelectSourceCodes.filterable)"
        ></pre>
      </div>
    </div>

    <!-- 禁用状态 -->
    <div class="demo-block">
      <h3>禁用状态</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraInputSelect
            v-model="inputSelectValue"
            :options="cityOptions"
            disabled
            placeholder="禁用状态"
            style="width: 200px"
          />
          <AuroraInputSelect
            :options="cityOptions"
            placeholder="无清除按钮"
            :clearable="false"
            style="width: 200px"
          />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('isDisabled')">
            {{ showSource.isDisabled ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.isDisabled"
          class="source-code"
          v-html="highlightInputSelectCode(inputSelectSourceCodes.disabled)"
        ></pre>
      </div>
    </div>

    <!-- 事件监听 -->
    <div class="demo-block">
      <h3>事件监听</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraInputSelect
            v-model="inputSelectEventValue"
            :options="frameworkOptions"
            placeholder="选择框架"
            @change="handleInputSelectChange"
            @clear="handleInputSelectClear"
            style="width: 200px"
          />
          <span v-if="inputSelectLastEvent" class="event-tip">{{ inputSelectLastEvent }}</span>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('isEvents')">
            {{ showSource.isEvents ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.isEvents"
          class="source-code"
          v-html="highlightInputSelectCode(inputSelectSourceCodes.events)"
        ></pre>
      </div>
    </div>

    <!-- 弹层挂载到 body -->
    <div class="demo-block">
      <h3>弹层挂载到 body</h3>
      <div class="demo-wrapper">
        <div class="event-tip">
          下面的虚线框是一个 <code>overflow: hidden</code> 的裁剪容器。关闭时下拉层会被裁剪；勾选
          <code>append-to-body</code> 后，下拉层会挂载到 body 并完整显示。
        </div>
        <div class="append-demo-layout">
          <div class="overflow-demo-box">
            <AuroraInputSelect
              v-model="inputSelectAppendOffValue"
              :options="jobOptions"
              placeholder="未开启：会被裁剪"
              style="width: 240px"
            />
          </div>

          <div class="overflow-demo-box">
            <AuroraInputSelect
              v-model="inputSelectAppendOnValue"
              :options="jobOptions"
              placeholder="已开启：完整显示"
              append-to-body
              style="width: 240px"
            />
          </div>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('isAppendToBody')">
            {{ showSource.isAppendToBody ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.isAppendToBody"
          class="source-code"
          v-html="highlightInputSelectCode(inputSelectSourceCodes.appendToBody)"
        ></pre>
      </div>
    </div>

    <!-- 双字段联动 -->
    <div class="demo-block">
      <h3>双字段联动</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraDualInputSelect
            v-model:left-model-value="dualLeftValue"
            v-model:right-model-value="dualRightValue"
            :left-options="codeOptions"
            :right-options="nameOptions"
            left-placeholder="债券代码"
            right-placeholder="债券名称"
            width="320px"
            @change="handleDualChange"
          />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('isDual')">
            {{ showSource.isDual ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.isDual"
          class="source-code"
          v-html="highlightInputSelectCode(inputSelectSourceCodes.dual)"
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
            <tr v-for="row in inputSelectPropsData" :key="row.prop">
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
            <tr v-for="row in inputSelectEventsData" :key="row.event">
              <td class="prop-name">{{ row.event }}</td>
              <td>{{ row.desc }}</td>
              <td class="prop-type">{{ row.params }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- DualInputSelect Props 表格 -->
    <div class="doc-section">
      <h3 class="doc-title">DualInputSelect Attributes</h3>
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
            <tr v-for="row in dualInputSelectPropsData" :key="row.prop">
              <td class="prop-name">{{ row.prop }}</td>
              <td>{{ row.desc }}</td>
              <td class="prop-type">{{ row.type }}</td>
              <td class="prop-default">{{ row.default }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- DualInputSelect Events 表格 -->
    <div class="doc-section">
      <h3 class="doc-title">DualInputSelect Events</h3>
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
            <tr v-for="row in dualInputSelectEventsData" :key="row.event">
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
.append-demo-layout {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-top: 12px;
}

.overflow-demo-box {
  position: relative;
  width: 320px;
  height: 68px;
  padding: 16px;
  overflow: hidden;
  border: 1px dashed var(--color-border, #cfd3dc);
  border-radius: 6px;
  background: #f8fafc;
  margin-bottom: 12px;
}
.event-tip {
  margin-top: 12px;
  color: var(--color-text-secondary, #606266);
  font-size: 14px;
}
</style>
