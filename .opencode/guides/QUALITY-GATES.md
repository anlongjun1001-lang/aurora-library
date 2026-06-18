# 质量门禁规范（v2.0）

本文档定义了 OpenCode Aurora Harness 多 Agent 工作流中每个阶段的质量标准、检查项、通过条件和不通过时的处理流程。

**相比 Claude Code 质量门禁的增强：**
- 增加 Scripts 硬门禁（type-check, test, build）
- 增加基线对比机制
- 增加共享组件 Pre-flight 门禁
- 增加 TDD 红证据门禁
- 增加错误日志记录

## 1. 质量门禁概述

### 1.1 什么是质量门禁

质量门禁（Quality Gate）是在每个阶段完成后执行的质量检查点，确保输出符合标准后才能进入下一阶段。

### 1.2 门禁原则

1. **左移原则**：尽早发现问题，降低修复成本
2. **自动化优先**：能自动检查的不要人工检查
3. **Scripts 硬门禁**：脚本判定通过才算完成，不可跳过
4. **明确标准**：每个检查项都有明确的通过/不通过标准
5. **可追溯**：记录所有门禁检查结果

### 1.3 门禁结果

| 结果 | 含义 | 后续动作 |
|-----|------|---------|
| ✅ 通过 | 所有检查项都通过 | 进入下一阶段 |
| ⚠️ 有条件通过 | 有 Minor 问题但不阻断 | 记录问题，进入下一阶段 |
| ❌ 不通过 | 有 Critical/Major 问题 | 修复问题或回退 |

## 2. Scripts 硬门禁（跨阶段通用）

无论哪个阶段，代码变更完成后必须执行 Scripts 验证：

### 2.1 Step 1: 类型检查

```bash
npm run type-check
```

- ✅ 通过标准：0 个类型错误
- ❌ 失败处理：修复所有类型错误后重新检查
- 🚫 禁止：修改 tsconfig.json 放宽类型检查
- 🚫 禁止：使用 `// @ts-ignore`

### 2.2 Step 2: 代码规范检查

```bash
npm run lint:check
```

- ✅ 通过标准：0 个 lint 错误，0 个警告
- ❌ 失败处理：运行 `npm run lint` 自动修复后重新检查
- 🚫 禁止：修改 eslint.config.ts 放宽规则
- 🚫 禁止：使用 `// eslint-disable`（除非有详细注释说明原因）

### 2.3 Step 3: 代码格式检查

```bash
npm run format:check
```

- ✅ 通过标准：所有文件格式正确
- ❌ 失败处理：运行 `npm run format` 自动修复后重新检查
- 🚫 禁止：修改 .prettierrc.json 改变格式规则

### 2.4 Step 4: 单元测试

```bash
npm run test
```

- ✅ 通过标准：所有测试用例通过
- ❌ 失败处理：修复失败用例或更新测试后重新测试
- 🚫 禁止：删除或跳过失败的测试

### 2.5 构建验证（建议执行，不强制）

```bash
npm run build
```

- **说明**：构建验证耗时较长，不作为每次代码变更的硬门禁
- **建议**：在以下场景执行：
  - 最终交付前
  - 涉及构建配置变更时
  - 添加新依赖后
  - 长时间开发后（每天一次）
- ✅ 通过标准：构建成功，生成 dist 目录
- ❌ 失败处理：修复构建错误后重新构建

### 2.6 基线对比

**目的**：防止将新引入的问题甩锅给"历史遗留问题"

```bash
# 开发前记录基线
npm run type-check > baseline-before.log 2>&1
npm run lint:check > lint-before.log 2>&1

# 开发后对比新增问题
npm run type-check > baseline-after.log 2>&1
npm run lint:check > lint-after.log 2>&1
diff baseline-before.log baseline-after.log  # 只关注新增错误
diff lint-before.log lint-after.log          # 只关注新增警告
```

