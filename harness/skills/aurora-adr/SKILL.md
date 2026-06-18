---
name: aurora-adr
description: 架构决策记录（ADR）技能。在开发过程中遇到重要技术决策时，记录决策背景、选项对比和最终选择，按模块组织存放在 .opencode/adr/ 目录下，便于后续开发时快速理解历史决策。
trigger:
  - aurora-adr
  - 决策记录
  - ADR
  - 为什么这样设计
  - 记录决策
---

# Aurora 架构决策记录（ADR）

## 核心理念

开发过程中的重要决策（为什么用 A 不用 B？为什么这个字段叫 X？为什么选择这种数据流？）如果只存在于 work-log 或 git commit 中，后续很难检索。ADR 按模块/主题组织，让任何人（包括未来的 AI Agent）都能快速理解「为什么是这样」。

**ADR 只记录「非显而易见」的决策**。如果一个选择是项目规范的自然推导（比如用 Composition API），不需要记录。

**ADR 与 work-log 的区别**：

| 维度 | work-log | ADR |
|------|----------|-----|
| 组织方式 | 按日期 | 按模块/主题 |
|---
name: aurora-adr
description: 架构决策记录（ADR）技能。在开发过程中遇到重要技术决策时，记录决策背景、选项对比和最终选择，按模块组织存放�?.opencode/adr/ 目录下，便于后续开发时快速理解历史决策�?trigger:
  - aurora-adr
  - 决策记录
  - ADR
  - 为什么这样设�?  - 记录决策
---

# Aurora 架构决策记录（ADR�?
## 核心理念

开发过程中的重要决策（为什么用 A 不用 B？为什么这个字段叫 X？为什么选择这种数据流？）如果只存在�?work-log �?git commit 中，后续很难检索。ADR 按模�?主题组织，让任何人（包括未来�?AI Agent）都能快速理解「为什么是这样」�?
**ADR 只记录「非显而易见」的决策**。如果一个选择是项目规范的自然推导（比如用 Composition API），不需要记录�?
**ADR �?work-log 的区�?*�?
| 维度 | work-log | ADR |
|------|----------|-----|
| 组织方式 | 按日�?| 按模�?主题 |
| 内容 | 做了什么、怎么做的 | 为什么这样做 |
| 时效�?| 当天有效 | 长期有效 |
| 检索场�?| 回顾某天的工�?| 理解某个设计的原�?|
| 粒度 | 每个 Stage 一�?| 每个重要决策一�?|
| 位置 | `work-logs/` | `.opencode/adr/{module}/` |

---

## 一、何时写 ADR

### 1.1 ADR 判断检查点

**在完成任务后、记录工作前，必须主动判断是否需要创�?ADR�?* 如果需要，先创�?ADR，再调用 workflow-scribe 记录工作日志�?
**判断时机**�?- �?任务实现完成�?- �?用户要求"记录工作"之前
- �?调用 workflow-scribe 之前

### 1.2 ADR 判断标准

满足以下**任一条件**时应该创�?ADR�?
#### 必须创建 ADR 的情�?- �?在两个以上合理方案中做了选择
- �?决策违反了直觉或常见做法
- �?决策受到了特定约束的影响（性能、兼容性、法规）
- �?未来有人可能会问「为什么不�?XXX�?- �?用户明确说明了某个决策的原因
- �?决策影响多个模块或组�?- �?决策是一个未来开发者需要遵循的模式

#### 不需要创�?ADR 的情�?- �?遵循项目已有规范的选择
- �?纯粹的代码风格选择（已�?lint 规则覆盖�?- �?临时性的 workaround（放在代码注释中即可�?- �?显而易见的选择（如使用 Composition API�?
### 1.3 快速判断流�?
```typescript
// 任务完成后，主动思考以下问题：
1. 这次任务中有没有做技术选型�?2. 有没有在多个方案中选择了一个？
3. 有没有违反直觉的做法�?4. 未来的开发者会不会�?为什么这样做"�?5. 这个决策是否影响多个模块�?6. 用户是否明确说明了某个决策的原因�?
// 任一问题回答"�? �?创建 ADR
```

---

## 二、ADR 工作流程

```
任务完成
    �?Step 1: 主动判断是否需�?ADR�?    �?   �?�?Step 2: 创建 ADR（按模板填写�?    �?        �?   �?←───────�?    �?Step 3: 更新 ADR 索引�?opencode/adr/README.md�?    �?Step 4: 记录工作日志（调�?workflow-scribe�?    �?  - �?技术要�?中引�?ADR 编号
    �?完成
```

### 2.1 Step 1: 任务完成后主动判�?
任务完成后，不要立即调用 workflow-scribe。先�?30 秒思考：

