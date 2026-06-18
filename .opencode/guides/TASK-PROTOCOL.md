# 任务协议 - Agent 间通信规范（v2.0）

本文档定义了 OpenCode Aurora Harness 多 Agent 工作流中的任务卡片结构、通信格式、文件输出规范等核心协议。

**相比 Claude Code 任务协议的增强：**
- 增加复杂度自动评估字段
- 增加质量门禁记录字段
- 增加错误统计字段
- 增加共享组件 Pre-flight 报告字段
- 增加 Scripts 验证结果字段
- 文件路径统一为 `.opencode/` 前缀

## 1. TaskCard 结构

### 1.1 完整结构

```typescript
interface TaskCard {
  // 基础信息
  task_id: string              // 任务唯一标识
  task_type: TaskType          // 任务类型
  complexity_level: 1|2|3|4|5  // 复杂度档位（五档评估）
  complexity_confidence: 'high'|'medium'|'low'  // 评估置信度
  summary: string              // 一句话描述
  created_at: string           // 创建时间（ISO 8601）
  
  // 上下文信息
  context: {
    module_path: string        // 模块路径（如 src/views/autoOrder）
    related_files: string[]    // 相关文件列表
    dependencies: string[]     // 依赖的模块/组件
    user_input: string         // 用户原始输入
    has_shared_component: boolean  // 是否涉及共享组件
  }
  
  // 需求信息（由 aurora-requirement-analyst 填充）
  requirements?: {
    functional: string[]       // 功能需求
    non_functional: string[]   // 非功能需求
    constraints: string[]      // 技术约束、业务规则
  }
  
  // 验收标准（由 aurora-requirement-analyst 填充）
  acceptance_criteria?: string[]
  
  // 工作流状态
  workflow: {
    current_stage: string      // 当前阶段
    completed_stages: string[] // 已完成阶段
    failed_stages?: string[]   // 失败阶段
    skipped_stages?: string[]  // 跳过阶段
  }
  
  // 输出文件路径
  outputs: {
    requirement_report?: string      // 需求分析报告路径
    code_structure?: string          // 代码结构报告路径
    implementation_plan?: string     // 实现方案路径
    code_changes?: string            // 代码变更记录路径
    review_report?: string           // 审查报告路径
    work_log?: string                // 工作日志路径
    tdd_evidence?: string            // TDD 红证据目录路径
    quality_gates?: string           // 质量门禁结果路径
    preflight_report?: string        // 共享组件 Pre-flight 报告路径
    baseline_before?: string         // 开发前基线路径
    baseline_after?: string          // 开发后基线路径
  }
  
  // Scripts 验证结果（由 aurora-reviewer 填充）
  scripts_verification?: {
    type_check: { passed: boolean; errors: number; log: string }
    // 项目未配置 lint 和 format:check
    // lint: { passed: boolean; errors: number; warnings: number; log: string }
    // format_check: { passed: boolean; log: string }
    test: { passed: boolean; passed_count: number; failed_count: number; log: string }
    build: { passed: boolean; log: string }
  }
  
  // 质量门禁结果（每个阶段）
  quality_gates?: Array<{
    stage: string
    status: 'passed' | 'conditional' | 'failed'
    timestamp: string
    checks: Array<{
      name: string
      passed: boolean
      severity: 'Critical' | 'Major' | 'Minor'
      message?: string
    }>
    critical_failures: number
    major_failures: number
    minor_failures: number
    action_taken?: string
  }>
  
  // 错误统计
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

type TaskType = 'feature' | 'bugfix' | 'refactor' | 'docs' | 'test'
type ComplexityLevel = 1 | 2 | 3 | 4 | 5  // 1=Trivial, 2=Easy, 3=Medium, 4=Complex, 5=Epic
type ComplexityConfidence = 'high' | 'medium' | 'low'
```

### 1.2 task_id 生成规则

```typescript
// 格式：YYYYMMDD-HHmm-模块简称
// 示例：20260526-1430-autoOrder

function generateTaskId(modulePath: string): string {
  const now = new Date()
  const date = now.toISOString().slice(0, 10).replace(/-/g, '')
  const time = `${now.getHours().toString().padStart(2, '0')}${now.getMinutes().toString().padStart(2, '0')}`
  const module = modulePath.split('/').pop() || 'unknown'
  return `${date}-${time}-${module}`
}
```

