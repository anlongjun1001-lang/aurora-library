# Skill: aurora-readability-harness

# Aurora 代码可读性 Harness

## 核心理念

可读性不是“写更多注释”，而是**让读者用最低认知成本理解代码在做什么、为什么这样做、数据从哪里来、到哪里去**。

本 Skill 承载 Aurora 项目代码可读性的完整方法论、示例与检查清单。它补充但不替代 `aurora-rule-base`、`aurora-workflow-dev` 和 `aurora-dev-guide`。

---

## 一、适用场景

- 新建业务模块、组件、composable、service
- 改造型任务（重构、命名调整、职责拆分）
- 代码审查阶段的可读性检查
- 新人阅读项目代码时的参考规范

---

## 二、可读性分层原则

```text
Rule 层（aurora-rule-base）
  └─ 只放绝对红线：禁止伪注释、禁止隐藏数据出口、导出 API 必须说明等

Workflow 层（aurora-workflow-dev）
  └─ 说明在哪些 Stage 触发可读性检查与自检

Dev Guide 层（aurora-dev-guide）
  └─ 日常编码轻量实践：文件头、命名、import 分组、Template 表达

Skill 层（aurora-readability-harness）
  └─ 完整规范：分层原则、文件/函数/状态可读性、Vue/TS/Template 实践、检查清单、反模式
```

---

## 三、文件级可读性

### 3.1 文件头部说明

每个业务/工具文件顶部应包含轻量说明，格式如下：

```typescript
// useOrderList.ts - 订单列表页的数据获取、筛选、分页逻辑
// 数据入口：service.ts 中的 fetchOrderList（GET /api/orders）
// 数据出口：orderList / pagination / loading 等响应式状态
// 主要副作用：无全局副作用，状态仅在当前页面生效
```

**必须说明**：
- 文件用途（一句话）
- 数据入口（关键接口、props、外部输入）
- 数据出口（返回值、emit、全局状态）
- 主要副作用（是否有请求、路由跳转、全局状态变更）

**不必写**：
- `@file` / `@module` / `@dataSource` 等非标准 JSDoc 标签
- 与文件路径重复的说明
- 过度详细的实现步骤

### 3.2 文件内区域划分

推荐按以下顺序组织代码区域，但**不强制**；优先保证“相关代码放一起”：

```typescript
// ============================================================
// 1. 类型定义
// ============================================================

// ============================================================
// 2. 常量 / 配置
// ============================================================

// ============================================================
// 3. 核心状态
// ============================================================

// ============================================================
// 4. 计算属性
// ============================================================

// ============================================================
// 5. 方法
// ============================================================

// ============================================================
// 6. 生命周期 / 副作用
// ============================================================
```

---

## 四、函数与状态可读性

### 4.1 JSDoc 分层要求

| 对象 | 要求 |
|------|------|
| 导出函数 / public API / 业务入口函数 | **必须** JSDoc，说明用途、参数、返回值、数据来源、数据去向 |
| 复杂算法 / 非直观逻辑 | **必须** 步骤注释 |
| 私有辅助函数 / 简单 getter / computed | 命名自解释即可，**不强制** JSDoc |

### 4.2 业务入口函数 JSDoc 模板

```typescript
/**
 * 根据筛选条件获取订单列表。
 *
 * @description 调用后端分页接口，自动处理 loading 状态和错误提示。
 * @param params 筛选参数（含 keyword、status、时间范围）
 * @returns 订单分页数据
 * @throws 接口异常时由统一错误处理捕获，不向上抛出
 *
 * 数据入口：GET /api/orders
 * 数据出口：orderList.value / total.value
 */
async function fetchOrderList(params: OrderQueryParams): Promise<void> {
  // ...
}
```

### 4.3 复杂逻辑分步注释

```typescript
async function submitOrder() {
  // 1. 校验表单数据
  const isValid = await validateForm()
  if (!isValid) return

  // 2. 组装请求参数（将前端表单转为接口需要的结构）
  const payload = buildOrderPayload(formData)

  // 3. 提交订单
  const response = await createOrder(payload)

  // 4. 根据结果更新本地状态并跳转
  if (response.success) {
    orderId.value = response.data.id
    router.push(`/order/success/${response.data.id}`)
  }
}
```

### 4.4 函数长度建议