**判定标准**：
- ✅ 允许：修复了历史问题，没有引入新问题
- ✅ 允许：没有新增错误/警告
- ❌ 拒绝：引入了新的类型错误
- ❌ 拒绝：引入了新的 lint 警告
- ❌ 拒绝：破坏了原有通过的测试

## 3. 各阶段质量门禁

### 3.1 Stage 1: 需求理解（aurora-requirement-analyst）

#### 检查项

| 检查项 | 验证方式 | 严重度 |
|-------|---------|--------|
| 功能需求清晰无歧义 | 每个功能需求 >10 字，不含"等""可能"等模糊词 | Major |
| 边界明确（做什么、不做什么） | 报告包含"本次实现"和"本次不实现" | Major |
| 验收标准可验证 | 每条标准含 checkbox、数字指标或明确结果 | Major |
| 非功能需求已考虑 | 考虑了性能、安全等非功能需求 | Minor |
| 技术约束已识别 | 识别了技术约束和业务规则 | Minor |
| 数据来源已确认 | 明确数据来自接口/Mock/本地 | Major |

#### 通过标准

- 所有 Major 检查项通过
- Minor 检查项可以不通过，但需要记录

#### 不通过处理

```typescript
if (!requirementGate.passed) {
  const failedChecks = requirementGate.checks.filter(
    c => !c.passed && c.severity === 'Major'
  )
  
  console.error(`\n❌ 需求理解阶段质量门禁不通过\n`)
  console.error(`未通过的检查项：`)
  failedChecks.forEach(check => {
    console.error(`  - ${check.name}`)
  })
  
  const userDecision = await askUser(`
发现 ${failedChecks.length} 个 Major 问题，需要修复。

选项：
1. 回到 aurora-requirement-analyst，补充需求分析
2. 继续（我会手动补充）
3. 查看详细问题

请选择：
  `)
  
  if (userDecision === '1') {
    await rollbackToStage('aurora-requirement-analyst', taskCard)
  }
}
```

### 3.2 Stage 2: 代码探索（内部 Explore）

#### 检查项

| 检查项 | 验证方式 | 严重度 |
|-------|---------|--------|
| 找到所有相关文件 | 报告列出相关文件，数量 > 0 | Major |
| 理解现有实现模式 | 报告分析了现有模式 | Major |
| 识别潜在影响范围 | 报告包含影响范围分析 | Minor |
| 发现可复用代码 | 报告列出了可复用代码 | Minor |

#### 通过标准

- 找到至少 1 个相关文件
- 理解了现有实现模式

### 3.3 Stage 3: 方案设计（委托 aurora-plan-designer 生成计划）

#### 检查项

| 检查项 | 验证方式 | 严重度 |
|-------|---------|--------|
| 技术选型有理有据 | 方案包含技术选型及理由 | Major |
| 文件变更清单完整 | 列出所有新增/修改/删除文件 | Major |
| 实现步骤可执行 | 步骤有编号，每步 >5 字 | Major |
| 风险已评估 | 方案包含风险评估和应对 | Minor |
| 遵循设计原则 | 方案提到 SOLID/DRY/KISS/YAGNI | Minor |
| 共享组件 Pre-flight（如适用） | 涉及共享组件时有 Pre-flight 报告 | Critical |

#### 通过标准

- 所有 Major 检查项通过
- 涉及共享组件时 Pre-flight 报告必须通过

#### 共享组件 Pre-flight 门禁

当 `taskCard.context.has_shared_component` 为 true 时：

```typescript
// 检查 Pre-flight 报告是否存在
const preflightExists = await fileExists(
  `.opencode/tasks/${taskCard.task_id}/preflight-report.md`
)

if (!preflightExists) {
  // Critical 问题：缺少 Pre-flight 报告
  issues.push({
    severity: 'Critical',
    message: '缺少共享组件 Pre-flight 报告',
    suggestion: '必须盘点所有调用方，评估契约破坏风险'
  })
}

// 检查影响评估结论
const preflightReport = await Read({ 
  file_path: `.opencode/tasks/${taskCard.task_id}/preflight-report.md` 
})

if (preflightReport.includes('❌ 是') || preflightReport.includes('会破坏')) {
  issues.push({
    severity: 'Critical',
    message: '共享组件改动会破坏现有契约',
    suggestion: '改用 wrapper 组件或让新调用方传入差异化 props'
  })
}
```