### 1.3 复杂度五档评估规则

```typescript
function assessComplexity(
  userInput: string,
  context?: { hasExistingCode: boolean; moduleCount: number }
): { level: 1|2|3|4|5; confidence: 'high'|'medium'|'low' } {
  let score = 0
  let indicators: string[] = []
  
  // 关键词判断（权重最高）
  const epicKeywords = ['重构', '架构', '升级', '迁移', '技术栈']
  const complexKeywords = ['跨模块', '状态管理', 'Pinia', '共享组件', '新模块']
  const mediumKeywords = ['新功能', '添加', '表格', '表单', 'API']
  const easyKeywords = ['修改', '调整', '优化', '修复', '更新']
  
  if (epicKeywords.some(k => userInput.includes(k))) { score += 4; indicators.push('epic-keyword') }
  if (complexKeywords.some(k => userInput.includes(k))) { score += 3; indicators.push('complex-keyword') }
  if (mediumKeywords.some(k => userInput.includes(k))) { score += 2; indicators.push('medium-keyword') }
  if (easyKeywords.some(k => userInput.includes(k))) { score += 1; indicators.push('easy-keyword') }
  
  // 任务类型权重
  if (userInput.includes('重构') || userInput.includes('改造')) { score += 2 }
  if (userInput.includes('bug') || userInput.includes('修复')) { score += 0.5 }
  
  // 上下文判断
  if (context?.moduleCount > 2) { score += 2; indicators.push('multi-module') }
  if (context?.hasExistingCode === false) { score += 1; indicators.push('new-code') }
  
  // 确定档位
  let level: 1|2|3|4|5
  if (score >= 6) level = 5
  else if (score >= 4) level = 4
  else if (score >= 2.5) level = 3
  else if (score >= 1.5) level = 2
  else level = 1
  
  // 置信度判断
  let confidence: 'high'|'medium'|'low'
  if (indicators.length >= 2) confidence = 'high'
  else if (indicators.length === 1) confidence = 'medium'
  else confidence = 'low'
  
  return { level, confidence }
}
```

### 1.4 TaskCard 存储位置

```
.opencode/tasks/{task_id}/task-card.json
```

## 2. 文件输出路径规范

### 2.1 任务目录结构

所有 agent 的输出文件统一存储在任务目录下：

```
.opencode/tasks/{task_id}/
├── task-card.json              # 任务卡片（aurora-dev 创建）
├── 01-requirement-report.md    # 需求分析报告（aurora-requirement-analyst）
├── 02-code-structure.md        # 代码结构报告（aurora-dev 内部 Explore）
├── 03-implementation-plan.md   # 实现方案（aurora-dev，复杂任务时落档到 .opencode/plans/）
├── 04-code-changes.md          # 代码变更记录（specialist agent）
├── 05-review-report.md         # 审查报告（aurora-reviewer）
├── 06-work-log.md              # 工作日志（aurora-workflow-scribe）
├── quality-gates.json          # 质量门禁结果（aurora-dev）
├── errors.log                  # 错误日志（aurora-dev）
└── tdd-evidence/               # TDD 红证据目录（aurora-test-dev / specialist）
    ├── red-test-output.txt     # 失败测试输出（必需）
    ├── green-test-output.txt   # 通过测试输出（可选）
    └── test-file.test.ts       # 测试文件副本（可选）
```

### 2.2 计划文件存储位置

复杂任务（complex）的书面计划存储在：

```
.opencode/plans/{任务标识}-{slug}.md
```

示例：`.opencode/plans/20260526-1430-autoOrder-batch-export.md`

### 2.3 文件命名规范

| 阶段 | 文件名 | 负责 Agent | 必需 |
|-----|--------|-----------|------|
| 需求理解 | 01-requirement-report.md | aurora-requirement-analyst | ✅ |
| 代码探索 | 02-code-structure.md | aurora-dev（内部 Explore） | 可选 |
| 方案设计 | 03-implementation-plan.md 或 .opencode/plans/{slug}.md | aurora-dev | 复杂任务必需 |
| 代码实现 | 04-code-changes.md | specialist agent | ✅ |
| 代码审查 | 05-review-report.md | aurora-reviewer | medium/complex 必需 |
| 工作记录 | 06-work-log.md | aurora-workflow-scribe | ✅ |
| 质量门禁 | quality-gates.json | aurora-dev | ✅ |
| 错误日志 | errors.log | aurora-dev | 自动 |

