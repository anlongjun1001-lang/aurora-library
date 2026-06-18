# Skills 加载指南（v2.0）

本文档列出了 OpenCode Aurora Harness 多 Agent 工作流系统中所有可用的 skills，以及它们的功能说明和使用方式。

**相比 Claude Code Skills 指南的增强：**
- 增加 OpenCode 特有的 agent 配置（opencode.json 集成）
- 增加 skill 加载顺序的强制规则
- 增加 skill 与质量门禁的关联说明
- 增加 skill 路径统一为 `harness/skills/`

## 什么是 Skill

Skill 是可复用的能力模块，agent 可以通过加载 skill 来获得特定领域的知识和能力。Skill 通常包含：

- 领域知识（规则、最佳实践、模式）
- 工作流程（标准操作步骤）
- 工具使用指南
- 模板和示例

## Skill 加载方式

在 agent 的 prompt 中使用 `skill()` 函数加载：

```typescript
// 加载单个 skill
skill({ name: "aurora-rule-base" })

// 加载多个 skills
skill({ name: "aurora-rule-base" })
skill({ name: "aurora-workflow-dev" })
skill({ name: "aurora-dev-guide" })
```

## 核心 Skills

### 1. aurora-rule-base

**功能**：项目红线规则，绝对不能违反的约束

**包含内容**：
- §1.1 共享组件 Pre-flight 检查（强制）
- §1.2 类型安全要求
- §1.3 安全编码规范
- §1.4 Git 操作规范
- §1.5 TDD 强制范围

**使用场景**：所有 agent 都必须加载

**加载时机**：每次任务开始时第一个加载

**示例**：
```typescript
skill({ name: "aurora-rule-base" })
```

### 2. aurora-workflow-dev

**功能**：标准开发工作流程

**包含内容**：
- Stage 0: 任务触发判断
- Stage 1: 需求分析流程
- Stage 2-3: 代码探索和方案设计
- Stage 4: 代码实现流程
- Stage 5: 自检修正
- Stage 6: Scripts 硬门禁验证
- Stage 7: ADR 判断
- Stage 8: 交付与工作记录

**使用场景**：aurora-dev 和所有 specialist agent

**加载时机**：rule-base 之后加载

**示例**：
```typescript
skill({ name: "aurora-workflow-dev" })
```

### 3. aurora-dev-guide

**功能**：项目开发规范和约定

**包含内容**：
- 代码风格规范
- 命名规范
- 文件组织规范
- 注释规范
- Git commit 规范
- Vue 3 组件规范
- TypeScript 严格模式规范

**使用场景**：所有编写代码的 agent

**加载时机**：workflow-dev 之后加载

**示例**：
```typescript
skill({ name: "aurora-dev-guide" })
```

### 4. aurora-task-protocol

**功能**：Agent 间通信协议

**包含内容**：
- TaskCard 结构定义（增强版）
- 通信格式规范
- 文件输出路径规范（`.opencode/` 前缀）
- 状态更新协议
- 错误传递协议
- 共享组件 Pre-flight 协议

**使用场景**：aurora-dev（主协调器）

**加载时机**：rule-base 和 workflow-dev 之后加载

**示例**：
```typescript
skill({ name: "aurora-task-protocol" })
```

## 专业 Skills

### 5. aurora-api-harness

**功能**：API 开发规范和模板

**包含内容**：
- service.ts 标准结构
- 类型定义规范
- 错误处理模式
- Mock 数据生成规范
- jsonRequest 使用规范

**使用场景**：aurora-api-dev agent

**示例**：
```typescript
skill({ name: "aurora-api-harness" })
```

### 6. aurora-component-harness

**功能**：Vue 组件开发规范

**包含内容**：
- 组件结构规范（script setup）
- Props/Emits 设计规范
- 插槽设计规范
- 共享组件 Pre-flight 流程
- 样式规范（Tailwind + DaisyUI）

**使用场景**：aurora-component-dev agent

**示例**：
```typescript
skill({ name: "aurora-component-harness" })
```

### 7. aurora-table-harness

**功能**：表格组件开发规范

