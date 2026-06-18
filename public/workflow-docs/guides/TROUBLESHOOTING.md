# 故障排查指南（v2.0）

本文档提供 OpenCode Aurora Harness 多 Agent 工作流系统的常见问题、故障排查方法和解决方案。

**相比 Claude Code 故障排查的增强：**
- 增加 Scripts 验证失败的专项排查
- 增加共享组件 Pre-flight 失败排查
- 增加基线对比异常排查
- 增加计划文件落档失败排查
- 增加路径统一性检查（.opencode/ 前缀）

## 1. 常见问题分类

### 1.1 任务初始化问题

#### 问题：TaskCard 创建失败

**症状**：
```
❌ 无法创建任务目录
Error: EACCES: permission denied, mkdir '.opencode/tasks/...'
```

**原因**：
- 权限不足
- 目录已存在且被占用
- 磁盘空间不足

**解决方案**：
```bash
# 检查权限
ls -la .opencode/

# 手动创建目录
mkdir -p .opencode/tasks

# 检查磁盘空间
df -h
```

#### 问题：task_id 重复

**症状**：
```
⚠️ 任务 ID 已存在：20260526-1430-autoOrder
```

**原因**：
- 同一分钟内创建了多个任务
- 之前的任务未清理

**解决方案**：
```typescript
// 在 task_id 后添加随机后缀
const taskId = `${date}-${time}-${module}-${randomSuffix()}`
```

### 1.2 计划文件落档问题

#### 问题：计划生成失败（aurora-plan-designer）

**症状**：
```
❌ 无法创建计划文件
Error: ENOENT: no such file or directory, open '.opencode/plans/...'
```

**原因**：
- `.opencode/plans/` 目录不存在
- 权限不足

**解决方案**：
```bash
# 确保目录存在
mkdir -p .opencode/plans

# 检查权限
ls -la .opencode/
```

#### 问题：计划文件路径错误

**症状**：
```
⚠️ 计划文件生成到了 .claude/plans/ 而不是 .opencode/plans/
```

**原因**：
- skill 文件中的路径配置未更新
- agent 使用了旧的路径引用

**解决方案**：
1. 检查 `harness/skills/aurora-workflow-dev/SKILL.md` 中的路径配置
2. 确保所有路径使用 `.opencode/` 前缀
3. 检查 agent prompt 中的路径引用

### 1.3 Agent 调用问题

#### 问题：Agent 超时

**症状**：
```
❌ Stage aurora-requirement-analyst 失败
Error: Agent did not respond within 120000ms
```

**原因**：
- Prompt 过长
- 任务过于复杂
- 网络问题

**解决方案**：
1. 简化 prompt，移除不必要的上下文
2. 增加超时时间
3. 拆分任务为多个小任务

```typescript
// 增加超时时间
task({
  subagent_type: "aurora-requirement-analyst",
  description: "分析需求",
  prompt: simplifiedPrompt,
  timeout: 300000  // 5 分钟
})
```

#### 问题：Agent 输出格式错误

**症状**：
```
⚠️ Agent 输出不符合预期格式
Expected: markdown report
Received: plain text
```

**原因**：
- Prompt 中未明确输出格式要求
- Agent 理解有偏差

**解决方案**：
```typescript
// 在 prompt 中明确输出格式
const prompt = `
...

## 输出要求

1. 使用 markdown 格式
2. 包含以下章节：
   - 需求概述
   - 功能需求
   - 验收标准
3. 保存到 .opencode/tasks/${taskId}/01-requirement-report.md
4. 完成后简要汇报

## 输出模板

\`\`\`markdown
# 需求分析报告

## 需求概述
...
\`\`\`
`
```

### 1.4 文件操作问题

#### 问题：文件读取失败

**症状**：
```
❌ 无法读取文件
Error: ENOENT: no such file or directory
```

**原因**：
- 文件路径错误
- 文件未创建
- 权限问题

**解决方案**：
```typescript
// 检查文件是否存在
const exists = await Bash({
  command: `test -f ${filePath} && echo exists || echo not_found`,
  description: "检查文件"
})

