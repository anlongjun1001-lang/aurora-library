---
name: aurora-ws-http-table
description: 用于金融交易系统中高频数据表格场景的 WebSocket + HTTP 混合数据请求方案。支持初始 HTTP 数据加载、实时 WebSocket 增量更新、哨兵行分页机制、多字段排序、待处理队列。当需要将表格组件的 WebSocket 实时推送与 HTTP 分页请求结合使用时触发此 skill。
---

# Aurora WebSocket + HTTP 表格数据 Hook

## 概述

针对金融交易系统中的高频数据表格场景，提供一套可复用的 Vue Composable，同时支持：

- **HTTP 请求**：初始数据加载、分页加载、数据刷新
- **WebSocket 实时推送**：增量数据更新、数据删除、筛选请求
- **哨兵行机制**：实现高性能的无偏移分页
- **虚拟滚动渲染优化**：三层防御体系应对高频推送下的 UI 闪动

内部采用 **策略模式**（排序比较）和 **状态模式**（加载状态机），集中管理复杂度。

## 使用场景

此 skill 适用于以下场景：

1. **实时交易数据表格**：订单簿、成交记录、委托列表等需要实时更新的表格
2. **高频率数据推送**：WebSocket 每秒推送多条更新，需要高效合并到表格
3. **大数据分页**：避免传统 offset 分页性能问题，使用哨兵行实现无偏移分页
4. **多表复用**：相同数据获取模式在多个表格中使用

## 核心特性

- 哨兵行分页机制（`pageSize + 1` 条，默认 31 条首屏，30 条后续）
- WebSocket 实时增量更新与删除
- 多字段组合排序（策略模式，支持 date/number/string）
- 自定义排序比较函数 + 运行时动态切换排序配置
- 增量字段更新（`updatePartialPushData`，只更新指定字段保留其他字段）
- 可见字段前置过滤（非可见字段变更静默更新，不触发 UI 重渲染）
- 微任务批量合并（`_scheduleSlice`，同微任务内多次变更合并为一次）
- 待处理队列机制（列表加载完成前缓存推送数据）
- 加载状态机集中管理（`LoadStateMachine`，消除分散的 isLoading 设置）
- 竞态防护（`reloadGeneration` 世代计数器 + `loadPromise` Promise 锁）
- WebSocket 断线重连后自动刷新（含冷却期）
- 组件卸载后安全保护（`isDisposed` 检查）
- 完整的错误处理回调
- TypeScript 完整类型支持
- 自动 WebSocket 订阅清理

## 快速开始

### 1. 复制实现文件

将 `assets/useWebSocketTableData.ts` 复制到项目的 `src/composables/` 目录：

```bash
cp assets/useWebSocketTableData.ts src/composables/
```

### 2. 基础使用示例

```typescript
import { useWebSocketTableData } from '@/composables/useWebSocketTableData'
import { getInstructionInfoList } from '@/views/autoOrder/service'
import type { ExecutionDetailsItem } from './data.d'

const {
  tableData,
  isLoading,
  hasMore,
  pendingCount,
  loadData,
  reloadData,
  sendFilterRequest,
  updatePartialPushData,
  updateSortFields
} = useWebSocketTableData<ExecutionDetailsItem>({
  // WebSocket 配置
  subscriptionTopic: 'inv.trade.auto-exec',
  filterRequestTopic: 'inv.trade.auto-exec.filter-revised.v1',
  pushDataType: 'inv.trade.auto-exec.push-data.v1',
  deleteDataType: 'inv.trade.auto-exec.delete-ins-info-data.v1',
  filterResponseType: 'inv.trade.auto-exec.filter-revised-resp.v1',

  // HTTP 配置
  fetchData: getInstructionInfoList,
  buildParams: (offset, limit) => ({
    conditionGroup: buildFilters(),
    sorts: buildSort(),
    limit,
    offset
  }),

  // 排序配置：多字段组合排序
  sortFields: [
    { field: 'directionDate', type: 'date', desc: true },
    { field: 'instructionId', type: 'number', desc: true }
  ],

  // 数据配置
  idField: 'insInnerId',
  pageSize: 30,

  // 【重要】可见字段列表：非可见字段变更不触发整表重建
  visibleFields: [
    'instructionId', 'fundName', 'securityCode', 'symbol', 'direction',
    'directionDate', 'netPrice', 'yield', 'orderQty', 'settleSpeed',
    'rivalOrgName', 'rivalName', 'rivalTraderName', 'autoExecPrivilege',
    'autoExecState', 'orderState', 'executorName', 'directorName',
    'adviseId', 'orderId', 'quoteType', 'dialogueTip', 'quoteSide',
    'orderInfo', 'executorId', 'directorId', 'dealNo'
  ] as (keyof ExecutionDetailsItem)[],

  // 错误处理
  onSendError: (error, params) => {
    console.error('发送筛选请求失败:', error)
  },
  onFetchError: (error, params) => {
    console.error('获取数据失败:', error)
  }
})
```

