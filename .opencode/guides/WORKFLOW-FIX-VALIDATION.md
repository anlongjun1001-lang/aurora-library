# 工作流修复验证示例：4档任务正确拆分与执行

## 修复目标

验证 Stage 4 Specialist 返回空的问题已修复，确保：
1. 4档任务自动拆分为独立子需求
2. 每个子需求创建独立 TaskCard
3. Specialist 只接收当前子需求的 plan_summary
4. 范围边界（scope_boundary）明确约束

---

## 场景：新增询价回复功能（4档 → 拆分为3个子需求）

### 原始需求
> "在现券意向台账新增询价回复功能，包括：弹窗、表单验证、接口对接、回复状态管理"

### 复杂度评估
- 涉及：新弹窗组件、表单验证、API接口、状态管理
- 预估文件：8+ 个文件
- 判定：**4档（Complex）**
- 决策：**必须拆分**为3个子需求，每个≤3档

---

## 修复前的问题流程（错误示例）

```
❌ 错误做法：
1. 创建主 TaskCard（含所有子需求计划）
2. 直接调用 Specialist，传递完整主 TaskCard
3. Specialist 收到350+行JSON，选择不返回
4. 结果：Stage 4 返回空，任务卡住
```

**错误原因**：
- 传递了包含所有子需求的完整计划（350+行）
- Specialist 上下文过载
- 没有范围边界约束

---

## 修复后的正确流程

### Step 1: 主 Agent 创建父任务

```typescript
// 父任务 TaskCard
const parentTaskCard = {
  task_id: "20260609-新增询价回复",
  complexity_level: 4,
  summary: "现券意向台账新增询价回复功能",
  context: {
    module_path: "src/views/trading/intention",
    related_files: ["src/views/trading/intention/Index.vue"],
    user_input: "新增询价回复功能"
  }
}

// 创建父任务目录
await Bash({
  command: `mkdir -p .opencode/tasks/20260609-新增询价回复/sub-demands`,
  description: "创建父任务目录"
})
```

### Step 2: 拆分为3个子需求

| 子需求 | 复杂度 | 文件数 | 任务 |
|--------|--------|--------|------|
| SUB01 | 2档 | 3个 | 弹窗基础布局与入口 |
| SUB02 | 2档 | 2个 | 表单字段与验证 |
| SUB03 | 3档 | 4个 | 接口对接与状态管理 |

### Step 3: 为每个子需求创建独立 TaskCard

#### 子需求1：弹窗基础布局

```typescript
const subTaskCard01 = {
  task_id: "20260609-新增询价回复-SUB01",
  parent_task_id: "20260609-新增询价回复",
  is_sub_demand: true,
  sub_demand_index: 1,
  complexity: "easy",  // 2档
  summary: "弹窗基础布局与入口接入",
  context: {
    module_path: "src/views/trading/intention",
    related_files: [
      "src/views/trading/intention/Index.vue",
      "src/views/trading/intention/components/InquiryReplyModal/InquiryReplyModal.vue"
    ],
    user_input: "子需求1：实现弹窗基础布局"
  },
  plan_summary: {
    tech_stack: ["Vue 3.5", "Composition API"],
    file_changes: [
      {
        path: "src/views/trading/intention/components/InquiryReplyModal/types.ts",
        action: "add",
        description: "类型定义"
      },
      {
        path: "src/views/trading/intention/components/InquiryReplyModal/tempOptions.ts",
        action: "add",
        description: "临时选项数据"
      },
      {
        path: "src/views/trading/intention/components/InquiryReplyModal/InquiryReplyModal.vue",
        action: "add",
        description: "弹窗组件"
      }
    ],
    steps: [
      {
        order: 1,
        description: "创建弹窗目录和基础文件",
        files: ["types.ts", "tempOptions.ts"]
      },
      {
        order: 2,
        description: "实现弹窗布局和底部按钮",
        files: ["InquiryReplyModal.vue"]
      }
    ],
    constraints: ["不接接口", "使用TODO(mock)标记"],
    scope_boundary: [
      "不实现自动编号输入（接口对接后实现）",
      "不实现询价列表",
      "不实现更多要素表单"
    ]
  }
}

// 保存子需求 TaskCard
await Write({
  file_path: ".opencode/tasks/20260609-新增询价回复/sub-demands/20260609-新增询价回复-SUB01/task-card.json",
  content: JSON.stringify(subTaskCard01, null, 2)
})
```

### Step 4: 调用 Specialist（关键修复点）

```typescript
// ✅ 正确做法：只传递当前子需求的 TaskCard
const currentSubTask = await Read({
  file_path: `.opencode/tasks/20260609-新增询价回复/sub-demands/20260609-新增询价回复-SUB01/task-card.json`
})

// 构建精简版 TaskCard（只含必要信息）
const taskCardForSpecialist = {
  task_id: currentSubTask.task_id,
  parent_task_id: currentSubTask.parent_task_id,
  is_sub_demand: true,
  complexity: currentSubTask.complexity,
  summary: currentSubTask.summary,
  context: {
    module_path: currentSubTask.context.module_path,
    related_files: currentSubTask.context.related_files,
    user_input: currentSubTask.context.user_input
  },
  plan_summary: currentSubTask.plan_summary  // 只含当前子需求计划
}

// 调用 Specialist
await task({
  subagent_type: "aurora-component-dev",
  description: "实现子需求1：弹窗基础布局",
  prompt: `
