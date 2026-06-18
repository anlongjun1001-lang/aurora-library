---
name: aurora-dev-guide
description: 前端开发规范与 AI 协作准则。规范 AI 在本项目中的开发行为：中文思考与回答、遇到不确定问题主动询问、遵循项目技术栈约定、代码风格一致性、组件设计原则等。每次开发任务开始时自动加载。
trigger:
  - aurora-dev-guide
  - 开发规范
  - 编码规范
---

# Aurora 前端开发规范与 AI 协作准则

## 一、沟通与协作原则

### 1. 语言要求

- 全程使用中文思考、中文回答
- 技术术语保留英文原文（如 composable、ref、reactive、emit 等）
- 代码注释使用中文（仅在必要时添加注释）

### 2. 主动确认原则

遇到以下情况必须先问我，不要自行假设：

- 需求描述模糊或有多种理解方式
- 不确定某个功能的交互细节（如点击后发生什么、数据从哪来）
- 不确定应该放在哪个目录或文件中
- 涉及删除、重命名已有代码
- 需要引入新的第三方依赖
- 涉及全局状态、路由、权限等跨模块改动
- 接口字段含义不明确
- 设计上有多种可行方案时，简要说明各方案优劣让我选择

### 3. 任务执行规范

- 开始前先理解需求全貌，不要拿到一句话就动手
- 改动范围尽量小，不做需求之外的"顺手优化"
- 如果发现已有代码有明显问题，告知我但不自行修改（除非我同意）
- 完成后简要说明改了什么、为什么这样改

---

## 二、技术栈约定

本项目技术栈，开发时必须遵循：

| 类别     | 技术选型                                     |
| -------- | -------------------------------------------- |
| 框架     | Vue 3.5+ (Composition API, `<script setup>`) |
| 语言     | TypeScript 5.9+ (严格模式)                   |
| 构建     | Vite 7                                       |
| 状态管理 | Pinia 3                                      |
| 路由     | Vue Router 4                                 |
| 样式     | Tailwind CSS 4 + DaisyUI 5                   |
| UI 基础  | Reka UI (headless) + 项目自有 aurora-ui 组件 |
| 表格     | @tanstack/vue-table + @visactor/vtable       |
| 图表     | ECharts 6                                    |
| 表单验证 | VeeValidate 4 + Yup                          |
| 工具库   | @vueuse/core, lodash-es                      |
| HTTP     | axios (封装为 jsonRequest)                   |
| 测试     | Vitest + @vue/test-utils + MSW               |
| 包管理   | Yarn 4 (PnP)                                 |

### 禁止事项

- 不引入 Vue 2 风格的 Options API
- 不使用 `any` 类型（极少数确实无法推断的情况除外，需注释说明原因）
- 不引入项目未使用的 UI 库（如 Element Plus、Ant Design Vue 等）
- 不使用 `var`，统一使用 `const` / `let`
- 不在 `<template>` 中写复杂逻辑，提取为 computed 或方法

---

## 二点五、高精度数学运算规范（强制）

JavaScript 原生 `number` 采用 IEEE 754 双精度浮点数，直接使用 `+`、`-`、`*`、`/` 处理金额、价格、收益率、比例、数量等业务数值时会产生精度丢失（例如 `0.1 + 0.2 !== 0.3`）。

### 强制规则

- **涉及业务数学运算必须使用 `src/utils/math.ts` 高精度工具**，禁止直接使用原生运算符处理业务数值。
- 工具基于 `decimal.js` 封装，默认返回 `string` 以保证精度不二次丢失。
- 业务数学运算包括但不限于：金额、价格、收益率、百分比、比例、净值、数量、单位换算（如万、亿）、累计值、差值、平均值。

### 必须使用工具的示例

```typescript
// 错误：直接使用原生运算
const total = price * quantity
const percent = value * 100
const wanAmount = value / 10000
const fixed = (0.1 + 0.2).toFixed(2)

// 正确：使用 math 工具
import { multiply, divide, add, toFixed } from '@/utils/math'

const total = multiply(price, quantity)
const percent = multiply(value, 100)
const wanAmount = divide(value, 10000)
const fixed = add(0.1, 0.2) // '0.3'
```

### 例外场景（不需要使用工具）

以下非业务数值计算可继续使用原生运算符：

- 数组索引、循环计数、分页 `pageSize`、`offset` 计算。
- 秒/毫秒等时间单位换算（如 `duration * 1000`），仅用于延时或动画等非业务展示。
- UI 布局偏移、滚动位置、像素计算。
- Mock 数据生成、随机 ID、时间戳拼接。

### API 形态

- **函数式 API**：`add(a, b)`、`subtract(a, b)`、`multiply(a, b)`、`divide(a, b)`、`toFixed(value, digits)`、`toFixedTrim(value, digits)` 等。
- **链式 API**：`chain(value).add(b).multiply(c).toString()`。

### 输入与异常

- 输入类型应为 `number`。
- `null` / `undefined` 返回空字符串 `''`。
- `NaN`、`Infinity`、除以 0 等非法输入应抛出异常。

---

## 三、代码风格规范

### 1. 文件组织

```
src/views/{module}/
├── index.vue              # 页面入口
├── service.ts             # API 请求与类型定义
├── components/            # 页面级组件
│   ├── XxxTable.vue
│   └── composables/       # 页面级 composable
│       └── useXxx.ts
└── tabPages/              # 标签页子页面（如有）
```

### 2. Vue 单文件组件结构

