<script setup lang="ts">
import { ref, computed } from 'vue'
import { useLibraryThemeStore, type ThemeKey } from '@/stores/theme'
import { colorThemes } from '@/styles/theme-colors'
import type { ColorTheme } from '@/styles/theme-colors'

const themes: ColorTheme[] = colorThemes

const themeStore = useLibraryThemeStore()
const activeTheme = ref(themeStore.theme)
const currentTheme = computed(() => themes.find((t) => t.key === activeTheme.value)!)

function handleThemeChange(key: string) {
  const k = key as ThemeKey
  activeTheme.value = k
  themeStore.setTheme(k)
}

// 搜索
const searchQuery = ref('')

const filteredColors = computed(() => {
  if (!searchQuery.value) return currentTheme.value.colors
  const q = searchQuery.value.toLowerCase()
  return currentTheme.value.colors.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.desc.toLowerCase().includes(q) ||
      c.value.toLowerCase().includes(q)
  )
})

const filteredGradients = computed(() => {
  if (!searchQuery.value) return currentTheme.value.gradients
  const q = searchQuery.value.toLowerCase()
  return currentTheme.value.gradients.filter(
    (g) =>
      g.name.toLowerCase().includes(q) ||
      g.desc.toLowerCase().includes(q) ||
      g.value.toLowerCase().includes(q)
  )
})

// 复制
const copiedName = ref<string | null>(null)

const copyColor = async (value: string, name: string) => {
  try {
    await navigator.clipboard.writeText(value)
  } catch {
    const textarea = document.createElement('textarea')
    textarea.value = value
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
  }
  copiedName.value = name
  setTimeout(() => (copiedName.value = null), 1500)
}