### 3. 模板集成

```vue
<template>
  <div>
    <AuroraTable
      :data="tableData"
      :loading="isLoading"
      @load-more="handleLoadMore"
    />
    <div v-if="pendingCount > 0" class="pending-badge">
      {{ pendingCount }} 条待更新
    </div>
  </div>
</template>

<script setup>
// 加载更多
const handleLoadMore = () => {
  if (isLoading.value || !hasMore.value) return
  loadData(tableData.value.length)
}

// 刷新按钮 - 只发送筛选请求
const handleRefresh = () => {
  sendFilterRequest()
}

// 筛选条件变化时重新加载
const handleFilterChange = () => {
  reloadData()
}
</script>
```

## 配置选项详解

### WebSocket 配置

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `subscriptionTopic` | string | ✓ | WebSocket 订阅主题 |
| `filterRequestTopic` | string | ✓ | 筛选请求发送主题 |
| `pushDataType` | string | ✓ | 增量推送数据消息类型 |
| `deleteDataType` | string | ✓ | 删除数据消息类型 |
| `filterResponseType` | string | ✓ | 筛选响应消息类型 |

### HTTP 配置

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `fetchData` | `(params: any) => Promise<T[]>` | ✓ | HTTP 数据请求函数 |
| `buildParams` | `(offset: number, limit: number) => any` | ✓ | 构建请求参数的函数 |

### 排序配置（二选一）

**方式一：使用 sortFields 配置数组**

```typescript
sortFields: [
  { field: 'directionDate', type: 'date', desc: true },
  { field: 'instructionId', type: 'number', desc: true },
  { field: 'name', type: 'string', desc: false }
]
```

**方式二：使用自定义比较函数**

```typescript
customCompare: (a, b) => {
  const dateA = new Date(a.directionDate).getTime()
  const dateB = new Date(b.directionDate).getTime()
  if (dateA !== dateB) return dateB - dateA
  return b.instructionId - a.instructionId
}
```

优先级：`customCompare` > `sortFields`

### 数据配置

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| `idField` | `keyof T` | ✓ | - | 唯一标识字段 |
| `isEqual` | `(a: T, b: T) => boolean` | - | `lodash.isEqual` | 自定义数据比较函数 |
| `pageSize` | number | - | 30 | 每页数据条数 |
| `enablePendingQueue` | boolean | - | true | 是否启用待处理队列 |
| `visibleFields` | `(keyof T)[]` | - | - | **可见字段列表**：只在这些字段变更时触发响应式更新。不在列表中的字段变更将静默 Object.assign 原地更新。不传或传空数组表示所有字段变更都触发更新（保持旧行为） |
| `cleanupEvents` | `CleanupEvent[]` | - | - | WebSocket 清理事件配置，透传给 `useSubscription` |
| `cleanupTimeoutMs` | number | - | - | 清理超时时间（毫秒） |

### 错误处理回调

| 参数 | 类型 | 说明 |
|------|------|------|
| `onSendError` | `(error: Error, params: any) => void` | 请求发送失败回调 |
| `onFetchError` | `(error: Error, params: any) => void` | 数据获取失败回调 |
| `onWebSocketError` | `(error: any, envelope: any) => void` | WebSocket 响应错误回调 |
| `onProcessError` | `(error: Error, operation: string, data: any) => void` | 数据处理错误回调 |