## 当前子需求任务卡片

\`\`\`json
${JSON.stringify(taskCardForSpecialist, null, 2)}
\`\`\`

## 关键规则
1. 只实现 plan_summary 中列出的3个文件
2. 不实现 scope_boundary 中的功能
3. 如需偏离计划，必须暂停并报告原因

## 你的任务
根据 plan_summary 实现弹窗基础布局...
`
})
```

**传递的 JSON 大小对比：**

| 项目 | 修复前 | 修复后 |
|------|--------|--------|
| 传递内容 | 完整父任务（含所有子需求） | 当前子需求 plan_summary |
| JSON 行数 | ~350 行 | ~50 行 |
| 文件变更数 | 8+ 个（模糊） | 3 个（明确） |
| 范围边界 | 无 | 明确列出3个不实现项 |
| Specialist 上下文 | 过载 | 清晰聚焦 |

### Step 5: Specialist 执行结果

```markdown
## aurora-component-dev 完成汇报

**任务 ID**：20260609-新增询价回复-SUB01
**状态**：✅ 成功

### 关键输出

- 输出文件：.opencode/tasks/20260609-新增询价回复/sub-demands/20260609-新增询价回复-SUB01/04-code-changes.md
- 新增文件3个：types.ts、tempOptions.ts、InquiryReplyModal.vue
- 符合 plan_summary 中列出的文件清单
- 未实现 scope_boundary 中的功能

### 质量验证

- [x] type-check 通过
- [x] lint 通过
- [x] 手动验证通过

### 下游建议

- 子需求2可继续：表单字段与验证
- 弹窗布局已就绪，可接入表单组件
```

### Step 6: 子需求1完成，用户确认

```
用户验收：
✅ 弹窗布局符合设计稿
✅ 按钮和基础结构正确
✅ 入口接入正常

确认通过，继续子需求2...
```

### Step 7: 执行子需求2（类似流程）

```typescript
const subTaskCard02 = {
  task_id: "20260609-新增询价回复-SUB02",
  parent_task_id: "20260609-新增询价回复",
  is_sub_demand: true,
  sub_demand_index: 2,
  complexity: "easy",
  summary: "表单字段与验证",
  plan_summary: {
    file_changes: [
      { path: ".../InquiryReplyModal/fields.ts", action: "add" },
      { path: ".../InquiryReplyModal/InquiryReplyModal.vue", action: "modify" }
    ],
    scope_boundary: ["不调用接口", "不处理提交逻辑"]
  }
}

// 同样：只传递 SUB02 的 plan_summary
```

---

## 修复验证检查清单

- [x] 4档任务自动拆分为子需求
- [x] 每个子需求创建独立 TaskCard
- [x] 子需求 TaskCard 包含 parent_task_id 和 is_sub_demand
- [x] 子需求 TaskCard 包含 plan_summary 和 scope_boundary
- [x] 调用 Specialist 时只传递当前子需求的精简版 TaskCard
- [x] Specialist 接收的 JSON < 100 行（避免上下文过载）
- [x] Specialist 明确知道不实现哪些功能（scope_boundary）
- [x] 子需求完成后保存独立的 04-code-changes.md
- [x] 父任务汇总所有子需求的完成情况

---

## 关键修复总结

### 修复前（导致 Specialist 返回空）

```
完整父任务 TaskCard (350+ 行)
  └── 包含所有子需求计划
  └── Specialist 上下文过载
  └── 选择不返回
```

### 修复后（正常工作）

```
父任务 TaskCard
  ├── 子需求1 TaskCard (50 行) ──→ Specialist A
  ├── 子需求2 TaskCard (50 行) ──→ Specialist B
  └── 子需求3 TaskCard (80 行) ──→ Specialist C
```

**核心原则**：
1. **分而治之**：4档+任务必须拆分为≤3档子需求
2. **独立卡片**：每个子需求必须有独立 TaskCard
3. **最小传递**：只传递当前子需求的 plan_summary
4. **边界明确**：scope_boundary 列出明确的不实现项
5. **逐个确认**：每个子需求完成后用户确认，再继续下一个

---

## 文件变更

本次修复涉及以下文件：

1. `harness/skills/aurora-task-protocol/SKILL.md`
   - 添加子需求字段：parent_task_id, is_sub_demand, sub_demand_index
   - 添加 plan_summary 结构定义
   - 添加子需求目录规范

2. `.opencode/guides/aurora-dev-subtask-management.md`
   - 修正规则10：子需求必须创建独立 TaskCard
   - 添加子需求执行流程示例

3. `.opencode/agents/aurora-dev.md`
   - Stage 4 添加子需求检测逻辑
   - 只传递当前子需求的 plan_summary
   - 添加范围约束提示

4. `.opencode/guides/TASK-PROTOCOL.md`
   - 添加子需求目录结构规范
   - 添加代码变更记录模板（支持子需求）

5. `.opencode/guides/WORKFLOW-FIX-VALIDATION.md`（本文档）
   - 验证修复后的工作流示例
