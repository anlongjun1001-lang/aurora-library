# 错误处理规范（v2.0）

本文档定义了 OpenCode Aurora Harness 多 Agent 工作流中的错误分类、处理策略、重试机制和用户通知规范。

**相比 Claude Code 错误处理的增强：**
- 增加四级恢复策略（自动重试→降级→回退→用户指导）
- 增加错误日志自动记录到 `.opencode/tasks/{task_id}/errors.log`
- 增加错误统计字段集成到 TaskCard
- 增加共享组件改动错误的特殊处理
- 增加 Scripts 验证失败的专项处理

## 1. 错误分类

### 1.1 按可重试性分类

#### 可重试错误（Retryable）

这些错误通常是临时性的，重试后可能成功：

| 错误类型 | 示例 | 重试策略 |
|---------|------|---------|
| 网络超时 | API 调用超时、文件读取超时 | 最多重试 3 次，指数退避 |
| 资源暂时不可用 | 文件被占用、内存不足 | 等待后重试 |
| 并发冲突 | Git 冲突、文件写入冲突 | 重新读取后重试 |
| 工具调用失败 | Grep 超时、Bash 命令失败 | 调整参数后重试 |
| Agent 响应格式错误 | 输出格式不符合预期 | 调整 prompt 后重试 |
| 服务暂时不可用 | npm registry 超时 | 等待后重试 |

#### 不可重试错误（Non-retryable）

这些错误是永久性的，重试也不会成功：

| 错误类型 | 示例 | 处理方式 |
|---------|------|---------|
| 文件不存在 | 读取不存在的文件 | 向用户报告，请求指导 |
| 权限不足 | 无权限修改文件 | 向用户报告，请求授权 |
| 语法错误 | TypeScript 编译错误 | 修复代码后重新执行 |
| 逻辑错误 | 需求理解错误、方案设计错误 | 回退到上一阶段 |
| 用户取消 | 用户主动取消操作 | 终止工作流 |
| 配置错误 | 缺少必要的配置项 | 向用户报告，请求配置 |
| 共享组件契约破坏 | 修改导致其他调用方失效 | 回退或改用 wrapper 方案 |
| 红线违反 | 使用 any 类型、跳过 TDD 等 | 必须修复，不可跳过 |

### 1.2 按严重程度分类

#### Critical（严重）

导致工作流无法继续，必须立即处理：

- 文件系统错误（无法创建任务目录）
- Agent 调用失败（agent 崩溃、超时）
- 数据丢失（TaskCard 丢失、输出文件丢失）
- 安全问题（检测到恶意代码、敏感信息泄露）
- 共享组件契约破坏（未执行 Pre-flight 或评估失败）
- TDD 红证据缺失（强制范围内）
  - Scripts 验证失败（type-check/test）

#### Major（重要）

影响当前阶段，但可以降级处理：

- 质量检查失败（type-check 失败）
- 测试失败（单元测试失败）
- 审查不通过（aurora-reviewer 发现 Critical 问题）
- 依赖缺失（npm 包不存在）
- 基线对比发现新增问题

#### Minor（次要）

不影响核心功能，可以继续执行：

- 警告信息（type-check 警告）
- 性能问题（响应时间较长）
- 文档缺失（缺少注释）
- 格式问题（代码格式不规范）

## 2. 四级恢复策略

### 2.1 策略 1：自动重试（Retry）

适用于可重试错误，使用指数退避：

```typescript
async function retryWithBackoff(
  fn: () => Promise<any>, 
  maxRetries: number = 3,
  baseDelay: number = 1000
) {
  for (let i = 0; i <= maxRetries; i++) {
    try {
      return await fn()
    } catch (error) {
      if (i === maxRetries) throw error
      
      const delay = Math.min(Math.pow(2, i) * baseDelay, 8000)
      console.log(`⚠️ 重试 ${i + 1}/${maxRetries}，等待 ${delay}ms...`)
      await sleep(delay)
    }
  }
}
```

### 2.2 策略 2：降级处理（Degrade）

当某个阶段失败但不影响整体流程时：

