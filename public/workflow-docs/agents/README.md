# OpenCode 多 Agent 工作流系统（Aurora Harness）

本目录定义了 OpenCode 的多 Agent 协作工作流，基于 Harness Engineering 方法论，用于处理 Aurora 项目的复杂软件开发任务。

## 架构概览

```
.opencode/
├── agents/
│   ├── README.md                    # 本文件：系统架构说明
│   ├── aurora-dev.md                # 主开发 Agent（orchestrator）：任务分派和流程控制
│   ├── aurora-requirement-analyst.md # 需求分析专家：需求澄清和边界确认
│   ├── aurora-plan-designer.md      # 方案设计专家（openai/gpt-5.5）：生成计划并与用户确认
│   ├── aurora-api-dev.md            # API 开发专家：service.ts 和类型定义
│   ├── aurora-table-dev.md          # 表格开发专家：表格组件开发
│   ├── aurora-form-dev.md           # 表单开发专家：表单验证和组件
│   ├── aurora-component-dev.md      # 通用组件开发专家：Vue 组件开发
│   ├── aurora-test-dev.md           # 测试开发专家：单元测试和 TDD
│   ├── aurora-reviewer.md           # 代码审查专家：质量把控和规范检查
│   ├── aurora-workflow-scribe.md    # 流程记录员：决策记录和文档生成
│   ├── aurora-image-analyst.md      # 图片分析专家：从设计稿/截图提取需求
│   ├── TASK-PROTOCOL.md             # 任务卡片协议（Agent 间通信规范）
│   ├── QUALITY-GATES.md             # 质量门禁规范（各阶段检查标准）
│   ├── ERROR-HANDLING.md            # 错误处理规范（分类、重试、降级）
│   ├── TDD-RED-EVIDENCE.md          # TDD 红证据规范（测试驱动开发）
│   ├── TROUBLESHOOTING.md           # 故障排查指南（常见问题及解决）
│   └── SKILLS.md                    # Skills 加载指南
├── plans/                           # 各档位任务书面计划（aurora-plan-designer 输出）
├── tasks/                           # 任务执行目录（TaskCard 和各阶段输出）
└── memory/                          # 记忆沉淀（feedback、decisions）
```

## 与 Claude Code 工作流的核心差异

