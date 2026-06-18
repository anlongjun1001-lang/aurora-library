# TDD 红证据规范（v2.0）

本文档定义了 OpenCode Aurora Harness TDD（测试驱动开发）红证据的存储位置、格式要求、验证流程和最佳实践。

**相比 Claude Code TDD 规范的增强：**
- 增加强制 TDD 范围判定表
- 增加红证据验证检查清单（7 项）
- 增加绿证据保存（可选）
- 增加基线对比要求（确保修复后不引入新问题）
- 增加 Bug 修复的复现测试专项规范

## 1. TDD 红证据概述

### 1.1 什么是 TDD 红证据

TDD 红证据是指在 TDD 流程中，先写测试、运行测试失败（红色）时的输出记录。这是证明"先写测试、再写实现"的关键证据。

### 1.2 为什么需要红证据

1. **证明 TDD 流程**：证明确实遵循了"红-绿-重构"流程
2. **防止假测试**：防止先写实现、再写测试（测试一开始就通过）
3. **质量保障**：确保测试真正测试了功能，而不是空测试
4. **审查依据**：aurora-reviewer 可以验证 TDD 流程是否正确
5. **基线对比**：确保修复后没有引入新的测试失败

### 1.3 TDD 强制范围

根据项目规范（aurora-rule-base §1.5），以下场景**必须**使用 TDD：

| 场景 | 强制 TDD | 红证据要求 | 验证方式 |
|------|---------|-----------|---------|
| 工具函数 (`src/utils/**`) | ✅ | 必须 | 单元测试 |
| Service 层 (`src/**/service.ts`) | ✅ | 必须 | 单元测试 + Mock |
| Composable (`src/composables/**`) | ✅ | 必须 | 单元测试 |
| Pinia store (`src/stores/**`) | ✅ | 必须 | 单元测试 |
| Bug 修复 | ✅ | 必须 | 复现测试 |
| 表单验证规则 | ✅ | 必须 | 单元测试 |
| 组件逻辑（复杂计算、状态管理） | ⚠️ 建议 | 建议 | 单元测试 |
| 纯 UI 组件 | ❌ 不强制 | 不需要 | 集成测试（可选） |
| 页面组件、路由 | ❌ 不强制 | 不需要 | 集成测试（可选） |

## 2. 红证据存储规范

### 2.1 存储位置

所有红证据统一存储在任务目录下的 `tdd-evidence/` 子目录：

```
.opencode/tasks/{task_id}/tdd-evidence/
├── red-test-output.txt         # 失败测试输出（必需）
├── green-test-output.txt       # 通过测试输出（可选）
├── test-file.test.ts           # 测试文件副本（可选）
└── README.md                   # 红证据说明（可选）
```

### 2.2 文件命名规范

| 文件类型 | 文件名 | 必需 | 说明 |
|---------|--------|------|------|
| 测试输出 | red-test-output.txt | ✅ | 失败测试的完整输出 |
| 通过输出 | green-test-output.txt | ❌ | 通过测试的完整输出 |
| 测试截图 | red-screenshot.png | ❌ | 失败测试的截图（可选） |
| 测试文件 | test-file.test.ts | ❌ | 测试文件的副本（可选） |
| 说明文档 | README.md | ❌ | 红证据的说明（可选） |

### 2.3 目录创建

aurora-dev 在创建 TaskCard 时自动创建 `tdd-evidence/` 目录：

```bash
mkdir -p .opencode/tasks/${task_id}/tdd-evidence
```

## 3. 红证据格式要求

### 3.1 red-test-output.txt 格式

```
=== TDD 红证据 ===

任务 ID: 20260526-1430-autoOrder
任务类型: bugfix
测试文件: src/utils/__tests__/export.test.ts
测试时间: 2026-05-26 14:30:00

=== 测试命令 ===

npm run test -- export.test.ts

=== 测试输出 ===

 FAIL  src/utils/__tests__/export.test.ts
  exportToExcel
    ✕ 应该导出空数组时抛出错误 (5 ms)

  ● exportToExcel › 应该导出空数组时抛出错误

    expect(received).rejects.toThrow()

    Received promise resolved instead of rejected
    Resolved to value: undefined

      12 |   test('应该导出空数组时抛出错误', async () => {
      13 |     const emptyData: any[] = []
    > 14 |     await expect(exportToExcel(emptyData)).rejects.toThrow('数据不能为空')
         |           ^
      15 |   })
      16 | })

      at Object.<anonymous> (src/utils/__tests__/export.test.ts:14:11)

Test Suites: 1 failed, 1 total
Tests:       1 failed, 1 total
Snapshots:   0 total
Time:        1.234 s
Ran all test suites matching /export.test.ts/i.

=== 失败原因 ===

exportToExcel 函数没有对空数组进行校验，导致测试失败。

=== 预期行为 ===

当传入空数组时，exportToExcel 应该抛出错误 "数据不能为空"。

=== 下一步 ===

实现 exportToExcel 函数的空数组校验逻辑。
```

