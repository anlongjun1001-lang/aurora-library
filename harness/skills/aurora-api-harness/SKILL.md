---
name: aurora-api-harness
description: Aurora项目API对接标准操作手册。定义service.ts开发、类型定义、错误处理和Mock数据的标准流程，确保AI生成的API代码规范、类型安全、易于维护。
trigger:
  - aurora-api-harness
  - API开发
  - service.ts
  - 接口对接
---

# Aurora API开发Harness - 接口对接标准操作手册

## 核心理念

API层是前后端的契约层。好的API层应该**类型完整、错误处理完善、Mock数据规范**。本Harness提供API开发的标准流程，防止AI生成类型不安全、错误处理缺失的API代码。

## 一、文件组织规范

### 1.1 文件位置

```
src/views/{module}/
├── service.ts          # API请求和类型定义
├── components/
└── composables/
```

### 1.2 文件结构

```typescript
// service.ts 标准结构

// 1. 导入
import { jsonRequest } from '@/utils/json-request'

// 2. 常量定义
const API_BASE_PREFIX = import.meta.env.VITE_API_BASE_PREFIX

// 3. 类型定义
export interface XxxRequest { }
export interface XxxResponse { }

// 4. API方法
export function apiXxx(params: XxxRequest): Promise<XxxResponse> { }

// 5. 辅助函数（如有）
```

## 二、类型定义规范

### 2.1 接口命名规范

| 类型 | 命名规范 | 示例 |
|------|----------|------|
| 请求参数 | `XxxRequest` | `GetOrderListRequest` |
| 响应数据 | `XxxResponse` | `OrderListResponse` |
| 列表项 | `XxxItem` | `OrderItem` |
| 查询参数 | `XxxQuery` | `OrderListQuery` |
| 表单数据 | `XxxForm` | `OrderCreateForm` |

### 2.2 类型定义标准模板

```typescript
/**
 * 订单列表查询参数
 */
export interface GetOrderListRequest {
  /** 当前页码 */
  pageNum?: number
  /** 每页条数 */
  pageSize?: number
  /** 订单状态 */
  status?: OrderStatus
  /** 开始时间 */
  startTime?: string
  /** 结束时间 */
  endTime?: string
}

/**
 * 订单列表响应
 */
export interface OrderListResponse {
  /** 数据列表 */
  list: OrderItem[]
  /** 总条数 */
  total: number
  /** 当前页码 */
  pageNum: number
  /** 每页条数 */
  pageSize: number
}

/**
 * 订单列表项
 */
export interface OrderItem {
  /** 订单ID */
  id: number
  /** 订单编号 */
  orderNo: string
  /** 订单状态 */
  status: OrderStatus
  /** 创建时间 */
  createTime: string
  /** 更新时间 */
  updateTime: string
}

/**
 * 订单状态枚举
 */
export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled'
```

### 2.3 类型映射规则

| Java类型 | TypeScript类型 | 说明 |
|----------|----------------|------|
| Integer/Long | `number` | |
| String | `string` | |
| Double/Float/BigDecimal | `number` | |
| Boolean | `boolean` | |
| List<T> | `T[]` | |
| Map<K, V> | `Record<K, V>` | |
| Date | `string` | ISO格式 |
| BigDecimal(金额) | `string` | 精度要求 |
| Enum | `union type` 或 `enum` | |

### 2.4 可选字段规范

```typescript
// 正确的可选字段定义
export interface Request {
  /** 必填字段 */
  requiredField: string
  /** 可选字段 */
  optionalField?: string
  /** 有默认值的字段 */
  fieldWithDefault?: number
}

// 错误的定义（不要使用any）
export interface BadRequest {
  data: any  // ❌ 禁止
}
```

## 三、API方法规范

### 3.1 标准API方法模板