| 维度 | Claude Code 工作流 | OpenCode Aurora Harness |
|-----|-------------------|------------------------|
| 计划落档 | 无强制书面计划 | **五档复杂度评估，所有档位（含1档）委托 aurora-plan-designer 生成计划并落档** |
| 质量门禁 | 软检查 | **Scripts 硬门禁（type-check/lint/format:check/test，build 建议执行）** |
| 基线对比 | 无 | **开发前后对比，防止甩锅历史问题** |
| 共享组件检查 | 一般性提示 | **强制 Pre-flight，盘点所有调用方** |
| 错误恢复 | 简单重试 | **四级策略：自动重试→降级→回退→用户指导** |
| TDD 红证据 | 建议 | **强制范围必须保存红证据到 .opencode/tasks/{task_id}/tdd-evidence/** |
| 任务卡片 | 基础信息 | **增强版：包含复杂度评估、质量门禁记录、错误统计** |
| 记忆系统 | 简单记录 | **结构化 memory：feedback、decisions、patterns** |

## 核心理念

1. **职责分离**：每个 agent 专注于特定领域，避免单一 agent 承担过多职责
2. **计划先行**：复杂任务必须先落档书面计划，再动手实现
3. **质量硬门禁**：Scripts 验证不可跳过，脚本判定通过才算完成
4. **上下文传递**：使用结构化的任务卡片在 agent 之间传递信息
5. **记忆沉淀**：重要决策和经验自动记录到 memory 系统
6. **错误恢复**：完善的错误分类、重试机制和降级策略

## Agent 类型映射（v2.0 - 多模型协作）

| OpenCode Agent | 模式 | 模型 | 对应职责 | 加载 Skills |
|---------------|------|------|---------|------------|
| **aurora-dev** | primary | **kimi2.6 (k2p6)** | 主协调器，任务路由、分派、编排 | rule-base, workflow-dev, task-protocol, dev-guide |
| **aurora-requirement-analyst** | subagent | **Codex (gpt-5.5)** | 需求分析，深度理解业务逻辑、识别模糊点 | rule-base, dev-guide, requirement-session, image-analysis |
| **aurora-plan-designer** | subagent | **Codex (gpt-5.5)** | 方案设计，架构思维、技术选型对比 | rule-base, workflow-dev, task-protocol, dev-guide |
| **aurora-api-dev** | subagent | **deepseek-v4-pro** | API 开发，service.ts 和类型定义 | rule-base, workflow-dev, api-harness, req, dev-guide |
| **aurora-table-dev** | subagent | **deepseek-v4-pro** | 表格开发，表格组件开发 | rule-base, workflow-dev, table-harness, sortfilter-header, dev-guide |
| **aurora-form-dev** | subagent | **deepseek-v4-pro** | 表单开发，表单验证和组件 | rule-base, workflow-dev, form-harness, dev-guide |
| **aurora-component-dev** | subagent | **deepseek-v4-pro** | 通用组件开发，Vue 组件开发 | rule-base, workflow-dev, component-harness, dev-guide |
| **aurora-test-dev** | subagent | **kimi2.6 (k2p6)** | 测试开发，单元测试和 TDD | rule-base, test-case-generator, dev-guide |
| **aurora-reviewer** | subagent | **Codex (gpt-5.5)** | 代码审查，审核是否符合需求/计划文档 | rule-base, dev-guide |
| **aurora-workflow-scribe** | subagent | **kimi2.6 (k2p6)** | 流程记录，文档整理、格式化输出 | work-log, adr, dev-guide |

### 模型分配策略

#### Codex (gpt-5.5) - 深度推理任务
- **复杂度评估**（Stage 0）：多维度评估需要深度推理
- **需求分析**（Stage 1）：业务理解、模糊点识别、逻辑推理
- **方案设计**（Stage 3）：架构思维、技术选型对比、风险评估
- **Code Review**（Stage 7）：跨文档对比、一致性检查、逻辑验证

#### deepseek-v4-pro - 代码实现任务
- **代码实现**（Stage 4）：API/表格/表单/组件开发、测试生成
- **理由**：代码实现需要深度理解上下文，deepseek-v4-pro 在代码生成质量上表现稳定

#### kimi2.6 (k2p6) - 协调与整理任务
- **主协调**：工作流编排、任务分派、状态管理
- **代码探索**（Stage 2）：快速搜索、文件读取、代码结构理解
- **工作记录**（Stage 8）：文档整理、格式化输出
- **文档整理**（Stage 9）：归档、索引更新

## 工作流程

### 标准开发流程（8 个阶段）

```
Stage 0: 任务触发判断（前置）
  ├─ 五档复杂度评估 → 确定计划深度
  │   ├─ 1 档 (Trivial) → 简要计划（几句话）
  │   ├─ 2 档 (Easy) → 简要计划
  │   ├─ 3-5 档 (Medium/Complex/Epic) → 详细/完整计划
  │   └─ 不确定 → 反问用户
  ├─ 所有档位 → 委托 aurora-plan-designer 生成计划
  ├─ ≥3 步骤? → TodoWrite 跟踪进度
  ├─ 共享组件? → Pre-flight 检查
  └─ 确定复杂度 → 选择流程路径

Stage 1: 需求理解 (Requirement Understanding) 【Codex gpt-5.5】
  ↓ [aurora-dev (kimi2.6) → aurora-requirement-analyst (gpt-5.5)]

Stage 2: 代码探索 (Code Exploration)【可选】【kimi2.6】
  ↓ [aurora-dev (kimi2.6) 内部执行 Explore]

Stage 3: 方案设计 (Solution Design)【所有档位】【Codex gpt-5.5】
  ↓ [aurora-dev (kimi2.6) → aurora-plan-designer (gpt-5.5) 生成计划并落档到 .opencode/plans/]

Stage 4: 代码生成 (Code Generation)【deepseek-v4-pro】
  ↓ [aurora-dev (kimi2.6) → 对应 specialist agent (deepseek-v4-pro)]

Stage 5: 自检修正 (Self Review)【deepseek-v4-pro】
  ↓ [specialist agent (deepseek-v4-pro) 自检]

Stage 6: 验证确认 (Validation) - 硬门禁【kimi2.6 + Scripts】
  ↓ [Scripts 验证：type-check, test]（build 建议最终交付前执行）

Stage 7: Code Review + ADR 判断【Codex gpt-5.5】
  ↓ [aurora-dev (kimi2.6) → aurora-reviewer (gpt-5.5) 执行审查]

Stage 8: 交付与工作记录 (Delivery & Logging)
  ↓ [aurora-dev → aurora-workflow-scribe]
```

### 快速流程（简单任务）

```
任务触发判断 → 需求理解 → 代码实现 → Scripts 验证 → 工作记录
```

### 中等流程（标准任务）

```
任务触发判断 → 需求理解 → 代码探索 → 代码实现 → Scripts 验证 → 代码审查 → 工作记录
```

## 任务卡片协议

Agent 之间通过标准化的任务卡片传递信息。详见 [TASK-PROTOCOL.md](./TASK-PROTOCOL.md)。

### TaskCard 核心结构

```typescript
interface TaskCard {
  task_id: string              // 格式：YYYYMMDD-HHmm-模块简称
  task_type: TaskType          // feature | bugfix | refactor | docs | test
  complexity: Complexity       // simple | medium | complex
  summary: string              // 需求摘要
  created_at: string           // ISO 8601
  
  context: {
    module_path: string
    related_files: string[]
    dependencies: string[]
    user_input: string
  }
  
  requirements?: {
    functional: string[]
    non_functional: string[]
    constraints: string[]
  }
  
  acceptance_criteria?: string[]
  
  workflow: {
    current_stage: string
    completed_stages: string[]
    failed_stages?: string[]
    skipped_stages?: string[]
  }
  
  outputs: {
    requirement_report?: string      // .opencode/tasks/{task_id}/01-requirement-report.md
    code_structure?: string          // .opencode/tasks/{task_id}/02-code-structure.md
    implementation_plan?: string     // .opencode/plans/{slug}.md
    code_changes?: string            // .opencode/tasks/{task_id}/04-code-changes.md
    review_report?: string           // .opencode/tasks/{task_id}/05-review-report.md
    work_log?: string                // .opencode/tasks/{task_id}/06-work-log.md
    tdd_evidence?: string            // .opencode/tasks/{task_id}/tdd-evidence/
    quality_gates?: string           // .opencode/tasks/{task_id}/quality-gates.json
  }
  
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

## 质量门禁

每个阶段完成后执行质量门禁检查，详见 [QUALITY-GATES.md](./QUALITY-GATES.md)。

### Scripts 硬门禁（不可跳过）

```bash
# Step 1: 类型检查
npm run type-check
# 通过标准：0 个类型错误

# Step 2: 代码规范
<!-- 项目未配置 lint -->
 run lint
# 通过标准：0 个 lint 错误，0 个警告

# Step 3: 代码格式
<!-- 项目未配置 format:check -->
 run format:check
# 通过标准：所有文件格式正确

# Step 4: 单元测试
npm run test
# 通过标准：所有测试用例通过
```

### 构建验证（建议执行，不强制）

```bash
# 构建验证（最终交付前建议执行）
npm run build
# 通过标准：构建成功
```

### 基线对比

```bash
# 开发前记录基线
npm run type-check > baseline-before.log 2>&1
<!-- 项目未配置 lint -->
 run lint > lint-before.log 2>&1

# 开发后对比新增问题
diff baseline-before.log baseline-after.log
```

## 使用方式

### 方式 1：显式调用（推荐用于复杂任务）

用户消息中包含"开发"、"实现"、"添加功能"等关键词时，aurora-dev 自动触发完整工作流。

### 方式 2：任务触发判断（自动）

aurora-dev 在每次接到指令时，先执行五档复杂度评估：

| 档位 | 复杂度 | 触发动作 |
|------|--------|---------|
| **1 档** (Trivial) | 单文件修改、纯 UI 调整 | 简要计划（几句话） |
| **2 档** (Easy) | 2-3 个文件联动、简单逻辑 | 简要计划 |
| **3 档** (Medium) | 多文件修改、涉及状态管理 | 详细计划 |
| **4 档** (Complex) | 跨模块、架构变更 | 详细计划 + 技术选型 |
| **5 档** (Epic) | 大型重构、多模块协作 | 完整计划 + 分阶段里程碑 |
| **不确定** | 置信度 low | **反问用户** |

其他触发条件：

| 条件 | 阈值 | 触发动作 |
|------|------|---------|
| 任务可拆解步骤数 | **≥ 3 步** | TodoWrite 跟踪 |
| 涉及共享组件 | **任意** | Pre-flight 检查 |
| 跨文件重构 | **任意** | verify + simplify |

## 配置文件

每个 agent 的配置文件（markdown）包含：

1. **元数据**：描述、角色定位、适用场景
2. **职责清单**：该 agent 负责的具体工作
3. **工作流程**：标准操作步骤
4. **输入输出**：接收什么、产出什么
5. **工具使用**：可以使用哪些 OpenCode 工具
6. **质量标准**：输出需要满足的标准
7. **示例**：典型使用场景和输出示例

## 扩展指南

添加新的 agent：

1. 在 `.opencode/agents/` 下创建 `{agent-name}.md`
2. 定义 agent 的职责、流程、输入输出
3. 在 `aurora-dev.md` 中添加分派规则
4. 更新本 README 的 agent 列表
5. 如需新的 specialist，在 `opencode.json` 中添加配置

## 最佳实践

1. **明确边界**：每个 agent 只做自己擅长的事
2. **计划先行**：复杂任务必须先落档书面计划到 `.opencode/plans/`
3. **质量硬门禁**：Scripts 验证不可跳过，Rule 是软约束但 Scripts 是硬门禁
4. **结构化输出**：使用 Markdown 标题、列表、代码块组织输出
5. **上下文压缩**：关键信息写入文件，避免在 prompt 中传递大量文本
6. **记忆沉淀**：重要决策写入 `.opencode/memory/`，供后续对话使用
7. **错误恢复**：遇到错误时参考 [ERROR-HANDLING.md](./ERROR-HANDLING.md) 的四级恢复策略
8. **共享组件红线**：修改共享组件前必须执行 Pre-flight，盘点所有调用方

## 核心原则

**Rule 是软约束，Scripts 是硬门禁。**

- Rule 可能在理解基础上适当简化
- **Scripts 验证绝对不可跳过**（type-check, test）
- **构建验证（build）建议最终交付前执行，不强制**
- **必须先写测试再写实现的场景，必须有红证据**
- **共享组件改动必须先盘点调用方**
- **复杂度不确定时，反问用户而不是猜测**

## 参考资料

- [TASK-PROTOCOL.md](./TASK-PROTOCOL.md) - 任务卡片协议
- [QUALITY-GATES.md](./QUALITY-GATES.md) - 质量门禁规范
- [ERROR-HANDLING.md](./ERROR-HANDLING.md) - 错误处理规范
- [TDD-RED-EVIDENCE.md](./TDD-RED-EVIDENCE.md) - TDD 红证据规范
- [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) - 故障排查指南
- [SKILLS.md](./SKILLS.md) - Skills 加载指南
- [aurora-dev.md](./aurora-dev.md) - 主协调器详细定义
