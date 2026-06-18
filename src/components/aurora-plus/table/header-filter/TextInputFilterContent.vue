<script setup lang="ts">
import { ref, watch, onUnmounted } from 'vue'
// 使用 iconfont 图标库

/**
 * 文本输入筛选内容组件
 * 支持实时搜索筛选，带防抖处理
 */

interface Props {
  /** 搜索占位符 */
  placeholder?: string
  /** 当前搜索值 */
  value?: string
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: '请输入搜索内容',
  value: '',
})

const emit = defineEmits<{
  (e: 'change', value: string): void
}>()

// 内部状态
const localValue = ref(props.value)

// 防抖定时器
let debounceTimer: number | null = null

// 防抖时间（毫秒）
const DEBOUNCE_DELAY = 300

/**
 * 处理输入事件 - 防抖触发变更
 */
const handleInput = () => {
  // 清除之前的定时器
  if (debounceTimer !== null) {
    clearTimeout(debounceTimer)
  }

  // 设置新的定时器
  debounceTimer = window.setTimeout(() => {
    emit('change', localValue.value)
  }, DEBOUNCE_DELAY)
}

/**
 * 清空输入
 */
const handleClear = () => {
  localValue.value = ''
  // 立即触发变更，不需要防抖
  if (debounceTimer !== null) {
    clearTimeout(debounceTimer)
    debounceTimer = null
  }
  emit('change', '')
}

// 监听 props.value 变化（外部更新时同步）
watch(
  () => props.value,
  (newVal) => {
    localValue.value = newVal
  }
)

// 组件卸载时清理定时器
onUnmounted(() => {
  if (debounceTimer !== null) {
    clearTimeout(debounceTimer)
  }
})
</script>

<template>
  <div class="text-input-filter-content">
    <div class="search-input-wrapper">
      <!-- 搜索图标 -->
      <i class="iconfont icon-search search-icon"></i>

      <!-- 输入框 -->
      <input
        v-model="localValue"
        type="text"
        :placeholder="placeholder"
        class="search-input"
        @input="handleInput"
      />

      <!-- 清空按钮 -->
      <button v-if="localValue" class="clear-button" @click="handleClear" type="button">
        <i class="iconfont icon-close" style="font-size: 14px"></i>
      </button>
    </div>
  </div>
</template>

<style scoped>
.text-input-filter-content {
  padding: 12px;
  width: 200px;
}

.search-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
}

.search-icon {
  position: absolute;
  left: 10px;
  color: #898b8f;
  pointer-events: none;
}

.search-input {
  width: 100%;
  height: 32px;
  padding: 0 28px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 13px;
  color: #1a1b1e;
  background-color: #fff;
  transition: border-color 0.2s;
}

.search-input::placeholder {
  color: #898b8f;
}

.search-input:focus {
  border-color: #1b5dfe;
  outline: none;
}

.clear-button {
  position: absolute;
  right: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  padding: 0;
  border: none;
  background: transparent;
  color: #898b8f;
  cursor: pointer;
  transition: color 0.2s;
}

.clear-button:hover {
  color: #1a1b1e;
}
</style>
