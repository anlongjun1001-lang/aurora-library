<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

const modules = [
  {
    title: 'AI 工作流',
    desc: 'Aurora Harness 协作规范与使用指南',
    count: '规范',
    path: '/library/workflow',
    bgColor: '#F0FDF4',
    iconColor: '#10B981',
    icon: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z',
  },
  {
    title: '图标库',
    desc: 'SVG 与 Iconfont 图标资源',
    count: '140+',
    path: '/library/icons',
    bgColor: '#EBF4FF',
    iconColor: '#3D9CFE',
    icon: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z',
  },
  {
    title: '图片库',
    desc: '静态图片资源管理',
    count: '20+',
    path: '/library/images',
    bgColor: '#ECFDF5',
    iconColor: '#10B981',
    icon: 'M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z',
  },
  {
    title: 'UI 组件库',
    desc: 'Vue 基础与业务组件',
    count: '30+',
    path: '/library/components',
    bgColor: '#FEF3C7',
    iconColor: '#F59E0B',
    icon: 'M4 8h4V4H4v4zm6 12h4v-4h-4v4zm-6 0h4v-4H4v4zm0-6h4v-4H4v4zm6 0h4v-4h-4v4zm6-10v4h4V4h-4zm-6 4h4V4h-4v4zm6 6h4v-4h-4v4zm0 6h4v-4h-4v4z',
  },
  {
    title: '颜色库',
    desc: '主题配色与色彩规范',
    count: '4 套',
    path: '/library/colors',
    bgColor: '#F3E8FF',
    iconColor: '#A855F7',
    icon: 'M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8zm-5.5 9c-.83 0-1.5-.67-1.5-1.5S5.67 9 6.5 9 8 9.67 8 10.5 7.33 12 6.5 12zm3-4C8.67 8 8 7.33 8 6.5S8.67 5 9.5 5s1.5.67 1.5 1.5S10.33 8 9.5 8zm5 0c-.83 0-1.5-.67-1.5-1.5S13.67 5 14.5 5s1.5.67 1.5 1.5S15.33 8 14.5 8zm3 4c-.83 0-1.5-.67-1.5-1.5S16.67 9 17.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z',
  },
]

function goTo(path: string) {
  router.push(path)
}
</script>

<template>
  <div class="home-page">
    <!-- 头部 -->
    <div class="page-header">
      <h1>资源管理中心</h1>
      <p>集中管理项目图标、图片、组件与配色资产</p>
    </div>

    <!-- 模块网格 -->
    <div class="module-grid">
      <div v-for="item in modules" :key="item.path" class="module-card" @click="goTo(item.path)">
        <div class="card-icon" :style="{ backgroundColor: item.bgColor }">
          <svg width="28" height="28" viewBox="0 0 24 24" :fill="item.iconColor">
            <path :d="item.icon" />
          </svg>
        </div>
        <div class="card-body">
          <div class="card-title-row">
            <span class="card-title">{{ item.title }}</span>
            <span
              class="card-count"
              :style="{ color: item.iconColor, backgroundColor: item.bgColor }"
              >{{ item.count }}</span
            >
          </div>
          <p class="card-desc">{{ item.desc }}</p>
        </div>
        <div class="card-arrow">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#D1D5DB"
            stroke-width="2"
            stroke-linecap="round"
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </div>
      </div>
    </div>

    <!-- 底部提示 -->
    <div class="page-footer">
      <p>点击卡片进入对应资源库 · 支持搜索与一键复制</p>
    </div>
  </div>
</template>

<style scoped>
.home-page {
  padding: 48px 32px;
  min-height: calc(100vh - 56px);
  display: flex;
  flex-direction: column;
}

/* 页面头部 */
.page-header {
  margin-bottom: 40px;
}

.page-header h1 {
  font-size: 28px;
  font-weight: 600;
  color: #1a1b1e;
  margin: 0 0 8px 0;
  letter-spacing: -0.3px;
}

.page-header p {
  font-size: 14px;
  color: #9ca3af;
  margin: 0;
}

/* 模块网格 */
.module-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.module-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 24px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.module-card:hover {
  border-color: #d1d5db;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  transform: translateY(-1px);
}

.module-card:active {
  transform: translateY(0);
}

.module-card:hover .card-arrow svg {
  stroke: #9ca3af;
  transform: translateX(3px);
}

.card-icon {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.card-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.card-title-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1b1e;
}

.card-count {
  font-size: 12px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 10px;
}

.card-desc {
  font-size: 13px;
  color: #9ca3af;
  margin: 0;
}

.card-arrow {
  flex-shrink: 0;
}

.card-arrow svg {
  transition: all 0.2s;
}

/* 底部 */
.page-footer {
  margin-top: 40px;
}

.page-footer p {
  font-size: 12px;
  color: #d1d5db;
  margin: 0;
}
</style>