```markdown
我：这次改造中有一个重要的架构决策：表格组件采�?weight-based 动态列宽系统�?这个决策�?- �?固定宽度"�?动态权�?两个方案中选择了后�?- 影响所有表格组件的实现方式
- 未来开发者可能会�?为什么不用固定宽�?

�?需要创�?ADR
```

### 2.2 Step 2: 创建 ADR

使用下面的模板创�?ADR 文件�?
### 2.3 Step 3: 更新索引

�?`.opencode/adr/README.md` 中添加新 ADR 的条目�?
### 2.4 Step 4: 记录工作日志

在调�?workflow-scribe 时，�?技术要�?中引�?ADR 编号�?
```markdown
**技术要点：**
- 采用 weight-based 列宽系统（详�?ADR-001�?- TanStack Table �?columns 配置必须使用 getter 模式（详�?ADR-002�?```

---

## 三、ADR 文件结构

### 3.1 存放路径

```
.opencode/adr/{模块名}/{序号}-{标题}.md
```

**示例**�?```
.opencode/adr/
├── user-management/
�?  ├── 001-session-token-storage.md
�?  └── 002-role-permission-model.md
├── data-table/
�?  ├── 001-virtual-scroll-threshold.md
�?  ├── 002-sort-filter-architecture.md
�?  └── 003-weight-based-column-sizing.md
└── infrastructure/
    ├── 001-websocket-vs-polling.md
    └── 002-mock-data-isolation.md
```

### 3.2 文件命名规范

- 序号�?位数字，不足补零�?01, 002, ...�?- 标题：简短英文，kebab-case
- 扩展名：`.md`

### 3.3 ADR 模板

```markdown
# ADR-{序号}: {决策标题}

**日期**：YYYY-MM-DD
**状�?*：accepted | superseded | deprecated
**模块**：{所属模块}
**关联文件**：{受此决策影响的关键文件路径}
**任务 ID**：{触发�?ADR 的任�?ID（可选）}

## 背景

[�?2-3 句话说明为什么需要做这个决策。什么场景触发了这个问题？]

## 决策

[一句话说明最终选择了什么方案]

## 考虑过的方案

### 方案 A：{方案名}
- 优点�?..
- 缺点�?..

### 方案 B：{方案名}（采用）
- 优点�?..
- 缺点�?..

### 方案 C：{方案名}（如有）
- 优点�?..
- 缺点�?..

## 选择理由

[为什么�?B 不�?A？关键的判断依据是什么？]

## 影响

- [这个决策对后续开发有什么影响？]
- [有什么需要注意的约束？]
- [哪些文件/模块需要遵循这个决策？]

## 相关 ADR

- [ADR-XXX](../xxx/xxx.md)（如有关联决策）
```

### 3.4 ADR 创建模板提示�?
当判断需要创�?ADR 时，使用以下提示词：

```
请创�?ADR 记录以下决策�?
**模块**：{模块名，�?data-table}
**决策标题**：{简短标题，�?表格组件列宽系统选型"}
**背景**：{为什么需要做这个决策？}
**考虑过的方案**�?  - 方案 A：{方案名} - 优点/缺点
  - 方案 B：{方案名}（采用）- 优点/缺点
**选择理由**：{为什么�?B 不�?A？}
**影响**：{对后续开发有什么影响？}
**关联文件**：{受影响的关键文件}
```

---

## 四、ADR 示例

### 示例 1：表格组件采�?weight-based 动态列宽系�?
```markdown
# ADR-003: 表格组件采用 weight-based 动态列宽系�?
**日期**�?026-05-26
**状�?*：accepted
**模块**：data-table
**关联文件**�?- src/views/autoOrder/tabPages/ExecutionDetails/components/sub-table-columns.ts
- src/views/autoOrder/tabPages/InquiryList/inquiry-table-columns.ts
**任务 ID**�?0260526-1100-dataTable

## 背景

表格组件需要在不同容器宽度下自适应布局。固定像素宽度在窗口缩放时会出现横向滚动或留白�?
## 决策

采用 weight-based 动态权重系统分配列宽�?
## 考虑过的方案

### 方案 A：固定像素宽�?- 优点：实现简单，列宽精确可控
- 缺点：容器宽度变化时不自适应，用户体验差

### 方案 B：weight-based 动态权重（采用�?- 优点：支持不同容器宽度自适应，用户体验好
- 缺点：实现复杂，需要维护权重配�?
## 选择理由

项目中表格需要在不同分辨率、不同侧边栏展开状态下都能正常显示。固定宽度无法满足这个需求。weight-based 方案通过 `scaleColumnSizes` 函数动态计算每列宽度，能适应各种容器尺寸�?
## 影响

- 所有表格组件都需要定�?`columnWeights` 和使�?`scaleColumnSizes`
- 新增表格时必须同时配置权�?- 列设置持久化需要保存权重调整后的�?
## 相关 ADR

- �?```

### 示例 2：TanStack Table �?columns 配置必须使用 getter 模式