```typescript
// 示例：代码探索失败，跳过该阶段
if (codeExplorerFailed && !isRequired('code-explorer')) {
  console.log(`⚠️ 代码探索失败，跳过该阶段`)
  taskCard.workflow.completed_stages.push('code-explorer-skipped')
  taskCard.workflow.skipped_stages.push('code-explorer')
  // 继续下一阶段
  continue
}

// 示例：代码验证失败处理（项目未配置 lint/format:check）
if (!typeCheck.passed) {
  console.log(`⚠️ 类型检查失败，需要修复类型错误...`)
  // 修复类型错误后重新检查
  const recheck = await Bash({ command: 'npm run type-check' })
  if (recheck.exitCode !== 0) {
    // 自动修复失败，升级到策略 3
    throw new Error('自动修复失败')
  }
}
```

### 2.3 策略 3：回退到上一阶段（Rollback）

当当前阶段失败且无法恢复时：

```typescript
// 示例：aurora-reviewer 发现 Critical 问题，回退到 specialist
if (reviewResult.has_critical_issues) {
  const userDecision = await askUser(`
发现 ${reviewResult.critical_count} 个 Critical 问题，需要修复。

选项：
1. 回退到 specialist agent，修复问题后重新审查
2. 继续（我会手动修复）
3. 终止任务

请选择：
  `)
  
  if (userDecision === '1') {
    // 回退
    taskCard.workflow.current_stage = previousStage
    taskCard.workflow.completed_stages = taskCard.workflow.completed_stages.filter(
      s => s !== 'aurora-reviewer'
    )
    // 重新执行 specialist
    await executeStage(previousStage, taskCard)
  } else if (userDecision === '3') {
    taskCard.workflow.current_stage = 'aborted'
    await updateTaskCard(taskCard)
    return { status: 'aborted' }
  }
}
```

### 2.4 策略 4：请求用户指导（Escalate）

当无法自动恢复时：

```typescript
async function handleNonRetryableError(
  stage: string, 
  error: Error, 
  taskCard: TaskCard
): Promise<StageResult> {
  // 向用户展示错误
  console.error(`\n❌ Stage ${stage} 遇到无法自动恢复的错误:\n`)
  console.error(error.message)
  
  // 请求用户指导
  const userGuidance = await askUser(`
如何处理这个错误？

选项：
1. 跳过该阶段，继续执行
2. 回退到上一阶段
3. 终止任务
4. 提供更多信息（我会尝试其他方法）

请选择：
  `)
  
  switch (userGuidance) {
    case '1':
      taskCard.workflow.completed_stages.push(`${stage}-skipped`)
      return { status: 'skipped', reason: error.message }
    
    case '2':
      const previousStage = getPreviousStage(stage, taskCard)
      taskCard.workflow.current_stage = previousStage
      return { status: 'rollback', target: previousStage }
    
    case '3':
      taskCard.workflow.current_stage = 'aborted'
      return { status: 'aborted', reason: error.message }
    
    case '4':
      const additionalInfo = await askUser('请提供更多信息：')
      return await retryWithAdditionalInfo(stage, taskCard, additionalInfo)
  }
}
```

## 3. aurora-dev 的错误处理主流程

```typescript
async function executeStage(stage: string, taskCard: TaskCard): Promise<StageResult> {
  let retryCount = 0
  const maxRetries = 3
  
  while (retryCount <= maxRetries) {
    try {
      // 调用 specialist agent
      const result = await callAgent(stage, taskCard)
      
      // 检查结果
      if (result.status === 'success') {
        return result
      } else if (result.status === 'failed') {
        // 记录错误
        recordError(stage, result.error, taskCard)
        
        // 判断是否可重试
        if (result.retryable && retryCount < maxRetries) {
          retryCount++
          console.log(`⚠️ Stage ${stage} 失败，第 ${retryCount} 次重试...`)
          
          // 调整 prompt
          const adjustedPrompt = adjustPromptBasedOnError(result.error)
          
          // 指数退避
          await sleep(Math.pow(2, retryCount) * 1000)
          
          continue
        } else {
          // 不可重试或达到最大重试次数
          throw new NonRetryableError(result.error)
        }
      }
    } catch (error) {
      // 记录错误
      recordError(stage, error, taskCard, retryCount)
      
      if (error instanceof NonRetryableError) {
        // 策略 4：请求用户指导
        return await handleNonRetryableError(stage, error, taskCard)
      } else {
        // 未知错误，记录并重试
        console.error(`❌ Stage ${stage} 遇到未知错误:`, error)
        retryCount++
        
        if (retryCount > maxRetries) {
          return await handleMaxRetriesExceeded(stage, error, taskCard)
        }
      }
    }
  }
}
```

## 4. 常见错误处理

### 4.1 文件操作错误

