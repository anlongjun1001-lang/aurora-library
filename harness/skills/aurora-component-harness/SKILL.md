---
name: aurora-component-harness
description: Aurora项目Vue组件开发标准操作手册。提供组件开发的标准模板、设计原则、常见模式和检查清单，确保AI生成的组件代码简洁、一致、可维护。
trigger:
  - aurora-component-harness
  - 组件开发
  - 组件规范
  - Vue组件
---

# Aurora 组件开发Harness - Vue组件标准操作手册

## 核心理念

组件是Vue应用的基本构建块。好的组件应该**职责单一、接口清晰、易于测试**。本Harness提供组件开发的标准模板和约束，防止AI生成过于复杂、臃肿的组件。

## 一、组件分类与职责

### 1.1 页面组件（Page Component）

**文件位置**：`src/views/{module}/index.vue`

**职责**：
- 负责页面布局编排
- 协调数据流（从service获取数据，分发给子组件）
- 处理页面级状态（加载、错误、空数据）
- **不**包含具体UI渲染逻辑

**约束**：
- 代码行数不超过200行（超过则拆分）
- 子组件不超过7个（超过则考虑拆分页面）
- 只包含布局和数据流逻辑

### 1.2 业务组件（Business Component）

**文件位置**：`src/views/{module}/components/Xxx.vue`

**职责**：
- 负责具体UI和交互逻辑
- 接收props，触发emit
- 可包含局部状态
- **不**直接调用API（通过emit或composable）

**约束**：
- 代码行数不超过150行
- Props不超过7个
- 只处理UI相关逻辑

### 1.3 基础组件（Base Component）

**文件位置**：`src/components/aurora-ui/Xxx.vue`

**职责**：
- 提供可复用的UI基础能力
- 与业务无关
- 高度可配置

**约束**：
- 代码行数不超过100行
- 必须支持v-model
- 必须有完整的Props类型定义

## 二、组件开发标准模板

### 2.1 业务组件标准模板

```vue
<script setup lang="ts">
/**
 * 组件名称：XxxTable
 * 组件用途：简要描述组件的用途
 * 作者：AI Assistant
 * 创建时间：YYYY-MM-DD
 */

// ========== 1. 导入 ==========
import { ref, computed, watch } from 'vue'
import type { PropType } from 'vue'
import { useXxxData } from './composables/useXxxData'
import type { XxxItem } from '../service'

// ========== 2. Props & Emits ==========
interface Props {
  /** 表格数据源 */
  data: XxxItem[]
  /** 是否加载中 */
  loading?: boolean
  /** 是否可选中 */
  selectable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  selectable: false
})

const emit = defineEmits<{
  /** 行点击事件 */
  'row-click': [item: XxxItem]
  /** 选中变更事件 */
  'update:selected': [items: XxxItem[]]
}>()

// ========== 3. 响应式状态 ==========
/** 当前选中项 */
const selectedItems = ref<XxxItem[]>([])
/** 排序状态 */
const sortState = ref({ field: '', order: 'asc' as 'asc' | 'desc' })

// ========== 4. Computed ==========
/** 处理后的显示数据 */
const displayData = computed(() => {
  if (!props.data) return []
  return props.data.map(item => ({
    ...item,
    displayName: formatName(item.name)
  }))
})

/** 是否全选 */
const isAllSelected = computed(() => {
  return props.data.length > 0 && selectedItems.value.length === props.data.length
})

// ========== 5. 方法 ==========
/** 处理行点击 */
function handleRowClick(item: XxxItem) {
  emit('row-click', item)
}

/** 处理全选切换 */
function handleSelectAll() {
  selectedItems.value = isAllSelected.value ? [] : [...props.data]
  emit('update:selected', selectedItems.value)
}

/** 格式化名称 */
function formatName(name: string): string {
  return name?.trim() || '-'
}

// ========== 6. 生命周期 & Watch ==========
watch(() => props.data, () => {
  selectedItems.value = []
}, { immediate: true })
</script>

<template>
  <div class="xxx-table-container">
    <!-- 加载状态 -->
    <div v-if="loading" class="flex justify-center py-8">
      <span class="loading loading-spinner loading-lg"></span>
    </div>
    
    <!-- 空数据 -->
    <div v-else-if="!displayData.length" class="text-center py-8 text-gray-500">
      暂无数据
    </div>
    
    <!-- 表格内容 -->
    <table v-else class="table w-full">
      <thead>
        <tr>
          <th v-if="selectable">
            <input 
              type="checkbox" 
              :checked="isAllSelected"
              @change="handleSelectAll"
            />
          </th>
          <th>名称</th>
          <th>状态</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        <tr 
          v-for="item in displayData" 
          :key="item.id"
          @click="handleRowClick(item)"
        >
          <td v-if="selectable">
            <input type="checkbox" :value="item.id" />
          </td>
          <td>{{ item.displayName }}</td>
          <td>{{ item.status }}</td>
          <td>
            <button class="btn btn-sm btn-primary">查看</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
```

