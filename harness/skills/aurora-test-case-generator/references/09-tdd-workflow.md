# TDD 完整流程（场景 A：新功能开发）

本文档描述在 InvestAndTradeF 项目中执行 TDD 红-绿-重构循环的具体步骤。

## 核心原则

本流程遵循 superpowers `test-driven-development` skill 的铁律：**没有失败测试，就不能写生产代码**。

## 流程概览

```
需求拆解 → 红(Red) → 验证红 → 绿(Green) → 验证绿 → 重构(Refactor) → 验证重构 → 下一循环
```

---

## 阶段 1：需求拆解

### 1.1 接收需求

用户提供的需求格式可能是：
- 用户故事："作为 [角色]，我希望 [功能]，以便 [价值]"
- 功能描述："实现一个订单提交表单，包含金额验证"
- 任务卡片："修复空邮箱验证问题"

### 1.2 拆解为行为单元

将需求拆分为独立的 Given-When-Then 行为单元。每个单元必须：
- 小到能在 15 分钟内完成测试+实现
- 独立，不依赖其他单元的结果
- 可验证，有明确的预期结果

**示例**：

需求："实现订单提交表单，包含金额验证"

拆解后：
1. **正常提交**：Given 填写正确金额 When 点击提交 Then 显示成功消息
2. **金额负数**：Given 输入负数金额 When 点击提交 Then 显示"金额不能为负"错误
3. **金额为空**：Given 不填金额 When 点击提交 Then 显示"金额必填"错误
4. **金额非数字**：Given 输入"abc" When 点击提交 Then 显示"请输入有效金额"错误

### 1.3 识别边界条件

每个行为单元都应该考虑：
- 正常路径（Happy Path）
- 边界值（0、最大值、最小值）
- 异常输入（null、undefined、空字符串、特殊字符）
- 并发/时序问题（如有）

---

## 阶段 2：红（Red）- 编写失败测试

### 2.1 选择当前行为单元

从拆解列表中选择第一个（最简单的）行为单元。

### 2.2 编写测试骨架

```typescript
import { describe, test, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import OrderForm from '../OrderForm.vue'

describe('OrderForm', () => {
  describe('金额验证', () => {
    test('输入负数金额时应显示错误提示', async () => {
      // Arrange
      const wrapper = mount(OrderForm)
      
      // Act
      await wrapper.find('input[name="amount"]').setValue('-100')
      await wrapper.find('button[type="submit"]').trigger('click')
      
      // Assert
      expect(wrapper.text()).toContain('金额不能为负')
    })
  })
})
```

**关键原则**：
- 测试描述的是**行为**（用户看到什么），不是**实现**（代码怎么写）
- 只测试一个行为单元
- 使用真实代码（避免 mock，除非不可避免）

### 2.3 确认测试失败

运行测试，必须看到失败：

```bash
yarn test:run src/components/OrderForm/__tests__/OrderForm.test.ts
```

**必须检查**：
- [ ] 测试确实失败了（不是报错或异常）
- [ ] 失败信息是预期的（例如 "找不到 OrderForm 组件" 或 "期待看到 '金额不能为负'，但看到的是 ''"）
- [ ] 失败原因是因为功能未实现，不是因为测试代码有 bug

**如果测试通过了？** 
说明测试验证的是已存在的行为，需要修改测试使其验证新功能。

**如果测试报错了？**
修复测试代码（如导入路径错误），直到它因为"功能未实现"而失败。

---

## 阶段 3：绿（Green）- 编写最小实现

### 3.1 编写最简代码

只写让当前测试通过的最少代码。不要：
- 添加其他功能
- 追求完美架构
- 提前处理其他行为单元

**示例**：
```vue
<template>
  <form @submit.prevent="handleSubmit">
    <input name="amount" v-model="amount" />
    <button type="submit">提交</button>
    <p v-if="error">{{ error }}</p>
  </form>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const amount = ref('')
const error = ref('')

const handleSubmit = () => {
  if (Number(amount.value) < 0) {
    error.value = '金额不能为负'
  }
}
</script>
```