**包含内容**：
- TanStack Table 使用指南
- VTable 使用指南
- 列定义规范
- 排序筛选实现（SortFilterHeaderCell）
- 虚拟滚动优化
- WebSocket + HTTP 混合表格

**使用场景**：aurora-table-dev agent

**示例**：
```typescript
skill({ name: "aurora-table-harness" })
```

### 8. aurora-form-harness

**功能**：表单开发规范

**包含内容**：
- VeeValidate 4 配置
- Yup 验证规则定义
- 表单组件规范
- 错误提示规范
- 表单场景解决方案

**使用场景**：aurora-form-dev agent

**示例**：
```typescript
skill({ name: "aurora-form-harness" })
```

### 9. aurora-test-case-generator

**功能**：测试用例生成和 TDD 流程

**包含内容**：
- TDD 工作流程（红-绿-重构）
- 测试用例设计
- 边界条件识别
- Mock 策略（Vitest + MSW）
- 红证据规范

**使用场景**：aurora-test-dev agent, aurora-reviewer agent

**示例**：
```typescript
skill({ name: "aurora-test-case-generator" })
```

## 辅助 Skills

### 10. aurora-requirement-session

**功能**：需求分析会话管理

**包含内容**：
- 反问技巧
- 需求澄清模板
- 边界确认方法
- 验收标准定义
- 图片分析（aurora-image-analysis）

**使用场景**：aurora-requirement-analyst agent

**示例**：
```typescript
skill({ name: "aurora-requirement-session" })
```

### 11. aurora-image-analysis

**功能**：图片分析（设计稿、原型图、截图）

**包含内容**：
- 设计稿解读
- UI 元素识别
- 交互流程推断
- 技术实现建议

**使用场景**：aurora-requirement-analyst agent（可选，当用户提供图片时）

**示例**：
```typescript
// 当用户提供设计稿时加载
if (hasDesignImage) {
  skill({ name: "aurora-image-analysis" })
}
```

### 12. aurora-req

**功能**：后端接口类型转换

**包含内容**：
- Java DTO → TypeScript 接口
- 字段映射规则
- 类型转换规则
- 命名转换规则

**使用场景**：aurora-api-dev agent（可选，当需要转换后端类型时）

**示例**：
```typescript
// 当需要将后端 Java 类型转换为前端 TypeScript 类型时加载
skill({ name: "aurora-req" })
```

### 13. aurora-sortfilter-header

**功能**：表格排序筛选头部组件

**包含内容**：
- SortFilterHeaderCell 使用
- 6 种筛选类型
- 双向同步（AuroraSearchSelect）
- 状态管理

**使用场景**：aurora-table-dev agent（可选，当需要排序筛选时）

**示例**：
```typescript
// 当需要实现排序筛选功能时加载
skill({ name: "aurora-sortfilter-header" })
```

### 14. aurora-ws-http-table

**功能**：WebSocket + HTTP 混合表格

**包含内容**：
- WebSocket 实时数据更新
- HTTP 分页加载
- 哨兵行分页机制
- 数据合并策略
- 错误处理

**使用场景**：aurora-table-dev agent（可选，当需要实时数据表格时）

**示例**：
```typescript
// 当需要实现实时数据表格时加载
skill({ name: "aurora-ws-http-table" })
```

### 15. aurora-refactor-harness

**功能**：代码重构规范

**包含内容**：
- 重构策略
- 影响范围分析
- 回归测试
- 渐进式迁移
- 共享组件改动 Pre-flight

**使用场景**：aurora-dev（改造型任务时），specialist agent（可选）

**示例**：
```typescript
// 当任务类型为 refactor 时加载
if (taskType === 'refactor') {
  skill({ name: "aurora-refactor-harness" })
}
```

### 16. aurora-adr

**功能**：架构决策记录（Architecture Decision Record）

**包含内容**：
- ADR 模板
- 决策记录规范
- 决策评审流程
- 决策追溯

**使用场景**：aurora-dev（Stage 7），aurora-workflow-scribe agent（可选）