- **建议**函数不超过 50 行
- **允许**超过 50 行的场景：
  - 纯数据配置（表头、路由配置）
  - 状态机聚合
  - 一次性的 async 业务主流程
- **禁止**超过 50 行的情况：
  - 包含多个独立职责的函数
  - 嵌套层级超过 3 层的函数

### 4.5 状态数据来源与去向显式化

推荐做法：

```typescript
// 数据来源：URL 查询参数
const queryParams = useRouteQuery()

// 数据来源：用户输入
const searchKeyword = ref('')

// 数据来源：后端接口
const { data: orderList, refresh } = useFetchOrderList(queryParams)

// 数据去向：表格渲染
const tableData = computed(() => transformOrderForTable(orderList.value))

// 数据去向：导出 Excel
function handleExport() {
  exportOrderExcel(tableData.value)
}
```

禁止做法：

```typescript
// ❌ 数据来源不明
const list = ref([])

// ❌ 数据去向不明
function handleClick() {
  // 一堆逻辑混在一起
}
```

---

## 五、命名规范

### 5.1 通用命名约定

| 类型 | 约定 | 示例 |
|------|------|------|
| 布尔变量 | `isXxx` / `hasXxx` / `shouldXxx` | `isLoading`, `hasError` |
| 事件处理函数 | `handleXxx` | `handleSubmit`, `handleUpdatePrice` |
| API 请求函数 | `fetchXxx` / `getXxx` / `postXxx` | `fetchOrderList` |
| 数据转换函数 | `xxxToXxx` / `formatXxx` / `buildXxx` | `buildOrderPayload` |
| 条件判断函数 | `isXxx` / `canXxx` | `canSubmit`, `isValidPrice` |
| 副作用函数 | `initXxx` / `resetXxx` / `clearXxx` | `resetForm` |

### 5.2 禁用命名

- ❌ `data`、`list`、`info`、`obj`、`temp` 等无意义泛化名词
- ❌ `doSomething`、`handleData`、`process` 等模糊动词
- ❌ `flag` 作为布尔变量名

---

## 六、Vue / Template / Tailwind 可读性

### 6.1 Template 可读性

- **禁止**在 `<template>` 中写复杂逻辑，必须提取为 `computed` 或方法
- **禁止**超过 3 个连续逻辑运算符
- class 绑定复杂时抽离为 `computed`

```vue
<!-- ✅ 推荐 -->
<template>
  <button :class="submitButtonClass" @click="handleSubmit">
    提交
  </button>
</template>

<script setup lang="ts">
const submitButtonClass = computed(() =>
  isSubmitting.value ? 'btn btn-disabled' : 'btn btn-primary'
)
</script>

<!-- ❌ 不推荐 -->
<template>
  <button
    :class="isSubmitting ? 'btn btn-disabled' : isValid ? 'btn btn-primary' : 'btn btn-outline'"
    @click="() => { if (isValid) submit() }"
  >
    提交
  </button>
</template>
```

### 6.2 Tailwind / DaisyUI 可读性

- DaisyUI 语义类优先，避免原子类长串

```vue
<!-- ✅ 推荐 -->
<button class="btn btn-primary">提交</button>

<!-- ❌ 不推荐 -->
<button class="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
  提交
</button>
```

- 复杂 class 组合抽离为对象或 computed

```typescript
const buttonClass = computed(() => ({
  'btn btn-primary': isPrimary.value,
  'btn btn-ghost': isGhost.value,
  'btn-disabled': disabled.value,
}))
```

---

## 七、TypeScript 类型表达

### 7.1 复杂类型必须命名

```typescript
// ✅ 推荐
interface OrderListQuery {
  keyword: string
  status: OrderStatus
  startTime: string
  endTime: string
}

function fetchOrderList(query: OrderListQuery): Promise<OrderListResponse>

// ❌ 不推荐
function fetchOrderList(query: {
  keyword: string
  status: 'pending' | 'paid' | 'shipped'
  startTime: string
  endTime: string
}): Promise<{ list: any[]; total: number }>
```

### 7.2 禁止深层嵌套的类型推断

```typescript
// ✅ 推荐
type OrderItem = Order['items'][number]

// ❌ 不推荐
const item = computed(() => order.value?.items?.[0]?.products?.[0])
```

### 7.3 泛型参数应有约束和说明

