# Aurora 项目记忆索引 (Memory Index)

**项目**: InvestAndTradeF / Aurora 自动执行交易系统  
**最后更新**: 2026-06-18  
**用途**: 每次开发任务开始前读取，防止重复犯错，保持上下文连续性

---

## 快速导航

| 分类 | 路径 | 说明 |
|------|------|------|
| 经验教训 | `./lessons-learned/` | 每次任务后的反思记录 |
| 用户偏好 | `./user-preferences.md` | 用户对 Agent 的行为偏好 |
| 项目知识 | `./project-knowledge.md` | 项目特定架构和约定 |
| 模式索引 | `./pattern-index.json` | 可复用实现模式索引 |
| 任务索引 | `../tasks/index.json` | 历史任务摘要索引 |
| 设计决策 | `./design-decisions/` | UI/UX 设计决策和约定 |

---

## 一、常见错误模式（Critical - 必须先读）

> 这些是 Agent 犯过的错误，**每次任务前必须回顾**，防止重复。

### ❌ 错误模式 1：跳过复杂度评估（**重复犯错 - 2026-05-28 再次被发现**）
**症状**: 收到需求后直接动手，不做五档评估。  
**后果**: 3 档任务未委托 aurora-plan-designer 生成计划，未调用代码审查；用户反复提醒，信任损耗。  
**触发条件**: 需求看起来"简单"时最容易犯；多轮对话中把新指令当作"续集"处理。  
**根本原因**: 没有形成条件反射；Stage 0 当作"内部步骤"而非"必须汇报的节点"；缺少向用户确认环节。  
**预防措施**:
- **【强制】** 收到任何指令 → 必须显式输出 Stage 0 评估结果，向用户汇报
- **【强制】** 即使判断为 1 档，也要明确说出来："本次任务评估为 1 档（Trivial），将委托 aurora-plan-designer 生成简要计划"
- **【强制】** 多轮对话中，每一轮新指令都必须重新执行 Stage 0
- **【检查】** 每次回复开头必须有"收到需求，开始 Stage 0: 任务触发判断"字样

### ❌ 错误模式 2：跳过计划生成 / 主 Agent 代替 plan-designer
**症状**: 主 Agent 自行生成计划，未委托 aurora-plan-designer；或 3 档及以上任务直接进入代码实现。  
**后果**: 计划质量不足 → 用户确认不充分 → 返工增加。  
**触发条件**: 对任务熟悉、过度自信时；认为"改动很小"不需要专门计划。  
**预防措施**:
- **所有计划工作必须委托 aurora-plan-designer（DeepSeek Pro）**
- 1-5 档全部需要计划（只是深度不同）
- 计划是"施工图纸"，没图纸不能开工
- 主 Agent 绝不替代 plan-designer 做计划生成
- **【例外】** 用户明确授权"本次跳过工作流"时，按 AGENTS.md 的"特殊授权例外"处理，但仍需记录授权并保留 Stage 5/6 验证。禁止跨指令沿用授权。即使获得授权，涉及共享组件/API 契约/状态管理/路由权限/新增依赖/Bug 修复/安全的改动仍必须走完整工作流。

### ❌ 错误模式 3：误恢复用户修改
**症状**: 看到未提交修改，以为是历史遗留，直接 checkout。  
**后果**: 用户工作被覆盖。  
**触发条件**: git status 中出现意外文件时。  
**预防措施**:
- 遇到未预期的文件修改 → **先询问用户**
- 话术："这个文件的修改是您做的吗？是否需要保留？"

### ❌ 错误模式 4：忽视 TodoWrite
**症状**: 步骤 ≥3 时未使用 TodoWrite 跟踪。  
**后果**: 进度不透明，容易遗漏步骤。  
**预防措施**:
- 任务可拆解为 3 步以上 → 自动触发 TodoWrite

### ❌ 错误模式 5：代码审查遗漏
**症状**: 3 档任务完成后直接交付，未调用 aurora-reviewer。  
**后果**: 缺少第二道质量把关。  
**预防措施**:
- 3 档检查清单中必须有"代码审查"项