## 返回值

| 属性/方法 | 类型 | 说明 |
|-----------|------|------|
| `tableData` | `Ref<T[]>` | 表格数据 |
| `isLoading` | `Ref<boolean>` | 加载状态 |
| `hasMore` | `Ref<boolean>` | 是否还有更多数据 |
| `pendingCount` | `Ref<number>` | 待处理推送数据数量 |
| `loadData(offset?)` | `Promise<void>` | 加载数据（支持分页） |
| `reloadData()` | `Promise<void>` | 重新加载数据（清空后从头加载） |
| `refreshData()` | `Promise<void>` | 刷新当前数据（不清空） |
| `clearData()` | `void` | 清除所有数据 |
| `sendFilterRequest()` | `Promise<void>` | 手动发送筛选请求（用于刷新按钮） |
| `handlePushItem(item)` | `void` | 手动处理推送数据 |
| `handleDeleteItems(ids)` | `void` | 手动处理删除数据 |
| `updatePartialPushData(item, fields)` | `void` | **增量更新推送数据**：只更新指定字段，保留其他字段不变。排序字段变更时自动触发重排 |
| `updateSortFields(sortFields)` | `void` | **运行时更新排序字段配置**：用户切换排序时调用，用于同步 hook 内部比较器 |
| `updateCustomCompare(compare)` | `void` | **运行时更新自定义比较函数** |

## 关键方法说明

### loadData vs reloadData vs refreshData vs sendFilterRequest

| 方法 | 作用 | 适用场景 |
|------|------|----------|
| `sendFilterRequest()` | 只发送 WebSocket 筛选请求，不操作本地数据 | 父组件刷新按钮，触发后端重新计算筛选结果 |
| `reloadData()` | 清空本地数据 + 发送筛选请求 + 等待响应后加载 | 筛选条件变化，需要重新加载整个表格 |
| `refreshData()` | 不清空本地数据，重新获取当前已加载的数据 | 数据可能已过时，需要刷新但不改变位置 |
| `loadData(offset)` | 加载指定偏移量的分页数据 | 滚动加载更多 |

### 方法调用互斥

- `sendFilterRequest`、`loadData`、`reloadData`、`refreshData` 均通过 **状态机** (`LoadStateMachine.canLoad()`) 和 **Promise 锁** (`loadPromise`) 互斥，不可能并发执行
- `reloadData` 使用**世代计数器** (`reloadGeneration`)，快速连续调用时只有最新世代的结果被保留

## 内部实现要点

### 数据流架构

```
WebSocket 订阅 (subscriptionTopic)
    ↓
消息分发（根据 type 字段）
    ↓
├─ pushDataType ──→ 增量数据处理 ──→ 二分查找插入 ──→ tableData
├─ deleteDataType ─→ 删除数据处理 ──→ splice + _scheduleSlice ──→ tableData
└─ filterResponseType → 触发 HTTP 加载 ──→ fetchData ──→ tableData

HTTP 请求 (fetchData)
    ↓
sentinelRow 机制（无偏移分页）
    ↓
数据合并与去重（基于 idField）
    ↓
tableData
```

### 哨兵行机制

- **首次加载**：请求 `pageSize + 1` 条数据（如 30 条展示 + 1 条哨兵行）
  - 如果返回数据不足 `pageSize + 1` 条（即首次加载数据 < `pageSize + 1` 条）：
    - 所有数据直接展示，最后一条作为哨兵行
    - **新推送数据无条件插入列表**（不比较哨兵行）
    - 插入时判断新数据是否比当前哨兵行"新"，是则更新哨兵行
    - 达到 `pageSize + 1` 条后恢复正常哨兵行逻辑
- **后续加载**：请求 `pageSize` 条数据（`pageSize - 1` 条新数据 + 1 条新哨兵行交换）
- **哨兵行作用**：作为增量数据推送的分界线，比哨兵行旧的数据才插入

### 数据不足 FETCH_LIMIT 条时的特殊处理

当列表数据少于 `FETCH_LIMIT`（`pageSize + 1`）条时（首次加载数据不足或删除后数据减少），哨兵行机制会切换为**无限制模式**：

