# Aurora Harness Engineering 体系说明

## 概述

本目录包含Aurora项目的 **Harness Engineering** 规范体系，通过分层约束AI行为，提高AI代码生成的效率、准确率和一致性。

## Harness 层次结构

```
┌──────────────────────────────────────────────────────┐
│                   Rule 层（红线）                      │
│                  aurora-rule-base                     │
│            绝对不能违反的基础规则约束                    │
└──────────────────────────────────────────────────────┘
                          ↓
┌──────────────────────────────────────────────────────┐
│                 Workflow 层（流程）                    │
│                aurora-workflow-dev                    │
│            从需求到交付的标准开发流程                    │
└──────────────────────────────────────────────────────┘
                          ↓
┌──────────────────────────────────────────────────────┐
│              需求分析层（开发前必经）                    │
│  ┌──────────────────────┐ ┌──────────────────────┐   │
│  │ aurora-requirement-  │ │ aurora-image-        │   │
│  │ session              │ │ analysis             │   │
│  │ （会话记录）           │ │ （图片分析，可选）     │   │
│  └──────────────────────┘ └──────────────────────┘   │
│       由 aurora-requirement-analyst Agent 调用         │
└──────────────────────────────────────────────────────┘
                          ↓
┌──────────────────────────────────────────────────────┐
│             Agent 协作层（任务传递）                    │
│              aurora-task-protocol                     │
│       Agent 间结构化任务卡片，防止信息丢失变形           │
└──────────────────────────────────────────────────────┘
                          ↓
┌──────────────────────────────────────────────────────┐
│                Skill 层（领域技能）                    │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐    │
│  │component│ │  api    │ │ table   │ │  form   │    │
│  │-harness │ │-harness │ │-harness │ │-harness │    │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘    │
│  ┌─────────┐ ┌─────────────┐ ┌─────────────────┐    │
│  │  req    │ │sortfilter-  │ │ ws-http-table   │    │
│  │         │ │header       │ │                 │    │
│  └─────────┘ └─────────────┘ └─────────────────┘    │
│  ┌──────────────────┐ ┌──────────────────────────┐  │
│  │ refactor-harness │ │ test-case-generator      │  │
│  │ （改造专项）       │ │ （测试生成）              │  │
│  └──────────────────┘ └──────────────────────────┘  │
│             各领域标准操作手册                          │
└──────────────────────────────────────────────────────┘
                          ↓
┌──────────────────────────────────────────────────────┐
│                Scripts 层（硬门禁）                    │
│              验证脚本 + 基线对比                       │
│         编译、测试、规范检查的统一收口                   │
└──────────────────────────────────────────────────────┘
                          ↓
┌──────────────────────────────────────────────────────┐
│              沉淀层（贯穿全流程）                       │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐  │
│  │ work-log     │ │ aurora-adr   │ │ aurora-dev-  │  │
│  │ （日志）      │ │ （决策记录）  │ │ guide（基础） │  │
│  └──────────────┘ └──────────────┘ └──────────────┘  │
└──────────────────────────────────────────────────────┘
```

## 规范加载顺序

### 1. Rule层（必须首先加载）

**文件**：`aurora-rule-base/SKILL.md`

**作用**：定义AI生成代码时的绝对红线，包括：
- 技术栈红线（禁止Options API、禁止any类型等）
- 代码质量红线（必须类型标注、必须错误处理等）
- 安全红线（禁止硬编码密钥等）
- 文件组织红线（目录结构、命名规范等）

**加载时机**：每次开发任务开始前

### 2. Workflow层（第二步加载）

**文件**：`aurora-workflow-dev/SKILL.md`

**作用**：定义从需求理解到代码交付的完整流程：
- Stage 1: 需求理解
- Stage 2: 方案设计
- Stage 3: 代码生成
- Stage 4: 自检修正
- Stage 5: 验证确认
- Stage 6: 交付

**加载时机**：Rule加载后，根据任务类型选择Skill前

### 3. Skill层（根据任务类型加载）