### 2.4 目录创建规则

aurora-dev 在创建 TaskCard 时，自动创建任务目录：

```bash
mkdir -p .opencode/tasks/{task_id}
mkdir -p .opencode/tasks/{task_id}/tdd-evidence
mkdir -p .opencode/plans  # 确保计划目录存在
```

### 2.5 子需求目录结构（⚠️ 关键修复）

当任务拆分为多个子需求时，每个子需求创建独立的 TaskCard 和目录：

```
.opencode/tasks/{父任务ID}/
├── task-card.json              # 主任务卡片
├── 01-requirement-report.md
├── 03-implementation-plan.md   # 整体计划（含所有子需求）
├── 04-code-changes.md          # 主任务代码变更汇总（可选）
└── sub-demands/                # 子需求目录
    ├── {父任务ID}-SUB01/       # 子需求1
    │   ├── task-card.json      # 子需求1独立TaskCard
    │   ├── plan-summary.json   # 子需求1计划摘要
    │   ├── 04-code-changes.md  # 子需求1代码变更
    │   └── quality-gates.json  # 子需求1质量门禁
    ├── {父任务ID}-SUB02/       # 子需求2
    │   ├── task-card.json
    │   ├── plan-summary.json
    │   ├── 04-code-changes.md
    │   └── quality-gates.json
    └── ...
```

**子需求 TaskCard 关键字段：**

```json
{
  "task_id": "20260609-新增询价回复-SUB01",
  "parent_task_id": "20260609-新增询价回复",
  "is_sub_demand": true,
  "sub_demand_index": 1,
  "complexity": "medium",
  "summary": "弹窗基础布局与入口接入",
  "plan_summary": {
    "tech_stack": ["Vue 3.5", "Composition API"],
    "file_changes": [
      {"path": "src/.../InquiryReplyModal.vue", "action": "add", "description": "弹窗组件"}
    ],
    "steps": [
      {"order": 1, "description": "创建弹窗目录和基础文件", "files": ["types.ts", "tempOptions.ts"]}
    ],
    "scope_boundary": ["不实现自动编号输入", "不实现询价列表"]
  }
}
```

### 2.6 代码变更记录模板（04-code-changes.md）

**主任务代码变更记录：**

```markdown
# 代码变更记录

**任务 ID**：{task_id}
**子需求**：无（或子需求索引：{sub_demand_index}）
**Agent**：{specialist_agent_name}
**时间**：{timestamp}

## 变更概述

{一句话描述本次变更}

## 变更文件清单

### 新增文件

- `src/.../NewFile.vue`
  - 作用：{description}
  - 关键实现：{key_points}

### 修改文件

- `src/.../ExistingFile.vue`
  - 修改点 1：{description}
  - 修改点 2：{description}

## 与计划的符合度

- [ ] 所有计划文件已变更
- [ ] 未变更计划外的文件
- [ ] 未实现 scope_boundary 中列出的功能

## 质量验证

- [ ] type-check 通过
- [ ] lint 通过
- [ ] 测试通过
- [ ] 手动验证通过

## 变更详情

### 文件 1：{file_path}

```typescript
// 关键代码片段（如需要）
```

### 文件 2：{file_path}

```typescript
// 关键代码片段（如需要）
```
```

**子需求代码变更记录（04-code-changes.md）额外字段：**

```markdown
## 子需求信息

- **父任务 ID**：{parent_task_id}
- **子需求索引**：{sub_demand_index}
- **子需求摘要**：{summary}
- **计划文件变更**：{planned_files}
- **范围边界**：{scope_boundary}

## 父任务关联

- 父任务计划：`.opencode/tasks/{parent_task_id}/03-implementation-plan.md`
- 父任务需求：`.opencode/tasks/{parent_task_id}/01-requirement-report.md`
```

## 3. Agent 间通信格式

### 3.1 aurora-dev → specialist agent

aurora-dev 通过 task 工具调用 specialist agent，传递 TaskCard 和上游输出：

```typescript
task({
  subagent_type: "aurora-api-dev",  // 或其他 specialist
  description: "简短描述（3-5 个词）",
  prompt: `
你是 {agent_name}，按照 .opencode/agents/{agent_name}.md 的流程工作。

## 任务卡片