### ❌ 错误模式 6：未经用户确认直接开工
**症状**: 计划生成后未经过用户确认，直接开始代码实现。  
**后果**: 用户预期与实现不一致，返工率高。  
**触发条件**: plan-designer 急于推进到编码阶段；或主 Agent 未等待 plan-designer 完成确认就进入编码。  
**预防措施**:
- **【强制】** aurora-plan-designer 生成计划后必须向用户提交方案并明确请求确认
- **【强制】** 只有用户说出"可以开始""按这个方案执行"等明确确认语句，才能进入 Stage 4
- **【强制】** 用户沉默、说"再看看"、提出新意见 → 都视为未确认，不得开工
- **【强制】** 计划文档末尾必须追加确认记录，作为已确认的证据

### ❌ 错误模式 7：共享组件改造不补测试基线
**症状**: 改造 `AuroraDataTable` 等共享基础组件的核心交互（分组表头、列拖拽/resize、行展开）时，计划阶段未纳入测试策略，交付时缺少单元测试 / TDD 红证据。  
**后果**: 问题只能依赖人工页面验证发现，返工次数多；后续继续改造同组件时缺乏回归基线，容易再次踩坑。  
**触发条件**: 用户催促先出效果、要求「先不用验证」；计划文档只关注功能实现和 UI 还原。  
**预防措施**:
- **【强制】** 任何共享组件核心交互改造，计划阶段必须列出测试策略与验收测试项
- **【强制】** 涉及拖拽、resize、表头/行展开等交互时，优先补充失败测试再修复实现
- **【强制】** 代码审查时必须检查是否有对应测试覆盖，缺少则作为 Major 遗留项记录

---

### ❌ 错误模式 8：覆盖已有工作日志
**症状**: 写入工作日志时直接使用 `Write` 工具，未检查文件是否已存在，导致覆盖当天已有记录。  
**后果**: 用户历史工作记录丢失，无法追溯。  
**触发条件**: `glob` 搜索结果误导（显示"No files found"）；急于写入而未先检查。  
**根本原因**: 过度依赖 `glob` 而不是 `Read` 读取目录；`Write` 工具无覆盖保护。  
**预防措施**:
- **【强制】** 写入工作日志前，必须先用 `Read` 读取 `work-logs/YYYY-MM-DD.md` 检查是否存在
- **【强制】** 文件已存在 → 使用 `Edit` 追加；文件不存在 → 使用 `Write` 创建
- **【强制】** 写入后立即用 `Read` 验证内容完整性
- **【禁止】** 未经检查直接使用 `Write` 写入可能存在的内容

---

## 二、经验教训索引