1. **推送数据处理**：新数据无条件插入列表（不进行哨兵行比较）
2. **哨兵行更新**：每次插入后判断新数据是否比当前哨兵行"新"（按排序规则），是则更新哨兵行
3. **恢复分页**：当数据量达到 `FETCH_LIMIT` 条时，自动恢复标准哨兵行分页逻辑
4. **删除处理**：删除后如果数据 < `FETCH_LIMIT` 条，清除哨兵行但**不强制设置 hasMore=false**

### WebSocket 订阅自动清理

Hook 内部使用 `useSubscription`，它会自动绑定到组件的 Vue 生命周期：
- 组件挂载时自动订阅
- 组件卸载时自动取消订阅
- 卸载时同时设置 `isDisposed = true`，防止异步回调继续执行

### 重连刷新逻辑

- 监听 `wsClient` 的 `reconnected` 事件
- 仅在 `hasLoadedOnce.value === true` 时触发刷新（从未加载过则忽略）
- **冷却期** (`RECONNECT_RELOAD_COOLDOWN = 5000ms`)：5 秒内多次重连只触发一次刷新
- 重连刷新前清空 `pendingPushes` 队列
- 组件卸载后（`isDisposed === true`）不会触发刷新

## 架构设计模式

### 策略模式 — 排序比较

```
SortStrategy (接口: compare)
  ├── NumberSortStrategy  — 数值比较（处理 NaN）
  ├── StringSortStrategy  — 字符串 localeCompare
  └── DateSortStrategy    — 日期比较（支持 Date/number/string 多种输入）

SortStrategyRegistry (单例注册中心)
  └── resolve(type) → SortStrategy
```

**收益**：新增排序类型只需注册新策略，无需修改比较函数主体。`createCompareFunction` 中原来的 `switch(config.type)` 被策略查找替代。

### 状态模式 — 加载状态机

```
LoadState: IDLE → LOADING → LOADED / ERROR

LoadStateMachine:
  - canLoad(): boolean        // state !== LOADING
  - startLoading(): void      // → LOADING, isLoading = true
  - finishLoading(): void     // → LOADED,  isLoading = false
  - setError(): void          // → ERROR,  isLoading = false
  - setIdle(): void           // → IDLE,   isLoading = false
```

**收益**：`isLoading` 的 true/false 不再分散在 9+ 处代码中，而是通过状态机集中管理，不可能进入 `isLoading=true && isError=true` 的非法组合。

## 虚拟滚动渲染优化（三层防御体系）

在 TanStack Table + `@tanstack/vue-virtual` 场景下，WebSocket 高频推送会导致表格行内悬浮元素（Tooltip）反复闪动。核心根因是 `tableData.value = tableData.value.slice()` 无条件替换整个数组引用，导致整表重建。

### 第一层：微任务批量合并（`_scheduleSlice`）

将 `tableData.value = tableData.value.slice()` 推迟到当前微任务末尾执行。同一微任务内的多次数组变更合并为一次 `.slice()` 调用。N 次推送 → 1 次 TanStack Table RowModel 重建。

涉及 5 个调用点：`insertPushData`（3 处）、`updatePartialPushData`（1 处）、`handleDeleteData`（1 处）。全部使用 `_scheduleSlice()` 替代直接 `.slice()`。

### 第二层：变化检测前置（`visibleFields` 静默更新）

在 `insertPushData` 中，`isEqual` 全量匹配之后，新增可见字段检查：
- 如果推送更新的字段均不在 `visibleFields` 列表中 → `Object.assign` 静默更新后直接返回
- 不调用 `_scheduleSlice()`，不触发整表重建
- 后台字段（`fundId`、`fundCode`、`combiCode` 等内部标识）变更时完全不触发 UI 更新

### 第三层：`v-memo` 跳过无变更渲染

在表格模板中，对 float-action `<td>` 使用 `v-memo="[row.original]"`：
- 当 `row.original` 对象引用不变（`Object.assign` 原地更新）时，Vue 完全跳过该 `<td>` 的子树 patch
- Tooltip 不重新挂载，CSS transition 不触发
- **要求 Vue ≥ 3.5.31**（修复了 `v-memo` 在动态 `v-for` 列表中 `el is null` 的运行时错误）

