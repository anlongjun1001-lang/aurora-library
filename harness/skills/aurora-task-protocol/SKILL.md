---
name: aurora-task-protocol
description: Agent 间任务传递的标准化协议。定义任务卡片格式、通信规范、文件输出路径、质量门禁和错误处理，确保主 Agent 分派任务给 Specialist 时信息不丢失、不变形。所有 Agent 间的任务传递必须使用此协议。
trigger:
  - aurora-task-protocol
  - 任务卡片
  - 任务协议
  - task protocol
  - task card
---

# Aurora 任务卡片协议

## 核心理念

当任务在多个 Agent 之间传递时（需求分析 → 主 Agent → Specialist → Reviewer），自然语言描述会导致信息丢失和变形。本协议定义了结构化的「任务卡片」格式，确保每次传递都是精确的、可追溯的。

**关键原则**：
1. **结构化传递**：使用 TaskCard 而非自由文本
2. **上下文压缩**：阶段输出写入文件，避免 prompt 过长
3. **状态可追溯**：TaskCard 记录当前阶段和已完成阶段
4. **质量门禁**：每个阶段完成后执行检查
5. **错误可传递**：错误信息结构化，便于 orchestrator 决策

---

## 一、任务卡片结构（TaskCard）

### 1.1 完整结构

```typescript
interface TaskCard {
  // ========== 基础信息 ==========
  task_id: string              // 任务唯一标识
  parent_task_id?: string      // 父任务ID（仅子需求填写）
  sub_demand_index?: number    // 子需求序号（如 1, 2, 3）
  is_sub_demand: boolean       // 是否为子需求
  task_type: TaskType          // 任务类型
  complexity: Complexity       // 复杂度（子需求≤3档）
  summary: string              // 一句话描述
  created_at: string           // 创建时间（ISO 8601）
  
  // ========== 上下文信息 ==========
  context: {
    module_path: string        // 模块路径（如 src/views/autoOrder）
    related_files: string[]    // 相关文件列表
    dependencies: string[]     // 依赖的模块/组件
    user_input: string         // 用户原始输入
    parent_summary?: string    // 父需求概述（仅子需求填写）
  
  // ========== 需求信息（由 requirement-analyst 填充）==========
  requirements?: {
    functional: string[]       // 功能需求
    non_functional: string[]   // 非功能需求
    constraints: string[]      // 技术约束、业务规则
  }
  
  // ========== 验收标准（由 requirement-analyst 填充）==========
  acceptance_criteria?: string[]
  
  // ========== 工作流状态 ==========
  workflow: {
    current_stage: string      // 当前阶段
    completed_stages: string[] // 已完成阶段
    failed_stages?: string[]   // 失败阶段
  }
  
  // ========== 输出文件路径 ==========
  outputs: {
    requirement_report?: string      // 需求分析报告路径
    code_structure?: string          // 代码结构报告路径
    implementation_plan?: string     // 实现方案路径
    code_changes?: string            // 代码变更记录路径
    review_report?: string           // 审查报告路径
    work_log?: string                // 工作日志路径
    tdd_evidence?: string            // TDD 红证据目录路径
    adrs?: string[]                  // ADR 文件路径数组
  }

  // ========== 方案摘要（由 plan-designer 填充，供 Specialist 强制执行）==========
  // ⚠️ 关键规则：orchestrator 调用 Specialist 时，必须只传递当前子需求的 plan_summary
  // 禁止传递完整父需求的计划，否则 Specialist 会因上下文过载返回空
  plan_summary?: {
    tech_stack: string[]             // 技术选型结论（不可擅自更改）
    file_changes: {                  // 文件变更清单（仅限当前子需求）
      path: string
      action: 'add' | 'modify' | 'delete'
      description: string
    }[]
    key_decisions: string[]          // 关键决策（用户已确认，不可推翻）
    steps: {                         // 实现步骤（仅限当前子需求，顺序不可擅自调整）
      order: number
      description: string
      files: string[]
    }[]
    constraints: string[]            // 技术约束/红线
    scope_boundary: string[]         // 范围边界（明确哪些不做）
  }
  
  // ========== 质量门禁结果（由 orchestrator 填充）==========
  quality_gates?: QualityGateResult[]
}

type TaskType = 'feature' | 'bugfix' | 'refactor' | 'docs' | 'test'
type Complexity = 'simple' | 'medium' | 'complex'
```