| 日期 | 任务 | 关键教训 | 详情文件 |
|------|------|---------|---------|
| 2026-05-28 | 执行人/下达人筛选项接口统一改造 | 3 档任务未委托 plan-designer、未调用代码审查、第二轮需求未评估档位 | [详情](./lessons-learned/2026-05-28-executor-filter-retrospective.md) |
| 2026-05-28 | （通用反思）用户质问为什么总是忘记评估 | **重复性错误**：五档评估不是"可选步骤"，是强制 Stage 0；必须显式输出并向用户汇报 | [详情](./lessons-learned/2026-05-28-complexity-assessment-retrospective.md) |
| 2026-05-28 | 委托状态筛选项添加"未开始" | **新错误**：写入工作日志时未检查文件是否存在，直接覆盖当天已有记录；用户对 Agent 可靠性产生质疑 | [详情](./lessons-learned/2026-05-28-overwrite-work-log-retrospective.md) |
| 2026-06-02 | 修改数据源悬浮提示内容 | **重复性错误**：1 档任务未主动落档需求/计划文档，被用户质问后才补做；对"任何档位都必须落档"执行不到位 | [详情](./lessons-learned/2026-06-02-tooltip-text-update-retrospective.md) |
| 2026-06-02 | 接入 DeepSeek 模型替换 MinMax | **成功经验**：多轮讨论确认方案、主动考虑成本分层、3 个配置文件同步更新保持一致性 | [详情](./lessons-learned/2026-06-02-deepseek-model-migration-retrospective.md) |
| 2026-06-02 | 风控拦截弹窗拖拽支持 | **新错误**：改造型任务只改底层组件，未同步更新调用方；新增 prop 后未给调用方加 `:draggable="true"`，导致功能不生效 | [详情](./lessons-learned/2026-06-02-draggable-modal-retrospective.md) |
| 2026-06-03 | 授权面板布局调整 | **成功经验**：1 档简单任务完整执行 Harness 工作流，主动澄清需求边界，Scripts 验证确保无意外问题 | [详情](./lessons-learned/2026-06-03-auth-panel-layout-retrospective.md) |
| 2026-06-15 | 意向视图-精确询价（共享表格改造） | **新教训**：共享表格核心交互（分组表头、resize、行展开）改造缺少测试基线，导致多次返工；后续改造 AuroraDataTable 必须先补测试/TDD 红证据 | [详情](./lessons-learned/2026-06-15-intention-table-interaction-testing-debt.md) |
| 2026-06-16 | 代码可读性规范落地与示例改造 | **新教训**：`yarn format` 会触发全局历史格式变更，规范类任务应先评估影响；直接状态访问的迁移应加 TODO 标记 | [详情](./lessons-learned/2026-06-16-readability-harness-retrospective.md) |
| 2026-06-17 | worker 接入 EDA 架构 | **新教训**：新 EDA raw PB / Envelope 协议必须确认后才收口；旧链路不要混入新链路；用户验收后再标完成 | [详情](./lessons-learned/2026-06-17-eda-worker-retrospective.md) |
| 2026-06-17 | API 架构规范化 | **新教训**：4 档改造型任务必须坚持 TDD 证据；API/EDA 职责边界必须显式确认；用户确认前不得编码；先落档书面计划再实施 | [详情](./lessons-learned/2026-06-17-api-architecture-retrospective.md) |
| 2026-06-18 | 现券意向台账接口Mock | 新教训：通用 mock helper 不应绑定业务域命名；skeleton 文档避免写入具体协议名；参数校验边界矩阵需前置到自检；新建 Node 子项目应计划阶段明确 ESM/CJS | [详情](./lessons-learned/2026-06-18-product-intent-mock-retrospective.md) |
| 2026-06-18 | AuroraDataTable resize handle 消失 | 新教训：共享组件的"交互入口显隐"与"交互边界限制"应职责分离；把动态可压缩空间作为 handle 显隐条件会导致交互锁死；应优先补单元测试锁定边界行为 | [详情](./lessons-learned/2026-06-18-aurora-data-table-resize-handle-retrospective.md) |

---

## 三、用户偏好（User Preferences）

### 3.1 沟通偏好
- **语言**: 全程中文思考、中文回答，技术术语保留英文
- **主动确认**: 遇到模糊需求、多种理解方式、不确定目录位置时，**必须先问用户**
- **不自作主张**: 不自行修改用户已改的文件，不擅自扩大改动范围

### 3.2 流程偏好
- **严格按流程**: 用户要求严格执行 Harness 工作流，不允许跳过阶段
- **计划先行**: **1-5 档所有任务都需要计划**（1 档简单计划，2-5 档委托 aurora-plan-designer 生成计划并落档）
- **计划确认**: **所有计划文档必须经过用户确认后才能执行**，包括 1 档的简单计划
  - 第一步：Agent 提出初步方案
  - 第二步：与用户反复讨论，澄清细节、调整方案、补充边界情况
  - 第三步：用户明确同意（"可以开始" / "按这个方案执行"）后，才能进入代码实现
  - **禁止未经用户确认直接开始编码**
- **计划调整**: 执行中发现问题或用户提出调整命令时，必须在计划文档中追加"执行调整记录"，重新确认后才能继续
- **详细描述**: 计划文档中尽可能详细描述需求是如何完成的，包含完整的技术决策过程
- **反思闭环**: 任务完成后必须进行反思，记录到 `.opencode/memory/`
- **反思执行**: **反思后的问题坚决不能重复犯**，同类型错误再次出现视为严重问题