### 2.2 Composable标准模板

```typescript
/**
 * useXxxData - Xxx数据管理
 * @description 负责Xxx模块的数据获取、缓存和状态管理
 */

import { ref, computed } from 'vue'
import { getXxxList } from '../service'
import type { XxxItem, XxxQueryParams } from '../service'

// ========== 状态定义 ==========
const data = ref<XxxItem[]>([])
const loading = ref(false)
const error = ref<Error | null>(null)

// ========== Computed ==========
const hasData = computed(() => data.value.length > 0)
const totalCount = computed(() => data.value.length)

// ========== 方法 ==========
/**
 * 获取数据列表
 * @param params 查询参数
 */
async function fetchData(params?: XxxQueryParams): Promise<void> {
  loading.value = true
  error.value = null
  
  try {
    const result = await getXxxList(params)
    data.value = result
  } catch (err) {
    error.value = err instanceof Error ? err : new Error(String(err))
    console.error('获取Xxx数据失败:', err)
  } finally {
    loading.value = false
  }
}

/**
 * 刷新数据
 */
async function refresh(): Promise<void> {
  await fetchData()
}

/**
 * 重置状态
 */
function reset(): void {
  data.value = []
  error.value = null
}

// ========== 导出 ==========
export function useXxxData() {
  return {
    data,
    loading,
    error,
    hasData,
    totalCount,
    fetchData,
    refresh,
    reset
  }
}
```

## 三、Props设计规范

### 3.1 设计原则

1. **单一职责**：每个Prop只负责一件事
2. **类型明确**：使用TypeScript类型，不使用`any`
3. **默认值合理**：可选Prop必须有合理的默认值
4. **命名清晰**：使用camelCase，见名知意

### 3.2 Props类型模板

```typescript
interface Props {
  /** 数据源 */
  data: T[]
  /** 是否禁用 */
  disabled?: boolean
  /** 当前页码 */
  pageNum?: number
  /** 每页条数 */
  pageSize?: number
  /** 选中项 */
  modelValue?: T | T[]
  /** 自定义渲染函数 */
  renderItem?: (item: T) => VNode
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  pageNum: 1,
  pageSize: 10,
  modelValue: undefined
})
```

### 3.3 禁止的Props设计

- ❌ 传递整个大对象而不拆分
- ❌ 使用`any`类型
- ❌ Props超过7个（考虑拆分或使用配置对象）
- ❌ Prop命名不明确（如`data`、`info`）

## 四、Emit设计规范

### 4.1 设计原则

1. **事件名体现动作**：使用动词或动词短语
2. **携带必要数据**：只传递事件相关的最小数据
3. **支持v-model**：支持双向绑定的组件必须实现`update:modelValue`

### 4.2 标准事件命名

