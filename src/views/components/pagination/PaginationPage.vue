<script setup lang="ts">
import { ref } from 'vue'
import { AuroraPagination } from '@/components/aurora-plus/pagination'
import {
  paginationSourceCodes,
  highlightVueCode as highlightPaginationCode,
} from '@/components/aurora-plus/pagination/source-codes'

// 源代码显示控制
const showSource = ref<Record<string, boolean>>({})

function toggleSource(key: string) {
  showSource.value[key] = !showSource.value[key]
}

// 演示数据
const basicCurrentPage = ref(1)
const basicPageSize = ref(10)
const basicTotal = ref(95)

const sizeCurrentPage = ref(1)
const sizePageSize = ref(20)
const sizeTotal = ref(200)

const jumperCurrentPage = ref(1)
const jumperTotal = ref(500)

const disabledCurrentPage = ref(3)
const disabledTotal = ref(100)

const manyCurrentPage = ref(50)
const manyTotal = ref(1000)

// ===== Pagination 组件数据 =====
const paginationIntro = {
  title: 'Pagination 分页',
  description:
    'AuroraPagination 是 Aurora Plus 组件库的分页组件，用于数据列表的分页导航。支持页码展示、每页条数切换、快速跳转等功能。',
  usage: ['表格数据的分页展示', '列表内容的分页加载', '搜索结果的分页浏览', '大数据量的分段展示'],
  features: [
    '支持 v-model 双向绑定页码和每页条数',
    '智能页码折叠（超过7页自动显示省略号）',
    '支持每页条数选择器',
    '支持快速跳转输入框',
    '支持总条数显示',
    '支持禁用状态',
  ],
}

const paginationPropsData = [
  {
    prop: 'currentPage',
    desc: '当前页码（支持 v-model）',
    type: 'number',
    default: '1',
  },
  {
    prop: 'pageSize',
    desc: '每页条数（支持 v-model）',
    type: 'number',
    default: '10',
  },
  { prop: 'total', desc: '总条数', type: 'number', default: '0' },
  {
    prop: 'pageSizes',
    desc: '每页条数选项',
    type: 'number[]',
    default: '[10, 20, 50, 100]',
  },
  {
    prop: 'showSizeChanger',
    desc: '是否显示每页条数选择器',
    type: 'boolean',
    default: 'false',
  },
  {
    prop: 'showQuickJumper',
    desc: '是否显示快速跳转',
    type: 'boolean',
    default: 'false',
  },
  {
    prop: 'showTotal',
    desc: '是否显示总条数',
    type: 'boolean',
    default: 'true',
  },
  {
    prop: 'disabled',
    desc: '是否禁用',
    type: 'boolean',
    default: 'false',
  },
]

const paginationEventsData = [
  {
    event: 'change',
    desc: '页码或每页条数变化时触发',
    params: '(page: number, pageSize: number)',
  },
  {
    event: 'sizeChange',
    desc: '每页条数变化时触发',
    params: '(pageSize: number)',
  },
]
</script>

<template>
  <div>
    <!-- 组件介绍 -->
    <div class="intro-section">
      <p class="intro-desc">{{ paginationIntro.description }}</p>
      <div class="intro-grid">
        <div class="intro-block">
          <h4>使用场景</h4>
          <ul>
            <li v-for="(item, i) in paginationIntro.usage" :key="i">{{ item }}</li>
          </ul>
        </div>
        <div class="intro-block">
          <h4>功能特性</h4>
          <ul>
            <li v-for="(item, i) in paginationIntro.features" :key="i">{{ item }}</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 基础用法 -->
    <div class="demo-block">
      <h3>基础用法</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraPagination
            v-model:current-page="basicCurrentPage"
            v-model:page-size="basicPageSize"
            :total="basicTotal"
          />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('basic')">
            {{ showSource.basic ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.basic"
          class="source-code"
          v-html="highlightPaginationCode(paginationSourceCodes.basic)"
        ></pre>
      </div>
    </div>

    <!-- 每页条数选择 -->
    <div class="demo-block">
      <h3>每页条数选择</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraPagination
            v-model:current-page="sizeCurrentPage"
            v-model:page-size="sizePageSize"
            :total="sizeTotal"
            show-size-changer
          />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('sizeChanger')">
            {{ showSource.sizeChanger ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.sizeChanger"
          class="source-code"
          v-html="highlightPaginationCode(paginationSourceCodes.sizeChanger)"
        ></pre>
      </div>
    </div>

    <!-- 快速跳转 -->
    <div class="demo-block">
      <h3>快速跳转</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraPagination
            v-model:current-page="jumperCurrentPage"
            :total="jumperTotal"
            show-quick-jumper
          />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('quickJumper')">
            {{ showSource.quickJumper ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.quickJumper"
          class="source-code"
          v-html="highlightPaginationCode(paginationSourceCodes.quickJumper)"
        ></pre>
      </div>
    </div>

    <!-- 禁用状态 -->
    <div class="demo-block">
      <h3>禁用状态</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraPagination
            v-model:current-page="disabledCurrentPage"
            :total="disabledTotal"
            disabled
          />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('disabled')">
            {{ showSource.disabled ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.disabled"
          class="source-code"
          v-html="highlightPaginationCode(paginationSourceCodes.disabled)"
        ></pre>
      </div>
    </div>

    <!-- 大量页码 -->
    <div class="demo-block">
      <h3>大量页码</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraPagination v-model:current-page="manyCurrentPage" :total="manyTotal" />
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('manyPages')">
            {{ showSource.manyPages ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.manyPages"
          class="source-code"
          v-html="highlightPaginationCode(paginationSourceCodes.manyPages)"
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
            <tr v-for="row in paginationPropsData" :key="row.prop">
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
            <tr v-for="row in paginationEventsData" :key="row.event">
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
