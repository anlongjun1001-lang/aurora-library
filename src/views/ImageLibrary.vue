<script setup lang="ts">
import { ref, computed } from 'vue'

interface ImageAsset {
  name: string
  path: string
}

const images = ref<ImageAsset[]>([
  { name: 'ask_bg_stripe_gradient', path: '/ask_bg_stripe_gradient.png' },
  { name: 'bid_bg_stripe_gradient', path: '/bid_bg_stripe_gradient.png' },
  { name: 'dark-bg', path: '/dark-bg.jpg' },
  { name: 'light-bg', path: '/light-bg.jpg' },
  { name: 'light_blue_gradient', path: '/light_blue_gradient.png' },
  { name: 'logo', path: '/logo.png' },
  { name: 'modal-bg', path: '/modal-bg.jpg' },
  { name: 'popover-modal-bg', path: '/popover-modal-bg.jpg' },
  { name: 'tab-active', path: '/tab-active.png' },
  { name: 'user-avator', path: '/user-avator.png' },
  { name: 'warm_pink_gradient', path: '/warm_pink_gradient.png' },
])

// 动态存储图片尺寸
const imageDimensions = ref<Record<string, { width: number; height: number }>>({})

function onImageLoad(event: Event, name: string) {
  const img = event.target as HTMLImageElement
  imageDimensions.value[name] = {
    width: img.naturalWidth,
    height: img.naturalHeight,
  }
}

// 搜索
const searchQuery = ref('')

const filteredImages = computed(() => {
  if (!searchQuery.value) return images.value
  const q = searchQuery.value.toLowerCase()
  return images.value.filter((img) => img.name.toLowerCase().includes(q))
})

// 复制
const copiedName = ref<string | null>(null)

const copyPath = async (path: string, name: string) => {
  try {
    await navigator.clipboard.writeText(path)
  } catch {
    const textarea = document.createElement('textarea')
    textarea.value = path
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
</script>

<template>
  <div class="image-library-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>图片库</h1>
      <p>{{ images.length }} 个图片资源 · 点击复制路径</p>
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
        <input v-model="searchQuery" type="text" placeholder="搜索图片..." />
      </div>
    </div>

    <!-- 图片网格 -->
    <div class="image-grid">
      <div
        v-for="img in filteredImages"
        :key="img.name"
        class="image-item"
        @click="copyPath(img.path, img.name)"
      >
        <div class="image-preview">
          <img
            :src="img.path"
            :alt="img.name"
            loading="lazy"
            @load="onImageLoad($event, img.name)"
          />
        </div>
        <div class="image-meta">
          <div class="image-name">{{ img.name }}</div>
          <div class="image-dimensions">
            <template v-if="imageDimensions[img.name]">
              {{ imageDimensions[img.name]!.width }} × {{ imageDimensions[img.name]!.height }} px
            </template>
            <template v-else>加载中...</template>
          </div>
        </div>

        <div v-if="copiedName === img.name" class="copy-toast">路径已复制</div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="filteredImages.length === 0" class="empty-state">
      <svg
        width="48"
        height="48"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#D1D5DB"
        stroke-width="1.5"
      >
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <path d="M21 15l-5-5L5 21" />
      </svg>
      <p>未找到匹配的图片</p>
    </div>
  </div>
</template>

<style scoped>
.image-library-page {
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
  margin-bottom: 24px;
}

.search-box {
  position: relative;
  width: 320px;
}

.search-box input {
  width: 100%;
  height: 42px;
  padding: 0 12px 0 40px;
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

/* 图片网格 */
.image-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
}

.image-item {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  position: relative;
  transition: all 0.15s ease;
}

.image-item:hover {
  border-color: #3d9cfe;
  box-shadow: 0 4px 16px rgba(61, 156, 254, 0.12);
  transform: translateY(-1px);
}

.image-preview {
  height: 160px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f9fafb;
  padding: 20px;
}

.image-preview img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.image-meta {
  padding: 16px 18px;
  border-top: 1px solid #f3f4f6;
}

.image-name {
  font-size: 16px;
  color: #374151;
  font-weight: 600;
  margin-bottom: 4px;
  word-break: break-all;
}

.image-dimensions {
  font-size: 13px;
  color: #6b7280;
}

/* 复制提示 */
.copy-toast {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0, 0, 0, 0.75);
  color: white;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 13px;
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
  font-size: 14px;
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
