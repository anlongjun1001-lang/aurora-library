# Aurora 前端 EDA PB 架构接入规范

> 适用范围：所有需要通过 EDA + Protocol Buffers + WebSocket 接入后端实时事件流的业务页面。
> 版本：v1.0
> 日期：2026-06-16

---

## 1. 核心目标

本规范确保前端在接入后端 EDA PB 事件流时：

- 通用能力只沉淀一次；
- 业务页面只写配置，不写通信/解码/合并逻辑；
- 代码可读、可追溯、不冗余；
- 未来新业务的接入成本降到最低。

---

## 2. 目录结构（强制）

```text
src/eda/                          # 通用 EDA 能力，所有业务复用
├── README.md                     # 本规范索引与快速接入说明
├── protocol/                     # PB Envelope 解码、Schema 管理
│   ├── edaEnvelope.ts            # 通用 Envelope 类型与解码
│   ├── edaSchemaRegistry.ts      # PB Schema 注册与查找
│   └── edaProtoLoader.ts         # proto/schema 加载（生产推荐自动生成）
├── connection/                   # WebSocket 连接、心跳、重连
│   └── edaConnection.ts
├── subscription/                 # 订阅状态机、请求-响应关联
│   └── edaSubscription.ts
├── data-merge/                   # 快照 + 增量事件合并
│   └── edaDataMerger.ts
├── recovery/                     # 断线恢复、缓存溢出、sequence 断层
│   └── edaRecoveryPolicy.ts
└── flow/                         # 业务 flow 配置与统一入口
    ├── edaFlowConfig.ts          # flow 配置类型定义
    └── useEdaFlow.ts             # 业务页面统一入口 composable

src/views/{business}/             # 业务页面
├── edaFlowConfig.ts              # 当前业务 flow 配置
└── Index.vue                     # useEdaFlow(config) + 展示
```

### 2.1 目录职责边界

| 目录 | 负责 | 不负责 |
|------|------|--------|
| `src/eda/protocol/` | PB 解码、Envelope 字段解析、Schema 注册 | 连接管理、业务逻辑、UI 展示 |
| `src/eda/connection/` | WebSocket 连接、心跳、重连、连接状态 | PB 解码、业务合并、页面状态 |
| `src/eda/subscription/` | 订阅生命周期、corr 关联、超时重试 | 连接底层、业务合并 |
| `src/eda/data-merge/` | snapshot + events 合并、去重、rowVersion 比较、tombstone | 通信、订阅、UI |
| `src/eda/recovery/` | 断线恢复、sequence 断层、缓存溢出策略 | 具体业务字段含义 |
| `src/eda/flow/` | 统一入口 `useEdaFlow`、flow 配置类型 | 业务字段、页面渲染 |
| `src/views/{business}/edaFlowConfig.ts` | 当前业务 flow 的配置 | 通用能力实现 |
| `src/views/{business}/Index.vue` | 展示数据、响应状态、触发刷新 | 通信/解码/合并实现 |

---

## 3. 业务接入流程（强制）

所有业务页面接入 EDA PB 时，必须按以下步骤执行：

1. **确认业务 flow**
   - 格式：`domain.capability.entity.version`
   - 例如：`inv.invest.intention.v1`

2. **确认业务事件类型**
   - 格式：`domain.capability.entity.action.version`
   - 例如：`inv.invest.intention.create.v1`

3. **确认业务字段**
   - 主键字段（如 `intentionId`）
   - 行级版本字段（如 `rowVersion`）
   - 删除状态语义（如 `DELETED`）

4. **确认恢复策略**
   - `full`：断线后重新订阅 + 拉快照 + 合并
   - `subscribe-only`：仅恢复订阅，不重新拉快照

5. **在业务模块下新增 `edaFlowConfig.ts`**
   - 只放配置，不写逻辑。

6. **页面使用 `useEdaFlow(config)`**
   - 消费 `rows`、`loading`、`error`、`refresh`。
   - 不直接调用 WebSocket、PB decode、merge。

---

## 4. 业务配置示例

```typescript
// src/views/trading/intention/edaFlowConfig.ts
import type { EdaFlowConfig } from '@/eda/flow/edaFlowConfig'

export const intentionFlowConfig: EdaFlowConfig = {
  flow: 'inv.invest.intention.v1',
  keyField: 'intentionId',
  versionField: 'rowVersion',
  recoveryMode: 'full',
  snapshotEndpoint: '/api/intentions:snapshot',
  schemaName: 'inv.invest.IntentionEvent',
}
```

```vue
<!-- src/views/trading/intention/Index.vue -->
<script setup lang="ts">
import { useEdaFlow } from '@/eda/flow/useEdaFlow'
import { intentionFlowConfig } from './edaFlowConfig'

const { rows, loading, error, refresh } = useEdaFlow(intentionFlowConfig)
</script>

<template>
  <div>
    <button @click="refresh">刷新</button>
    <p v-if="loading">加载中...</p>
    <p v-if="error">错误：{{ error.message }}</p>
    <table>
      <tr v-for="row in rows" :key="row[intentionFlowConfig.keyField]">
        <td>{{ row[intentionFlowConfig.keyField] }}</td>
        <td>{{ row.state }}</td>
      </tr>
    </table>
  </div>
</template>
```

---

## 5. 禁止行为（红线）

1. **禁止业务页面直接创建 WebSocket 连接。**
   - 统一通过 `useEdaFlow`。

2. **禁止业务页面直接写 PB decode/encode。**
   - 统一通过 `src/eda/protocol/`。

3. **禁止业务页面直接写快照合并逻辑。**
   - 统一通过 `src/eda/data-merge/`。

4. **禁止多个业务页面重复实现 client + merge。**
   - 重复代码必须提炼到 `src/eda/`。

5. **禁止把通用 EDA 能力写进 `src/utils` 或业务组件里。**
   - `src/utils/` 只放与 EDA 无关的通用工具。

6. **禁止业务页面把 EDA 通信细节和 UI 渲染混在一起。**
   - 通信细节在 `src/eda/`，UI 在业务页面。

---

## 6. 可读性要求

1. **每个 TS 文件顶部必须写清楚职责边界。**
   - 这个文件负责什么；
   - 不负责什么；
   - 与上下游的关系。

2. **每个方法必须写注释。**
   - 方法用途；
   - 参数含义；
   - 返回值含义；
   - 关键边界说明。

3. **调用链必须清晰。**
   - 页面 → `useEdaFlow` → `subscription` → `connection` → `protocol` → `data-merge`。
   - 不得出现跨层级调用或循环依赖。

4. **一个文件只负责一个概念。**
   - 不要把连接、解码、合并、状态都写在一起。

---

## 7. 后续任务触发规则

任何涉及 EDA PB 接入的新任务，主 Agent 必须在 Stage 0 检查本规范，并确保：

- [ ] 通用能力改动是否落在 `src/eda/`；
- [ ] 业务页面是否只新增配置；
- [ ] 是否避免在业务页面写通信/解码/合并；
- [ ] 是否保持了调用链清晰和文件职责单一。