```markdown
# ADR-004: TanStack Table �?columns 配置必须使用 getter 模式

**日期**�?026-05-26
**状�?*：accepted
**模块**：data-table
**关联文件**：所有使�?useVueTable 的组�?**任务 ID**�?0260526-1100-dataTable

## 背景

使用 computed columns 时遇�?"columnDefs2.map is not a function" 错误。调查发�?TanStack Table 需要解�?ComputedRef 才能识别数组�?
## 决策

所有使�?computed columns 的表格必须使�?`get columns() { return columns.value }` getter 模式�?
## 考虑过的方案

### 方案 A：直接传 `columns`
- 优点：简单直�?- 缺点：TanStack Table 无法识别 ComputedRef，报 "columnDefs2.map is not a function"

### 方案 B：使�?getter + .value 解包（采用）
- 优点：正确工作，符合 Vue 响应式系�?- 缺点：语法稍复杂

## 选择理由

TanStack Table �?`columns` 选项期望一个普通数组。直接传 computed ref 会导致内部逻辑无法遍历。getter 模式在每次访问时解包 `.value`，返回纯数组�?
## 影响

- 所有使�?`useVueTable` �?columns �?computed 的组件都要改�?getter 模式
- 新增表格时必须遵循此模式
- 表格改造文档中必须提及此要�?
## 相关 ADR

- [ADR-003](./003-weight-based-column-sizing.md)
```

---

## 五、ADR 的生命周�?
| 状�?| 含义 |
|------|------|
| `accepted` | 当前有效的决�?|
| `superseded` | 已被新决策取代（标注取代它的 ADR 链接�?|
| `deprecated` | 已废弃（相关功能已删除） |

当一个决策被推翻时：
1. 将旧 ADR 状态改�?`superseded`
2. 在旧 ADR 底部添加：`�?[ADR-XXX](path) 取代`
3. 新建 ADR 记录新决策，引用�?ADR

---

## 六、ADR 索引

�?`.opencode/adr/README.md` 中维护一个索引：

```markdown
# 架构决策记录索引

## user-management
| 序号 | 标题 | 状�?| 日期 |
|------|------|------|------|
| 001 | Session Token 存储方式 | accepted | 2026-05-20 |

## data-table
| 序号 | 标题 | 状�?| 日期 |
|------|------|------|------|
| 001 | 虚拟滚动触发阈�?| accepted | 2026-05-15 |
| 002 | 排序筛选架构设�?| accepted | 2026-05-20 |
| 003 | weight-based 列宽系统 | accepted | 2026-05-26 |
| 004 | TanStack Table getter 模式 | accepted | 2026-05-26 |
```

---

## 七、与 workflow-scribe 的协�?
### 7.1 workflow-scribe 的职�?
workflow-scribe 在记录工作日志时�?1. 如果发现已创�?ADR，在"技术要�?中引�?ADR 编号
2. 如果发现应该创建 ADR 但未创建，提醒用�?
### 7.2 协作流程

```
任务完成
    �?判断是否需�?ADR�?    �?   �?�?创建 ADR �?更新索引
    �?             �?   �?←───────────�?    �?调用 workflow-scribe 记录工作日志
    �?在日志中引用 ADR 编号
    �?完成
```

### 7.3 检查清�?
在调�?workflow-scribe 之前，确认：
- [ ] 已判断是否需�?ADR
- [ ] 如果需要，已创�?ADR
- [ ] ADR 已保存到 `.opencode/adr/{模块名}/` 目录
- [ ] ADR 索引已更新（`.opencode/adr/README.md`�?- [ ] 准备好在 work-log 中引�?ADR 编号

---

## 八、如何使用已�?ADR

在开发新功能时：
1. 先检�?`.opencode/adr/{相关模块}/` 下是否有相关决策
2. 如果有，遵循已有决策，不要重新做选择
3. 如果已有决策不再适用，写�?ADR 取代它（不要直接删除�?
---

## 九、谁来写 ADR

- **�?Agent（aurora-dev�?*：在任务完成后判断是否需�?ADR，并创建
- **workflow-scribe**：在记录日志时引用已�?ADR
- **用户**：明确说明某个决策原因时，Agent 应主动提议记录为 ADR

---

## 十、ADR 创建检查清�?
在创�?ADR 前，自查�?- [ ] 这个决策是否符合"必须创建 ADR"的标准？
- [ ] 背景描述是否清楚（为什么需要做这个决策）？
- [ ] 是否至少对比�?2 个方案？
- [ ] 选择理由是否充分�?- [ ] 影响是否说明清楚�?- [ ] 关联文件是否列出�?- [ ] 索引是否已更新？

---

**记住：ADR 是写给未来的自己（和其他开发者）看的。好�?ADR 能让人在 30 秒内理解"为什么这样做"�?*