### 1.2 task_id 生成规则

**主任务（父需求）：**
```typescript
// 格式：YYYYMMDD-HHmm-{模块简称}
// 示例：20260609-新增询价回复

function generateTaskId(modulePath: string): string {
  const now = new Date()
  const date = now.toISOString().slice(0, 10).replace(/-/g, '')
  const time = `${now.getHours().toString().padStart(2, '0')}${now.getMinutes().toString().padStart(2, '0')}`
  const module = modulePath.split('/').pop() || 'unknown'
  return `${date}-${time}-${module}`
}
```

**子任务（子需求）：**
```typescript
// 格式：{父任务ID}-SUB{序号}
// 示例：20260609-新增询价回复-SUB01

function generateSubDemandTaskId(parentTaskId: string, index: number): string {
  return `${parentTaskId}-SUB${index.toString().padStart(2, '0')}`
}
```

### 1.3 TaskCard 存储位置

**主任务：**
```
.opencode/tasks/{task_id}/task-card.json
```

**子任务（每个子需求独立目录）：**
```
.opencode/tasks/{task_id}/
├── task-card.json                    # 主任务卡片
├── 01-requirement-report.md
├── 02-code-structure.md
├── 03-implementation-plan.md         # 整体计划（可选）
├── sub-demands/                      # 子需求目录
│   ├── {task_id}-SUB01/
│   │   ├── task-card.json            # 子需求1的TaskCard
│   │   ├── plan-summary.json         # 子需求1的计划摘要
│   │   ├── 04-code-changes.md        # 子需求1的代码变更
│   │   └── quality-gates.json        # 子需求1的质量门禁
│   ├── {task_id}-SUB02/
│   │   ├── task-card.json            # 子需求2的TaskCard
│   │   ├── plan-summary.json
│   │   ├── 04-code-changes.md
│   │   └── quality-gates.json
│   └── ...
└── ...
```

**关键规则：**
- 子需求必须创建**独立的 TaskCard**（禁止共用主任务卡片）
- 子需求的 `parent_task_id` 必须指向主任务的 `task_id`
- 子需求的 `is_sub_demand` 必须为 `true`
- 子需求的 `complexity` 必须 ≤ 3 档

---

## 二、文件输出路径规范

### 2.1 阶段输出文件

所有 agent 的输出文件统一存储在任务目录下：

```
.opencode/tasks/{task_id}/
├── task-card.json              # 任务卡片（orchestrator 创建）
├── 01-requirement-report.md    # 需求分析报告（requirement-analyst）
├── 02-code-structure.md        # 代码结构报告（code-explorer）
├── 03-implementation-plan.md   # 实现方案（implementation-planner）
├── 04-code-changes.md          # 代码变更记录（code-writer）
├── 05-review-report.md         # 审查报告（code-reviewer）
├── 06-work-log.md              # 工作日志（workflow-scribe）
├── quality-gates.json          # 质量门禁结果（orchestrator）
└── tdd-evidence/               # TDD 红证据目录（test-dev）
    ├── red-test-output.txt     # 失败测试输出（必需）
    ├── green-test-output.txt   # 通过测试输出（可选）
    └── README.md               # 红证据说明（可选）
```

### 2.2 文件命名规范

| 阶段 | 文件名 | 负责 Agent | 必需 |
|-----|--------|-----------|------|
| 任务卡片 | task-card.json | orchestrator | ✅ |
| 需求理解 | 01-requirement-report.md | requirement-analyst | ✅ |
| 代码探索 | 02-code-structure.md | code-explorer | 可选 |
| 方案设计 | 03-implementation-plan.md | implementation-planner | 可选 |
| 代码实现 | 04-code-changes.md | code-writer | ✅ |
| 代码审查 | 05-review-report.md | code-reviewer | 可选 |
| 工作记录 | 06-work-log.md | workflow-scribe | ✅ |
| 质量门禁 | quality-gates.json | orchestrator | ✅ |