**注意**：此时只处理了"负数"的情况，其他边界条件留给后续的 TDD 循环。

### 3.2 确认测试通过

运行测试：

```bash
yarn test:run src/components/OrderForm/__tests__/OrderForm.test.ts
```

**必须检查**：
- [ ] 当前测试通过了
- [ ] 其他已有测试仍然通过
- [ ] 没有控制台报错或警告

---

## 阶段 4：重构（Refactor）- 改进代码质量

### 4.1 识别重构时机

以下情况应该重构：
- 代码有重复
- 函数/组件过长
- 变量名不清晰
- 条件判断复杂
- 用户明确要求重构

### 4.2 重构检查清单

在重构前，必须确认：
- [ ] 所有测试当前都是通过的
- [ ] 重构只改变结构，不改变行为
- [ ] 重构范围限于当前实现，不引入新功能

### 4.3 常见重构操作

**提取函数**：
```typescript
// 重构前
const handleSubmit = () => {
  if (Number(amount.value) < 0) {
    error.value = '金额不能为负'
  } else if (!amount.value) {
    error.value = '金额必填'
  }
}

// 重构后
const validateAmount = (value: string): string | null => {
  if (!value) return '金额必填'
  if (Number(value) < 0) return '金额不能为负'
  return null
}

const handleSubmit = () => {
  const validationError = validateAmount(amount.value)
  if (validationError) {
    error.value = validationError
  }
}
```

### 4.4 验证重构后测试仍然通过

运行全量测试：

```bash
yarn test:run
```

**必须检查**：
- [ ] 当前测试仍然通过
- [ ] 所有其他测试仍然通过
- [ ] 如果测试失败，回退重构，找到问题再重试

---

## 阶段 5：下一循环

回到**阶段 1**，选择下一个行为单元（如"金额为空"的场景），重复红-绿-重构循环。

---

## 禁止事项（场景 A 特有加粗）

- ❌ **禁止在测试通过前写生产代码**（superpowers 铁律）
- ❌ 禁止一次处理多个行为单元
- ❌ 禁止在绿阶段过度设计（只写最简代码）
- ❌ 禁止在测试失败状态下重构
- ❌ 禁止测试实现细节（如内部状态、私有方法）

## 快速检查清单

每个 TDD 循环结束前检查：
- [ ] 我看到了测试失败（Red）
- [ ] 失败原因是我预期的
- [ ] 我写了最简实现让测试通过（Green）
- [ ] 所有测试都通过
- [ ] 我重构了代码（如果需要）
- [ ] 重构后所有测试仍然通过
- [ ] 我准备进入下一个行为单元

---

## 阶段 6：红状态证据（交付时必备）

### 6.1 为什么需要红状态证据

`aurora-rule-base` §1.5.4 红线明确规定：「测试用例与实现"同时编写"以伪造 TDD（必须有红状态证据）」是禁止的。

为了让 `aurora-reviewer` 能够抽查 TDD 是否真的执行，AI 在交付时必须能够提供"测试在实现前确实是失败的"这一证据。

### 6.2 证据形式（任选其一）

#### 方式 A：测试失败日志/截图

在阶段 2.3 确认测试失败时，**保存运行输出**：

```bash
# 运行红状态测试并保存日志
yarn test:run src/components/OrderForm/__tests__/OrderForm.test.ts > tdd-red-evidence.log 2>&1
```

日志示例（应包含 FAIL/Error 字样）：
```
FAIL  src/components/OrderForm/__tests__/OrderForm.test.ts > OrderForm > 金额验证 > 输入负数金额时应显示错误提示
AssertionError: expected '' to contain '金额不能为负'
```

交付时，把日志路径或片段附在 PR 描述/交付报告中。