```typescript
// 错误：文件不存在
try {
  const content = await Read({ file_path: filePath })
} catch (error) {
  if (error.message.includes('not found') || error.message.includes('不存在')) {
    // 不可重试，向用户报告
    throw new NonRetryableError(`文件不存在：${filePath}`)
  }
}

// 错误：文件被占用
try {
  await Write({ file_path: filePath, content: content })
} catch (error) {
  if (error.message.includes('EBUSY') || error.message.includes('被占用')) {
    // 可重试，等待后重试
    await sleep(1000)
    await Write({ file_path: filePath, content: content })
  }
}
```

### 4.2 工具调用错误

```typescript
// 错误：Grep 超时
try {
  const result = await Grep({ pattern: pattern, path: path })
} catch (error) {
  if (error.message.includes('timeout') || error.message.includes('超时')) {
    // 可重试，缩小搜索范围
    const result = await Grep({ 
      pattern: pattern, 
      path: path,
      include: '*.ts'  // 只搜索 TypeScript 文件
    })
  }
}

// 错误：Bash 命令失败
try {
  await Bash({ command: 'npm run type-check' })
} catch (error) {
  // 不可重试，需要修复代码
  throw new NonRetryableError(`类型检查失败：${error.message}`)
}
```

### 4.3 Agent 调用错误

```typescript
// 错误：Agent 超时
try {
  const result = await task({
    subagent_type: "aurora-api-dev",
    description: "实现 API",
    prompt: prompt,
    timeout: 120000  // 2 分钟
  })
} catch (error) {
  if (error.message.includes('timeout') || error.message.includes('超时')) {
    // 可重试，简化 prompt
    const simplifiedPrompt = simplifyPrompt(prompt)
    const result = await task({
      subagent_type: "aurora-api-dev",
      description: "实现 API",
      prompt: simplifiedPrompt,
      timeout: 180000  // 3 分钟
    })
  }
}

// 错误：Agent 输出格式错误
const result = await task({ ... })
if (!isValidOutput(result)) {
  // 可重试，调整 prompt 强调输出格式
  const adjustedPrompt = `${prompt}\n\n## 重要：请严格按照以下格式输出\n...`
  const result = await task({
    subagent_type: "aurora-api-dev",
    description: "实现 API",
    prompt: adjustedPrompt
  })
}
```

### 4.4 共享组件错误

```typescript
// 错误：共享组件契约破坏
if (preflightReport.includes('会破坏')) {
  const userDecision = await askUser(`
⚠️ 共享组件改动会破坏现有契约！

根据 Pre-flight 报告，以下调用方将受影响：
${affectedCallers.map(c => `- ${c}`).join('\n')}

选项：
1. 改用 wrapper 组件方案（推荐）
2. 让新调用方传入差异化 props
3. 复制一份新组件独立演进
4. 坚持修改基础组件（风险高）

请选择：
  `)
  
  switch (userDecision) {
    case '1':
      // 使用 wrapper 方案
      await useWrapperApproach(taskCard)
      break
    case '2':
      // 差异化 props
      await useDifferentiatedProps(taskCard)
      break
    case '3':
      // 复制组件
      await copyComponent(taskCard)
      break
    case '4':
      // 用户坚持修改，记录风险
      console.warn(`⚠️ 用户选择修改共享组件，已记录风险`)
      await appendRiskToTaskCard(taskCard, '共享组件契约破坏')
      break
  }
}
```

### 4.5 Scripts 验证失败

```typescript
// 错误：type-check 失败
const typeCheckResult = await Bash({ command: 'npm run type-check' })
if (typeCheckResult.exitCode !== 0) {
  // 不可重试，需要修复代码
  const userDecision = await askUser(`
类型检查失败：

${typeCheckResult.stderr}

选项：
1. 回退到 specialist agent，修复类型错误
2. 继续（我会手动修复）
3. 查看详细错误信息

请选择：
  `)
  
  if (userDecision === '1') {
    await rollbackToStage(currentStage, taskCard)
  }
}
```

## 5. 错误日志

### 5.1 错误日志格式

所有错误都记录到 `.opencode/tasks/{task_id}/errors.log`：

```
[2026-05-26 14:30:15] [ERROR] [aurora-dev] Stage aurora-requirement-analyst failed
Error Type: AgentTimeout
Error Message: Agent did not respond within 120000ms
Retryable: true
Retry Count: 1/3
Stack Trace: ...