### 3.4 Stage 4: 代码生成（specialist agent）

#### 检查项

| 检查项 | 验证方式 | 严重度 |
|-------|---------|--------|
| 所有文件变更完成 | 计划中的文件都已变更 | Critical |
| 类型检查通过 | `npm run type-check` 通过 | Critical |
| ~~代码规范检查通过~~ | ~~项目未配置 lint~~ | ~~Major~~ |
| 单元测试通过 | `npm run test` 通过 | Critical |
| ~~代码格式正确~~ | ~~项目未配置 format:check~~ | ~~Major~~ |
| 基线对比通过 | 无新增错误/警告 | Major |
| TDD 红证据齐全（强制范围） | bugfix/utils/service/composable/store | Critical |
| 共享组件 Pre-flight 完成（如适用） | 代码变更记录包含 Pre-flight 结论 | Critical |
| 无内联 Mock 数据 | 生产代码不含 Mock 数据 | Critical |
| 无 `any` 类型（除非有注释） | 类型定义完整 | Major |

#### TDD 红证据门禁

当任务类型为 bugfix 或涉及 utils/service/composable/store 时：

```typescript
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
    issues.push({
      severity: 'Critical',
      message: '缺少 TDD 红证据',
      suggestion: '必须提供失败测试的输出，证明遵循了 TDD 流程'
    })
  } else {
    const redEvidence = await Read({ file_path: redEvidencePath })
    
    // 验证必需字段
    const requiredFields = ['任务 ID', '测试文件', '测试命令', '测试输出', '失败原因', '预期行为']
    const missingFields = requiredFields.filter(f => !redEvidence.includes(f))
    
    if (missingFields.length > 0) {
      issues.push({
        severity: 'Major',
        message: `红证据格式不完整，缺少字段：${missingFields.join(', ')}`,
        suggestion: '补充缺失的字段'
      })
    }
    
    // 验证测试确实失败
    if (!redEvidence.includes('FAIL') && !redEvidence.includes('failed')) {
      issues.push({
        severity: 'Critical',
        message: '红证据中没有失败测试的输出',
        suggestion: '红证据必须包含失败测试的输出'
      })
    }
    
    // 验证测试现在通过
    const testFile = extractTestFile(redEvidence)
    const currentTestResult = await Bash({
      command: `npm run test -- ${testFile}`,
      description: "验证测试现在通过"
    })
    
    if (currentTestResult.exitCode !== 0) {
      issues.push({
        severity: 'Critical',
        message: '测试仍然失败',
        suggestion: '修复实现代码，使测试通过'
      })
    }
  }
}
```

#### 通过标准

- 所有 Critical 检查项通过
- Major 检查项至少通过 80%
- Scripts 验证全部通过

#### 不通过处理

```typescript
if (!codeWriterGate.passed) {
  const criticalFailures = codeWriterGate.checks.filter(
    c => !c.passed && c.severity === 'Critical'
  )
  
  if (criticalFailures.length > 0) {
    console.error(`\n❌ 代码实现阶段质量门禁不通过\n`)
    console.error(`Critical 问题：`)
    criticalFailures.forEach(check => {
      console.error(`  - ${check.name}`)
    })
    
    // Critical 问题必须修复，自动回退
    console.log(`\n自动回退到 specialist agent，修复 Critical 问题...\n`)
    await rollbackToStage(currentStage, taskCard)
  }
}
```

### 3.5 Stage 5: 代码审查（aurora-reviewer）

#### 检查项