### 2.3 目录创建规则

orchestrator 在创建 TaskCard 时，自动创建任务目录：

```bash
mkdir -p .opencode/tasks/{task_id}
mkdir -p .opencode/tasks/{task_id}/tdd-evidence
```

### 2.4 计划文件位置

复杂任务的实现方案（EnterPlanMode 输出）保存到：

```
.opencode/plans/{YYYY.MM.DD}-{中文需求名}/子计划01-{YYYY.MM.DD}-{中文需求名}.md
```

**禁止**使用全局路径 `~/.opencode/plans/`、`~/.claude/plans/` 或项目外路径；计划文件统一命名为 `子计划XX-{YYYY.MM.DD}-{中文需求名或子需求名}.md`。

---

## 三、Agent 间通信格式

### 3.1 orchestrator → specialist agent

**⚠️ 关键规则（Stage 4 代码生成）：**

当调用 Specialist 执行代码生成时，必须遵守以下规则：

1. **只传递当前子需求的 TaskCard** — 禁止传递包含所有子需求信息的父任务卡片
2. **plan_summary 只包含当前子需求的信息** — file_changes 和 steps 必须限定在当前子需求范围内
3. **不传递其他子需求的计划或代码** — 避免 Specialist 上下文过载

**错误示例（导致 Specialist 返回空）：**
```typescript
// ❌ 错误：传递完整的父任务卡片，包含所有子需求
Agent({
  prompt: `
    // 包含了子需求1-4的全部信息
    // Specialist 面对 8个新文件 + 复杂交互，无法决策
  `
})
```

**正确示例：**
```typescript
// ✅ 正确：只传递当前子需求的 TaskCard
Agent({
  prompt: `
    // 只包含子需求1的信息：弹窗基础布局
    // 只涉及 2 个文件：InquiryReplyModal.vue + Index.vue
    // Specialist 可以明确执行
  `
})
```

orchestrator 通过 Agent 工具调用 specialist agent，传递 TaskCard 和上游输出：

```typescript
Agent({
  subagent_type: "general-purpose",  // 或 "Explore", "Plan"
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

## ⚠️ 范围边界（必须严格遵守）

1. **只实现当前子需求的功能** — 不实现其他子需求的功能
2. **只修改/创建 plan_summary 中列出的文件** — 不触碰范围外的文件
3. **不擅自修改技术选型** — plan_summary.tech_stack 已确定，不可更改
4. **不擅自调整实现顺序** — plan_summary.steps 的顺序已确定，不可更改

## ⚠️ 实施职责（必须严格遵守）

1. 你是代码实现 Specialist，必须直接修改工作区文件
2. 禁止只返回代码片段、完整文件内容或修改建议让主 Agent 代为粘贴
3. 必须使用可用编辑工具直接修改、新增或删除文件
4. 如因权限、上下文或计划不清无法直接修改，必须报告阻塞原因并停止，不得把代码交给主 Agent 粘贴

## 输出要求

1. 按照你的 agent 文档中的模板输出
2. 将输出保存到 .opencode/tasks/${taskCard.task_id}/{output_file}
3. 完成后简要汇报关键结论（不超过 200 字）
4. 返回实际修改文件列表、每个文件的修改说明、是否偏离计划、自检结果
5. **如果判断任务超出当前子需求范围，必须明确说明**
  `
})
```

### 3.2 specialist agent → orchestrator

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

---

## 四、上下文传递规则

### 4.1 最小化原则

为避免 prompt 过长，遵循最小化原则：

- **必传**：TaskCard（完整 JSON）
- **必传**：当前阶段需要的上游输出（文件路径 + 关键摘要）
- **不传**：不相关的历史输出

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

---

## 五、状态更新协议

### 5.1 orchestrator 更新 TaskCard

每个阶段完成后，orchestrator 更新 TaskCard：

```typescript
// 阶段开始
taskCard.workflow.current_stage = "code-explorer"