| Skill 名称 | 适用场景 | 核心内容 |
|-----------|----------|----------|
| `aurora-requirement-session` | **任何开发前** | 实时增量记录需求沟通过程，防止上下文丢失 |
| `aurora-image-analysis` | 用户提供图片时 | 设计稿/原型图/截图/流程图分析 |
| `aurora-task-protocol` | 主 Agent 分派任务时 | Agent 间结构化任务卡片协议 |
| `aurora-component-harness` | 开发 Vue 组件 | 组件模板、Props/Emit规范、常见反模式 |
| `aurora-api-harness` | 开发 API 接口 | service.ts模板、类型定义、错误处理、Mock规范 |
| `aurora-table-harness` | 开发表格 | TanStack Table配置、排序筛选、分页、性能优化 |
| `aurora-form-harness` | 开发表单 | VeeValidate+Yup配置、验证规则、表单场景 |
| `aurora-req` | 接口生成 | Java→TypeScript转换、API方法生成、Mock数据生成 |
| `aurora-sortfilter-header` | 排序筛选表头 | SortFilterHeaderCell使用、筛选类型、双向同步 |
| `aurora-ws-http-table` | WebSocket表格 | WebSocket+HTTP混合、哨兵行分页、增量更新 |
| `aurora-refactor-harness` | **改造/重构现有功能** | 影响范围分析、依赖链追踪、渐进替换策略 |
| `aurora-test-case-generator` | 生成测试用例 | Vitest测试模板、Mock规范、边界情况 |
| `aurora-adr` | 产生重要技术决策时 | 架构决策记录（ADR）模板与组织方式 |
| `work-log` | 工作日志 | 工作记录、日报、周报生成 |

**加载时机**：Workflow加载后，根据具体任务选择

### 4. Scripts层（硬门禁）

**作用**：通过可执行脚本进行硬性验证，确保AI产出符合工程标准

**核心理念**：Rule是软约束（AI可能忽略、绕过或"解释性执行"），Scripts是硬门禁（脚本判定通过才算完成）

#### 4.1 验证脚本体系

| 验证类型 | 脚本命令 | 检查内容 | 失败处理 |
|---------|---------|---------|---------|
| **类型检查** | `npm run type-check` | TypeScript类型错误 | 必须修复所有类型错误 |
| **代码规范** | `npm run lint` | ESLint规则违反 | 必须修复所有lint错误 |
| **代码格式** | `npm run format:check` | Prettier格式问题 | 运行`npm run format`自动修复 |
| **单元测试** | `npm run test` | 测试用例通过率 | 修复失败用例或更新测试 |

> **构建验证**（`npm run build`）：耗时较长，不作为每次代码变更的硬门禁。建议在以下场景执行：最终交付前、涉及构建配置变更时、添加新依赖后、长时间开发后（每天一次）。

#### 4.2 基线对比机制

**目的**：防止AI将新引入的问题甩锅给"历史遗留问题"

**流程**：

```bash
# 1. 开发前：记录基线
npm run type-check > baseline-before.log 2>&1
npm run lint > lint-before.log 2>&1

# 2. 开发中：AI进行代码修改

# 3. 开发后：对比新增问题
npm run type-check > baseline-after.log 2>&1
npm run lint > lint-after.log 2>&1

# 4. 对比分析
diff baseline-before.log baseline-after.log  # 只关注新增错误
diff lint-before.log lint-after.log          # 只关注新增警告
```

**判定标准**：
- ✅ 允许：修复了历史问题，没有引入新问题
- ✅ 允许：没有新增错误/警告
- ❌ 拒绝：引入了新的类型错误
- ❌ 拒绝：引入了新的lint警告
- ❌ 拒绝：破坏了原有通过的测试

#### 4.3 完整验证流程

AI完成代码修改后，必须执行以下验证流程（硬门禁）：

```bash
# Step 1: 类型检查
npm run type-check
# 如果失败 → 修复类型错误 → 重新检查

# Step 2: 代码规范检查
npm run lint
# 如果失败 → 修复lint错误 → 重新检查

# Step 3: 代码格式检查
npm run format:check
# 如果失败 → 运行 npm run format → 重新检查

# Step 4: 单元测试
npm run test
# 如果失败 → 修复测试或更新测试 → 重新测试
```

**以上步骤全部通过后，才能认为任务完成。**

> **构建验证**（`npm run build`）：耗时较长，不作为每次代码变更的硬门禁。建议在以下场景执行：最终交付前、涉及构建配置变更时、添加新依赖后、长时间开发后（每天一次）。

#### 4.4 结果感知能力

Scripts层的核心价值是让AI从"我觉得做完了"转变为"脚本判定我通过了"：

| 传统方式 | Scripts方式 |
|---------|------------|
| AI："我已经修复了类型错误" | AI："type-check通过，0个错误" |
| AI："代码符合规范" | AI："lint通过，0个警告" |
| AI："测试应该能通过" | AI："test通过，12/12用例通过" |
| AI："构建应该没问题" | AI："build成功，生成dist目录" |