\`\`\`json
${JSON.stringify(taskCard, null, 2)}
\`\`\`

## 上游输出

${upstreamOutputs}

## 你的任务

${specificInstructions}

## 输出要求

1. 按照你的 agent 文档中的模板输出
2. 将输出保存到 .opencode/tasks/${taskCard.task_id}/{output_file}
3. 完成后简要汇报关键结论
  `
})
```

### 3.2 specialist agent → aurora-dev

specialist agent 完成任务后，返回简要汇报：

```markdown
## {Agent Name} 完成汇报

**任务 ID**：{task_id}
**阶段**：{stage_name}
**状态**：✅ 成功 / ❌ 失败 / ⚠️ 有条件通过

### 关键输出

- 输出文件：.opencode/tasks/{task_id}/{output_file}
- 关键结论 1
- 关键结论 2
- ...

### 下游建议

- 建议 1：给下游 agent 的提示
- 建议 2：...

### 遗留问题（如有）

- 问题 1
- 问题 2
```

## 4. 上下文传递规则

### 4.1 最小化原则

为避免 prompt 过长，遵循最小化原则：

- **必传**：TaskCard（完整）
- **必传**：当前阶段需要的上游输出（文件路径 + 关键摘要）
- **不传**：不相关的历史输出
- **引用方式**：使用文件路径，完整内容使用 Read 工具读取

### 4.2 文件引用格式

当需要引用上游输出时，使用文件路径 + 摘要：

```markdown
## 需求分析报告

文件：.opencode/tasks/20260526-1430-autoOrder/01-requirement-report.md

关键摘要：
- 功能需求：批量导出当前筛选结果为 Excel
- 导出格式：xlsx，文件名含时间戳
- 权限：所有用户可导出
- 验收标准：3 秒内下载完成
```

### 4.3 完整输出读取

如果下游 agent 需要完整内容，使用 Read 工具读取：

```typescript
// 在 agent 内部
const requirementReport = await Read({
  file_path: taskCard.outputs.requirement_report
})
```

## 5. 状态更新协议

### 5.1 aurora-dev 更新 TaskCard

每个阶段完成后，aurora-dev 更新 TaskCard：

```typescript
// 阶段开始
taskCard.workflow.current_stage = "aurora-api-dev"

// 阶段成功
taskCard.workflow.completed_stages.push("aurora-api-dev")
taskCard.outputs.code_changes = ".opencode/tasks/{task_id}/04-code-changes.md"

// 阶段失败
taskCard.workflow.failed_stages = taskCard.workflow.failed_stages || []
taskCard.workflow.failed_stages.push("aurora-api-dev")

// 阶段跳过（可选阶段不需要时）
taskCard.workflow.skipped_stages = taskCard.workflow.skipped_stages || []
taskCard.workflow.skipped_stages.push("code-explorer")

// 保存 TaskCard
await Write({
  file_path: `.opencode/tasks/${taskCard.task_id}/task-card.json`,
  content: JSON.stringify(taskCard, null, 2)
})
```

### 5.2 specialist agent 不修改 TaskCard

specialist agent 只读取 TaskCard，不直接修改。所有状态更新由 aurora-dev 负责。

## 6. 错误传递协议

### 6.1 specialist agent 报告错误

当 specialist agent 遇到错误时，在汇报中明确说明：

```markdown
## {Agent Name} 完成汇报

**状态**：❌ 失败

### 错误信息

- **错误类型**：{error_type}
- **错误描述**：{error_message}
- **错误位置**：{error_location}
- **堆栈跟踪**：{stack_trace}（可选）

### 可重试性

- **是否可重试**：是 / 否
- **重试建议**：{retry_suggestion}

### 需要用户输入（如适用）

- 问题 1：{question}
- 问题 2：{question}

### 已完成的工作（如有）