// 判断颜色深浅，决定文字颜色
function getContrastColor(hexColor: string): string {
  const r = parseInt(hexColor.slice(1, 3), 16)
  const g = parseInt(hexColor.slice(3, 5), 16)
  const b = parseInt(hexColor.slice(5, 7), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.6 ? '#1A1B1E' : '#FFFFFF'
}
</script>

<template>
  <div class="color-library-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>颜色库</h1>
      <p>
        {{ themes.length }} 套主题配色 · 每套 {{ themes[0]?.colors.length }} 个纯色 +
        {{ themes[0]?.gradients.length }} 个渐变 · 点击复制色值
      </p>
    </div>

    <!-- 工具栏 -->
    <div class="toolbar">
      <div class="search-box">
        <svg
          class="search-icon"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#9CA3AF"
          stroke-width="2"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
        <input v-model="searchQuery" type="text" placeholder="搜索颜色名称或色值..." />
        <span v-if="searchQuery" class="search-count">{{
          filteredColors.length + filteredGradients.length
        }}</span>
      </div>
    </div>

    <!-- 风格切换 -->
    <div class="theme-tabs">
      <button
        v-for="theme in themes"
        :key="theme.key"
        :class="{ active: activeTheme === theme.key }"
        @click="handleThemeChange(theme.key)"
      >
        <span class="theme-dot" :style="{ backgroundColor: theme.colors[0]?.value }"></span>
        {{ theme.label }}
      </button>
    </div>

    <!-- ====== 纯色 ====== -->
    <section class="color-section">
      <h2 class="section-title">
        纯色
        <span class="section-count">{{ filteredColors.length }}</span>
      </h2>
      <div class="color-grid">
        <div
          v-for="color in filteredColors"
          :key="color.name"
          class="color-item"
          @click="copyColor(color.value, color.name)"
        >
          <div
            class="color-block"
            :style="{ backgroundColor: color.value, color: getContrastColor(color.value) }"
          >
            <span v-if="copiedName === color.name" class="copy-label">已复制</span>
            <span v-else class="color-value">{{ color.value }}</span>
          </div>
          <div class="color-meta">
            <div class="color-name">{{ color.name }}</div>
            <div class="color-desc">{{ color.desc }}</div>
          </div>
        </div>
      </div>
    </section>

    <!-- ====== 渐变色 ====== -->
    <section class="color-section">
      <h2 class="section-title">
        渐变色
        <span class="section-count">{{ filteredGradients.length }}</span>
      </h2>
      <div class="color-grid">
        <div
          v-for="gradient in filteredGradients"
          :key="gradient.name"
          class="color-item"
          @click="copyColor(gradient.value, gradient.name)"
        >
          <div class="color-block gradient-block" :style="{ background: gradient.value }">
            <span v-if="copiedName === gradient.name" class="copy-label light">已复制</span>
            <span v-else class="color-value light">CSS Gradient</span>
          </div>
          <div class="color-meta">
            <div class="color-name">{{ gradient.name }}</div>
            <div class="color-desc">{{ gradient.desc }}</div>
          </div>
        </div>
      </div>
    </section>

    <!-- 空状态 -->
    <div v-if="filteredColors.length + filteredGradients.length === 0" class="empty-state">
      <svg
        width="48"
        height="48"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#D1D5DB"
        stroke-width="1.5"
      >
        <circle cx="11" cy="11" r="8" />
        <path d="M21 21l-4.35-4.35" />
      </svg>
      <p>未找到匹配的颜色</p>
    </div>
  </div>
</template>

<style scoped>
.color-library-page {
  padding: 32px;
}

/* 页面头部 */
.page-header {
  margin-bottom: 24px;
}

.page-header h1 {
  font-size: 24px;
  font-weight: 600;
  color: #1a1b1e;
  margin: 0 0 8px 0;
}

.page-header p {
  font-size: 14px;
  color: #9ca3af;
  margin: 0;
}

/* 工具栏 */
.toolbar {
  margin-bottom: 16px;
}

.search-box {
  position: relative;
  width: 360px;
}

.search-box input {
  width: 100%;
  height: 42px;
  padding: 0 44px 0 40px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  font-size: 14px;
  color: #1a1b1e;
  background: #fff;
  outline: none;
  transition: border-color 0.2s;
}

.search-box input:focus {
  border-color: #3d9cfe;
}

.search-box input::placeholder {
  color: #d1d5db;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
}

.search-count {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 12px;
  color: #9ca3af;
  background: #f3f4f6;
  padding: 2px 8px;
  border-radius: 10px;
}

/* 风格切换 */
.theme-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
}

.theme-tabs button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 13px;
  color: #676768;
  background: #fff;
  cursor: pointer;
  transition: all 0.15s;
}

.theme-tabs button:hover {
  border-color: #d1d5db;
}

.theme-tabs button.active {
  border-color: #3d9cfe;
  color: #1a1b1e;
  font-weight: 500;
  background: #ebf4ff;
}

.theme-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  flex-shrink: 0;
}

/* 区块标题 */
.color-section {
  margin-bottom: 32px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1b1e;
  margin: 0 0 16px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-count {
  font-size: 12px;
  color: #9ca3af;
  font-weight: 400;
  background: #f3f4f6;
  padding: 2px 8px;
  border-radius: 10px;
}

/* 颜色网格 */
.color-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.color-item {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.15s ease;
}

.color-item:hover {
  border-color: #d1d5db;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  transform: translateY(-1px);
}

.color-block {
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
  position: relative;
}

.gradient-block .color-value,
.gradient-block .copy-label {
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
}

.color-value {
  font-size: 13px;
  font-weight: 500;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  opacity: 0.9;
}

.color-value.light,
.copy-label.light {
  color: #fff;
}

.copy-label {
  font-size: 13px;
  font-weight: 600;
}

.color-meta {
  padding: 16px 18px;
  border-top: 1px solid #f3f4f6;
}

.color-name {
  font-size: 16px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 4px;
}

.color-desc {
  font-size: 13px;
  color: #6b7280;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 80px 24px;
  color: #d1d5db;
  font-size: 14px;
}
</style>