| 检查项 | 验证方式 | 严重度 |
|-------|---------|--------|
| 无 Critical 问题 | 审查报告中 Critical 问题数为 0 | Critical |
| 无 Major 问题 | 审查报告中 Major 问题数为 0 | Major |
| 红线检查全部通过 | 报告包含红线检查且全部通过 | Critical |
| 共享组件审查通过（如适用） | 涉及共享组件时审查通过 | Critical |
| TDD 红证据审查通过（如适用） | 强制 TDD 范围时有红证据 | Critical |
| 类型安全审查 | 无隐式 any，类型标注完整 | Major |
| 错误处理审查 | 异步操作有 try-catch | Major |

#### 通过标准

- 无 Critical 问题
- 红线检查全部通过
- 共享组件审查通过（如适用）
- TDD 红证据审查通过（如适用）

### 3.6 Stage 6: 验证确认（Scripts 硬门禁）

此阶段专门执行 Scripts 验证，作为交付前的最后一道关卡：

```typescript
// 执行 Scripts 硬门禁验证（不包含 build，build 建议最终交付前执行）
const verificationResults = {
  type_check: await runScript('npm run type-check'),
  // 项目未配置 lint 和 format:check
  // lint: await runScript('npm run lint'),
  // format_check: await runScript('npm run format:check'),
  test: await runScript('npm run test')
}

// 构建验证（建议执行但不作为硬门禁）
console.log('[建议] 构建验证（npm run build）—— 最终交付前执行')
const buildResult = await runScript('npm run build')
if (!buildResult.passed) {
  console.warn('⚠️ 构建验证失败，建议修复后再交付')
}

// 更新 TaskCard
taskCard.scripts_verification = verificationResults

// 检查是否全部通过
const allPassed = Object.values(verificationResults).every(r => r.passed)

if (!allPassed) {
  console.error(`\n❌ Scripts 验证未全部通过\n`)
  Object.entries(verificationResults)
    .filter(([_, r]) => !r.passed)
    .forEach(([name, r]) => {
      console.error(`  - ${name}: 失败`)
      console.error(`    ${r.log}`)
    })
  
  // 必须修复后才能交付
  await askUser('Scripts 验证未通过，请修复后重新验证')
}
```

### 3.7 Stage 7: ADR 判断

#### 检查项

| 检查项 | 验证方式 | 严重度 |
|-------|---------|--------|
| 已判断是否需要 ADR | 有明确的判断结论 | Minor |
| 如需 ADR 已创建 | ADR 文件存在于 `.opencode/adr/{module}/` | Minor |
| ADR 索引已更新 | `.opencode/adr/README.md` 已更新 | Minor |

### 3.8 Stage 8: 工作记录（aurora-workflow-scribe）

#### 检查项

| 检查项 | 验证方式 | 严重度 |
|-------|---------|--------|
| 工作日志已生成 | `work-logs/{date}.md` 存在 | Major |
| 任务专属日志已保存 | `.opencode/tasks/{task_id}/06-work-log.md` 存在 | Major |
| 日志格式规范 | 包含标题、涉及文件、工作内容、主要变更 | Minor |

## 4. 质量门禁执行

### 4.1 执行时机

每个阶段完成后，aurora-dev 立即执行质量门禁检查：

```typescript
async function executeStageWithGate(stage: string, taskCard: TaskCard) {
  // 1. 执行阶段
  const stageResult = await executeStage(stage, taskCard)
  
  // 2. 执行质量门禁
  const gateResult = await checkQualityGate(stage, taskCard)
  
  // 3. 记录门禁结果
  await recordGateResult(stage, gateResult, taskCard)
  
  // 4. 处理门禁结果
  if (!gateResult.passed) {
    await handleGateFailure(stage, gateResult, taskCard)
  }
  
  return { stageResult, gateResult }
}
```

### 4.2 检查逻辑