#### 4.5 Scripts层的加载时机

**时机**：每次代码修改完成后，交付前

**强制性**：
- Rule层可以在理解的基础上适当简化
- Workflow层可以根据任务复杂度调整
- **Scripts层不可跳过**，必须全部通过

#### 4.6 常见反模式

❌ **错误做法1**：只运行部分验证
```bash
# 只检查类型，跳过lint和test
npm run type-check
# ❌ 不完整的验证
```

❌ **错误做法2**：忽略警告
```bash
npm run lint
# 输出：⚠ 3 warnings
# AI："只是警告，不影响功能"
# ❌ 警告也必须修复
```

❌ **错误做法3**：修改验证标准
```bash
# AI修改了.eslintrc.js，放宽了规则
# ❌ 不允许为了通过验证而降低标准
```

✅ **正确做法**：
```bash
# 1. 完整执行硬门禁验证（不含 build）
npm run type-check && npm run lint && npm run format:check && npm run test

# 2. 如果失败，修复代码而不是修改规则
# 3. 重新验证直到全部通过
# 4. 报告验证结果
# 5. 最终交付前执行构建验证（建议）
# npm run build
```

#### 4.7 验证脚本配置

确保项目的`package.json`中包含以下脚本：

```json
{
  "scripts": {
    "type-check": "vue-tsc --noEmit",
    "lint": "eslint . --ext .vue,.js,.jsx,.cjs,.mjs,.ts,.tsx,.cts,.mts --ignore-path .gitignore",
    "format": "prettier --write src/",
    "format:check": "prettier --check src/",
    "test": "vitest run",
    "test:watch": "vitest",
    "build": "vite build"
  }
}
```

### 5. 基础规范（始终加载）

**文件**：`aurora-dev-guide/SKILL.md`

**作用**：项目基础开发规范，包括：
- 沟通与协作原则
- 技术栈约定
- 代码风格规范
- 组件设计原则
- 样式规范
- 性能意识
- 错误处理

**加载时机**：最后加载，作为补充

## 完整加载示例

> **重要**：所有开发场景的第 0 步都是「先调用 `aurora-requirement-analyst` 进行需求分析」。需求未澄清前，禁止进入开发场景。

### 场景 0：需求分析（任何开发前必做）

```typescript
// === aurora-requirement-analyst Agent 内部 ===
skill({ name: "aurora-rule-base" })             // 1. 红线规则
skill({ name: "aurora-dev-guide" })             // 2. 基础规范
skill({ name: "aurora-requirement-session" })   // 3. 会话记录（强制）
skill({ name: "aurora-image-analysis" })        // 4. 图片分析（如有图片）
// 输出：《需求分析报告》给主 Agent
```

### 场景 1：开发表格组件（新建）

```typescript
// === 主 Agent ===
skill({ name: "aurora-rule-base" })           // 1. 红线规则
skill({ name: "aurora-workflow-dev" })         // 2. 工作流程
skill({ name: "aurora-dev-guide" })            // 3. 基础规范
// 4. 调用 aurora-requirement-analyst（场景 0）
skill({ name: "aurora-task-protocol" })        // 5. 任务卡片协议

// === aurora-table-dev Specialist ===
skill({ name: "aurora-table-harness" })        // 6. 表格开发规范
skill({ name: "aurora-sortfilter-header" })    // 7. 排序筛选（可选）
// 8. 代码完成后执行 Scripts 验证
```

### 场景 2：开发表单组件（新建）

```typescript
skill({ name: "aurora-rule-base" })
skill({ name: "aurora-workflow-dev" })
skill({ name: "aurora-dev-guide" })
// 调用 aurora-requirement-analyst（场景 0）
skill({ name: "aurora-task-protocol" })
skill({ name: "aurora-form-harness" })
// 执行 Scripts 验证
```

### 场景 3：开发 API 接口（新建）

```typescript
skill({ name: "aurora-rule-base" })
skill({ name: "aurora-workflow-dev" })
skill({ name: "aurora-dev-guide" })
// 调用 aurora-requirement-analyst（场景 0）
skill({ name: "aurora-task-protocol" })
skill({ name: "aurora-api-harness" })
skill({ name: "aurora-req" })                  // 如有 Java 接口需要转换
// 执行 Scripts 验证
```

### 场景 4：改造/重构现有功能