if (exists.includes('not_found')) {
  // 文件不存在，处理逻辑
}
```

#### 问题：文件写入冲突

**症状**：
```
⚠️ 文件被占用
Error: EBUSY: resource busy or locked
```

**原因**：
- 文件被其他进程占用
- 并发写入冲突

**解决方案**：
```typescript
// 重试机制
async function writeWithRetry(filePath: string, content: string, maxRetries: number = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      await Write({ file_path: filePath, content: content })
      return
    } catch (error) {
      if (i === maxRetries - 1) throw error
      await sleep(1000 * (i + 1))  // 指数退避
    }
  }
}
```

### 1.5 Scripts 验证问题

#### 问题：type-check 失败

**症状**：
```
❌ 类型检查失败
src/utils/export.ts:10:15 - error TS2345: Argument of type 'any[]' is not assignable to parameter of type 'Item[]'.
```

**原因**：
- 类型定义不完整
- 类型使用错误
- 缺少类型导入

**解决方案**：
1. 检查类型定义
2. 补充缺失的类型
3. 修复类型错误

```typescript
// 修复前
function exportToExcel(data: any[]) { ... }

// 修复后
import { Item } from './types'
function exportToExcel(data: Item[]) { ... }
```

#### 问题：lint 失败

**症状**：
```
⚠️ 代码规范检查失败
src/utils/export.ts
  10:1  error  'exportToExcel' is defined but never used  @typescript-eslint/no-unused-vars
```

**原因**：
- 代码风格不符合规范
- 未使用的变量/函数
- 缺少必要的注释

**解决方案**：
```bash
# 自动修复
<!-- 项目未配置 lint -->
 run lint -- --fix

# 手动修复
# 移除未使用的代码或添加 export
```

#### 问题：基线对比发现新增问题

**症状**：
```
❌ 基线对比发现新增问题
+ src/utils/export.ts:10:15 - error TS2345
```

**原因**：
- 修改引入了新的类型错误
- 修改引入了新的 lint 警告

**解决方案**：
1. 修复新增的问题
2. 重新运行 Scripts 验证
3. 重新对比基线

```bash
# 修复后重新验证
npm run type-check > baseline-after.log 2>&1
diff baseline-before.log baseline-after.log
```

### 1.6 TDD 红证据问题

#### 问题：缺少 TDD 红证据

**症状**：
```
❌ aurora-reviewer 发现 Critical 问题
缺少 TDD 红证据
```

**原因**：
- 忘记保存红证据
- 先写实现后写测试
- 测试一开始就通过

**解决方案**：
1. 回退代码到实现前
2. 运行测试，保存失败输出
3. 恢复代码

```bash
# 回退代码
git stash

# 运行测试
npm run test -- export.test.ts > .opencode/tasks/${task_id}/tdd-evidence/red-test-output.txt

# 恢复代码
git stash pop
```

#### 问题：红证据格式不完整

**症状**：
```
⚠️ 红证据格式不完整
缺少字段：失败原因, 预期行为
```

**原因**：
- 未按模板保存
- 信息不完整

**解决方案**：
补充缺失的字段，参考 [TDD-RED-EVIDENCE.md](./TDD-RED-EVIDENCE.md)

### 1.7 共享组件 Pre-flight 问题

#### 问题：Pre-flight 报告缺失

**症状**：
```
❌ 质量门禁不通过
缺少共享组件 Pre-flight 报告
```

**原因**：
- 未识别到共享组件
- 未执行 Pre-flight 检查

**解决方案**：
1. 使用 Grep 搜索组件的所有 import
2. 列出每个调用方
3. 梳理既有契约
4. 评估影响
5. 生成 Pre-flight 报告

```bash
# 搜索所有 import
grep -r "import.*ContextMenu" src/
```

#### 问题：契约破坏未识别

**症状**：
```
⚠️ 修改后其他页面出现错误
```

**原因**：
- Pre-flight 评估不准确
- 遗漏了隐式契约

**解决方案**：
1. 回退修改
2. 重新执行更详细的 Pre-flight
3. 考虑使用 wrapper 组件方案

### 1.8 质量门禁问题

#### 问题：质量门禁不通过

**症状**：
```
❌ 需求理解阶段质量门禁不通过
未通过的检查项：
  - 功能需求清晰无歧义
  - 边界明确