```typescript
/**
 * 获取订单列表
 * @param params 查询参数
 * @returns 订单列表数据
 * @throws 请求失败时抛出错误
 */
export function getOrderList(params?: GetOrderListRequest): Promise<OrderListResponse> {
  return jsonRequest.get(`${API_BASE_PREFIX}/order/list`, { params })
}

/**
 * 创建订单
 * @param data 订单表单数据
 * @returns 创建的订单信息
 */
export function createOrder(data: OrderCreateForm): Promise<OrderItem> {
  return jsonRequest.post(`${API_BASE_PREFIX}/order`, data)
}

/**
 * 更新订单
 * @param id 订单ID
 * @param data 更新数据
 * @returns 更新后的订单信息
 */
export function updateOrder(id: number, data: Partial<OrderCreateForm>): Promise<OrderItem> {
  return jsonRequest.put(`${API_BASE_PREFIX}/order/${id}`, data)
}

/**
 * 删除订单
 * @param id 订单ID
 * @returns 操作结果
 */
export function deleteOrder(id: number): Promise<void> {
  return jsonRequest.delete(`${API_BASE_PREFIX}/order/${id}`)
}
```

### 3.2 API方法命名规范

| HTTP方法 | 命名前缀 | 示例 |
|----------|----------|------|
| GET | `get` | `getOrderList`, `getOrderDetail` |
| POST | `create`/`add`/`submit` | `createOrder`, `submitForm` |
| PUT | `update`/`modify` | `updateOrder`, `modifyStatus` |
| DELETE | `delete`/`remove` | `deleteOrder`, `removeItem` |
| POST(操作) | `do`/`handle` | `doExport`, `handleApprove` |

### 3.3 URL构建规范

```typescript
// 正确：使用环境变量和模板字符串
const API_BASE_PREFIX = import.meta.env.VITE_API_BASE_PREFIX
const url = `${API_BASE_PREFIX}/order/list`

// 错误：硬编码URL
const url = '/api/v1/order/list'  // ❌ 禁止

// 正确：路径参数使用模板字符串
const url = `${API_BASE_PREFIX}/order/${orderId}`

// 正确：查询参数使用jsonRequest的params选项
return jsonRequest.get(url, { params: { pageNum: 1 } })
```

## 四、错误处理规范

### 4.1 错误处理层次

```
API请求 → jsonRequest拦截器 → service层 → composable层 → 组件层
   ↓           ↓                ↓            ↓            ↓
网络错误   统一处理           业务错误      状态管理      UI展示
```

### 4.2 service层错误处理

```typescript
/**
 * 获取订单详情（带错误处理）
 */
export async function getOrderDetail(id: number): Promise<OrderItem | null> {
  try {
    const result = await jsonRequest.get<OrderItem>(
      `${API_BASE_PREFIX}/order/${id}`
    )
    return result
  } catch (error) {
    // 记录错误日志
    console.error(`获取订单详情失败(ID: ${id}):`, error)
    
    // 根据错误类型处理
    if (error instanceof RequestError) {
      if (error.status === 404) {
        // 订单不存在，返回null
        return null
      }
    }
    
    // 其他错误继续抛出
    throw error
  }
}
```

### 4.3 错误类型定义

```typescript
/**
 * 请求错误
 */
export class RequestError extends Error {
  constructor(
    message: string,
    public status?: number,
    public code?: string
  ) {
    super(message)
    this.name = 'RequestError'
  }
}

/**
 * 业务错误
 */
export class BusinessError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message)
    this.name = 'BusinessError'
  }
}
```

## 五、Mock数据规范

### 5.1 Mock文件位置

```
.example/node-utils/json-http-mock/mocks/{module}.js
```

### 5.2 Mock数据标准模板

```javascript
// .example/node-utils/json-http-mock/mocks/order.js

const { success, fail } = require('../utils/response')

module.exports = {
  // 获取订单列表
  'GET /api/v1/order/list': success({
    list: [
      {
        id: 1,
        orderNo: 'ORD2024001',
        status: 'pending',
        createTime: '2024-01-15T10:30:00Z',
        updateTime: '2024-01-15T10:30:00Z'
      },
      {
        id: 2,
        orderNo: 'ORD2024002',
        status: 'processing',
        createTime: '2024-01-15T11:00:00Z',
        updateTime: '2024-01-15T11:30:00Z'
      }
    ],
    total: 2,
    pageNum: 1,
    pageSize: 10
  }),

  // 获取订单详情
  'GET /api/v1/order/1': success({
    id: 1,
    orderNo: 'ORD2024001',
    status: 'pending',
    createTime: '2024-01-15T10:30:00Z',
    updateTime: '2024-01-15T10:30:00Z'
  }),

  // 创建订单
  'POST /api/v1/order': success({
    id: 3,
    orderNo: 'ORD2024003',
    status: 'pending',
    createTime: '2024-01-15T12:00:00Z',
    updateTime: '2024-01-15T12:00:00Z'
  }),

  // 模拟错误场景
  'GET /api/v1/order/999': fail('订单不存在', 404)
}
```

