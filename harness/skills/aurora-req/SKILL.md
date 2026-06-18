---
name: aurora-req
description: 将后端接口数据结构转换为前端 service.ts 请求方法和 mock 数据。当用户提供接口定义（Java 类、API 文档等）并提及 aurora-req 时使用此 skill，自动生成 TypeScript 接口、API 请求方法和对应的 mock 数据。
---

# Aurora Request 接口生成规范

## 触发条件

当用户：
1. 提及 "aurora-req" 关键词
2. 提供接口数据结构（Java 类、JSON、API 文档等）
3. 要求生成 service.ts 请求方法或 mock 数据

## 生成流程

### 1. 解析接口定义

从用户提供的信息中提取：
- 接口路径（如 `/api/v1/aurora-privilege/policy`）
- HTTP 方法（GET/POST/PUT/DELETE）
- 请求参数（Query/Body/Path）（文档中可能用body表示）
- 响应数据结构（文档中可能用‘resp’表示）

### 2. 生成 TypeScript 接口

在 `src/views/{module}/service.ts` 中添加：

```typescript
// 数据类型接口
export interface XxxData {
  /** 字段说明 */
  fieldName: type;
}

// 请求参数接口（如有）
export interface XxxRequest {
  /** 参数说明 */
  paramName: type;
}
```

**类型映射规则：**
| Java 类型 | TypeScript 类型 |
|-----------|-----------------|
| Integer/Long | number |
| String | string |
| Double/Float/BigDecimal | number |
| Boolean | boolean |
| List<T> | T[] |
| Map<K, V> | Record<K, V> |
| Enum | enum 或 string |

### 3. 生成 API 请求方法

```typescript
// 在文件顶部定义 API 基础前缀
const API_BASE_PREFIX = import.meta.env.VITE_API_BASE_PREFIX;

/**
 * 接口功能说明
 * @param params 参数说明
 * @returns 返回值说明
 */
export function apiName(params?: RequestType): Promise<ResponseType> {
  return jsonRequest.method(`${API_BASE_PREFIX}/xxx/xxx`, params);
}
```

**URL 前缀规则：**
- API 基础前缀通过环境变量 `VITE_API_BASE_PREFIX` 配置（默认值为 `/api/v1`）
- 确认在 `config/.env` 和 `config/.env.production` 中已配置：`VITE_API_BASE_PREFIX=/api/v1`
- 确认在 `config/env.d.ts` 中已添加类型定义：`readonly VITE_API_BASE_PREFIX: string`
- 在 service.ts 文件顶部定义常量：`const API_BASE_PREFIX = import.meta.env.VITE_API_BASE_PREFIX;`
- 使用模板字符串拼接 URL：`` `${API_BASE_PREFIX}/module/path` ``
- 模块路径与后端保持一致

### Envelope 请求处理

当接口文档中标记 **body: Envelope** 时，表示需要使用 Envelope 包装格式发送请求。这类请求通常用于特定的业务场景（如手动发单、撤单等）。

**识别标志：**
- 接口文档中 body 字段标记为 `Envelope`
- 示例：`body: Envelope - payload:DialogueInfo`

**使用 `postEnvelope` 方法：**

```typescript
import { jsonRequest } from '@/utils/json-request';

/**
 * 接口功能说明
 * @param payload 要发送的数据对象
 * @returns 返回值说明
 */
export function apiName(payload: PayloadType): Promise<ResponseType> {
  return jsonRequest.postEnvelope({
    url: `${API_BASE_PREFIX}/xxx/xxx`,
    type: 'inv.module.feature-action.v1',  // Envelope 类型标识
    payload: payload
  });
}
```

**Envelope 类型命名规范：**
- 格式：`inv.{module}.{action}.v{version}`
- 示例：
  - `inv.trade.auto-exec.order-publish-manual.v1`（手动发单）
  - `inv.trade.auto-exec.order-cancel-manual.v1`（手动撤单）
  - `inv.trade.auto-exec.dialogue-quote-confirm-send-manual.v1`（手动发送对话报价确认）

**注意：** Envelope 请求统一使用 POST 方法，即使文档标记为 GET。

### 4. 生成 Mock 数据

确认有没有 `.example/node-utils/json-http-mock/mocks/{module}.js`，如果没有，创建文件。
确认文件存在后，在 `.example/node-utils/json-http-mock/mocks/{module}.js` 中添加：

```javascript
// 接口说明
'METHOD /api/v1/xxx/xxx': success({
  // 根据接口定义生成 mock 数据
  fieldName: value
})
```

**Mock 数据规则：**
- 返回 `success({...})` 包装的数据
- 数组类型生成 2-5 条示例数据
- ID 字段使用递增数字
- 状态字段使用合理的默认值
- 名称字段使用中文示例

## 示例

### 输入

```
接口：GET /api/v1/aurora-privilege/policy/metaData
返回：
private List<BusinessType> businessTypes;
private List<SecurityType> securityTypes;

public class BusinessType {
    private Integer id;
    private String businessName;
}
```

### 输出

**service.ts:**
```typescript
const API_BASE_PREFIX = import.meta.env.VITE_API_BASE_PREFIX;

export interface BusinessType {
  id: number;
  businessName: string;
}

export interface PolicyMetaData {
  businessTypes: BusinessType[];
  securityTypes: SecurityType[];
}

export function getPolicyMetaData(): Promise<PolicyMetaData> {
  return jsonRequest.get(`${API_BASE_PREFIX}/aurora-privilege/policy/metaData`);
}
```

**mock:**
```javascript
'GET /api/v1/aurora-privilege/policy/metaData': success({
  businessTypes: [
    { id: 1, businessName: '现券买入' }
  ]
})
```

## 注意事项

1. 接口定义中的 `Optional` 字段在 TypeScript 中使用 `?` 标记
2. 枚举类型生成对应的 TypeScript enum 和中文标签映射
3. 保持与项目中已有的命名风格一致
4. mock 数据返回 success 包装，符合项目规范

## 完成标准（Scripts验证）

代码生成完成后，必须通过以下验证：

### 必须通过的Scripts验证

1. **类型检查**：`npm run type-check` 通过（0个类型错误）
2. **代码规范**：`npm run lint` 通过（0个lint错误）
3. **代码格式**：`npm run format:check` 通过（格式正确）
4. **单元测试**：`npm run test` 通过（所有测试通过，如有）
5. **构建验证**：`npm run build` 通过（构建成功）

### 接口生成特定检查

- [ ] TypeScript接口定义完整（请求参数、响应数据）
- [ ] 类型映射正确（Java类型→TypeScript类型）
- [ ] API方法签名正确（参数、返回值）
- [ ] Mock数据结构与接口定义一致
- [ ] 枚举类型有中文标签映射（如有）

### 禁止行为

- ❌ 不得修改tsconfig.json/eslintrc放宽规则
- ❌ 不得使用@ts-ignore或eslint-disable绕过检查
- ❌ 不得使用any类型（除非有注释说明原因）

**只有所有验证通过，才算完成本Skill的开发任务。**