// 阶段成功
taskCard.workflow.completed_stages.push("code-explorer")
taskCard.outputs.code_structure = ".opencode/tasks/{task_id}/02-code-structure.md"

// 阶段失败
taskCard.workflow.failed_stages = taskCard.workflow.failed_stages || []
taskCard.workflow.failed_stages.push("code-explorer")

// 保存 TaskCard
await Write({
  file_path: `.opencode/tasks/${taskCard.task_id}/task-card.json`,
  content: JSON.stringify(taskCard, null, 2)
})
```

### 5.2 specialist agent 的修改边界

specialist agent **只读取 TaskCard，不修改 TaskCard 状态**；所有状态更新由 orchestrator 负责。

实施型 Specialist（`aurora-api-dev`、`aurora-table-dev`、`aurora-form-dev`、`aurora-component-dev`、`aurora-test-dev`）必须直接修改工作区中的业务代码、测试代码或变更记录文件。禁止只返回代码让主 Agent 代为粘贴。

### 5.3 状态流转图

```
[created] → [requirement-analyst] → [code-explorer] → [implementation-planner]
                                                              ↓
[completed] ← [workflow-scribe] ← [code-reviewer] ← [code-writer]
                ↑
         [ADR判断]
```

---

## 六、错误传递协议

### 6.1 specialist agent 报告错误

当 specialist agent 遇到错误时，在汇报中明确说明：

```markdown
## {Agent Name} 完成汇报

**状态**：❌ 失败

### 错误信息

- 错误类型：{error_type}
- 错误描述：{error_message}
- 错误位置：{error_location}

### 可重试性

- 是否可重试：是 / 否
- 重试建议：{retry_suggestion}

### 需要用户输入

- 问题 1：{question}
- 问题 2：{question}
```

### 6.2 orchestrator 处理错误

orchestrator 根据错误类型决定处理方式：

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

### 6.3 错误类型定义

| 错误类型 | 说明 | 处理方式 |
|---------|------|---------|
| `parse_error` | 无法解析需求 | 回到 requirement-analyst |
| `file_not_found` | 找不到相关文件 | 重试 code-explorer，调整搜索策略 |
| `type_error` | 类型检查失败 | 回退到 code-writer |
| `test_failure` | 测试失败 | 回退到 code-writer |
| `lint_error` | 代码规范失败 | 回退到 code-writer |
| `build_error` | 构建失败 | 回退到 code-writer |
| `user_input_needed` | 需要用户确认 | 暂停，等待用户输入 |

---

## 七、并行执行协议

### 7.1 独立任务并行

当多个任务相互独立时，orchestrator 可以并行调用 agent：

```typescript
// 并行调用示例
const [result1, result2] = await Promise.all([
  Agent({
    description: "实现导出功能",
    prompt: "..."
  }),
  Agent({
    description: "实现导入功能",
    prompt: "..."
  })
])
```

### 7.2 依赖任务串行

当任务有依赖关系时，必须串行执行：

```typescript
// 串行执行示例
const requirementResult = await Agent({
  description: "需求分析",
  prompt: "..."
})

// 等待需求分析完成后，再进行代码探索
const codeStructureResult = await Agent({
  description: "代码探索",
  prompt: `
需求分析报告：
${requirementResult.summary}
...
  `
})
```

### 7.3 并行策略示例

**场景：开发一个带表格的页面**

```
并行执行（无依赖）：
1. api-dev：开发表格数据的 API 接口
   - 加载：aurora-api-harness, aurora-req

2. table-dev：开发表格组件
   - 加载：aurora-table-harness, aurora-sortfilter-header

串行执行（依赖API完成后）：
3. form-dev：开发搜索表单
   - 加载：aurora-form-harness

4. reviewer：审查所有代码
   - 加载：aurora-rule-base
```

---

## 八、质量门禁协议

### 8.1 门禁检查点

每个阶段完成后，orchestrator 执行质量门禁检查：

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

interface QualityGateResult {
  stage: string
  status: 'passed' | 'conditional' | 'failed'
  timestamp: string
  checks: QualityCheck[]
  critical_failures: number
  major_failures: number
  minor_failures: number
  action_taken?: string
}
```