### 三层叠加效果

```
WebSocket 推送 (N条/微任务)
  │
  ├─[第一层] _scheduleSlice 合并 → 仅 1 次 slice()
  │
  ├─[第二层] visibleFields 过滤非可见字段变更 → 静默更新
  │
  └─[第三层] v-memo 发现 original 同引用 → 跳过 FloatAction 渲染
```

### 配套：stableRowCount

在调用方表格组件中，用 `ref` 缓存行数，只在行数真正变化时才更新 `useVirtualizer` 的 `count` 参数，避免虚拟滚动器无意义的位置重算：

```typescript
const stableRowCount = ref(0)
watch(() => rows.value.length, (newCount) => {
  if (stableRowCount.value !== newCount) stableRowCount.value = newCount
}, { immediate: true })
```

### 配套：getItemKey

为 `useVirtualizer` 提供 `getItemKey`，使用数据行唯一标识替代默认的 index-based key：

```typescript
getItemKey: (index: number) => {
  const row = rows.value[index]
  return row?.id ?? `index-${index}`
}
```

## 排序配置同步模式（必须遵守）

`useWebSocketTableData` 内部使用自己的排序比较器进行增量数据二分查找插入。当用户切换排序时，**必须同步更新 hook 内部的排序配置**，否则增量推送数据会插入到错误位置。

### 标准模式

```typescript
// 1. 解构出 updateSortFields
const { tableData, updateSortFields, reloadData, /* ... */ } = useWebSocketTableData<T>({ /* ... */ })

// 2. 定义排序字段类型映射表
const SORT_FIELD_TYPE_MAP: Record<string, SortFieldType> = {
  'instructionId': 'number',
  'fundName': 'string',
  'directionDate': 'date',
  // ...覆盖所有可排序列
}

// 3. 抽取 syncSortFields 统一排序同步逻辑
const syncSortFields = () => {
  const field = sortState.value.field || 'defaultField'
  const desc = sortState.value.desc ?? true
  const fieldType = SORT_FIELD_TYPE_MAP[field]
  if (!fieldType) {
    console.warn(`[PageName] 排序字段 "${field}" 未在 SORT_FIELD_TYPE_MAP 中注册，默认使用 string 比较`)
  }
  updateSortFields([
    { field: field as any, type: fieldType || 'string', desc }
  ])
}

// 4. 用户主动切换排序时调用
const handleSortChange = () => {
  syncSortFields()
  reloadData()
}

// 5. 初始化时（从 Store 恢复排序状态后）也要调用
const loadConfigAndReload = () => {
  try {
    loadTableConfigs()  // 从 Store 恢复 sortState
  } finally {
    syncSortFields()    // 确保 hook 内部排序配置同步
    reloadData()
  }
}
```

## WebSocket 增量更新模式

### insertPushData — 全量替换

适用于 WebSocket 推送完整数据对象的场景：

```typescript
// hook 内部自动处理（由 pushDataType 消息触发）
// 手动调用
handlePushItem(newItem)
```

### updatePartialPushData — 增量字段更新

适用于 WebSocket 只推送变更字段的场景（如只推送 `orderState` 和 `autoExecState`）：

```typescript
// 手动调用：只更新 orderState 和 autoExecState 字段
updatePartialPushData(item, ['orderState', 'autoExecState'])
```

内部逻辑：
- 排序字段变更 → 旧位置 splice + 新对象创建 + 重新二分查找插入
- 非排序字段变更 → 直接原地 Object.assign + `_scheduleSlice()`

## 高级示例

### 自定义排序（业务优先级）

```typescript
const { tableData, isLoading } = useWebSocketTableData<ExecutionDetailsItem>({
  // ... 其他配置

  customCompare: (a, b) => {
    const dateA = new Date(a.directionDate).getTime()
    const dateB = new Date(b.directionDate).getTime()
    if (dateA !== dateB) return dateB - dateA

    const priorityMap: Record<number, number> = { 7: 0, 1: 1 }
    const priorityA = priorityMap[a.autoExecState] ?? 999
    const priorityB = priorityMap[b.autoExecState] ?? 999
    if (priorityA !== priorityB) return priorityA - priorityB

    return b.instructionId - a.instructionId
  }
})
```

