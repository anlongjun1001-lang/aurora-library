<script setup lang="ts">
import { ref, computed } from 'vue'
import iconfontData from '@/assets/fonts/iconfont.json'

// ============================================================
// 数据源
// ============================================================

// 扫描 SVG 文件（iconfont + svg 两个分类）
const svgModules = import.meta.glob('@/assets/icons/svg/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
})

interface SvgIcon {
  name: string
  path: string
  importPath: string
}

const svgIcons = ref<SvgIcon[]>(
  Object.entries(svgModules)
    .map(([modulePath, url]) => {
      const fileName = modulePath.split('/').pop()?.replace('.svg', '') || ''
      return {
        name: fileName,
        path: url as string,
        importPath: `@/assets/icons/svg/${fileName}.svg`,
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name))
)

// 从 iconfont.json 动态读取 Iconfont 数据

interface IconfontGlyph {
  icon_id: string
  name: string
  font_class: string
  unicode: string
  unicode_decimal: number
}

interface IconfontJson {
  id: string
  name: string
  font_family: string
  css_prefix_text: string
  description: string
  glyphs: IconfontGlyph[]
}

const iconfontList = computed(() => {
  const data = iconfontData as unknown as IconfontJson
  const prefix = data.css_prefix_text || 'icon-'
  return data.glyphs
    .map((glyph) => ({
      name: glyph.font_class || glyph.name,
      className: `${prefix}${glyph.font_class || glyph.name}`,
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
})

// ============================================================
// 搜索
// ============================================================

const searchQuery = ref('')

const filteredSvgIcons = computed(() => {
  if (!searchQuery.value) return svgIcons.value
  const q = searchQuery.value.toLowerCase()
  return svgIcons.value.filter((i) => i.name.toLowerCase().includes(q))
})

const filteredIconfont = computed(() => {
  if (!searchQuery.value) return iconfontList.value
  const q = searchQuery.value.toLowerCase()
  return iconfontList.value.filter(
    (i) => i.name.toLowerCase().includes(q) || i.className.toLowerCase().includes(q)
  )
})

// ============================================================
// 复制
// ============================================================

const copiedItem = ref<string | null>(null)

const copyText = async (text: string, label: string) => {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
  }
  copiedItem.value = label
  setTimeout(() => (copiedItem.value = null), 1500)
}
</script>

<template>
  <div class="icon-library-page">
    <!-- 头部 -->
    <div class="page-header">
      <h1>图标库</h1>
      <p>{{ iconfontList.length + svgIcons.length }} 个图标 · 点击复制</p>
    </div>

    <!-- 搜索 -->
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
        <input v-model="searchQuery" type="text" placeholder="搜索图标..." />
        <span v-if="searchQuery" class="search-count">{{
          filteredIconfont.length + filteredSvgIcons.length
        }}</span>
      </div>
    </div>

    <!-- ====== Iconfont ====== -->
    <section class="category-section">
      <h2 class="category-title">
        Iconfont
        <span class="category-count">{{ filteredIconfont.length }}</span>
      </h2>
      <div class="icon-grid">
        <div
          v-for="icon in filteredIconfont"
          :key="icon.name"
          class="icon-item"
          @click="copyText(`.${icon.className}`, icon.className)"
        >
          <div class="icon-preview">
            <i :class="`iconfont ${icon.className}`"></i>
          </div>
          <div class="icon-meta">
            <div class="icon-name">{{ icon.name }}</div>
            <div class="icon-class">.{{ icon.className }}</div>
          </div>
          <div v-if="copiedItem === icon.className" class="copy-toast">已复制</div>
        </div>
      </div>
    </section>

    <!-- ====== SVG ====== -->
    <section class="category-section">
      <h2 class="category-title">
        SVG
        <span class="category-count">{{ filteredSvgIcons.length }}</span>
      </h2>
      <div class="icon-grid">
        <div
          v-for="icon in filteredSvgIcons"
          :key="icon.name"
          class="icon-item"
          @click="copyText(icon.importPath, icon.name)"
        >
          <!-- 同时展示白底和黑底 -->
          <div class="icon-preview svg-dual-preview">
            <div class="preview-light">
              <img :src="icon.path" :alt="icon.name" />
            </div>
            <div class="preview-dark">
              <img :src="icon.path" :alt="icon.name" />
            </div>
          </div>
          <div class="icon-meta">
            <div class="icon-name">{{ icon.name }}</div>
            <div class="icon-class">{{ icon.importPath }}</div>
          </div>
          <div v-if="copiedItem === icon.name" class="copy-toast">已复制</div>
        </div>
      </div>
    </section>

    <!-- 空状态 -->
    <div v-if="filteredIconfont.length + filteredSvgIcons.length === 0" class="empty-state">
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
      <p>未找到匹配的图标</p>
    </div>
  </div>
</template>

<style scoped>
.icon-library-page {
  padding: 32px;
}

/* 头部 */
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
  margin-bottom: 24px;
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
  font-size: 11px;
  color: #9ca3af;
  background: #f3f4f6;
  padding: 2px 8px;
  border-radius: 10px;
}

/* 分类 */
.category-section {
  margin-bottom: 32px;
}

.category-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1b1e;
  margin: 0 0 16px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.category-count {
  font-size: 13px;
  color: #9ca3af;
  font-weight: 400;
  background: #f3f4f6;
  padding: 3px 10px;
  border-radius: 10px;
}

/* 图标网格 */
.icon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
}

.icon-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 28px 20px 20px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  cursor: pointer;
  position: relative;
  transition: all 0.15s ease;
}

.icon-item:hover {
  border-color: #3d9cfe;
  box-shadow: 0 4px 20px rgba(61, 156, 254, 0.15);
  transform: translateY(-2px);
}

/* 预览区 */
.icon-preview {
  height: 80px;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
  border-radius: 10px;
}

/* Iconfont 预览 */
.icon-preview i {
  font-size: 40px;
  color: #374151;
}

/* SVG 双预览 - 左白右黑 */
.svg-dual-preview {
  display: flex;
  gap: 4px;
  padding: 4px;
  background: #f3f4f6;
}

.preview-light,
.preview-dark {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  min-height: 72px;
}

.preview-light {
  background: #ffffff;
}

.preview-dark {
  background: #1f2937;
}

.preview-light img,
.preview-dark img {
  width: 36px;
  height: 36px;
  object-fit: contain;
}

/* 元信息 */
.icon-meta {
  text-align: center;
  width: 100%;
}

.icon-name {
  font-size: 16px;
  color: #374151;
  font-weight: 600;
  margin-bottom: 4px;
  word-break: break-all;
  line-height: 1.4;
}

.icon-class {
  font-size: 13px;
  color: #6b7280;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  word-break: break-all;
  line-height: 1.4;
}

/* 复制提示 */
.copy-toast {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0, 0, 0, 0.75);
  color: white;
  padding: 5px 10px;
  border-radius: 4px;
  font-size: 11px;
  pointer-events: none;
  animation: fadeIn 0.15s ease;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 80px 24px;
  color: #d1d5db;
  font-size: 13px;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.9);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
}
</style>
