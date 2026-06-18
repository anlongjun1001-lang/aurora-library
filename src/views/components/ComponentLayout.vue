<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useLibraryThemeStore } from '@/stores/library-theme'

const route = useRoute()
const router = useRouter()
const themeStore = useLibraryThemeStore()

const themeList = [
  { key: 'default', label: '默认蓝', color: '#1B5DFE' },
  { key: 'purple', label: '极光紫', color: '#8B5CF6' },
  { key: 'green', label: '森林绿', color: '#059669' },
  { key: 'orange', label: '暖橙', color: '#EA580C' },
]

// 侧边栏组件列表
const componentList = [
  { key: 'button', label: 'Button 按钮' },
  { key: 'input-select', label: 'InputSelect 输入选择器' },
  { key: 'search-select', label: 'SearchSelect 搜索选择器' },
  { key: 'message', label: 'Message 消息提示' },
  { key: 'switch', label: 'Switch 开关' },
  { key: 'dropdown-button', label: 'DropdownButton 下拉按钮' },
  { key: 'segmented', label: 'Segmented 分段控制器' },
  { key: 'modal', label: 'Modal 弹窗' },
  { key: 'input', label: 'Input 输入框' },
  { key: 'radio', label: 'Radio 单选框' },
  { key: 'checkbox', label: 'Checkbox 多选框' },
  { key: 'table', label: 'Table 表格' },
  { key: 'tooltip', label: 'Tooltip 文本提示' },
  { key: 'date-range-picker', label: 'DateRangePicker 日期范围' },
  { key: 'pagination', label: 'Pagination 分页' },
]

const activeComponent = computed(() => {
  const path = route.path
  const match = componentList.find((c) => path.includes(c.key))
  return match?.key || 'button'
})

const activeComponentLabel = computed(() => {
  return componentList.find((c) => c.key === activeComponent.value)?.label || ''
})

const navigateTo = (key: string) => {
  if (key === 'todo') return
  router.push(`/library/components/${key}`)
}
</script>

<template>
  <div class="component-library-page">
    <!-- 侧边栏 -->
    <aside class="component-sidebar">
      <div class="sidebar-header">
        <span class="sidebar-title">组件列表</span>
      </div>
      <nav class="sidebar-nav">
        <div
          v-for="item in componentList"
          :key="item.key"
          class="nav-item"
          :class="{ active: activeComponent === item.key }"
          @click="navigateTo(item.key)"
        >
          <span class="nav-label">{{ item.label }}</span>
        </div>
      </nav>
    </aside>

    <!-- 主内容区 -->
    <main class="component-main">
      <!-- 头部 -->
      <div class="page-header">
        <div>
          <h1>{{ activeComponentLabel }}</h1>
          <p>Aurora Plus 组件</p>
        </div>
        <!-- 主题切换 -->
        <div class="theme-switcher">
          <span class="theme-label">主题</span>
          <div class="theme-options">
            <button
              v-for="t in themeList"
              :key="t.key"
              class="theme-btn"
              :class="{ active: themeStore.theme === t.key }"
              @click="themeStore.setTheme(t.key as any)"
            >
              <span class="theme-color-dot" :style="{ backgroundColor: t.color }"></span>
              {{ t.label }}
            </button>
          </div>
        </div>
      </div>

      <!-- 组件内容 -->
      <router-view />
    </main>
  </div>
</template>

<style scoped>
.component-library-page {
  display: flex;
  min-height: calc(100vh - 56px);
}

.component-sidebar {
  width: 240px;
  background: #f8fafc;
  border-right: 1px solid #e2e8f0;
  flex-shrink: 0;
  overflow-y: auto;
}

.sidebar-header {
  padding: 20px 16px 12px;
  border-bottom: 1px solid #e2e8f0;
}

.sidebar-title {
  font-size: 14px;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.sidebar-nav {
  padding: 8px 0;
}

.nav-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 14px;
  color: #334155;
}

.nav-item:hover:not(.disabled) {
  background: #f1f5f9;
  color: #1e293b;
}

.nav-item.active {
  background: #eff6ff;
  color: #2563eb;
  font-weight: 500;
  border-right: 3px solid #2563eb;
}

.nav-item.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.nav-badge {
  font-size: 11px;
  padding: 2px 6px;
  background: #e2e8f0;
  color: #64748b;
  border-radius: 4px;
}

.component-main {
  flex: 1;
  padding: 24px 32px;
  overflow-y: auto;
  min-width: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e2e8f0;
}

.page-header h1 {
  font-size: 24px;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 4px 0;
}

.page-header p {
  font-size: 13px;
  color: #94a3b8;
  margin: 0;
}