### 8.2 各阶段门禁标准

#### Stage 1: 需求理解（requirement-analyst）

| 检查项 | 严重度 | 验证方式 |
|-------|--------|---------|
| 功能需求清晰无歧义 | Major | 每条需求 >10 字，不含"等"/"可能" |
| 边界明确（做什么、不做什么） | Major | 报告包含"本次实现"和"本次不实现" |
| 验收标准可验证 | Major | 每条标准含 checkbox / 数字指标 / 明确结果 |
| 非功能需求已考虑 | Minor | 有性能/安全/可用性考虑 |
| 技术约束已识别 | Minor | 有约束条件列表 |

**通过标准**：所有 Major 检查项通过

#### Stage 2: 代码探索（code-explorer）

| 检查项 | 严重度 | 验证方式 |
|-------|--------|---------|
| 找到所有相关文件 | Major | 找到至少 1 个相关文件 |
| 理解现有实现模式 | Major | 报告包含"现有模式"或"实现方式" |
| 识别潜在影响范围 | Minor | 报告包含"影响范围"或"依赖关系" |

**通过标准**：找到相关文件 + 理解现有模式

#### Stage 3: 方案设计（implementation-planner）

| 检查项 | 严重度 | 验证方式 |
|-------|--------|---------|
| 技术选型有理有据 | Major | 包含"技术选型"和"理由" |
| 文件变更清单完整 | Major | 有文件列表，每项含新增/修改/删除 |
| 实现步骤可执行 | Major | 步骤 >0，每步有编号和描述 |
| 风险已评估 | Minor | 包含"风险"和"应对" |
| 遵循设计原则 | Minor | 提及 SOLID/DRY/KISS/YAGNI |

**通过标准**：技术选型有理有据 + 文件清单完整 + 步骤可执行

#### Stage 4: 代码实现（code-writer）

| 检查项 | 严重度 | 验证方式 |
|-------|--------|---------|
| 方案符合度：技术选型一致 | Critical | 实际使用的库/框架与 `plan_summary.tech_stack` 一致 |
| 方案符合度：文件清单一致 | Critical | 实际变更文件与 `plan_summary.file_changes` 匹配（允许计划内微调，禁止擅自增删核心文件） |
| 方案符合度：关键决策已遵守 | Critical | 未违反 `plan_summary.key_decisions` 中的任何决策 |
| 所有文件变更完成 | Critical | 计划文件全部实现 |
| 单元测试通过（快速门禁） | Critical | `npm run test` exitCode === 0 |
| TDD 红证据齐全（bugfix） | Critical | `tdd-evidence/red-test-output.txt` 存在 |
| 共享组件 Pre-flight 完成 | Critical | 代码变更记录含 Pre-flight 报告 |

**通过标准**：所有 Critical 通过。

**说明**：
- Stage 4 只做**快速门禁**，只跑 `npm run test`
- 完整的 `type-check` / `lint` / `format:check` / `test` 由主 Agent 在 Stage 7（用户验收通过后）统一执行
- 如 `test` 命令不存在或项目无测试，视为快速门禁通过

**方案偏离处理**：
- 如 Specialist 发现方案中存在技术不可行或明显更优的实现方式，**必须先暂停编码**，在返回报告中说明：
  - 原计划方案的问题
  - 建议的替代方案
  - 影响范围（文件、接口、依赖）
- 主 Agent 评估后，如需调整方案，必须重新提交用户确认（回到 Stage 3 确认流程）
- **禁止 Specialist 在不报告的情况下擅自偏离方案**

#### Stage 5: 代码审查（code-reviewer）

| 检查项 | 严重度 | 验证方式 |
|-------|--------|---------|
| 无 Critical 问题 | Critical | 审查报告中 Critical 数量 === 0 |
| 无 Major 问题 | Major | 审查报告中 Major 数量 === 0 |
| 红线检查全部通过 | Critical | 红线检查含 ✅，不含 ❌ |
| 共享组件审查通过 | Critical | 含"共享组件审查"和"是否破坏性：否" |