#### 方式 B：分两次 commit（推荐）

最强证据：通过 git history 直接证明测试先行。

```bash
# 第一次 commit：先提交红状态测试
git add src/components/OrderForm/__tests__/OrderForm.test.ts
git commit -m "test: 添加 OrderForm 金额验证测试用例（红）"

# 第二次 commit：提交实现使测试变绿
git add src/components/OrderForm/OrderForm.vue
git commit -m "feat: 实现 OrderForm 金额验证逻辑（绿）"
```

reviewer 通过 `git log --follow` 可以看到测试 commit 时间早于实现 commit，时序清晰。

#### 方式 C：交付报告中显式声明

在交付报告中明确说明 TDD 执行过程：

```markdown
## TDD 执行说明

本次开发遵循红-绿-重构循环：

1. **红阶段**：先编写 `OrderForm.test.ts` 中 4 个测试用例
   - 运行测试，确认全部 FAIL（"找不到组件 OrderForm"）
2. **绿阶段**：编写 `OrderForm.vue` 最小实现
   - 运行测试，4/4 PASS
3. **重构阶段**：提取 `validateAmount` 函数
   - 运行测试，4/4 PASS

证据日志：`tdd-red-evidence.log`（已附）
```

### 6.3 证据抽查机制

- `aurora-reviewer` 不要求每次都提供证据，但有权随机抽查
- 抽查时无法提供合理证据 → 视为违反 §1.5.4，**拒绝合并**
- 抽查时证据明显造假（如所有 commit 时间间隔 < 10 秒）→ 视为违反 §1.5.4，**拒绝合并**

### 6.4 哪些场景必须主动提供证据

以下场景下，**不需要等抽查**，AI 应主动在交付报告中附上证据：

- **Bug 修复**：必须包含失败的复现测试，证据形式为该测试在 fix commit 之前是 FAIL 状态
- **核心工具函数**（utils）：纯函数 TDD 成本低，应主动证明红-绿循环
- **Pinia store actions**：全局状态变更，必须主动声明 TDD 执行
- **aurora-ui 组件**：基础组件库，影响面大，必须主动声明 TDD 执行

### 6.5 反模式（禁止行为）

以下行为视为伪造 TDD，被 reviewer 发现后拒绝合并：

- ❌ 实现完成后才写测试，然后倒推"这是 TDD"
- ❌ 把已经能通过的测试当作"红状态测试"
- ❌ 修改实现以外的方式（如修改测试期望值）让测试通过
- ❌ 一个 commit 同时包含测试和实现（无法证明时序）
- ❌ 删除红状态历史记录（如 `git rebase` 后无证据）
- ❌ 提供日志后立即覆盖/删除日志文件

---

## 阶段 7：Bug 修复的 TDD 强制规则

`aurora-rule-base` §1.5.1 规定：**Bug 修复必须先写复现测试**。这是 TDD 的特殊场景，证据要求最严格。

### 7.1 流程

```
收到 bug 报告
   ↓
理解 bug 现象（哪里坏了，期望是什么）
   ↓
🔴 编写一个失败测试，复现 bug 现象
   ↓
运行测试，确认 FAIL（保留日志）
   ↓
🟢 修复实现代码
   ↓
运行测试，确认 PASS
   ↓
♻️ 必要时重构（保持绿色）
```

### 7.2 复现测试的特征

- 测试名应包含 bug 描述或 issue 编号：`test('issue#123: 空字符串应保留前后空格', ...)`
- 测试断言应明确反映 bug 修复前后的差异
- 测试应能在不修复 bug 的代码版本上失败，在修复后通过

### 7.3 证据形式（强制）

Bug 修复必须主动提供以下任一证据，不接受抽查机制：

- 分两次 commit：先 commit 复现测试 → 再 commit 修复
- 或者在交付报告中明确附上 fix 之前测试的 FAIL 日志