.theme-switcher {
  display: flex;
  align-items: center;
  gap: 12px;
}

.theme-label {
  font-size: 13px;
  color: #64748b;
}

.theme-options {
  display: flex;
  gap: 8px;
}

.theme-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  background: white;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.theme-btn:hover {
  border-color: #cbd5e1;
}

.theme-btn.active {
  border-color: #3b82f6;
  background: #eff6ff;
}

.theme-color-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}
</style>

<style>
/* ===== 组件展示共享样式（应用于所有子页面） ===== */

/* 组件介绍 */
.intro-section {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 32px;
}

.intro-desc {
  font-size: 14px;
  color: #4b5563;
  line-height: 1.6;
  margin: 0 0 16px 0;
}

.intro-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.intro-block h4 {
  font-size: 13px;
  font-weight: 600;
  color: #1a1b1e;
  margin: 0 0 10px 0;
}

.intro-block ul {
  margin: 0;
  padding-left: 16px;
}

.intro-block li {
  font-size: 13px;
  color: #6b7280;
  line-height: 1.8;
}

@media (max-width: 768px) {
  .intro-grid {
    grid-template-columns: 1fr;
  }
}

/* 演示块 */
.demo-block {
  margin-bottom: 32px;
}

.demo-block h3 {
  font-size: 18px;
  font-weight: 600;
  color: #1a1b1e;
  margin: 0 0 16px 0;
}

/* 演示包装器 */
.demo-wrapper {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
}

.demo-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  padding: 20px;
  background: #f9fafb;
}

/* 源代码操作区 */
.source-actions {
  display: flex;
  justify-content: flex-end;
  padding: 8px 16px;
  background: #f9fafb;
  border-top: 1px solid #e5e7eb;
}

.source-btn {
  font-size: 12px;
  color: #3d9cfe;
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.15s;
}

.source-btn:hover {
  background: #eff6ff;
}

/* 源代码展示区 */
.source-code {
  margin: 0;
  padding: 16px 20px;
  background: #f5f7fa;
  color: #2c3e50;
  font-family: 'JetBrains Mono', 'Fira Code', 'Consolas', monospace;
  font-size: 13px;
  line-height: 1.6;
  overflow-x: auto;
  border-top: 1px solid #e5e7eb;
  white-space: pre;
}

.source-code code {
  font-family: inherit;
}

/* 代码高亮 */
.hl-sfc {
  color: #22863a;
  font-weight: 600;
}

.hl-component {
  color: #d73a49;
}

.hl-attr {
  color: #6f42c1;
}

.hl-string {
  color: #032f62;
}

.hl-keyword {
  color: #d73a49;
}

.hl-function {
  color: #6f42c1;
}

.hl-number {
  color: #005cc5;
}

.hl-comment {
  color: #6a737d;
  font-style: italic;
}

.hl-interpolation {
  color: #e36209;
}

/* 文档区块 */
.doc-section {
  margin-bottom: 32px;
}

.doc-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1b1e;
  margin: 0 0 16px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid #e5e7eb;
}

.doc-table-wrapper {
  overflow-x: auto;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
}

.doc-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.doc-table thead {
  background: #f9fafb;
}

.doc-table th {
  text-align: left;
  padding: 12px 16px;
  font-weight: 600;
  color: #374151;
  border-bottom: 1px solid #e5e7eb;
  white-space: nowrap;
}

.doc-table td {
  padding: 12px 16px;
  color: #4b5563;
  border-bottom: 1px solid #f3f4f6;
  line-height: 1.5;
}

.doc-table tbody tr:last-child td {
  border-bottom: none;
}

.doc-table tbody tr:hover {
  background: #f9fafb;
}

.prop-name {
  font-family: 'JetBrains Mono', 'Fira Code', 'Consolas', monospace;
  color: #c2410c;
  font-weight: 500;
  white-space: nowrap;
}

.prop-type {
  font-family: 'JetBrains Mono', 'Fira Code', 'Consolas', monospace;
  color: #0284c7;
  white-space: nowrap;
}

.prop-default {
  font-family: 'JetBrains Mono', 'Fira Code', 'Consolas', monospace;
  color: #65a30d;
  white-space: nowrap;
}

/* 占位 */
.placeholder-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 120px 24px;
  color: #d1d5db;
}

.placeholder-title {
  font-size: 18px;
  font-weight: 500;
  color: #9ca3af;
  margin: 0;
}

.placeholder-desc {
  font-size: 14px;
  color: #d1d5db;
  margin: 0;
}

/* InputSelect 事件提示 */
.event-tip {
  font-size: 12px;
  color: #666;
  margin-left: 12px;
}
</style>