| 场景 | 事件名 | 参数 |
|------|--------|------|
| 值变更 | `update:modelValue` | `value: T` |
| 确认 | `confirm` | `data: T` |
| 取消 | `cancel` | `-` |
| 提交 | `submit` | `data: T` |
| 选择 | `select` | `item: T` |
| 删除 | `remove` | `item: T` |
| 行点击 | `row-click` | `item: T` |

## 五、组件开发检查清单

### 5.1 开发前

- [ ] 明确组件类型（页面/业务/基础）
- [ ] 确定Props和Emit接口
- [ ] 设计数据流
- [ ] 搜索项目中类似组件作为参考

### 5.2 开发中

- [ ] 使用标准模板
- [ ] Props使用TypeScript类型
- [ ] 事件使用类型化Emit
- [ ] 提取可复用逻辑到composable
- [ ] 保持代码行数在约束范围内

### 5.3 开发后

- [ ] 检查是否有未使用的导入
- [ ] 检查Props是否有默认值
- [ ] 检查事件是否携带了必要数据
- [ ] 检查是否有硬编码的字符串/数字
- [ ] 检查是否处理了加载/空数据/错误状态

## 六、常见反模式与避免方法

### 6.1 上帝组件

**问题**：一个组件处理所有逻辑，代码超过300行

**解决**：
- 提取数据逻辑到composable
- 提取子组件（表格行、表单项等）
- 提取工具函数

### 6.2 Props钻取

**问题**：Props层层传递，超过3层

**解决**：
- 使用Provide/Inject
- 使用状态管理（Pinia）
- 重新考虑组件拆分

### 6.3 过度渲染

**问题**：不必要的重渲染

**解决**：
- 使用computed缓存计算
- 使用v-once（静态内容）
- 合理使用key

### 6.4 状态分散

**问题**：同一状态在多个组件中重复定义

**解决**：
- 提取到composable
- 使用Pinia Store
- 使用Provide/Inject

## 七、组件测试要点

### 7.1 必测场景

1. **Props渲染**：传入不同Props，验证渲染结果
2. **事件触发**：触发交互，验证emit事件
3. **边界情况**：空数据、加载中、错误状态
4. **v-model**：双向绑定是否正确

### 7.2 测试模板

```typescript
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import XxxTable from './XxxTable.vue'

describe('XxxTable', () => {
  it('应该正确渲染数据', () => {
    const wrapper = mount(XxxTable, {
      props: {
        data: [{ id: 1, name: '测试' }]
      }
    })
    expect(wrapper.text()).toContain('测试')
  })

  it('应该触发row-click事件', async () => {
    const wrapper = mount(XxxTable, {
      props: {
        data: [{ id: 1, name: '测试' }]
      }
    })
    await wrapper.find('tr').trigger('click')
    expect(wrapper.emitted('row-click')).toBeTruthy()
  })
})
```

## 八、完成标准（Scripts验证）

代码生成完成后，必须通过以下验证：

### 8.1 必须通过的Scripts验证

1. **类型检查**：`npm run type-check` 通过（0个类型错误）
2. **代码规范**：`npm run lint` 通过（0个lint错误）
3. **代码格式**：`npm run format:check` 通过（格式正确）
4. **单元测试**：`npm run test` 通过（所有测试通过，如有）
5. **构建验证**：`npm run build` 通过（构建成功）

### 8.2 组件特定检查

- [ ] 组件能正确导入和使用
- [ ] Props类型定义完整
- [ ] Emit事件类型定义完整
- [ ] 组件在浏览器中正常渲染（如可测试）
- [ ] 响应式数据正常工作

### 8.3 禁止行为

- ❌ 不得修改tsconfig.json/eslintrc放宽规则
- ❌ 不得使用@ts-ignore或eslint-disable绕过检查
- ❌ 不得删除或跳过失败的测试

**只有所有验证通过，才算完成本Skill的开发任务。**

---

**记住：好的组件像乐高积木——职责单一、接口标准、易于组合。遵循本Harness，让AI生成的组件简洁、可靠、可维护。**