**通过标准**：无 Critical + 红线检查通过 + 共享组件审查通过

### 8.3 门禁不通过处理

```typescript
if (!gateResult.passed) {
  const criticalFailures = gateResult.checks.filter(c => 
    !c.passed && c.severity === 'Critical'
  )
  
  if (criticalFailures.length > 0) {
    // Critical 失败：自动回退
    console.error(`\n❌ ${stage} 阶段质量门禁不通过`)
    console.error(`Critical 问题：`)
    criticalFailures.forEach(c => console.error(`  - ${c.name}`))
    await rollbackToStage(stage, taskCard)
  } else {
    // Major/Minor 失败：询问用户
    const userDecision = await askUser(`
发现 ${gateResult.major_failures} 个 Major 问题，是否继续？
1. 回退修复
2. 继续（手动修复）
3. 查看详细报告
    `)
    if (userDecision === '1') {
      await rollbackToStage(stage, taskCard)
    }
  }
}
```

### 8.4 门禁结果记录

将门禁结果记录到 `.opencode/tasks/{task_id}/quality-gates.json`：

```json
{
  "task_id": "20260526-1430-autoOrder",
  "gates": [
    {
      "stage": "requirement-analyst",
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

---

## 九、使用示例

### 9.1 创建 TaskCard

```typescript
// orchestrator 创建 TaskCard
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
    user_input: "在指令列表中添加批量导出功能"
  },
  workflow: {
    current_stage: "requirement-analyst",
    completed_stages: []
  },
  outputs: {}
}

// 保存 TaskCard
await Bash({
  command: `mkdir -p .opencode/tasks/${taskCard.task_id} .opencode/tasks/${taskCard.task_id}/tdd-evidence`,
  description: "创建任务目录"
})

