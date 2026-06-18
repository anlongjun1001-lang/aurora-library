---
name: aurora-test-case-generator
description: InvestAndTradeF 项目单元测试用例生成规范。当需要为 Vue 3 + TypeScript + Vitest 项目生成测试用例时使用此技能。
---

## 与 Superpowers TDD Skill 的关系

本 skill 是 **superpowers `test-driven-development` skill 的项目级实践规范**，两者是**层级互补**关系：

- **superpowers TDD skill**（通用层）：提供 TDD 铁律和原则，如"没有失败测试就不能写生产代码"、红-绿-重构循环等
- **aurora-test-case-generator skill**（项目层）：提供 InvestAndTradeF 项目的具体操作规范，如文件路径、命名约定、Vue3/Vitest 代码模板、环境清理等

**使用方式**：当开发新功能时，系统会同时加载两个 skill。superpowers 确保"必须 TDD"的铁律，aurora 提供"如何在 Vue3 + Vitest 环境下执行 TDD"的具体指导。

# Aurora 测试用例生成规范

## 快速导航

| 场景 | 文档位置 |
|------|---------|
| [场景选择](#场景选择) | 如何根据当前工作选择正确的测试流程 |
| [文件组织与命名](./references/01-folder-structure.md) | 路径选择标准、命名规范 |
| [完整 Checklist](./references/02-checklist.md) | 通用 + 场景特定检查项 |
| [组件测试](./references/03-component.md) | Vue 组件测试模式 |
| [Composable 测试](./references/04-composable.md) | 含生命周期的 Hook |
| [Pinia Store 测试](./references/05-pinia.md) | 状态管理测试 |
| [Service/API 测试](./references/06-service.md) | 接口层测试 |
| [WebSocket 测试](./references/07-websocket.md) | 实时数据测试 |
| [复杂组件测试](./references/08-complex.md) | Aurora UI、TanStack Table 等 |
| [TDD 完整流程](./references/09-tdd-workflow.md) | 红-绿-重构循环详细指南 |
| [用户故事拆解](./references/10-user-story-template.md) | Given-When-Then 行为单元拆分 |
| [重构指南](./references/11-refactoring-guide.md) | 测试驱动下的安全重构 |

---

## 场景选择

skill 激活后，请根据当前工作场景选择对应的流程：

| 场景 | 说明 | 操作 |
|------|------|------|
| **场景 A：新功能开发 / 修复 bug / 重构** | 从零开始开发或修改功能 | **强制 TDD** → 先写失败测试，再写实现 |
| **场景 B：为已有代码补充测试** | 历史代码没有测试，需要补技术债务 | 生成模式 → 分析代码并生成测试 |
| **场景 C：补充已有测试文件** | 已有测试，但覆盖不完整 | 增量模式 → 只生成缺失的测试场景 |

**场景 A 强制 TDD**：当用户选择"开发新功能"时，系统不会询问"是否 TDD"，而是直接进入 TDD 流程。这是 superpowers TDD skill 的铁律要求，本 skill 提供具体的执行规范。

**场景 B/C**：当用户为已有代码生成测试时，遵循生成模式流程。

---

## 文件组织

**路径选择标准（严格按此执行）**：

| 被测代码类型 | 测试文件位置 | 命名 |
|-------------|------------|------|
| 纯工具函数（`src/utils/`、`src/lib/` 等无 Vue 生命周期的模块） | **与被测文件同目录** | `被测文件名.test.ts` |
| Vue 组件 / Composables / Pinia Stores / Views | 紧邻被测文件的 `__tests__/` 目录 | `被测文件名.test.ts` |
| 集成测试 | `tests/integration/` | `场景名.integration.test.ts` |
| 全局 setup | `tests/setup.ts` | — |
| Mock 工具 | `tests/mocks/` | `mock目标.ts` |
| 挂载配置工厂 | `tests/fixtures/` | `mountOptions.ts` |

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

## 环境清理（必须）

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

## 通用 Checklist

- [ ] **导入完整**：是否包含所有必要的 vitest/@vue/test-utils 导入
- [ ] **cleanup 顺序**：`afterEach` 是否先清定时器、再 restoreMocks、最后清 DOM
- [ ] **命名规范**：测试名是否描述行为（动作+预期），而非 'test1' 或 'works'
- [ ] **async flush**：涉及 Promise 的测试是否等待 `await nextTick()`
- [ ] **TypeScript 类型安全**：可选链 `?.`、类型断言 `as any` 处理运行时类型问题

---

## 禁止事项（所有测试必须遵守）

- ❌ 禁止在测试中使用 `console.log`（调试后删除）
- ❌ 禁止 `globals: true`（必须显式导入 `vi`, `describe`, `test`, `expect`）
- ❌ 禁止测试内部状态（优先测试 props → render / emits）
- ❌ 禁止无意义的 snapshot 测试（纯样式组件）
- ❌ 禁止在 `beforeEach` 全局调用 `vi.useRealTimers()`
- ❌ 禁止在 describe 内放置 `vi.mock()`

---

## 生成后校验流程

```
1. 生成测试文件 → 2. 运行类型检查 → 3. 运行测试
```

- **步骤 2**：`yarn type-check:test` — 检查测试文件 TS 报错
- **步骤 3**：`yarn test:run` — 确认测试通过

---

## 场景 A 流程概览（强制 TDD）

```
1. 需求分析
   └── 用户描述功能需求或提供用户故事
   └── AI 帮助拆解为最小可测行为单元（参见 [用户故事拆解](./references/10-user-story-template.md)）
   
2. 编写失败测试（Red）
   └── 为第一个最小行为单元写测试
   └── 确认测试失败（验证测试有效性）
   └── 参见 [TDD 完整流程](./references/09-tdd-workflow.md)
   
3. 编写最小实现（Green）
   └── 用户写实现代码
   └── AI 提供实现建议和最佳实践
   
4. 运行测试验证（Green）
   └── 确认测试通过
   
5. 重构（Refactor）
   └── 改进代码结构
   └── 确保测试仍然通过
   └── 参见 [重构指南](./references/11-refactoring-guide.md)
   
6. 循环
   └── 回到步骤1，处理下一个行为单元
   └── 直到功能完成
```

---

## 场景 B/C 流程概览（生成模式）

```
1. 代码分析
   └── 识别被测代码的类型（组件/composable/store/service等）
   
2. 测试文件定位
   └── 根据规范确定测试文件路径
   
3. 测试生成
   └── 基于代码结构生成测试用例
   
4. 行为审查
   └── 检查测试是否只验证行为，不绑定实现细节
   
5. 生成后校验
   └── 类型检查 → 运行测试
```

---

## 相关文档

- **[01-folder-structure.md](./references/01-folder-structure.md)** - 文件组织、命名规范、环境清理、增量生成规范
- **[02-checklist.md](./references/02-checklist.md)** - 完整 Checklist（通用 + 场景特定）
- **[03-component.md](./references/03-component.md)** - 组件测试模式与常见错误
- **[04-composable.md](./references/04-composable.md)** - Composable 测试模式
- **[05-pinia.md](./references/05-pinia.md)** - Pinia Store 测试模式
- **[06-service.md](./references/06-service.md)** - Service/API 测试模式 + vi.hoisted
- **[07-websocket.md](./references/07-websocket.md)** - WebSocket 测试模式 + 定时器规范
- **[08-complex.md](./references/08-complex.md)** - Aurora UI、TanStack Table 复杂组件
- **[09-tdd-workflow.md](./references/09-tdd-workflow.md)** - TDD 红绿重构完整流程（场景 A）
- **[10-user-story-template.md](./references/10-user-story-template.md)** - 用户故事 → 测试用例 拆解模板
- **[11-refactoring-guide.md](./references/11-refactoring-guide.md)** - 测试驱动下的安全重构指南

---

## 完成标准（Scripts验证）

测试代码生成完成后，必须通过以下验证：

### 必须通过的Scripts验证

1. **类型检查**：`npm run type-check` 通过（0个类型错误）
2. **代码规范**：`npm run lint` 通过（0个lint错误）
3. **代码格式**：`npm run format:check` 通过（格式正确）
4. **单元测试**：`npm run test` 通过（**所有测试必须通过**）
5. **构建验证**：`npm run build` 通过（构建成功）

### 测试特定检查（最重要）

- [ ] **测试能够运行**：`npm run test` 执行成功，无报错
- [ ] **测试能够通过**：所有测试用例状态为PASS
- [ ] 测试覆盖了核心功能和边界情况
- [ ] Mock配置正确（vi.mock位置、vi.hoisted使用）
- [ ] 环境清理完整（afterEach中清理副作用）
- [ ] 测试命名清晰（describe + test结构）

### 禁止行为

- ❌ 不得生成"看起来对"但实际跑不通的测试
- ❌ 不得跳过失败的测试（使用test.skip）
- ❌ 不得修改tsconfig.json/eslintrc放宽规则
- ❌ 不得使用@ts-ignore或eslint-disable绕过检查

### 验证流程

生成测试后，必须执行：
```bash
# 1. 运行测试
npm run test

# 2. 确认所有测试通过
# 输出应显示：✓ 所有测试通过

# 3. 如果失败，修复测试代码而不是跳过测试
```

**核心原则**：测试代码和生产代码一样，必须通过所有Scripts验证。生成的测试必须能运行、能通过，否则不算完成。
