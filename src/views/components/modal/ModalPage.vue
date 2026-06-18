<script setup lang="ts">
import { ref } from 'vue'
import AuroraButton from '@/components/aurora-plus/button/AuroraButton.vue'
import { AuroraModal, AuroraPopoverConfirm } from '@/components/aurora-plus/modal'
import { modalSourceCodes, highlightVueCode } from '@/components/aurora-plus/modal/source-codes'

// 源代码显示控制
const showSource = ref<Record<string, boolean>>({})

function toggleSource(key: string) {
  showSource.value[key] = !showSource.value[key]
}

// ===== Modal 组件数据 =====
const modalIntro = {
  title: 'Modal 弹窗',
  description:
    'AuroraModal 是 Aurora UI 的弹窗组件，支持标题、内容、底部操作区、遮罩、拖拽等能力。通过 v-model 控制显示/隐藏，内容通过默认插槽传入。',
  usage: [
    '表单提交前的二次确认',
    '重要信息的展示与操作',
    '复杂表单的承载容器',
    '需要用户聚焦的临时交互',
  ],
  features: [
    '支持 v-model 双向绑定',
    '支持标题栏和底部操作区插槽',
    '支持点击遮罩、ESC 键、关闭按钮关闭',
    '支持自定义宽度和高度',
    '支持标题栏拖拽定位',
    '支持自定义头部插槽',
  ],
}

// 各示例弹窗显隐状态
const basicVisible = ref(false)
const footerVisible = ref(false)
const noMaskVisible = ref(false)
const customSizeVisible = ref(false)
const draggableVisible = ref(false)
const customHeaderVisible = ref(false)

// PopoverConfirm
const popoverVisible = ref(false)
const popoverMousePos = ref({ x: 0, y: 0 })

const handleShowPopover = (event: MouseEvent) => {
  popoverMousePos.value = { x: event.clientX, y: event.clientY }
  popoverVisible.value = true
}

const modalPropsData = [
  { prop: 'modelValue', desc: '是否显示弹窗（支持 v-model）', type: 'boolean', default: 'false' },
  { prop: 'title', desc: '弹窗标题', type: 'string', default: "''" },
  { prop: 'maskClosable', desc: '点击遮罩是否可关闭', type: 'boolean', default: 'true' },
  { prop: 'showMask', desc: '是否显示遮罩层', type: 'boolean', default: 'true' },
  { prop: 'showCloseButton', desc: '是否显示关闭按钮', type: 'boolean', default: 'true' },
  {
    prop: 'width',
    desc: '弹窗宽度，支持数字（px）或字符串',
    type: 'string | number',
    default: "'max-w-md'",
  },
  {
    prop: 'height',
    desc: '弹窗高度，支持数字（px）或字符串',
    type: 'string | number',
    default: "''",
  },
  { prop: 'headerClass', desc: '头部自定义类名', type: 'string', default: "''" },
  {
    prop: 'backgroundImageHeight',
    desc: '背景图片高度',
    type: 'string | number',
    default: '300',
  },
  { prop: 'draggable', desc: '是否可拖拽标题栏移动弹窗', type: 'boolean', default: 'false' },
  { prop: 'closeOnEscape', desc: '按 ESC 键是否关闭弹窗', type: 'boolean', default: 'true' },
  { prop: 'customClass', desc: '弹窗自定义类名', type: 'string', default: "''" },
]

const modalEventsData = [
  { event: 'update:modelValue', desc: '弹窗显示状态变更（v-model）', params: '(value: boolean)' },
  { event: 'close', desc: '弹窗关闭时触发', params: '()' },
  { event: 'open', desc: '弹窗打开时触发', params: '()' },
]

const modalSlotsData = [
  { name: 'default', desc: '弹窗主体内容' },
  { name: 'header', desc: '自定义头部内容，设置后 title 失效' },
  { name: 'footer', desc: '弹窗底部操作区' },
]