```typescript
// ✅ 推荐
function findItemById<TItem extends { id: string }>(
  list: TItem[],
  id: string
): TItem | undefined {
  return list.find(item => item.id === id)
}

// ❌ 不推荐
function find<T>(list: T[], id: string): T | undefined
```

---

## 八、import 分组与排序

推荐顺序：

```typescript
// 1. Vue 核心
import { ref, computed } from 'vue'

// 2. 第三方库
import { useDebounceFn } from '@vueuse/core'

// 3. 项目内组件 / composable / utils / service
import AuroraButton from '@/components/AuroraButton.vue'
import { useOrderData } from './composables/useOrderData'
import { fetchOrderList } from './service'

// 4. 类型
import type { OrderQueryParams } from './types'
```

---

## 九、Pinia Store 可读性

```typescript
// stores/order.ts
// 用途：管理订单模块全局状态
// 数据入口：订单相关 API 与页面操作
// 数据出口：orderList / currentOrder / filters

export const useOrderStore = defineStore('order', () => {
  // ========== State ==========
  const orderList = ref<Order[]>([])

  // ========== Getters ==========
  const hasOrders = computed(() => orderList.value.length > 0)

  // ========== Actions ==========
  async function fetchOrders(params: OrderQueryParams) {
    // ...
  }

  // ========== 私有辅助 ==========
  function mergeOrder(update: Partial<Order>) {
    // ...
  }

  return {
    orderList,
    hasOrders,
    fetchOrders,
  }
})
```

---

## 十、自检清单

### 10.1 文件级

- [ ] 文件头部是否有用途、数据入口、数据出口、主要副作用说明？
- [ ] 文件是否只有一个核心职责？
- [ ] 相关代码是否聚集在一起？

### 10.2 函数级

- [ ] 导出函数 / 业务入口函数是否有 JSDoc？
- [ ] 函数命名是否直接反映用途？
- [ ] 函数是否只做一件事？
- [ ] 复杂逻辑是否有步骤注释？
- [ ] 参数和返回值是否有类型标注？

### 10.3 状态与数据流

- [ ] 数据来源是否显式？
- [ ] 数据去向是否显式？
- [ ] 状态修改是否通过明确动作入口，而非直接写 ref？

### 10.4 Vue / Template

- [ ] template 中是否没有复杂逻辑？
- [ ] class 绑定复杂时是否抽离？
- [ ] 是否优先使用 DaisyUI 语义类？

### 10.5 TypeScript

- [ ] 复杂类型是否已命名？
- [ ] 是否避免了深层嵌套类型推断？
- [ ] 泛型参数是否有约束和说明？

### 10.6 import

- [ ] import 是否按 Vue / 第三方 / 项目内 / 类型分组？
- [ ] 是否没有未使用的导入？

---

## 十一、反模式

| 反模式 | 说明 | 改进方式 |
|--------|------|---------|
| 伪注释 | 注释只是重复代码字面意思 | 注释说明“为什么”和“数据流” |
| 注释腐烂 | 代码改了但注释没更新 | 把注释纳入 Code Review 检查 |
| 隐藏数据出口 | 状态修改散落在多处 | 集中动作入口，显式说明数据去向 |
| 过度注释 | 每行都写注释 | 用命名和类型替代注释 |
| 上帝文件 | 一个文件做所有事 | 按职责拆分 |
| 意大利面条函数 | 一个函数处理多个职责 | 拆分为小函数，每个只做一步 |
| 魔法值 | 硬编码数字/字符串无说明 | 提取为命名常量 |
| as any / as never 泛滥 | 类型断言绕过类型系统 | 通过类型设计减少断言 |

---

## 十二、与其他 Skill 的关系

- `aurora-rule-base`：本 Skill 中的红线要求应同步写入 Rule
- `aurora-workflow-dev`：本 Skill 在 Stage 3/4/5/8 被触发
- `aurora-dev-guide`：本 Skill 中的轻量实践应同步写入 Dev Guide
- `aurora-refactor-harness`：改造任务中优先加载本 Skill
- `aurora-reviewer`：审查阶段引用本 Skill 的检查清单

---

## 十三、版本

- 版本：`v1.0`
- 创建时间：`2026-06-16`
- 关联需求：代码可读性规范落地与示例改造