**示例**：
```typescript
// 当有重要架构决策时加载
if (hasArchitectureDecision) {
  skill({ name: "aurora-adr" })
}
```

### 17. work-log

**功能**：工作日志记录

**包含内容**：
- 工作日志格式
- 写入策略（新建/更新/追加）
- 日志合并规则
- 日报生成

**使用场景**：aurora-workflow-scribe agent

**示例**：
```typescript
skill({ name: "work-log" })
```

## Skill 加载顺序

**强制顺序**：

```typescript
// 步骤 1：加载 Rule（绝对红线）
skill({ name: "aurora-rule-base" })

// 步骤 2：加载 Workflow（标准流程）
skill({ name: "aurora-workflow-dev" })

// 步骤 3：加载任务协议（Agent 间通信，仅 aurora-dev）
skill({ name: "aurora-task-protocol" })

// 步骤 4：加载专业 Skill（根据任务类型）
// api-dev: aurora-api-harness, aurora-req
// table-dev: aurora-table-harness, aurora-sortfilter-header
// form-dev: aurora-form-harness
// component-dev: aurora-component-harness
// test-dev: aurora-test-case-generator

// 步骤 5：加载基础规范
skill({ name: "aurora-dev-guide" })
```

**以上步骤完成后，才可以开始具体工作。**

## Skill 使用最佳实践

### 1. 必需 vs 可选

- **必需**：每次都加载（如 aurora-rule-base）
- **可选**：根据任务类型动态加载（如 aurora-image-analysis）

### 2. 加载时机

- 在 agent 开始工作前加载
- 不要在工作过程中动态加载
- 按照强制顺序加载

### 3. 依赖关系

- 某些 skills 依赖其他 skills
- 例如：aurora-component-harness 依赖 aurora-rule-base
- 例如：aurora-table-harness 依赖 aurora-sortfilter-header（可选）

### 4. 性能考虑

- 只加载需要的 skills
- 避免加载过多不相关的 skills
- 不需要的 skills 不要加载（如纯 UI 任务不需要 aurora-table-harness）

## Skill 开发指南

### 创建新 Skill

1. 在 `harness/skills/` 目录下创建 `{skill-name}/SKILL.md`
2. 定义 skill 的功能和内容
3. 提供使用示例
4. 更新本文档
5. 如需新增 agent，更新 `opencode.json`

### Skill 文件结构

```markdown
---
name: {skill-name}
description: {skill-description}
trigger:
  - {keyword1}
  - {keyword2}
---

# {Skill Name}

## 功能

简要描述 skill 的功能。

## 包含内容

- 内容 1
- 内容 2
- ...

## 使用场景

说明在什么情况下使用这个 skill。

## 使用示例

\`\`\`typescript
skill({ name: "{skill-name}" })
\`\`\`

## 详细内容

### 章节 1

...

### 章节 2

...
```

## 常见问题

### Q1: Skill 和 Agent 的区别？

**A**: 
- **Agent**：执行者，负责完成具体任务（定义在 `.opencode/agents/` 和 `opencode.json`）
- **Skill**：能力模块，提供领域知识和工作流程（定义在 `harness/skills/`）

Agent 通过加载 Skill 来获得特定能力。

### Q2: 如何知道应该加载哪些 Skills？

**A**: 
- 查看 agent 文档中的"启动时加载的 Skills"章节
- 根据任务类型动态判断
- 参考本文档的"Skill 加载顺序"章节

### Q3: 可以自定义 Skills 吗？

**A**: 
可以。在 `harness/skills/` 目录下创建新的 skill 目录和 SKILL.md 文件，然后在 agent 中加载。

### Q4: Skills 会影响性能吗？

**A**: 
会。加载过多 skills 会增加 prompt 长度，影响响应速度。只加载必需的 skills。

## 参考资料

- [TASK-PROTOCOL.md](./TASK-PROTOCOL.md) - 任务协议
- [QUALITY-GATES.md](./QUALITY-GATES.md) - 质量门禁
- [ERROR-HANDLING.md](./ERROR-HANDLING.md) - 错误处理
- [aurora-dev.md](./aurora-dev.md) - 主协调器详细定义