- 部分输出：{partial_output}
- 可恢复的状态：{recoverable_state}
```

### 6.2 aurora-dev 处理错误

aurora-dev 根据错误类型决定处理方式，详见 [ERROR-HANDLING.md](./ERROR-HANDLING.md)：

```typescript
if (agentResult.status === 'failed') {
  if (agentResult.retryable) {
    // 可重试：调整 prompt 重试
    retryAgent(stage, adjustedPrompt)
  } else {
    // 不可重试：向用户报告
    reportToUser(stage, agentResult.error)
    // 等待用户指导
    const userGuidance = await askUser("如何处理？")
  }
}
```

## 7. 并行执行协议

### 7.1 独立任务并行

当多个任务相互独立时，aurora-dev 可以并行调用 agent：

```typescript
// 并行调用示例
const [apiResult, tableResult] = await Promise.all([
  task({
    subagent_type: "aurora-api-dev",
    description: "实现导出 API",
    prompt: "..."
  }),
  task({
    subagent_type: "aurora-table-dev",
    description: "实现导出按钮",
    prompt: "..."
  })
])
```

### 7.2 依赖任务串行

当任务有依赖关系时，必须串行执行：

```typescript
// 串行执行示例
const requirementResult = await task({
  subagent_type: "aurora-requirement-analyst",
  description: "需求分析",
  prompt: "..."
})

// 等待需求分析完成后，再进行代码实现
const codeResult = await task({
  subagent_type: "aurora-api-dev",
  description: "API 开发",
  prompt: `
需求分析报告：
${requirementResult.summary}
...
  `
})
```

## 8. 质量门禁协议

### 8.1 门禁检查点

每个阶段完成后，aurora-dev 执行质量门禁检查，详见 [QUALITY-GATES.md](./QUALITY-GATES.md)：

```typescript
interface QualityGate {
  stage: string
  checks: QualityCheck[]
}

interface QualityCheck {
  name: string
  passed: boolean
  severity: 'Critical' | 'Major' | 'Minor'
  message?: string
}
```

### 8.2 门禁结果记录

将门禁结果记录到 `.opencode/tasks/{task_id}/quality-gates.json`：

```json
{
  "task_id": "20260526-1430-autoOrder",
  "gates": [
    {
      "stage": "aurora-requirement-analyst",
      "status": "passed",
      "timestamp": "2026-05-26T14:30:00Z",
      "checks": [
        {
          "name": "功能需求清晰无歧义",
          "passed": true,
          "severity": "Major"
        },
        {
          "name": "边界明确",
          "passed": true,
          "severity": "Major"
        }
      ],
      "critical_failures": 0,
      "major_failures": 0,
      "minor_failures": 0
    },
    {
      "stage": "aurora-api-dev",
      "status": "failed",
      "timestamp": "2026-05-26T15:00:00Z",
      "checks": [
        {
          "name": "类型检查通过",
          "passed": false,
          "severity": "Critical",
          "message": "发现 3 个类型错误"
        }
      ],
      "critical_failures": 1,
      "major_failures": 0,
      "minor_failures": 0,
      "action_taken": "rollback_to_aurora_api_dev"
    }
  ]
}
```

## 9. 共享组件 Pre-flight 协议

### 9.1 触发条件

当任务涉及以下路径的组件时，必须执行 Pre-flight：

- `src/components/aurora-ui/**`
- `src/components/business/**`
- 任意 `*/components/` 下且被 2 个及以上文件 import

### 9.2 Pre-flight 报告格式

```markdown
## Pre-flight 报告

**组件**：{component_path}
**任务 ID**：{task_id}

### 调用方清单

| 文件路径 | 所在模块 | 使用场景 |
|---------|---------|---------|
| src/views/A/B.vue | A 模块 | TabPage B |
| src/views/C/D.vue | C 模块 | TabPage D |

### 既有契约梳理

| Prop | 类型 | 默认值 | 使用方 |
|------|------|--------|--------|
| disabled | boolean | false | A/B.vue, C/D.vue |
| options | MenuItem[] | [] | A/B.vue |

| Emit | 参数 | 使用方 |
|------|------|--------|
| select | (item: MenuItem) | A/B.vue |

### 内部隐式契约

- computed `isDisabled`：基于 `orderState` 计算，A/B.vue 依赖此逻辑
- 默认文案：`"操作"`，C/D.vue 未覆盖

### 影响评估

**本次改动**：将 `filteredOptions` 从覆盖改为 OR 合并

| 调用方 | 是否破坏契约 | 说明 |
|--------|-------------|------|
| A/B.vue | ❌ 否 | 不传 disabled，不受影响 |
| C/D.vue | ❌ 否 | 不传 disabled，不受影响 |