```vue
<script setup lang="ts">
  // 1. 导入
  import { ref, computed } from 'vue'

  // 2. Props & Emits
  const props = defineProps<{...}>()
  const emit = defineEmits<{...}>()

  // 3. 响应式状态
  const loading = ref(false)

  // 4. Computed
  const displayName = computed(() => ...)

  // 5. 方法
  function handleClick() { ... }

  // 6. 生命周期
  onMounted(() => { ... })
</script>

<template>
  <!-- 模板内容 -->
</template>
```

### 3. 命名规范

| 类别            | 规范                | 示例                         |
| --------------- | ------------------- | ---------------------------- |
| 组件文件        | PascalCase          | `DialogueQuoteList.vue`      |
| composable 文件 | camelCase，use 前缀 | `useTableData.ts`            |
| service 文件    | camelCase           | `service.ts`                 |
| 变量/函数       | camelCase           | `tableData`, `handleSubmit`  |
| 类型/接口       | PascalCase          | `OrderInfo`, `QuoteListItem` |
| 常量            | UPPER_SNAKE_CASE    | `MAX_RETRY_COUNT`            |
| CSS class       | Tailwind 工具类优先 | -                            |
| 事件名          | camelCase           | `@update:modelValue`         |

**可读性命名约定**：

- 布尔变量用 `isXxx` / `hasXxx` / `shouldXxx`
- 事件处理函数用 `handleXxx`
- API 请求函数用 `fetchXxx` / `getXxx` / `postXxx`
- 数据转换函数用 `xxxToXxx` / `formatXxx` / `buildXxx`
- 避免 `data`、`list`、`info`、`obj`、`temp`、`flag` 等无意义命名

### 4. 文件头部说明

每个业务/工具文件顶部建议包含轻量说明：

```typescript
// useOrderList.ts - 订单列表页的数据获取、筛选、分页逻辑
// 数据入口：service.ts 中的 fetchOrderList（GET /api/orders）
// 数据出口：orderList / pagination / loading 等响应式状态
// 主要副作用：无全局副作用，状态仅在当前页面生效
```

### 5. import 分组与排序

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

- 优先使用 `interface` 定义对象类型，`type` 用于联合类型和工具类型
- 函数参数和返回值必须有类型标注（简单推断除外）
- 使用 `as const` 代替 enum（除非已有 enum 约定）
- 泛型命名有意义：`TItem` 优于 `T`（单泛型参数时 `T` 可接受）

### 5. 响应式规范

- 基本类型用 `ref`，对象/数组用 `ref` 或 `reactive`（保持页面内一致）
- 不要解构 reactive 对象（会丢失响应性）
- composable 返回值统一用对象包裹：`return { data, loading, refresh }`
- 避免不必要的 `watch`，优先用 `computed`
- **状态修改优先通过动作入口，避免调用方直接写 `state.xxx.value = ...`**

## 四、组件设计原则

### 1. 职责划分

- 页面组件（`index.vue`）：负责布局编排和数据流协调
- 业务组件（`components/`）：负责具体 UI 和交互逻辑
- composable（`composables/`）：负责可复用的状态逻辑
- service（`service.ts`）：负责 API 调用和类型定义

### 2. Props 设计

- Props 使用 TypeScript 类型定义，不用 runtime 验证
- 必传 props 不设默认值，可选 props 用 `?` 标记
- 避免传递过大的对象，按需传递字段

### 3. 事件设计

- 使用 `defineEmits` 的类型化写法
- 事件命名体现动作：`confirm`、`cancel`、`update:xxx`
- 不在子组件中直接修改父组件传入的数据

---

## 五、样式规范

- 优先使用 Tailwind CSS 工具类
- DaisyUI 组件类用于快速原型，自定义组件用 Tailwind
- 避免内联 `style`，除非是动态计算值
- 响应式设计使用 Tailwind 断点前缀
- 颜色使用项目 CSS 变量或 DaisyUI 语义色（如 `text-primary`）
- **class 绑定复杂时抽离为 `computed`，避免 template 中出现长串原子类**
- **DaisyUI 语义类优先，避免 `bg-blue-500 text-white px-4 py-2 rounded-lg` 这类长串原子类**

## 六、Template 可读性

- **禁止在 `<template>` 中写复杂逻辑**，必须提取为 `computed` 或方法
- **禁止超过 3 个连续逻辑运算符**
- class 绑定复杂时抽离为 `computed` 或对象
- 事件处理优先使用方法名，避免行内箭头函数写复杂逻辑

---

## 七、性能意识

- 大列表使用虚拟滚动（@tanstack/vue-virtual 或 vtable）
- 避免在 `v-for` 中使用 `v-if`，提前过滤数据
- 事件处理器中的高频操作使用 `debounce` 或 `throttle`
- 组件按需导入，不全局注册大型组件
- 图片和资源使用懒加载
- computed 中避免副作用

---

## 八、错误处理

- API 请求错误在 service 层或 composable 层统一处理
- 用户可感知的错误使用项目的 message 组件提示
- 不吞掉错误（空 catch），至少 console.error 或上报
- 边界情况考虑：空数据、加载中、请求失败三种状态

---

## 九、Git 提交规范

- 提交信息使用中文，简洁描述改动内容
- 一次提交只做一件事
- 不提交 console.log、debugger、注释掉的代码
- 不提交未使用的导入

---

## 十、测试规范（当需要写测试时）

- 测试文件与源文件同目录，命名为 `xxx.spec.ts`
- 使用 Vitest + @vue/test-utils
- Mock 外部依赖（API、WebSocket），不 mock 内部逻辑
- 测试用例描述使用中文
- 覆盖正常路径和关键边界情况