### 多表格复用

```typescript
// 表格 A：执行明细
const execHook = useWebSocketTableData<ExecutionDetailsItem>({
  subscriptionTopic: 'inv.trade.auto-exec',
  filterRequestTopic: 'inv.trade.auto-exec.filter.v1',
  pushDataType: 'inv.trade.auto-exec.push.v1',
  deleteDataType: 'inv.trade.auto-exec.delete.v1',
  filterResponseType: 'inv.trade.auto-exec.filter-resp.v1',
  fetchData: getExecutionList,
  buildParams: (offset, limit) => ({ offset, limit }),
  sortFields: [{ field: 'directionDate', type: 'date', desc: true }],
  idField: 'insInnerId'
})

// 表格 B：订单列表
const orderHook = useWebSocketTableData<OrderItem>({
  subscriptionTopic: 'inv.trade.order',
  filterRequestTopic: 'inv.trade.order.filter.v1',
  pushDataType: 'inv.trade.order.push.v1',
  deleteDataType: 'inv.trade.order.delete.v1',
  filterResponseType: 'inv.trade.order.filter-resp.v1',
  fetchData: getOrderList,
  buildParams: (offset, limit) => ({ offset, limit }),
  sortFields: [{ field: 'createTime', type: 'date', desc: true }],
  idField: 'orderId'
})
```

## 注意事项

1. **必须提供排序配置**：`sortFields` 或 `customCompare` 至少提供一个，否则抛出错误
2. **ID 字段类型**：支持 string 和 number 类型，内部统一转为 string 比较。`null`/`undefined` 值返回空字符串 `''` 而非 `"undefined"`
3. **WebSocket payload 类型**：筛选响应的 payload 支持 `string`、`ArrayBuffer`、`object`（`{ success: true }` / `{ code: 200 }` / `{ status: 'ok' }`）三种格式
4. **依赖要求**：需要项目已安装 `lodash-es`、Vue 3（虚拟滚动优化要求 Vue ≥ 3.5.31）和 `@tanstack/vue-virtual`
5. **WebSocket 客户端**：依赖项目中的 `wsClient` 和 `useSubscription` 实现
6. **API 兼容性**：所有公共类型、Options、Return 接口保持向后兼容

## 文件清单

- `assets/useWebSocketTableData.ts` - Hook 实现文件（复制到 src/composables/）

## 迁移指南

从原有 ExecutionDetails 实现迁移：

1. 复制 `useWebSocketTableData.ts` 到 `src/composables/`
2. 删除原组件中的 WebSocket/HTTP 混合逻辑（约 220 行）
3. 使用 Hook 替换，配置相应参数
4. 将 `handleRefresh` 改为调用 `sendFilterRequest()` 而非 `reloadData()`
5. 实现 `syncSortFields()` 排序配置同步模式（见上文）
6. 传入 `visibleFields` 以启用第二层渲染优化
7. 表格组件中实现 `stableRowCount` + `getItemKey` + `v-memo` 三层防御
8. 测试验证功能正常

---

## 检查清单（易遗漏项）

以下是在使用此 Hook 的页面中**容易遗漏**的配置和实现项，逐项核对：

### 🔴 必须（缺少将导致功能异常）

