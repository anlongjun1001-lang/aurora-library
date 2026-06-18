# Harness + Multi-Agent 绑定体系

## 架构概览

```
┌─────────────────────────────────────────────┐
│           aurora-dev (Primary)               │
│         主调度 Agent - Skill 调度中心          │
│  ┌───────────────────────────────────────┐  │
│  │ 启动加载：                             │  │
│  │ skill({ name: "aurora-rule-base" })     │  │
│  │ skill({ name: "aurora-workflow-dev" })  │  │
│  │ skill({ name: "aurora-dev-guide" })     │  │
│  └───────────────────────────────────────┘  │
└─────────────────────┬───────────────────────┘
                      │ 任务分派 + Skill 上下文传递
        ┌─────────────┼─────────────┐
        ▼             ▼             ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│aurora-api-dev│ │aurora-table- │ │aurora-form-  │
│              │ │dev           │ │dev           │
│Skill:        │ │Skill:        │ │Skill:        │
│- api-harness │ │- table-      │ │- form-harness│
│- req         │ │  harness     │ │              │
└──────────────┘ │- sortfilter  │ └──────────────┘
                 │- ws-http     │
                 └──────────────┘
```

## Agent-Skill 绑定表

| Agent | 职责 | 绑定 Skill | 加载顺序 |
|-------|------|-----------|---------|
| **aurora-dev** | 主调度中心 | aurora-rule-base<br>aurora-workflow-dev<br>aurora-dev-guide | 1→2→3 |
| **aurora-api-dev** | API 开发 | aurora-api-harness<br>aurora-req | Rule→Workflow→**api-harness**→req→dev-guide |
| **aurora-table-dev** | 表格开发 | aurora-table-harness<br>aurora-sortfilter-header<br>aurora-ws-http-table | Rule→Workflow→**table-harness**→[sortfilter/ws-http]→dev-guide |
| **aurora-form-dev** | 表单开发 | aurora-form-harness | Rule→Workflow→**form-harness**→dev-guide |
| **aurora-component-dev** | 组件开发 | aurora-component-harness | Rule→Workflow→**component-harness**→dev-guide |
| **aurora-test-dev** | 测试生成 | aurora-test-case-generator | Rule→Workflow→**test-case-generator**→dev-guide |
| **aurora-reviewer** | 代码审查 | aurora-rule-base | Rule→dev-guide |

## 绑定机制

### 1. 主 Agent 调度绑定

主 Agent（aurora-dev）在分派任务时，**必须**在任务描述中传递 Skill 上下文：

```
任务分派格式：
┌─────────────────────────────────────┐
│ 1. 告知已加载的规范（Rule/Workflow）  │
│ 2. 明确指令加载哪些 Skill            │
│ 3. 提供任务细节                      │
└─────────────────────────────────────┘
```

### 2. Specialist Agent 自加载绑定

每个 Specialist Agent 的 prompt 中包含**强制加载指令**：

```typescript
// 每个 Specialist Agent 启动时自动执行：
skill({ name: "aurora-rule-base" })       // ① 红线规则
skill({ name: "aurora-workflow-dev" })     // ② 工作流程
skill({ name: "aurora-xxx-harness" })      // ③ 专业 Skill（根据 Agent 类型）
skill({ name: "aurora-dev-guide" })        // ④ 基础规范
```

### 3. Skill 路径绑定

`opencode.json` 中声明 skill 扫描路径：

```json
{
  "skills": {
    "paths": ["harness/skills"]
  }
}
```

所有 Skill 文件位于 `harness/skills/<name>/SKILL.md`，Agent 通过 `skill({ name })` 按名称加载。

## 协作流程示例

### 场景：开发用户管理页面（表格 + API + 表单）

```
Step 1: 用户提交需求
        ↓
Step 2: aurora-dev 加载 Rule + Workflow + dev-guide
        ↓
Step 3: aurora-dev 分析需求，拆分为 3 个子任务
        ↓
Step 4: 并行分派
        ├── 子任务 A: API 接口开发
        │   └── 调用 aurora-api-dev
        │       └── 加载 aurora-api-harness + aurora-req
        │
        └── 子任务 B: 表格组件开发
            └── 调用 aurora-table-dev
                └── 加载 aurora-table-harness + aurora-sortfilter-header
        ↓
Step 5: API 完成后，串行分派
        └── 子任务 C: 搜索表单开发
            └── 调用 aurora-form-dev
                └── 加载 aurora-form-harness
        ↓
Step 6: 调用 aurora-reviewer 审查所有代码
        └── 加载 aurora-rule-base
        ↓
Step 7: Scripts 验证（type-check/lint/test/build）
        ↓
Step 8: 交付
```

## 配置说明

### opencode.json 关键配置

```json
{
  // 全局 instructions：所有 Agent 启动时都会加载
  "instructions": [
    "AGENTS.md",
    "harness/skills/README.md"  // Harness 体系总览
  ],
  
  // Skill 扫描路径
  "skills": {
    "paths": ["harness/skills"]
  },
  
  // Agent 定义
  "agent": {
    "aurora-dev": {
      "mode": "primary",  // 主 Agent
      "model": "anthropic/claude-sonnet-4-6"
    },
    "aurora-api-dev": {
      "mode": "subagent", // 子 Agent
      "model": "anthropic/claude-sonnet-4-6"
    }
    // ... 其他 Agent
  }
}
```

### Agent 定义文件结构

每个 Agent 定义文件（`.opencode/agents/<name>.md`）包含：

```markdown
---
description: Agent 描述
mode: primary | subagent
model: 模型选择
permission:
  edit: allow | deny
  bash: allow | ask
---

# Agent 名称

## 启动时的强制动作

skill({ name: "aurora-rule-base" })
skill({ name: "aurora-workflow-dev" })
// ... 其他 Skill

## 职责范围
// ...

## 输出标准
// ...
```

## 扩展指南

### 添加新的 Specialist Agent

1. 在 `harness/skills/` 创建新的 Skill 目录和 `SKILL.md`
2. 在 `.opencode/agents/` 创建新的 Agent 定义文件
3. 在 Agent prompt 中声明需要加载的 Skill
4. 在 `opencode.json` 的 `agent` 部分注册新 Agent
5. 更新本文档的绑定表

### 添加新的 Skill

1. 在 `harness/skills/<name>/` 创建 `SKILL.md`
2. 添加 frontmatter（name, description, trigger）
3. 编写 Skill 内容（规范、模板、示例）
4. 更新 `harness/skills/README.md` 索引
5. 绑定到对应的 Agent

## 验证检查清单

- [ ] `opencode.json` 中 `skills.paths` 指向 `harness/skills`
- [ ] 每个 Specialist Agent 的 prompt 中包含强制 Skill 加载指令
- [ ] 主 Agent 在分派任务时传递 Skill 上下文
- [ ] `harness/skills/README.md` 包含完整的 Skill 索引
- [ ] 所有 Skill 文件位于 `harness/skills/<name>/SKILL.md`
- [ ] Agent 定义文件位于 `.opencode/agents/<name>.md`