### 3.2 必需字段

red-test-output.txt 必须包含以下字段：

1. **任务信息**：task_id, task_type
2. **测试信息**：测试文件路径、测试时间
3. **测试命令**：运行测试的完整命令
4. **测试输出**：完整的失败测试输出
5. **失败原因**：简要说明为什么测试失败
6. **预期行为**：说明测试期望的正确行为

### 3.3 可选字段

- **测试截图**：如果是 UI 测试，可以附上截图
- **测试文件副本**：保存测试文件的副本，便于回溯
- **说明文档**：详细说明测试场景和预期结果

## 4. Bug 修复的复现测试专项规范

### 4.1 为什么 Bug 修复必须有复现测试

Bug 修复是最容易跳过 TDD 的场景。开发者往往直接修改代码，然后手动验证。这会导致：
- 无法证明 bug 确实存在
- 无法防止回归
- 无法作为文档说明 bug 场景

### 4.2 复现测试编写规范

```typescript
// 错误做法：直接修复
describe('isCancelDisabled', () => {
  // ❌ 没有复现测试，直接修改代码
})

// 正确做法：先写复现测试
describe('isCancelDisabled', () => {
  test('orderState 为 null 时应该禁用撤单按钮（Bug 复现）', () => {
    // 复现 bug 场景
    const row = { orderState: null }
    selectedRows.value = [row]
    
    // 预期：应该禁用（true）
    // 实际：由于 bug，返回 false（不禁用）
    expect(isCancelDisabled.value).toBe(true)
  })
})
```

### 4.3 复现测试红证据示例

```
=== TDD 红证据（Bug 修复）===

任务 ID: 20260526-1122-autoOrder
任务类型: bugfix
Bug 描述: 指令列表撤单按钮在 orderState 为 null 时未禁用
测试文件: src/views/autoOrder/tabPages/ExecutionDetails/__tests__/index.test.ts
测试时间: 2026-05-26 11:22:00

=== 复现步骤 ===

1. 选择一行 orderState 为 null 的数据
2. 观察撤单按钮状态
3. 预期：按钮禁用
4. 实际：按钮可点击（bug）

=== 测试命令 ===

npm run test -- index.test.ts

=== 测试输出 ===

 FAIL  src/views/autoOrder/tabPages/ExecutionDetails/__tests__/index.test.ts
  isCancelDisabled
    ✕ orderState 为 null 时应该禁用撤单按钮 (5 ms)

  ● isCancelDisabled › orderState 为 null 时应该禁用撤单按钮

    expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: false

      25 |     const row = { orderState: null }
      26 |     selectedRows.value = [row]
    > 27 |     expect(isCancelDisabled.value).toBe(true)
         |                                    ^
      28 |   })

      at Object.<anonymous> (src/views/autoOrder/tabPages/ExecutionDetails/__tests__/index.test.ts:27:36)

Test Suites: 1 failed, 1 total
Tests:       1 failed, 1 total

=== 失败原因 ===

isCancelDisabled 计算逻辑中，对 orderState 为 null 的情况返回了 false（允许撤单），
但根据业务规则，orderState 为 null 时应该禁用撤单按钮。

=== 预期行为 ===

当 selectedRows 中有任何一行的 orderState 为 null 或 undefined 时，
isCancelDisabled 应该返回 true（禁用撤单按钮）。

=== 修复方案 ===

修改 isCancelDisabled 计算逻辑：
- 对 null/undefined 返回 true（禁用）
- 对不在 ['1','2','3','4'] 中的状态返回 true（禁用）
```

## 5. 红证据生成流程

### 5.1 强制 TDD 路径（红-绿-重构）

```typescript
// Step 1: 编写失败测试
await Write({
  file_path: 'src/utils/__tests__/export.test.ts',
  content: testCode
})

// Step 2: 运行测试（预期失败）
const testResult = await Bash({
  command: 'npm run test -- export.test.ts',
  description: "运行测试（预期失败）"
})

// Step 3: 验证测试确实失败
if (testResult.exitCode === 0) {
  throw new Error('测试应该失败但却通过了，可能是测试写错了')
}

// Step 4: 保存红证据
const redEvidence = `
=== TDD 红证据 ===

任务 ID: ${taskCard.task_id}
任务类型: ${taskCard.task_type}
测试文件: src/utils/__tests__/export.test.ts
测试时间: ${new Date().toISOString()}

=== 测试命令 ===

