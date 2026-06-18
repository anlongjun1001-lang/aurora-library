# 文件组织规范

## 路径选择标准

| 被测代码类型 | 测试文件位置 | 命名 |
|-------------|------------|------|
| 纯工具函数（`src/utils/`、`src/lib/` 等无 Vue 生命周期的模块） | **与被测文件同目录**（如 `src/utils/promise-utils.test.ts`） | `被测文件名.test.ts` |
| Vue 组件 / Composables / Pinia Stores / Views（含 Vue 生命周期） | 紧邻被测文件的 `__tests__/` 目录下（如 `src/components/__tests__/AuroraButton.test.ts`） | `被测文件名.test.ts` |
| 集成测试 | `tests/integration/` | `场景名.integration.test.ts` |
| 全局 setup | `tests/setup.ts` | — |
| Mock 工具 | `tests/mocks/` | `mock目标.ts` |
| 挂载配置工厂 | `tests/fixtures/` | `mountOptions.ts` |

> **原则**：纯函数零依赖、无 DOM，同目录最简洁；含 Vue 生命周期的统一收拢到 `__tests__/` 避免根目录杂乱。

---

## 命名规范

```typescript
// 测试分组：describe('模块名 | 场景', () => {})
describe('PromiseUtils', () => {
  describe('batchExecute', () => {
    // 测试用例：动作 + 预期结果
    test('应按指定并发数执行批量任务', () => {})
    test('单个任务失败时不应影响其他任务', () => {})
  })
})
```

---

## 必须导入

```typescript
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
```

---

## 环境清理

```typescript
beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  document.documentElement.className = ''
})

afterEach(() => {
  vi.clearAllTimers()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})
```

---

## 生成后校验流程

```
1. 生成测试文件 → 2. 运行类型检查 → 3. 运行测试
```

**步骤 2**：`yarn type-check:test` — 检查测试文件 TS 报错

**步骤 3**：`yarn test:run` — 确认测试通过

---

## 增量生成规范（场景 C）

当为已有测试文件补充场景时：

### 识别已有测试

1. 检查被测文件所在目录或 `__tests__/` 目录是否已存在测试文件
2. 读取已有测试文件，识别已覆盖的场景

### 对比公共 API

1. 列出被测代码的所有导出函数/组件/方法
2. 对比已有测试，识别未覆盖的：
   - 函数/方法
   - 分支路径（if/else）
   - 边界条件
   - 异常处理

### 补充策略

- **只生成缺失的测试用例**，不重复已有测试
- **保持命名风格一致**：如果已有测试使用 `test('应该...')`，新测试也使用相同风格
- **插入位置**：将新测试放在相关的 `describe` 块内，或新建 `describe` 块

### 示例

已有测试文件 `utils.test.ts`：
```typescript
describe('formatAmount', () => {
  test('应格式化正常金额', () => {
    expect(formatAmount(1000)).toBe('1,000.00')
  })
})
```

补充后：
```typescript
describe('formatAmount', () => {
  test('应格式化正常金额', () => {
    expect(formatAmount(1000)).toBe('1,000.00')
  })
  
  // 新增：边界条件
  test('应处理金额为 0', () => {
    expect(formatAmount(0)).toBe('0.00')
  })
  
  test('应处理负金额', () => {
    expect(formatAmount(-100)).toBe('-100.00')
  })
})
```