const popoverPropsData = [
  { prop: 'modelValue', desc: '是否显示（支持 v-model）', type: 'boolean', default: 'false' },
  { prop: 'mouseX', desc: '鼠标 X 坐标', type: 'number', default: '0' },
  { prop: 'mouseY', desc: '鼠标 Y 坐标', type: 'number', default: '0' },
  { prop: 'width', desc: '弹窗宽度', type: 'string | number', default: '280' },
  { prop: 'offsetX', desc: 'X 轴偏移量', type: 'number', default: '12' },
  { prop: 'offsetY', desc: 'Y 轴偏移量', type: 'number', default: '12' },
  { prop: 'closeOnEscape', desc: '按 ESC 键是否关闭', type: 'boolean', default: 'true' },
  { prop: 'closeOnClickOutside', desc: '点击外部是否关闭', type: 'boolean', default: 'true' },
  { prop: 'customClass', desc: '自定义类名', type: 'string', default: "''" },
]

const popoverSlotsData = [
  { name: 'header', desc: '自定义头部内容' },
  { name: 'default', desc: '主体内容' },
  { name: 'footer', desc: '底部操作区（如确认/取消按钮）' },
]
</script>

<template>
  <div>
    <!-- 组件介绍 -->
    <div class="intro-section">
      <p class="intro-desc">{{ modalIntro.description }}</p>
      <div class="intro-grid">
        <div class="intro-block">
          <h4>使用场景</h4>
          <ul>
            <li v-for="(item, i) in modalIntro.usage" :key="i">{{ item }}</li>
          </ul>
        </div>
        <div class="intro-block">
          <h4>功能特性</h4>
          <ul>
            <li v-for="(item, i) in modalIntro.features" :key="i">{{ item }}</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 基础用法 -->
    <div class="demo-block">
      <h3>基础用法</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraButton type="primary" @click="basicVisible = true">打开弹窗</AuroraButton>
          <AuroraModal v-model="basicVisible" title="提示">
            <p>这是一个基础的 Modal 弹窗。</p>
          </AuroraModal>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('basic')">
            {{ showSource.basic ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.basic"
          class="source-code"
          v-html="highlightVueCode(modalSourceCodes.basic)"
        ></pre>
      </div>
    </div>

    <!-- 底部操作区 -->
    <div class="demo-block">
      <h3>底部操作区</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraButton @click="footerVisible = true">确认弹窗</AuroraButton>
          <AuroraModal v-model="footerVisible" title="确认操作">
            <p>确定要执行此操作吗？</p>
            <template #footer>
              <div class="flex justify-end gap-2">
                <AuroraButton @click="footerVisible = false">取消</AuroraButton>
                <AuroraButton type="primary" @click="footerVisible = false">确认</AuroraButton>
              </div>
            </template>
          </AuroraModal>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('footer')">
            {{ showSource.footer ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.footer"
          class="source-code"
          v-html="highlightVueCode(modalSourceCodes.footer)"
        ></pre>
      </div>
    </div>

    <!-- 无遮罩 -->
    <div class="demo-block">
      <h3>无遮罩弹窗</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraButton @click="noMaskVisible = true">无遮罩弹窗</AuroraButton>
          <AuroraModal v-model="noMaskVisible" title="无遮罩" :show-mask="false">
            <p>此弹窗不显示遮罩层，仍可点击外部内容。</p>
          </AuroraModal>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('noMask')">
            {{ showSource.noMask ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.noMask"
          class="source-code"
          v-html="highlightVueCode(modalSourceCodes.noMask)"
        ></pre>
      </div>
    </div>

    <!-- 自定义尺寸 -->
    <div class="demo-block">
      <h3>自定义尺寸</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraButton @click="customSizeVisible = true">自定义尺寸</AuroraButton>
          <AuroraModal v-model="customSizeVisible" title="自定义尺寸" :width="600" :height="300">
            <p>宽度 600px，高度 300px 的弹窗。</p>
          </AuroraModal>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('customSize')">
            {{ showSource.customSize ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.customSize"
          class="source-code"
          v-html="highlightVueCode(modalSourceCodes.customSize)"
        ></pre>
      </div>
    </div>

    <!-- 可拖拽 -->
    <div class="demo-block">
      <h3>可拖拽</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraButton @click="draggableVisible = true">可拖拽弹窗</AuroraButton>
          <AuroraModal v-model="draggableVisible" title="按住标题拖拽" draggable>
            <p>按住标题栏可以拖拽此弹窗。</p>
          </AuroraModal>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('draggable')">
            {{ showSource.draggable ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.draggable"
          class="source-code"
          v-html="highlightVueCode(modalSourceCodes.draggable)"
        ></pre>
      </div>
    </div>

    <!-- 自定义头部 -->
    <div class="demo-block">
      <h3>自定义头部</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraButton @click="customHeaderVisible = true">自定义头部</AuroraButton>
          <AuroraModal v-model="customHeaderVisible">
            <template #header>
              <div class="flex items-center gap-2 text-orange-500 pb-[24px]">
                <i class="iconfont icon-info-circle text-[20px]"></i>
                <span class="font-bold">自定义警告标题</span>
              </div>
            </template>
            <p>使用 header 插槽可以完全自定义弹窗头部。</p>
          </AuroraModal>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('customHeader')">
            {{ showSource.customHeader ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.customHeader"
          class="source-code"
          v-html="highlightVueCode(modalSourceCodes.customHeader)"
        ></pre>
      </div>
    </div>

    <!-- PopoverConfirm 跟随鼠标 -->
    <div class="demo-block">
      <h3>跟随鼠标弹出确认框</h3>
      <div class="demo-wrapper">
        <div class="demo-row">
          <AuroraButton @click="handleShowPopover">右键或点击此处</AuroraButton>
          <AuroraPopoverConfirm
            v-model="popoverVisible"
            :mouse-x="popoverMousePos.x"
            :mouse-y="popoverMousePos.y"
            :width="260"
          >
            <template #header>
              <div class="flex items-center gap-2 text-orange-500">
                <i class="iconfont icon-info-circle text-[18px]"></i>
                <span class="font-bold">确认删除</span>
              </div>
            </template>
            <p>确定要删除这条记录吗？删除后不可恢复。</p>
            <template #footer>
              <div class="flex justify-end gap-2">
                <AuroraButton size="small" @click="popoverVisible = false">取消</AuroraButton>
                <AuroraButton type="danger" size="small" @click="popoverVisible = false"
                  >删除</AuroraButton
                >
              </div>
            </template>
          </AuroraPopoverConfirm>
        </div>
        <div class="source-actions">
          <button class="source-btn" @click="toggleSource('popover')">
            {{ showSource.popover ? '隐藏源代码' : '查看源代码' }}
          </button>
        </div>
        <pre
          v-show="showSource.popover"
          class="source-code"
          v-html="highlightVueCode(modalSourceCodes.popover)"
        ></pre>
      </div>
    </div>

    <!-- Props 表格 -->
    <div class="doc-section">
      <h3 class="doc-title">AuroraModal Attributes</h3>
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
            <tr v-for="row in modalPropsData" :key="row.prop">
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
            <tr v-for="row in modalEventsData" :key="row.event">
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
      <h3 class="doc-title">AuroraModal Slots</h3>
      <div class="doc-table-wrapper">
        <table class="doc-table">
          <thead>
            <tr>
              <th>插槽名</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in modalSlotsData" :key="row.name">
              <td class="prop-name">{{ row.name }}</td>
              <td>{{ row.desc }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- PopoverConfirm Props 表格 -->
    <div class="doc-section">
      <h3 class="doc-title">AuroraPopoverConfirm Attributes</h3>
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
            <tr v-for="row in popoverPropsData" :key="row.prop">
              <td class="prop-name">{{ row.prop }}</td>
              <td>{{ row.desc }}</td>
              <td class="prop-type">{{ row.type }}</td>
              <td class="prop-default">{{ row.default }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- PopoverConfirm Slots 表格 -->
    <div class="doc-section">
      <h3 class="doc-title">AuroraPopoverConfirm Slots</h3>
      <div class="doc-table-wrapper">
        <table class="doc-table">
          <thead>
            <tr>
              <th>插槽名</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in popoverSlotsData" :key="row.name">
              <td class="prop-name">{{ row.name }}</td>
              <td>{{ row.desc }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