- [ ] **解构 `updateSortFields`**：`useWebSocketTableData` 返回值中解构出 `updateSortFields`，否则无法同步排序配置
- [ ] **定义 `SORT_FIELD_TYPE_MAP`**：覆盖所有 `table-columns.ts` 中 `sortable: true` 的列，将列 key 映射到 `SortFieldType`
- [ ] **抽取 `syncSortFields()` 函数**：统一排序配置同步逻辑（与 `buildSort()` 逻辑保持一致）
- [ ] **`handleSortChange` 中调用 `syncSortFields()` + `reloadData()`**：仅调用 `reloadData()` 而不同步 hook 内部排序配置，增量推送将插入错误位置
- [ ] **初始化时调用 `syncSortFields()`**：`onMounted` 中 `loadTableConfigs()` 从 Store 恢复了用户上次保存的 `sortState`，但 `updateSortFields` 只有在用户主动点击表头时才被调用。必须在 `reloadData()` 前调用 `syncSortFields()`
- [ ] **未映射字段的兜底处理**：`SORT_FIELD_TYPE_MAP[field]` 未找到时添加 `console.warn` 提示，防止静默退化
- [ ] **配置 `visibleFields`**：传入表格可见列的字段列表，排除后台标识字段（`fundId`、`fundCode`、`combiCode` 等）。不传则所有字段变更都触发整表重建
- [ ] **确保 `pageSize` 参数一致**：`useWebSocketTableData` 的 `pageSize` 与 `buildParams` 中的 limit 逻辑匹配
- [ ] **`v-if` 条件覆盖所有影响 FloatAction 可见性的字段**：使用 `v-memo="[row.original]"` 而非仅 `[dialogueTip]`，因为 `orderState`/`quoteType` 等通过 `canOpenExpandAnalysis` 影响 `v-if` 结果

### 🟠 强烈建议（缺少将导致性能/体验问题）

- [ ] **实现 `stableRowCount`**：在表格组件中缓存行数 ref，避免 `useVirtualizer` 的 `count` 频繁变化触发位置抖晃
- [ ] **配置 `getItemKey`**：为 `useVirtualizer` 提供基于数据行 ID 的 key 函数，减少数据插入时的不必要 DOM 重建
- [ ] **FloatAction 使用 `v-memo` 或子组件**：Vue ≥ 3.5.31 推荐内联 `v-memo="[row.original]"`；旧版本提取为子组件，依赖组件级 props 对比跳过渲染
- [ ] **`v-memo` 键选择 `[original]` 而非 `[dialogueTip]`**：后者遗漏影响 `v-if` 结果的其他字段
- [ ] **确保 Vue ≥ 3.5.31**：低版本在 `v-memo` + 动态 `v-for` 组合下会产生 `el is null` 运行时错误
- [ ] **处理 `setSubTableRef` el 为 `null` 的情况**：模板 `ref` 回调中 `el` 为 `null` 时应 `delete subTableRefs[index]` 清理旧引用，而非仅忽略

### 🟡 建议（增强健壮性）

- [ ] **WebSocket 清理配置**：如有页面切换时清理旧数据的特殊需求，传入 `cleanupEvents` 和 `cleanupTimeoutMs`
- [ ] **错误回调**：至少提供 `onFetchError` 和 `onWebSocketError`，避免静默失败（production 环境无 console.error）
- [ ] **`idField` 选择**：确保选择的字段值在服务端全局唯一且稳定不变（如 `insInnerId`），避免使用可能重复或变化的字段
- [ ] **InquiryList 同样需要排序同步**：与 ExecutionDetails 模式一致，也需要实现 `syncSortFields()` + `SORT_FIELD_TYPE_MAP`

### 架构约束（不可违反）

- [ ] **不要在初始化时用 `let` 存储 `sortFields`**：必须通过 `ref` 存储，`computed` 派生 `currentCompareFunction`，保证响应式追踪
- [ ] **不要在 `reloadData` 中直接操作 `pendingPushes`**：使用 `reloadGeneration` 世代计数器判断是否最新世代
- [ ] **不要跳过 `_scheduleSlice()` 直接用 `.slice()`**：5 处调用点必须使用 `_scheduleSlice()` 才能获得微任务合并效果
- [ ] **不要在 `handleDeleteData` 中强制 `hasMore = false`**：删除后如果此前 `hasMore` 为 true，不应改变
- [ ] **不要在 `clearData` 中遗漏 `hasLoadedOnce = false`**：否则重连判断异常
- [ ] **不要用魔法数字 `31`**：使用 `FETCH_LIMIT = pageSize + 1` 常量
- [ ] **不要在 `handlePushData` 中仅判断 `!sentinelRow.value`**：必须同时判断 `!hasLoadedOnce.value`，区分"从未加载"和"已加载但列表为空"
- [ ] **不要在空数据响应分支中遗漏 `hasLoadedOnce = true` 和 `processPendingPushes()`**：否则列表从空恢复到有数据时增量推送无法插入