### 3.3 代码偏好
- **技术栈**: Vue 3.5 + TypeScript 5.9 + Vite 7 + Tailwind CSS 4
- **API 风格**: 所有请求通过 `jsonRequest` 封装
- **Mock 数据**: 统一放在 `.example/node-utils/json-http-mock/` 目录

---

## 四、项目特定知识

### 4.1 模块结构
```
src/views/autoOrder/                          # 自动执行模块
├── service.ts                                # 全局 service（对手方、用户筛选项等）
├── tabPages/
│   ├── ExecutionDetails/                     # 执行明细
│   │   ├── components/
│   │   │   ├── table-columns.ts              # 主表格列定义
│   │   │   └── DialogueQuoteList/            # 对话报价清单
│   │   │       └── dialogue-quote-columns.ts
│   ├── InquiryList/                          # 询价列表
│   │   └── components/table-columns.ts
```

### 4.2 用户筛选项接口约定
- **统一接口**: `POST /aurora-auto-exec/orderDetail/user/list`
- **参数**: `{ scene: string, type: number }`
- **scene 取值**: `EXEC_DETAIL` | `DIALOGUE_INFO_LIST` | `QUOTE_INFO_LIST`
- **type 取值**: `0` = 执行人, `1` = 下达人/提交人

### 4.3 Mock 数据位置
- 文件: `.example/node-utils/json-http-mock/mocks/aurora-auto-exec.js`
- 格式: `"METHOD /path": success({ data })`

---

## 五、架构决策索引

| 决策 | 时间 | 说明 | ADR 文件 |
|------|------|------|---------|
| 代码可读性规范采用独立 Skill 分层承载 | 2026-06-16 | 新增 `aurora-readability-harness` Skill，Rule / Workflow / Dev Guide 按职责引用 | [.opencode/adr/harness/001-readability-skill-layering.md](../adr/harness/001-readability-skill-layering.md) |

---

## 六、使用指南

### 对新 Agent（或重置上下文后）
1. **先读本文件**（MEMORY.md）→ 了解项目概况和常见错误
2. **如果有相关经验教训** → 读取对应的详情文件
3. **然后开始 Stage 0**（任务触发判断）

### 每次任务开始时
1. **回顾"常见错误模式"** → 提醒自己不要重复犯错
2. **检索相关历史任务** → 读取 `../tasks/index.json`，查找相似任务
3. **检索可复用模式** → 读取 `./pattern-index.json`，查找适用模式
4. **查阅设计决策** → 读取 `./design-decisions/`，确保 UI/UX 一致性
5. **检查是否有相关的历史经验教训** → 吸取经验
6. **确认用户偏好** → 按用户要求的风格执行

### 历史上下文检索方法

**方式 1：关键词匹配**
```bash
# 在 tasks/index.json 中搜索关键词
grep -i "websocket" .opencode/tasks/index.json
```

**方式 2：领域匹配**
```bash
# 查找同一领域的历史任务
grep -A5 '"domain"' .opencode/tasks/index.json | grep "market"
```

**方式 3：模式匹配**
```bash
# 在 pattern-index.json 中查找适用模式
grep -B2 -A10 "websocket-table" .opencode/memory/pattern-index.json
```

**检索结果使用**：
- 发现相似任务 → 参考其实现方式，避免重复踩坑
- 发现适用模式 → 在计划中引用，确保一致性
- 发现相关决策 → 遵循已沉淀的设计决策

### 任务完成后
1. **执行 Stage 9: 反思与沉淀**
2. **更新本文件**（添加新的经验教训索引）
3. **写入新的反思详情文件**到 `./lessons-learned/`

---

## 七、维护责任

- **更新者**: Aurora Dev Agent（每次任务后）
- **审核者**: 用户（可要求调整或补充）
- **存储位置**: `.opencode/memory/`（项目本地，可被 git 跟踪）