```

**原因**：
- 需求分析不够详细
- 缺少必要信息

**解决方案**：
1. 回到 aurora-requirement-analyst
2. 补充缺失信息
3. 重新执行质量门禁

```typescript
// aurora-dev 自动回退
if (!gate.passed) {
  await rollbackToStage('aurora-requirement-analyst', taskCard)
}
```

## 2. 调试技巧

### 2.1 查看任务状态

```bash
# 查看 TaskCard
cat .opencode/tasks/${task_id}/task-card.json | jq

# 查看质量门禁结果
cat .opencode/tasks/${task_id}/quality-gates.json | jq

# 查看错误日志
cat .opencode/tasks/${task_id}/errors.log
```

### 2.2 查看 Agent 输出

```bash
# 查看需求分析报告
cat .opencode/tasks/${task_id}/01-requirement-report.md

# 查看代码变更记录
cat .opencode/tasks/${task_id}/04-code-changes.md

# 查看审查报告
cat .opencode/tasks/${task_id}/05-review-report.md

# 查看计划文件
cat .opencode/plans/*.md
```

### 2.3 手动执行阶段

如果某个阶段失败，可以手动执行：

```typescript
// 手动调用 aurora-requirement-analyst
task({
  subagent_type: "aurora-requirement-analyst",
  description: "分析需求",
  prompt: `按照 .opencode/agents/aurora-requirement-analyst.md 的流程工作...`
})
```

### 2.4 跳过阶段

如果某个阶段不需要，可以跳过：

```typescript
// 跳过代码探索
if (userWantsToSkip) {
  taskCard.workflow.completed_stages.push('code-explorer-skipped')
  taskCard.workflow.skipped_stages.push('code-explorer')
  continue
}
```

## 3. 性能优化

### 3.1 减少 Prompt 长度

**问题**：Prompt 过长导致响应慢

**解决方案**：
1. 只传递必要的上下文
2. 使用文件引用而不是完整内容
3. 压缩 TaskCard

```typescript
// 不好：传递完整内容
const prompt = `
需求分析报告：
${fullRequirementReport}  // 可能很长
`

// 好：传递文件引用 + 摘要
const prompt = `
需求分析报告：
文件：${taskCard.outputs.requirement_report}

关键摘要：
- 功能需求：${requirements.functional.slice(0, 3).join(', ')}
- 验收标准：${acceptanceCriteria.slice(0, 3).join(', ')}

（如需完整内容，请使用 Read 工具读取）
`
```

### 3.2 并行执行

**问题**：串行执行耗时长

**解决方案**：
对于独立的任务，并行执行

```typescript
// 串行执行（慢）
const result1 = await task({ ... })
const result2 = await task({ ... })

// 并行执行（快）
const [result1, result2] = await Promise.all([
  task({ ... }),
  task({ ... })
])
```

### 3.3 缓存复用

**问题**：重复分析相同代码

**解决方案**：
缓存代码结构报告

```typescript
// 检查是否有缓存
const cacheKey = `code-structure-${modulePath}`
const cached = await getCache(cacheKey)

if (cached && !forceRefresh) {
  return cached
}

// 执行分析
const result = await analyzeCodeStructure(modulePath)

// 保存缓存
await setCache(cacheKey, result, ttl: 3600)  // 1 小时
```

## 4. 错误恢复

### 4.1 从失败的阶段恢复

```typescript
// 读取 TaskCard
const taskCard = JSON.parse(
  await Read({ file_path: `.opencode/tasks/${task_id}/task-card.json` })
)

// 找到失败的阶段
const failedStage = taskCard.workflow.failed_stages?.[0]

// 从失败的阶段重新开始
if (failedStage) {
  taskCard.workflow.current_stage = failedStage
  taskCard.workflow.failed_stages = []
  await executeStage(failedStage, taskCard)
}
```

### 4.2 回退到上一阶段

```typescript
// 回退到上一阶段
function rollbackToStage(targetStage: string, taskCard: TaskCard) {
  // 移除后续阶段的完成标记
  const targetIndex = STAGES.indexOf(targetStage)
  taskCard.workflow.completed_stages = taskCard.workflow.completed_stages.filter(
    stage => STAGES.indexOf(stage) <= targetIndex
  )
  
  // 设置当前阶段
  taskCard.workflow.current_stage = targetStage
  
  // 保存 TaskCard
  await updateTaskCard(taskCard)
  
  // 重新执行
  await executeStage(targetStage, taskCard)
}
```

### 4.3 清理失败的任务

```bash
# 删除失败的任务目录
rm -rf .opencode/tasks/${task_id}

# 或者保留用于调试
mv .opencode/tasks/${task_id} .opencode/tasks/failed/${task_id}
```

## 5. 最佳实践

### 5.1 预防性检查

在执行前检查前置条件：

```typescript
// 检查文件是否存在
if (!fileExists(requiredFile)) {
  throw new Error(`缺少必要文件：${requiredFile}`)
}

// 检查依赖是否安装
const hasXlsx = await Bash({ command: 'npm list xlsx' })
if (hasXlsx.exitCode !== 0) {
  console.log('安装依赖：npm install xlsx')
  await Bash({ command: 'npm install xlsx' })
}

// 检查 Scripts 可用性
const hasScripts = await Bash({ command: 'npm run type-check -- --help' })
if (hasScripts.exitCode !== 0) {
  throw new Error('Scripts 验证不可用，请检查 package.json')
}
```

### 5.2 详细日志

记录详细的执行日志：

```typescript
console.log(`[${new Date().toISOString()}] Stage ${stage} 开始`)
console.log(`[${new Date().toISOString()}] 调用 ${agentName}`)
console.log(`[${new Date().toISOString()}] Stage ${stage} 完成`)
```

### 5.3 优雅降级

当非关键功能失败时，继续执行：

```typescript
try {
  await optionalStep()
} catch (error) {
  console.warn(`可选步骤失败，继续执行：${error.message}`)
}
```

### 5.4 用户友好的错误信息

```typescript
// 不好
throw new Error('Failed')

// 好
throw new Error(`
需求分析失败：无法确定功能边界

可能原因：
1. 需求描述过于模糊
2. 缺少必要的上下文信息

建议：
1. 提供更详细的需求描述
2. 提供设计稿或参考实现
3. 明确功能范围（做什么、不做什么）
`)
```

## 6. 联系支持

如果以上方法都无法解决问题：

1. 查看 [README.md](./README.md) 了解系统架构
2. 查看 [TASK-PROTOCOL.md](./TASK-PROTOCOL.md) 了解协议规范
3. 查看 [ERROR-HANDLING.md](./ERROR-HANDLING.md) 了解错误处理
4. 查看 [QUALITY-GATES.md](./QUALITY-GATES.md) 了解质量门禁
5. 查看 [TDD-RED-EVIDENCE.md](./TDD-RED-EVIDENCE.md) 了解 TDD 规范

## 7. 常见问题速查表

| 问题 | 可能原因 | 快速解决 |
|-----|---------|---------|
| TaskCard 创建失败 | 权限不足 | 检查 `.opencode/` 目录权限 |
| Agent 超时 | Prompt 过长 | 简化 prompt，增加超时 |
| 文件读取失败 | 路径错误 | 检查文件路径 |
| type-check 失败 | 类型错误 | 补充类型定义 |
| ~~lint 失败~~ | ~~代码风格~~ | ~~项目未配置 lint~~ |
| 测试失败 | 逻辑错误 | 调试测试用例 |
| 缺少红证据 | 未保存 | 回退代码重新测试 |
| 质量门禁不通过 | 信息不完整 | 回退到上一阶段 |
| 基线对比异常 | 新增问题 | 修复新增错误/警告 |
| Pre-flight 失败 | 契约破坏 | 改用 wrapper 组件 |
| 计划文件落档失败 | 目录不存在 | `mkdir -p .opencode/plans` |
| Scripts 不可用 | 依赖缺失 | `npm install` |