```typescript
async function checkQualityGate(stage: string, taskCard: TaskCard): Promise<GateResult> {
  const gate = getGateDefinition(stage)
  const results: CheckResult[] = []
  
  for (const check of gate.checks) {
    try {
      const passed = await check.validator()
      results.push({
        name: check.name,
        passed: passed,
        severity: check.severity,
        message: passed ? '通过' : '不通过'
      })
    } catch (error) {
      results.push({
        name: check.name,
        passed: false,
        severity: check.severity,
        message: `检查失败：${error.message}`
      })
    }
  }
  
  // 判断整体是否通过
  const criticalFailures = results.filter(r => !r.passed && r.severity === 'Critical')
  const majorFailures = results.filter(r => !r.passed && r.severity === 'Major')
  
  let status: 'passed' | 'conditional' | 'failed'
  if (criticalFailures.length > 0) {
    status = 'failed'
  } else if (majorFailures.length > 0) {
    status = 'conditional'
  } else {
    status = 'passed'
  }
  
  return {
    stage: stage,
    status: status,
    checks: results,
    critical_failures: criticalFailures.length,
    major_failures: majorFailures.length,
    minor_failures: results.filter(r => !r.passed && r.severity === 'Minor').length
  }
}
```

### 4.3 结果记录

将门禁结果追加到 `.opencode/tasks/{task_id}/quality-gates.json`：

```json
{
  "task_id": "20260526-1430-autoOrder",
  "gates": [
    {
      "stage": "aurora-requirement-analyst",
      "status": "passed",
      "timestamp": "2026-05-26T14:30:00Z",
      "checks": [
        { "name": "功能需求清晰无歧义", "passed": true, "severity": "Major" },
        { "name": "边界明确", "passed": true, "severity": "Major" }
      ],
      "critical_failures": 0,
      "major_failures": 0,
      "minor_failures": 0
    }
  ]
}
```

## 5. 配置选项

在 `opencode.json` 的 agent 配置中可指定质量门禁行为（当前使用默认值）：

```json
{
  "agent": {
    "aurora-dev": {
      "quality_gates": {
        "enabled": true,
        "strict_mode": true,
        "auto_rollback_on_critical": true,
        "skip_minor_checks": false
      }
    }
  }
}
```

## 6. 最佳实践

### 6.1 设计检查项

1. **可自动化**：优先设计可自动检查的项
2. **明确标准**：每个检查项有明确的通过/不通过标准
3. **快速反馈**：检查应该快速完成（< 30 秒）
4. **有意义**：检查项应该真正影响质量

### 6.2 设置严重程度

- **Critical**：影响功能正确性、安全性、数据完整性、TDD 红证据、共享组件契约
- **Major**：影响代码质量、可维护性、性能、Scripts 验证
- **Minor**：影响代码风格、文档完整性

### 6.3 处理门禁失败

1. **Critical 失败**：自动回退，必须修复
2. **Major 失败**：询问用户，建议修复
3. **Minor 失败**：记录问题，允许继续

### 6.4 持续改进

1. **定期审查**：定期审查门禁检查项是否合理
2. **调整标准**：根据实际情况调整通过标准
3. **添加检查**：发现新问题时添加新的检查项
4. **移除检查**：移除不再有意义的检查项

## 7. 质量门禁报告

任务完成后，生成质量门禁报告：

```markdown
# 质量门禁报告

**任务 ID**：20260526-1430-autoOrder
**任务类型**：feature
**复杂度**：medium

## 门禁统计

- 总门禁数：6
- 通过：5
- 有条件通过：1
- 失败：0

## 各阶段门禁结果

### Stage 1: aurora-requirement-analyst
- 状态：✅ 通过
- Critical 失败：0
- Major 失败：0
- Minor 失败：0

### Stage 4: aurora-api-dev
- 状态：⚠️ 有条件通过
- Critical 失败：0
- Major 失败：1（lint 有 2 个警告）
- Minor 失败：0
- 处理：用户选择继续，手动修复

## Scripts 验证

- type-check：✅ 通过（0 错误）
- lint：⚠️ 有条件通过（2 警告）
- format:check：✅ 通过
- test：✅ 通过（12/12）
- build：✅ 通过

## 建议

- 建议 1：aurora-api-dev 阶段增加 lint 自动修复
- 建议 2：建议补充性能测试
```