npm run test -- export.test.ts

=== 测试输出 ===

${testResult.stdout}
${testResult.stderr}

=== 失败原因 ===

${extractFailureReason(testResult)}

=== 预期行为 ===

${extractExpectedBehavior(testCode)}

=== 下一步 ===

实现功能代码，使测试通过。
`

await Write({
  file_path: `.opencode/tasks/${taskCard.task_id}/tdd-evidence/red-test-output.txt`,
  content: redEvidence
})

// Step 5: 更新 TaskCard
taskCard.outputs.tdd_evidence = `.opencode/tasks/${taskCard.task_id}/tdd-evidence/`
await updateTaskCard(taskCard)

// Step 6: 实现功能代码
await Write({
  file_path: 'src/utils/export.ts',
  content: implementationCode
})

// Step 7: 运行测试（预期通过）
const passResult = await Bash({
  command: 'npm run test -- export.test.ts',
  description: "运行测试（预期通过）"
})

// Step 8: 验证测试通过
if (passResult.exitCode !== 0) {
  throw new Error('实现后测试仍然失败，需要修复')
}

// Step 9: 保存绿证据（可选）
const greenEvidence = `
=== TDD 绿证据 ===

任务 ID: ${taskCard.task_id}
测试文件: src/utils/__tests__/export.test.ts
测试时间: ${new Date().toISOString()}

=== 测试命令 ===

npm run test -- export.test.ts

=== 测试输出 ===

${passResult.stdout}

=== 结果 ===

✅ 所有测试通过
`

await Write({
  file_path: `.opencode/tasks/${taskCard.task_id}/tdd-evidence/green-test-output.txt`,
  content: greenEvidence
})

// Step 10: 重构（可选）
// 保持测试通过的前提下优化代码
```

## 6. 红证据验证

### 6.1 aurora-reviewer 验证红证据

```typescript
// aurora-reviewer agent 的验证流程

// Step 1: 检查是否需要 TDD
const tddRequired = 
  taskCard.task_type === 'bugfix' ||
  taskCard.context.related_files.some(f => 
    f.includes('utils/') || 
    f.includes('service.ts') ||
    f.includes('composables/') ||
    f.includes('stores/')
  )

if (tddRequired) {
  const redEvidencePath = `${taskCard.outputs.tdd_evidence}/red-test-output.txt`
  const redEvidenceExists = await fileExists(redEvidencePath)
  
  if (!redEvidenceExists) {
    // Critical 问题：缺少 TDD 红证据
    issues.push({
      severity: 'Critical',
      message: '缺少 TDD 红证据',
      location: 'tdd-evidence/',
      suggestion: '必须提供失败测试的输出，证明遵循了 TDD 流程'
    })
  } else {
    // Step 2: 验证红证据格式
    const redEvidence = await Read({ file_path: redEvidencePath })
    
    // 检查必需字段
    const requiredFields = [
      '任务 ID',
      '测试文件',
      '测试命令',
      '测试输出',
      '失败原因',
      '预期行为'
    ]
    
    const missingFields = requiredFields.filter(field => 
      !redEvidence.includes(field)
    )
    
    if (missingFields.length > 0) {
      issues.push({
        severity: 'Major',
        message: `红证据格式不完整，缺少字段：${missingFields.join(', ')}`,
        location: redEvidencePath,
        suggestion: '补充缺失的字段'
      })
    }
    
    // Step 3: 验证测试确实失败
    if (!redEvidence.includes('FAIL') && !redEvidence.includes('failed')) {
      issues.push({
        severity: 'Critical',
        message: '红证据中没有失败测试的输出',
        location: redEvidencePath,
        suggestion: '红证据必须包含失败测试的输出，证明测试先于实现'
      })
    }
    
    // Step 4: 验证测试现在通过
    const testFile = extractTestFile(redEvidence)
    const currentTestResult = await Bash({
      command: `npm run test -- ${testFile}`,
      description: "验证测试现在通过"
    })
    
    if (currentTestResult.exitCode !== 0) {
      issues.push({
        severity: 'Critical',
        message: '测试仍然失败',
        location: testFile,
        suggestion: '修复实现代码，使测试通过'
      })
    }
    
    // Step 5: 验证基线（无新增测试失败）
    const allTestResult = await Bash({
      command: 'npm run test',
      description: "验证所有测试通过"
    })
    
    if (allTestResult.exitCode !== 0) {
      issues.push({
        severity: 'Critical',
        message: '引入了新测试失败',
        location: '全部测试',
        suggestion: '确保修改没有破坏其他测试'
      })
    }
  }
}
```

### 6.2 验证检查清单