await Write({
  file_path: `.opencode/tasks/${taskCard.task_id}/task-card.json`,
  content: JSON.stringify(taskCard, null, 2)
})
```

### 9.2 调用 specialist agent

```typescript
// orchestrator 调用 requirement-analyst
const result = await Agent({
  subagent_type: "general-purpose",
  description: "分析需求",
  prompt: `
你是需求分析专家，按照 .opencode/agents/requirement-analyst.md 的流程工作。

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

### 9.3 更新 TaskCard

```typescript
// requirement-analyst 完成后，orchestrator 更新 TaskCard
taskCard.workflow.completed_stages.push("requirement-analyst")
taskCard.workflow.current_stage = "code-explorer"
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

---

## 十、协议版本

当前协议版本：`v2.1.0`

### 变更日志

#### v2.2.0（2026-06-10）
- **修复 Stage 4 Specialist 返回空的问题**：
  - 新增：子需求必须创建独立 TaskCard（`parent_task_id`, `sub_demand_index`, `is_sub_demand`）
  - 新增：子需求目录结构（`.opencode/tasks/{task_id}/sub-demands/{task_id}-SUB01/`）
  - 新增：调用 Specialist 时只传递当前子需求的 TaskCard（禁止传递父任务完整信息）
  - 新增：`plan_summary.scope_boundary` 字段，明确范围边界
  - 更新：Agent 通信格式，添加"范围边界"强制约束
- 更新：与 aurora-workflow-dev v2.2 对齐

#### v2.1.0（2026-06-09）
- 新增：使用规则第 10 条——工作记录由 `workflow-scribe` Agent 全权负责，主 Agent 不得自行替代
- 更新：与 aurora-workflow-dev v2.1 对齐

#### v2.0.0（2026-05-28）
- 新增：完整的 TaskCard 结构（workflow 状态、outputs、quality_gates）
- 新增：文件输出路径规范（.opencode/tasks/{task_id}/）
- 新增：质量门禁协议（各阶段检查项、通过标准、失败处理）
- 新增：错误传递协议（错误类型、可重试性、处理策略）
- 新增：并行执行协议（独立任务并行、依赖任务串行）
- 新增：上下文传递规则（最小化原则、文件引用格式）
- 新增：状态更新协议（orchestrator 统一管理）
- 更新：与 aurora-workflow-dev v2.0 对齐

#### v1.0.0（原始版本）
- 基础 TaskCard 结构
- 字段说明
- 不同任务类型的卡片模板
- 完成报告格式

---

## 十一、使用规则

1. **主 Agent 必须使用任务卡片分派任务**：不得用自由文本描述替代
2. **Specialist 必须基于卡片工作**：卡片中未提及的功能不得擅自添加
3. **已确认决策不可推翻**：`confirmed_decisions` 中的内容是用户已确认的，Specialist 不得质疑或修改
4. **边界排除必须遵守**：`boundary_exclude` 中的内容绝对不做
5. **Specialist 必须阅读并遵循方案设计（强制）**：
   - 编码前必须读取 `implementation_plan` 对应的计划文件
   - 技术选型必须与 `plan_summary.tech_stack` 一致，不得擅自更改
   - 文件变更必须按 `plan_summary.file_changes` 执行，不得擅自增删
   - 实现步骤必须按 `plan_summary.steps` 的顺序执行
   - 如需偏离方案，必须暂停并报告原因，获得主 Agent 批准后方可调整
 6. **完成后必须输出报告**：便于 Reviewer 和主 Agent 追踪
7. **状态更新由 orchestrator 统一管理**：Specialist 不修改 TaskCard
8. **质量门禁必须执行**：每个阶段完成后执行对应检查
9. **错误必须结构化传递**：包含错误类型、可重试性、重试建议
10. **工作记录由 workflow-scribe Agent 全权负责**：
    - 工作日志、流程追踪、变更记录、返工记录等所有过程文档必须由 `aurora-workflow-scribe` Agent 记录
    - 主 Agent（orchestrator）不得自行替代 workflow-scribe 执行工作记录
    - 主 Agent 的职责仅限于：在每个需要记录的节点触发 workflow-scribe、提供必要的上下文信息

---

## 十二、子需求拆分与 Stage 4 执行规范（关键修复）

### 12.1 问题背景

**现象**：Stage 4 调用 Specialist 执行代码生成时，Specialist 多次返回空结果。

**根因**：
1. 4档 Epic 任务拆分为子需求后，**未创建独立的子需求 TaskCard**
2. 调用 Specialist 时**传递了包含所有子需求的父任务卡片**，导致：
   - Prompt 上下文过长（350+ 行计划文档 + 多个子需求信息）
   - Specialist 面对 8+ 个文件和复杂交互，无法决策从哪开始
   - 模型选择"安全策略"——不返回任何内容

### 12.2 修复方案

#### 步骤1：拆分后创建子需求独立 TaskCard

**主 Agent（orchestrator）在 Stage 3 完成后必须执行：**

```typescript
// 从 plans/{需求}/需求计划-xxx.md 中提取每个子需求的 plan_summary
const subDemands = extractSubDemandsFromPlan(planPath)

// 为每个子需求创建独立 TaskCard
for (const [index, sub] of subDemands.entries()) {
  const subTaskId = generateSubDemandTaskId(parentTaskId, index + 1)
  
  const subTaskCard: TaskCard = {
    task_id: subTaskId,
    parent_task_id: parentTaskId,
    sub_demand_index: index + 1,
    is_sub_demand: true,
    task_type: parentTaskCard.task_type,
    complexity: sub.complexity,  // 必须 ≤ 3 档
    summary: sub.summary,
    created_at: new Date().toISOString(),
    context: {
      module_path: parentTaskCard.context.module_path,
      related_files: sub.related_files,  // 仅限当前子需求涉及的文件
      dependencies: sub.dependencies,
      user_input: sub.user_input,
      parent_summary: parentTaskCard.summary
    },
    workflow: {
      current_stage: "plan-confirmed",
      completed_stages: ["stage-0", "requirement-analysis", "plan-confirmed"]
    },
    outputs: {},
    // ⚠️ 关键：只包含当前子需求的 plan_summary
    plan_summary: {
      tech_stack: sub.tech_stack,
      file_changes: sub.file_changes,      // 只包含当前子需求的文件
      key_decisions: sub.key_decisions,
      steps: sub.steps,                    // 只包含当前子需求的步骤
      constraints: sub.constraints,
      scope_boundary: sub.scope_boundary   // 明确哪些不做
    }
  }
  
  // 保存子需求 TaskCard
  await Write({
    file_path: `.opencode/tasks/${parentTaskId}/sub-demands/${subTaskId}/task-card.json`,
    content: JSON.stringify(subTaskCard, null, 2)
  })
  
  // 同时保存 plan_summary 为独立 JSON，方便 Specialist 读取
  await Write({
    file_path: `.opencode/tasks/${parentTaskId}/sub-demands/${subTaskId}/plan-summary.json`,
    content: JSON.stringify(subTaskCard.plan_summary, null, 2)
  })
}
```

#### 步骤2：调用 Specialist 时只传递子需求 TaskCard

**禁止：**
```typescript
// ❌ 错误：传递父任务卡片（包含所有子需求信息）
Agent({
  prompt: `
    // 包含了4个子需求的全部计划和文件
    // Specialist 无法处理如此庞大的上下文
  `
})
```

**正确：**
```typescript
// ✅ 正确：只传递当前子需求的 TaskCard
const currentSubTaskCard = await Read({
  file_path: `.opencode/tasks/${parentTaskId}/sub-demands/${subTaskId}/task-card.json`
})

Agent({
  subagent_type: "aurora-component-dev",
  description: `实现子需求${subIndex}: ${subSummary}`,
  prompt: `
    你是 aurora-component-dev，按照规范开发 Vue 组件。
    
    ## 当前子需求任务卡片
    
    \`\`\`json
    ${JSON.stringify(currentSubTaskCard, null, 2)}
    \`\`\`
    
    ## 计划摘要
    
    ${JSON.stringify(currentSubTaskCard.plan_summary, null, 2)}
    
    ## 关键规则
    
    1. 只实现当前子需求的功能（${subSummary}）
    2. 只修改/创建 plan_summary.file_changes 中列出的文件
    3. 不实现其他子需求的功能
    4. 如需偏离计划，必须暂停并报告原因
    
    ## 输出要求
    
    1. 将代码变更记录保存到 .opencode/tasks/${parentTaskId}/sub-demands/${subTaskId}/04-code-changes.md
    2. 每个变更文件简要说明改动内容
    3. 完成后简要汇报（不超过 200 字）
  `
})
```

### 12.3 子需求复杂度约束

| 原任务档位 | 子需求数量 | 每个子需求档位 | 是否可行 |
|-----------|-----------|--------------|---------|
| 3档 | 2-3个 | 1-2档 | ✅ |
| 4档 | 3-4个 | 2-3档 | ✅ |
| 5档 | 4-5个 | 2-3档 | ✅ |

**红线**：任何子需求不得超过 3 档。如果拆分后某个子需求仍为 4 档，说明拆分不够细，需要继续拆分。

### 12.4 验证检查清单

在调用 Specialist 前，主 Agent 必须确认：

- [ ] 子需求 TaskCard 已创建（`is_sub_demand: true`）
- [ ] `plan_summary` 只包含当前子需求的信息
- [ ] `file_changes` 数量 ≤ 3 个文件
- [ ] `steps` 数量 ≤ 5 个步骤
- [ ] `complexity` ≤ 3 档
- [ ] Prompt 中不包含其他子需求的计划或代码

### 12.5 失败回退机制

如果 Specialist 仍返回空结果：

```
Specialist 返回空
  ↓
检查 Prompt 长度
  ├─ > 8000 tokens → 进一步拆分子需求（拆为更小的子需求）
  └─ < 8000 tokens → 检查 plan_summary 是否清晰
      ├─ file_changes 不明确 → 重写 plan_summary
      └─ 步骤顺序混乱 → 重新排序 steps
  ↓
重试 Specialist（最多 2 次）
  ↓
仍失败 → 主 Agent 报告用户并请求用户决策（禁止接管编码）
```

---

**记住：任务卡片协议是 Agent 间协作的契约。遵守协议，信息就不会丢失；违反协议，就会出现"我以为你知道"的问题。**