**结论**：可以修改基础组件
```

### 9.3 Pre-flight 报告存储

```
.opencode/tasks/{task_id}/preflight-report.md
```

## 10. 使用示例

### 10.1 创建 TaskCard

```typescript
// aurora-dev 创建 TaskCard
const taskCard: TaskCard = {
  task_id: "20260526-1430-autoOrder",
  task_type: "feature",
  complexity: "medium",
  summary: "在指令列表中添加批量导出功能",
  created_at: new Date().toISOString(),
  context: {
    module_path: "src/views/autoOrder",
    related_files: [
      "src/views/autoOrder/index.vue",
      "src/views/autoOrder/tabPages/ExecutionDetails/index.vue"
    ],
    dependencies: ["xlsx"],
    user_input: "在指令列表中添加批量导出功能",
    has_shared_component: false
  },
  workflow: {
    current_stage: "aurora-requirement-analyst",
    completed_stages: []
  },
  outputs: {}
}

// 保存 TaskCard
await Bash({
  command: `mkdir -p .opencode/tasks/${taskCard.task_id}/tdd-evidence`,
  description: "创建任务目录"
})

await Write({
  file_path: `.opencode/tasks/${taskCard.task_id}/task-card.json`,
  content: JSON.stringify(taskCard, null, 2)
})
```

### 10.2 调用 specialist agent

```typescript
// aurora-dev 调用 aurora-requirement-analyst
const result = await task({
  subagent_type: "aurora-requirement-analyst",
  description: "分析需求",
  prompt: `
你是需求分析专家，按照 .opencode/agents/aurora-requirement-analyst.md 的流程工作。

## 任务卡片

\`\`\`json
${JSON.stringify(taskCard, null, 2)}
\`\`\`

## 你的任务

分析用户需求"${taskCard.context.user_input}"，输出需求分析报告。

## 输出要求

1. 按照需求分析报告模板输出
2. 保存到 .opencode/tasks/${taskCard.task_id}/01-requirement-report.md
3. 完成后简要汇报关键结论
  `
})
```

### 10.3 更新 TaskCard

```typescript
// aurora-requirement-analyst 完成后，aurora-dev 更新 TaskCard
taskCard.workflow.completed_stages.push("aurora-requirement-analyst")
taskCard.workflow.current_stage = "aurora-api-dev"
taskCard.outputs.requirement_report = `.opencode/tasks/${taskCard.task_id}/01-requirement-report.md`

// 从需求分析报告中提取信息，更新 TaskCard
taskCard.requirements = {
  functional: ["批量导出当前筛选结果为 Excel"],
  non_functional: ["3 秒内完成导出"],
  constraints: ["使用 xlsx 库", "文件名含时间戳"]
}

taskCard.acceptance_criteria = [
  "点击导出按钮后，3 秒内下载 Excel 文件",
  "文件名格式：指令列表_YYYYMMDD_HHmmss.xlsx",
  "包含当前表格的所有可见列"
]

// 保存更新后的 TaskCard
await Write({
  file_path: `.opencode/tasks/${taskCard.task_id}/task-card.json`,
  content: JSON.stringify(taskCard, null, 2)
})
```

## 11. 协议版本

当前协议版本：`v2.0.0`

相比 v1.0（Claude Code）的变更：
- 增加 `has_shared_component` 字段
- 增加 `scripts_verification` 字段
- 增加 `quality_gates` 字段
- 增加 `error_stats` 字段
- 增加 `outputs.preflight_report` 字段
- 文件路径前缀从 `.claude/` 改为 `.opencode/`
- 增加计划文件存储位置 `.opencode/plans/`

## 12. 路径统一规范

**所有工作流文件必须使用项目本地路径：**

| 文件类型 | 路径 | 说明 |
|---------|------|------|
| 自动记忆 | `.opencode/memory/` | feedback / user / project 类记忆 |
| 计划文件 | `.opencode/plans/` | aurora-plan-designer 输出、方案设计文档 |
| 任务记录 | `.opencode/tasks/` | 多 agent 协作的 TaskCard |
| Agent 定义 | `.opencode/agents/` | 自定义 agent 配置 |
| ADR | `.opencode/adr/{module}/` | 架构决策记录 |
| 工作日志 | `work-logs/` | 每日工作日志 |
| 日报 | `work-logs/日报-YYYY.MM.DD.txt` | 面向主管的汇报 |

**禁止使用全局路径**（如 `~/.opencode/plans/` 或 `C:\Users\xxx\.opencode\plans/`）。
