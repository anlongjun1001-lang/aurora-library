<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const isHome = computed(() => route.path === '/library')
</script>

<template>
  <div class="library-layout">
    <div class="library-header">
      <div class="library-header-inner">
        <router-link to="/library" class="library-logo">
          <img src="/logo.png" alt="logo" class="logo-img" />
          <span class="logo-text">Aurora 资源库</span>
        </router-link>
        <nav class="library-nav">
          <router-link to="/library" class="nav-link" active-class="active">首页</router-link>
          <router-link to="/library/icons" class="nav-link" active-class="active"
            >图标库</router-link
          >
          <router-link to="/library/images" class="nav-link" active-class="active"
            >图片库</router-link
          >
          <router-link to="/library/components" class="nav-link" active-class="active"
            >UI 组件库</router-link
          >
          <router-link to="/library/colors" class="nav-link" active-class="active"
            >颜色库</router-link
          >
          <router-link to="/library/workflow" class="nav-link" active-class="active"
            >工作流</router-link
          >
        </nav>
      </div>
    </div>
    <div class="library-content" :class="{ 'home-bg': isHome }">
      <router-view />
    </div>
  </div>
</template>

<style>
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family:
    -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.library-layout {
  min-height: 100vh;
  background: #f8f9fa;
  width: 100vw;
}

.library-header {
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
  position: sticky;
  top: 0;
  z-index: 100;
}

.library-header-inner {
  padding: 0 32px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.library-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
}

.logo-img {
  width: 28px;
  height: 28px;
  object-fit: contain;
}

.logo-text {
  font-size: 16px;
  font-weight: 600;
  color: #1a1b1e;
}

.library-nav {
  display: flex;
  gap: 8px;
}

.nav-link {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  color: #676768;
  text-decoration: none;
  transition: all 0.2s;
}

.nav-link:hover {
  color: #1a1b1e;
  background: #f3f4f6;
}

.nav-link.active {
  color: #3d9cfe;
  background: #eff6ff;
  font-weight: 500;
}

.library-content {
  width: 100%;
}

.home-bg {
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
}
</style>