### 5.3 Mock数据生成规则

1. **ID字段**：使用递增数字
2. **名称字段**：使用中文示例
3. **状态字段**：使用合理的默认值
4. **时间字段**：使用ISO 8601格式
5. **列表数据**：生成2-5条示例数据
6. **错误场景**：模拟常见的错误情况

## 六、Envelope请求规范

### 6.1 使用场景

当接口文档中标记 **body: Envelope** 时，使用`postEnvelope`方法。

### 6.2 标准模板

```typescript
/**
 * 手动创建订单
 * @param payload 订单数据
 * @returns 操作结果
 */
export function createOrderManual(payload: OrderCreatePayload): Promise<void> {
  return jsonRequest.postEnvelope({
    url: `${API_BASE_PREFIX}/order/manual`,
    type: 'inv.trade.order-create-manual.v1',
    payload
  })
}
```

### 6.3 Envelope类型命名

- 格式：`inv.{module}.{action}.v{version}`
- 示例：
  - `inv.trade.order-create-manual.v1`
  - `inv.trade.order-cancel-manual.v1`

## 七、API开发检查清单

### 7.1 开发前

- [ ] 确认接口文档完整（路径、方法、参数、响应）
- [ ] 确认是否需要Envelope格式
- [ ] 搜索已有类似接口作为参考

### 7.2 开发中

- [ ] 类型定义完整（请求、响应、枚举）
- [ ] 使用正确的HTTP方法
- [ ] URL使用环境变量拼接
- [ ] 添加JSDoc注释
- [ ] 处理错误场景

### 7.3 开发后

- [ ] Mock数据是否覆盖正常场景和错误场景
- [ ] 类型是否与实际接口一致
- [ ] 是否处理了所有错误情况
- [ ] 是否添加了必要的日志

## 八、常见反模式

### 8.1 类型不完整

```typescript
// ❌ 错误：缺少类型定义
export function getData() {
  return jsonRequest.get('/api/data')
}

// ✅ 正确：完整的类型定义
export interface DataResponse {
  list: DataItem[]
  total: number
}

export function getData(): Promise<DataResponse> {
  return jsonRequest.get(`${API_BASE_PREFIX}/data`)
}
```

### 8.2 错误处理缺失

```typescript
// ❌ 错误：没有错误处理
export function getData() {
  return jsonRequest.get(url)
}

// ✅ 正确：完善的错误处理
export async function getData(): Promise<DataResponse | null> {
  try {
    return await jsonRequest.get(url)
  } catch (error) {
    console.error('获取数据失败:', error)
    return null
  }
}
```

### 8.3 URL硬编码

```typescript
// ❌ 错误：硬编码URL
const url = '/api/v1/order/list'

// ✅ 正确：使用环境变量
const url = `${API_BASE_PREFIX}/order/list`
```

## 九、完成标准（Scripts验证）

代码生成完成后，必须通过以下验证：

### 9.1 必须通过的Scripts验证

1. **类型检查**：`npm run type-check` 通过（0个类型错误）
2. **代码规范**：`npm run lint` 通过（0个lint错误）
3. **代码格式**：`npm run format:check` 通过（格式正确）
4. **单元测试**：`npm run test` 通过（所有测试通过，如有）
5. **构建验证**：`npm run build` 通过（构建成功）

### 9.2 API特定检查

- [ ] 所有接口函数有完整的类型定义（请求参数、响应数据）
- [ ] URL使用环境变量拼接，无硬编码
- [ ] 错误处理完善（try-catch + 日志）
- [ ] JSDoc注释完整
- [ ] Mock数据已配置（如需要）

### 9.3 禁止行为

- ❌ 不得修改tsconfig.json/eslintrc放宽规则
- ❌ 不得使用@ts-ignore或eslint-disable绕过检查
- ❌ 不得删除或跳过失败的测试
- ❌ 不得使用any类型（除非有注释说明原因）

**只有所有验证通过，才算完成本Skill的开发任务。**

---

**记住：API层是前后端的契约。类型完整、错误处理完善、Mock规范的API层，能大幅降低联调成本和线上Bug。**