[2026-05-26 14:30:20] [INFO] [aurora-dev] Retrying stage aurora-requirement-analyst with adjusted prompt
Adjusted Prompt: (simplified version)

[2026-05-26 14:30:45] [SUCCESS] [aurora-dev] Stage aurora-requirement-analyst completed after retry
```

### 5.2 错误统计

在 TaskCard 中记录错误统计：

```typescript
interface TaskCard {
  // ... 其他字段
  
  error_stats?: {
    total_errors: number
    retried_errors: number
    failed_errors: number
    error_details: Array<{
      stage: string
      error_type: string
      error_message: string
      retryable: boolean
      retry_count: number
      resolved: boolean
      timestamp: string
    }>
  }
}
```

## 6. 用户通知

### 6.1 通知级别

| 级别 | 何时通知 | 通知方式 |
|-----|---------|---------|
| Info | 正常进度更新 | 控制台输出 |
| Warning | 可重试错误、降级处理 | 控制台输出 + 黄色标记 |
| Error | 不可重试错误、需要用户输入 | 控制台输出 + 红色标记 + 询问用户 |
| Critical | 工作流无法继续 | 控制台输出 + 红色标记 + 终止工作流 |

### 6.2 通知格式

```typescript
// Info
console.log(`✓ Stage 1/8 完成：需求理解`)

// Warning
console.log(`⚠️ Stage 2 遇到问题，正在重试...`)

// Error
console.error(`❌ Stage 3 失败：${error.message}`)
console.error(`需要用户输入以继续`)

// Critical
console.error(`🚨 严重错误：工作流无法继续`)
console.error(`错误详情：${error.message}`)
console.error(`任务已终止`)
```

### 6.3 错误摘要

任务完成或终止时，输出错误摘要：

```markdown
## 任务执行摘要

**任务 ID**：20260526-1430-autoOrder
**状态**：✅ 成功 / ❌ 失败 / ⚠️ 部分成功

### 错误统计

- 总错误数：5
- 已重试：3
- 已解决：4
- 未解决：1

### 错误详情

1. **Stage aurora-requirement-analyst**
   - 错误类型：AgentTimeout
   - 是否解决：✅ 是（重试后成功）
   - 重试次数：1

2. **Stage aurora-api-dev**
   - 错误类型：TypeCheckFailed
   - 是否解决：✅ 是（修复代码后成功）
   - 重试次数：0

3. **Stage aurora-reviewer**
   - 错误类型：CriticalIssuesFound
   - 是否解决：⚠️ 部分（用户选择继续）
   - 重试次数：0

### 建议

- 建议 1：优化 aurora-requirement-analyst 的 prompt，避免超时
- 建议 2：在 aurora-api-dev 阶段增加类型检查前置验证
```

## 7. 最佳实践

### 7.1 错误预防

1. **输入验证**：在调用 agent 前验证输入
2. **超时设置**：为所有异步操作设置合理的超时
3. **资源检查**：在操作前检查资源是否可用
4. **幂等性**：确保操作可以安全重试

### 7.2 错误处理

1. **快速失败**：不可重试错误立即报告，不要浪费时间
2. **保留现场**：错误发生时保存足够的上下文信息
3. **用户友好**：错误信息要清晰，提供可执行的建议
4. **日志完整**：记录完整的错误信息和堆栈跟踪

### 7.3 错误恢复

1. **自动恢复优先**：能自动恢复的不要打扰用户
2. **降级处理**：非关键功能失败时继续执行
3. **状态一致**：恢复后确保状态一致
4. **避免级联失败**：一个阶段失败不应导致后续阶段全部失败

## 8. 常见问题速查表

| 问题 | 可能原因 | 快速解决 |
|-----|---------|---------|
| TaskCard 创建失败 | 权限不足 | 检查目录权限 |
| Agent 超时 | Prompt 过长 | 简化 prompt，增加超时 |
| 文件读取失败 | 路径错误 | 检查文件路径 |
| type-check 失败 | 类型错误 | 补充类型定义 |
| ~~lint 失败~~ | ~~代码风格~~ | ~~项目未配置 lint~~ |
| 测试失败 | 逻辑错误 | 调试测试用例 |
| 缺少红证据 | 未保存 | 回退代码重新测试 |
| 质量门禁不通过 | 信息不完整 | 回退到上一阶段 |
| 共享组件契约破坏 | 未执行 Pre-flight | 执行 Pre-flight，改用 wrapper |
| Scripts 验证失败 | 新增错误 | 修复代码，对比基线 |