- [ ] 红证据文件存在
- [ ] 包含所有必需字段
- [ ] 测试输出显示失败（FAIL）
- [ ] 失败原因清晰
- [ ] 预期行为明确
- [ ] 测试现在通过
- [ ] 没有引入新的测试失败（基线对比）

## 7. 常见问题

### Q1: 什么时候需要红证据？

**A**: 以下场景必须提供红证据：
- Bug 修复（必须先写复现测试）
- 工具函数开发
- Service 层开发
- Composable 开发
- Pinia store 开发
- 表单验证规则开发

### Q2: 如果测试一开始就通过怎么办？

**A**: 这说明测试可能写错了，或者功能已经实现了。应该：
1. 检查测试是否真正测试了功能
2. 如果功能已实现，说明不是 TDD 流程
3. 如果是 bug 修复，应该先写复现测试（测试应该失败）

### Q3: 可以跳过红证据吗？

**A**: 不可以。对于强制 TDD 的场景，缺少红证据会被 aurora-reviewer 标记为 Critical 问题，阻断合并。

### Q4: 红证据可以补吗？

**A**: 可以，但不推荐。如果忘记保存红证据，可以：
1. 回退代码到实现前的状态
2. 运行测试，保存失败输出
3. 恢复代码
但这样做失去了 TDD 的意义，不如一开始就遵循 TDD 流程。

### Q5: 如何处理多个测试用例？

**A**: 如果有多个测试用例，红证据应该包含所有失败测试的输出：

```
=== 测试输出 ===

 FAIL  src/utils/__tests__/export.test.ts
  exportToExcel
    ✕ 应该导出空数组时抛出错误 (5 ms)
    ✕ 应该处理特殊字符 (3 ms)
    ✕ 应该限制文件大小 (4 ms)

  ● exportToExcel › 应该导出空数组时抛出错误
  ...

  ● exportToExcel › 应该处理特殊字符
  ...

  ● exportToExcel › 应该限制文件大小
  ...

Test Suites: 1 failed, 1 total
Tests:       3 failed, 3 total
```

## 8. 最佳实践

### 8.1 编写测试

1. **测试先行**：先写测试，再写实现
2. **测试失败**：确保测试一开始就失败
3. **保存证据**：立即保存失败测试的输出
4. **最小实现**：写最少的代码使测试通过

### 8.2 保存红证据

1. **完整输出**：保存完整的测试输出，不要截断
2. **清晰说明**：说明失败原因和预期行为
3. **及时保存**：测试失败后立即保存，不要等到最后
4. **版本控制**：红证据文件不需要提交到 git

### 8.3 验证红证据

1. **自动验证**：aurora-reviewer 自动验证红证据
2. **人工审查**：重要功能的红证据需要人工审查
3. **持续改进**：根据审查结果改进红证据格式

## 9. 红证据示例

### 示例 1：Bug 修复

详见 §4.3 复现测试红证据示例。

### 示例 2：工具函数开发

```
=== TDD 红证据 ===

任务 ID: 20260526-1430-autoOrder
任务类型: feature
测试文件: src/utils/__tests__/export.test.ts
测试时间: 2026-05-26 14:30:00

=== 测试命令 ===

npm run test -- export.test.ts

=== 测试输出 ===

 FAIL  src/utils/__tests__/export.test.ts
  exportToExcel
    ✕ 应该导出数据为 Excel 文件 (5 ms)
    ✕ 应该处理空数组 (3 ms)
    ✕ 应该自定义文件名 (4 ms)

  ● exportToExcel › 应该导出数据为 Excel 文件

    ReferenceError: exportToExcel is not defined

      8 |   test('应该导出数据为 Excel 文件', async () => {
      9 |     const data = [{ id: 1, name: 'Alice' }]
    > 10 |     await exportToExcel(data)
         |           ^
      11 |     // 验证文件下载
      12 |   })

      at Object.<anonymous> (src/utils/__tests__/export.test.ts:10:11)

Test Suites: 1 failed, 1 total
Tests:       3 failed, 3 total

=== 失败原因 ===

exportToExcel 函数尚未实现，导致所有测试失败。

=== 预期行为 ===

exportToExcel 函数应该：
1. 接收数据数组和可选的文件名
2. 将数据转换为 Excel 格式
3. 触发浏览器下载
4. 对空数组抛出错误
5. 支持自定义文件名

=== 下一步 ===

实现 exportToExcel 函数，使用 xlsx 库进行数据转换。
```

## 10. 配置选项

在 `opencode.json` 的 agent 配置中可指定 TDD 行为：

```json
{
  "agent": {
    "aurora-test-dev": {
      "tdd": {
        "enforce_red_evidence": true,
        "red_evidence_format": "detailed",
        "save_green_evidence": true,
        "auto_verify_tests": true
      }
    }
  }
}
```