```typescript
skill({ name: "aurora-rule-base" })
skill({ name: "aurora-workflow-dev" })
skill({ name: "aurora-dev-guide" })
// 调用 aurora-requirement-analyst（场景 0）
skill({ name: "aurora-refactor-harness" })     // 改造专项：影响范围分析
skill({ name: "aurora-task-protocol" })
skill({ name: "aurora-{对应领域}-harness" })   // 如 table/form/api
// 执行 Scripts 验证 + 回归验证
```

### 场景 5：产生重要技术决策时

```typescript
// 在场景 1-4 任一环节，如果做了重要技术选型，额外加载：
skill({ name: "aurora-adr" })                  // 沉淀决策记录到 docs/adr/
```

## 规范执行检查清单

每次开发任务完成后，确认以下事项：

- [ ] 是否按顺序加载了所有需要的Skill？
- [ ] 是否遵守了`aurora-rule-base`中的所有红线？
- [ ] 是否按照`aurora-workflow-dev`的流程执行？
- [ ] 生成的代码是否符合对应Skill的规范？
- [ ] **是否通过了Scripts层的所有验证？**
  - [ ] `npm run type-check` 通过（0个类型错误）
  - [ ] `npm run lint` 通过（0个lint错误）
  - [ ] `npm run format:check` 通过（格式正确）
  - [ ] `npm run test` 通过（所有测试用例通过）
  - [ ] `npm run build` 通过（构建成功）
- [ ] 是否进行了基线对比（没有引入新的错误/警告）？
- [ ] 代码风格是否与项目已有代码一致？

## 规范更新机制

1. **Rule层**：需要严格审核，影响全局
2. **Workflow层**：需要团队讨论确认
3. **Skill层**：各域负责人维护，定期回顾
4. **Scripts层**：随工程标准升级同步更新，不可为通过验证而降低标准
5. **基础规范**：随技术栈升级同步更新

## 使用建议

1. **新手AI**：严格按照加载顺序，完整执行所有Stage，**必须通过Scripts验证**
2. **熟练AI**：可以在理解的基础上适当简化，但Rule红线不可触碰，**Scripts验证不可跳过**
3. **复杂任务**：拆分为多个子任务，每个子任务独立加载规范，**每个子任务完成后都要验证**
4. **问题反馈**：发现规范不合理或缺失，及时记录并反馈

**核心原则**：Rule是软约束（可能被忽略），Scripts是硬门禁（必须通过）

## 文档索引

| 文档 | 路径 | 说明 |
|------|------|------|
| 基础规则 | `aurora-rule-base/SKILL.md` | AI开发红线约束 |
| 开发流程 | `aurora-workflow-dev/SKILL.md` | 标准开发工作流 |
| 基础规范 | `aurora-dev-guide/SKILL.md` | 项目基础规范 |
| **需求会话记录** | `aurora-requirement-session/SKILL.md` | 需求沟通过程实时记录 |
| **图片分析** | `aurora-image-analysis/SKILL.md` | 设计稿/截图/流程图分析 |
| **任务卡片协议** | `aurora-task-protocol/SKILL.md` | Agent 间结构化任务传递 |
| **改造专项** | `aurora-refactor-harness/SKILL.md` | 改造型任务影响分析与回归 |
| **决策记录** | `aurora-adr/SKILL.md` | 架构决策记录（ADR）规范 |
| 组件开发 | `aurora-component-harness/SKILL.md` | Vue组件开发规范 |
| API开发 | `aurora-api-harness/SKILL.md` | 接口对接规范 |
| 表格开发 | `aurora-table-harness/SKILL.md` | 表格组件规范 |
| 表单开发 | `aurora-form-harness/SKILL.md` | 表单组件规范 |
| 接口生成 | `aurora-req/SKILL.md` | Java→TS接口转换 |
| 排序筛选 | `aurora-sortfilter-header/SKILL.md` | SortFilterHeader规范 |
| WebSocket表格 | `aurora-ws-http-table/SKILL.md` | WebSocket+HTTP表格 |
| 测试用例 | `aurora-test-case-generator/SKILL.md` | 单元测试规范 |
| 工作日志 | `work-log/SKILL.md` | 日志记录规范 |
| 工作日志记录员 | `work-log-scribe/SKILL.md` | 日志生成 Agent 规范 |

---

**核心理念：Harness不是限制创造力，而是通过规范减少低级错误，让AI的产出更可靠、更一致、更高效。Scripts层确保"脚本判定通过"而不是"AI觉得完成"。**
