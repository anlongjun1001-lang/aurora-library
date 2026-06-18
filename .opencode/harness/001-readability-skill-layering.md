# ADR-001: 代码可读性规范采用独立 Skill 分层承载

**日期**：2026-06-16
**状态**：accepted
**模块**：harness
**关联文件**：
- `harness/skills/aurora-readability-harness/SKILL.md`
- `harness/skills/aurora-workflow-dev/SKILL.md`
- `harness/skills/aurora-rule-base/SKILL.md`
- `harness/skills/aurora-dev-guide/SKILL.md`
- `src/views/trading/intention/components/IntentionSubmitModal/useIntentionSubmitState.ts`

**任务 ID**：20260616-1100-readability

---

## 背景

项目希望把代码可读性要求沉淀到 Harness 规范体系中，让后续 AI 开发、审查和维护有统一标准。可读性规则内容较多，涉及文件说明、命名、注释、数据流显式化、Template/Tailwind/TypeScript 表达等多个方面。

需要决定：这些规则应该放在哪里？全部塞进 `aurora-rule-base` 或 `aurora-dev-guide`，还是单独成册？

---

## 决策

采用**独立 Skill 分层承载**方案：

- 新增 `aurora-readability-harness` 作为完整规范入口
- `aurora-rule-base` 只保留红线级可读性要求
- `aurora-workflow-dev` 在 Stage 3/4/5/8 增加可读性检查触发点
- `aurora-dev-guide` 只保留日常编码轻量实践

---

## 考虑过的方案

### 方案 A：所有可读性规则写入 `aurora-dev-guide`

- **优点**：开发者容易看到，文件数量少
- **缺点**：`aurora-dev-guide` 会变得过长；可读性规范缺少专项加载能力；无法区分红线与建议

### 方案 B：新增 `aurora-readability-harness`，现有规范按职责引用（采用）

- **优点**：
  - 职责边界清晰：Workflow 管触发、Rule 管红线、Dev Guide 管实践、Skill 管细则
  - 可独立演进，改规范不必改所有 Skill
  - 改造型任务或审查时可按需加载
- **缺点**：新增一个 Skill，需要维护索引和触发说明

### 方案 C：把所有规则写入 `aurora-rule-base`

- **优点**：执行力度强
- **缺点**：容易把建议性规范硬化为强制红线，导致 AI 过度拆分、过度注释

---

## 选择理由

1. **可读性规则天然分层**：有些是绝对不能违反的红线（如隐藏数据出口、伪注释），有些只是建议（如函数 50 行、import 分组）。混在一起会导致执行过度或执行不足。
2. **避免 Rule 膨胀**：`aurora-rule-base` 应保持精简，只放底线。大量建议性规则会降低 Rule 的权威性。
3. **便于复用**：独立 Skill 可以被 `aurora-refactor-harness`、`aurora-reviewer` 等按场景加载。
4. **已有先例**：`aurora-sortfilter-header`、`aurora-ws-http-table` 等也是按领域拆分为独立 Skill，符合项目习惯。

---

## 影响

- 后续开发任务中，如涉及改造型任务、复杂模块或用户对可读性有明确要求，必须加载 `aurora-readability-harness`。
- `aurora-workflow-dev` 在 Stage 3/4/5/8 要明确触发可读性检查。
- `aurora-rule-base` 新增的可读性红线必须严格遵守，不可为通过验证而放宽。
- 新增业务/工具文件时，必须按规范添加文件头部说明、显式数据入口/出口。

---

## 相关 ADR

无
