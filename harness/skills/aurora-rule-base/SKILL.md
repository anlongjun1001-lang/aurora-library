---
name: aurora-rule-base
description: Aurora项目AI开发基础规则约束（Rule层）。定义AI在生成代码时绝对不能违反的红线、底线和强制规范。每次开发任务开始前必须自动加载并严格遵守。
trigger:
  - aurora-rule-base
  - 基础规则
  - 开发红线
  - rule
---

# Aurora Rule Base - AI开发基础规则约束

## 核心理念

Rule不是帮助AI"变聪明"，而是帮助AI**少犯低级错误**。Rule是软约束，但以下规则属于**绝对红线**，违反任何一条都视为不合格产出。

## 一、绝对红线（Hard Rules）

### 1.1 技术栈红线

- **禁止**引入Vue 2风格的Options API，必须使用Composition API + `<script setup>`
- **禁止**使用`any`类型（极少数确实无法推断的情况除外，必须注释说明原因）
- **禁止**引入项目未使用的UI库（如Element Plus、Ant Design Vue等）
- **禁止**使用`var`，统一使用`const`/`let`
- **禁止**在`<template>`中写复杂逻辑，必须提取为computed或方法
- **禁止**使用未声明的变量或导入
- **禁止**提交`console.log`、`debugger`、注释掉的代码

### 1.2 代码质量红线

- **必须**为所有函数参数和返回值添加类型标注（简单推断除外）
- **必须**处理所有Promise的reject情况，不得有空的catch块
- **必须**在使用`reactive`对象时保持响应性，不得直接解构
- **禁止**在computed中写副作用
- **禁止**创建不必要的watch，优先使用computed

### 1.3 安全红线

- **禁止**在代码中硬编码密钥、token、密码等敏感信息
- **禁止**将敏感信息输出到console或日志
- **禁止**使用`eval()`或动态执行不可信代码
- **禁止**在URL中拼接用户输入而不做校验

### 1.4 文件组织红线

- **必须**按项目约定的目录结构放置文件
- **必须**使用约定的命名规范（PascalCase组件、camelCase composable等）
- **禁止**在页面目录中随意创建未约定的文件

### 1.5 资源库使用红线（强制）

**核心原则**：开发中使用的所有资源必须从资源库中获取，禁止私自引入外部资源或随意创建新资源。

**强制动作**：在代码中使用任何资源（图标、颜色、组件等）之前，**必须先读取** `.opencode/library/RESOURCE-INDEX.md`，确认资源库中已有该资源或等效资源。禁止在未读取索引的情况下擅自决定使用什么资源。

#### 1.5.1 图标资源

**图标分为两种类型，使用方式不同：**

| 类型 | 特征 | 使用方式 | 示例 |
|------|------|---------|------|
| **纯色图标** | 单色、可通过 CSS 控制颜色 | FontIcon 写法：`<i class="iconfont icon-xxx">` | 常规操作图标 |
| **多色图标** | 多色、固定色彩 | Img 标签：`<img src="/icons/xxx.svg">` | 复杂场景图标 |

**通用规则**：
- **必须使用** `src/assets/icons/svg/` 目录下的已有图标
- **禁止**引入外部图标库（如 FontAwesome、Material Icons 等）
- **禁止**在组件中直接硬编码 SVG path

**如需新图标**：
1. 先确认资源库中是否已存在（查询 `/library/icons`）
2. 明确图标类型（纯色 / 多色）
3. 如不存在，向用户申请确认
4. 获得批准后，同步添加到 `src/assets/icons/svg/` 和 `/library/icons` 页面

#### 1.5.2 图片资源

- **必须使用** `src/assets/images/` 或 `public/` 目录下的已有图片
- **禁止**引入外部图片链接（CDN、第三方图床等）
- **禁止**在代码中硬编码 base64 图片（完全禁止，无例外）
- 如需新图片，必须：
  1. 先确认资源库中是否已存在（查询 `/library/images`）
  2. 如不存在，向用户申请确认
  3. 获得批准后，同步添加到 `src/assets/images/` 和 `/library/images` 页面

#### 1.5.3 颜色资源

- **必须使用**项目定义的颜色变量或 DaisyUI 语义色
- **禁止**硬编码十六进制颜色值（如 `#FF0000`）
- **禁止**引入新的 CSS 变量或主题色（除非获得用户批准）
- 查看可用颜色：`/library/colors`
- 如需新颜色，必须：
  1. 先确认资源库中是否已有相近颜色
  2. 如确需新增，向用户申请确认
  3. 获得批准后，同步更新到 `src/styles/` 和 `/library/colors` 页面

#### 1.5.4 组件资源

- **必须使用**项目已有的组件（Aurora UI、Aurora Plus）
- **禁止**引入外部 UI 库（如 Element Plus、Ant Design Vue、Vuetify 等）
- **禁止**在业务代码中重复实现已有组件的功能
- 查看可用组件：`/library/components`
- 如需新组件，必须：
  1. 先确认资源库中是否已有类似组件
  2. 如确需新增，向用户申请确认
  3. 获得批准后，按组件规范开发并同步到 `/library/components` 页面

#### 1.5.5 违规后果

- 私自引入外部资源 → **立即回滚**，替换为资源库中的等价资源
- 未同步到资源库的资源 → **暂停任务**，先补充资源库文档
- 多次违规 → **记录到项目知识库**，作为后续审查重点

<!-- [TDD规范已暂停使用] 以下内容整段注释，保留历史记录供后续参考

### 1.6 TDD红线（测试驱动开发）

**核心原则**：核心代码必须先写测试，后写实现。违反此红线视为不合格产出，由 `aurora-reviewer` 拒绝合并。

#### 1.5.1 强制 TDD 范围（必须先红后绿）

以下代码类型**必须**遵循 TDD 红-绿-重构循环，先编写失败的测试，再编写实现：

| 代码类型 | 路径示例 | 强制理由 |
|---------|---------|---------|
| **工具函数（utils）** | `src/utils/**/*.ts` | 纯函数，输入输出明确，TDD 成本极低收益极高 |
| **Service 层方法** | `src/**/service.ts` | API 契约必须先定义，先测后实现可避免接口变形 |
| **Composable 公开 API** | `src/composables/**/*.ts` | 跨页面复用，破坏性变更影响面大 |
| **Pinia Store actions** | `src/stores/**/*.ts` | 全局状态变更，必须保证幂等性和异常处理 |
| **aurora-plus 组件** | `src/components/aurora-plus/**` | 基础组件库，被多处依赖，回归风险高 |
| **表单验证规则（Yup schema）** | `src/**/validation.ts` | 业务规则必须可验证，规则变更必须有测试保护 |
| **Bug 修复** | 任意路径的 bug fix | 必须先写一个**失败测试复现 bug**，再修复 |

#### 1.5.2 推荐 TDD 范围（建议先红后绿）

以下代码类型**推荐**使用 TDD，但允许实现优先（如交互复杂、视觉为主）：

- **业务组件**：`src/components/business/**`、`src/views/**/components/**`
- **业务 composable**：仅在单一页面使用的 composable

#### 1.5.3 非强制范围

以下代码类型**不强制** TDD（但鼓励补充测试）：

- **页面组件**：`src/views/**/*.vue`（顶层页面，依赖较多，集成测试更适合）
- **路由配置、入口文件**：`src/router/**`、`src/main.ts`
- **类型定义文件**：`src/types/**/*.ts`（无运行时逻辑）

#### 1.5.4 TDD 执行红线

- **禁止**：核心代码（1.5.1 范围）提交时无对应测试文件
- **禁止**：测试文件的提交时间晚于实现文件的提交时间（git log 可追溯）
- **禁止**：测试用例与实现"同时编写"以伪造 TDD（必须有红状态证据）
- **禁止**：删除已有测试以"绕过"测试要求
- **禁止**：将断言改为 `expect(true).toBe(true)` 或类似空断言来"通过"测试
- **禁止**：Bug 修复时跳过"先写复现测试"步骤

#### 1.5.5 红状态证据

为了证明确实先写了失败测试，AI 在交付时**应当**提供以下任一证据（由 `aurora-reviewer` 抽查）：

- **方式 A**：执行截图或日志，显示测试在实现前是 FAIL 状态
- **方式 B**：分两个 commit 提交（先 commit 测试 → 再 commit 实现）
- **方式 C**：在 PR 描述或交付报告中明确说明红-绿-重构的执行过程

**抽查机制**：`aurora-reviewer` 不要求每次都提供，但可在审查时随机要求补充证据。无法提供合理证据时，视为违反 1.5.4 红线。

#### 1.5.6 违规后果

- `aurora-reviewer` 发现核心代码（1.5.1 范围）缺失测试 → **拒绝合并**
- `aurora-reviewer` 发现测试 commit 晚于实现 commit → **拒绝合并**
- `aurora-reviewer` 抽查红状态证据失败 → **要求补充证据或重做**

详细的 TDD 工作流和红状态证据规范，参见 `aurora-test-case-generator` skill 的 `references/09-tdd-workflow.md`。

-->

## 二、强制规范（Mandatory Standards）

### 2.1 Vue组件强制规范

```vue
<script setup lang="ts">
// 1. 导入（按类型分组）
import { ref, computed } from 'vue'
import type { PropType } from 'vue'

// 2. Props & Emits（类型化定义）
const props = defineProps<{
  modelValue: string
  disabled?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
  confirm: [data: ConfirmData]
}>()

// 3. 响应式状态
const loading = ref(false)
const data = ref<DataType[]>([])

// 4. Computed
const displayData = computed(() => {
  return data.value.filter(item => item.visible)
})

// 5. 方法
async function handleSubmit() {
  // 实现
}

// 6. 生命周期
onMounted(() => {
  // 实现
})
</script>
```

### 2.2 TypeScript强制规范

- 优先使用`interface`定义对象类型，`type`用于联合类型和工具类型
- 使用`as const`代替enum（除非已有enum约定）
- 泛型命名有意义：`TItem`优于`T`（单泛型参数时`T`可接受）
- 不使用非空断言`!`，除非有明确的前置校验

### 2.5 可读性红线（新增）

以下可读性要求属于**绝对红线**，违反视为不合格产出：

- **禁止伪注释**：禁止写与代码字面意思重复的注释（如 `// 设置值为 true`）
- **禁止隐藏数据出口**：状态修改必须通过明确动作入口，禁止在多处直接写 `xxx.value = ...`
- **导出 API 必须说明**：所有导出函数、public API、业务入口函数必须有 JSDoc 或等效说明
- **禁止无意义命名**：禁止用 `data`、`list`、`info`、`obj`、`temp`、`flag` 等无法说明用途的命名
- **禁止 as any / as never 泛滥**：类型断言必须有注释说明原因，禁止用断言绕过本可设计的类型
- **文件必须说明数据入口与出口**：业务/工具文件头部必须说明数据从哪里来、到哪里去

详细可读性规范见 `aurora-readability-harness` skill。

- 所有API请求必须通过`jsonRequest`封装
- 请求和响应类型必须在`service.ts`中定义
- URL必须使用环境变量拼接：`${API_BASE_PREFIX}/path`
- 错误处理必须在service层或composable层统一处理

### 2.4 样式强制规范

- 优先使用Tailwind CSS工具类
- 避免内联`style`，除非是动态计算值
- 颜色使用项目CSS变量或DaisyUI语义色（如`text-primary`）
- 响应式设计使用Tailwind断点前缀

## 三、验证清单（Checklist）

每次代码生成完成后，必须逐项确认：

- [ ] 没有使用`any`类型（除非有注释说明原因）
- [ ] 没有引入未使用的导入
- [ ] Props使用TypeScript类型定义
- [ ] 函数有明确的参数和返回类型
- [ ] 没有空的catch块
- [ ] 没有`console.log`或`debugger`
- [ ] 文件命名符合规范
- [ ] 异步操作有try-catch包裹
- [ ] 用户输入有非空/格式校验
- [ ] **图标、图片、颜色、组件均来自资源库，无外部引入**
- [ ] **如需新增资源，已获用户确认并同步到资源库**
<!-- [TDD规范已暂停使用] - [ ] **核心代码（1.6.1 范围）有对应测试文件，且测试先于实现编写** -->
<!-- [TDD规范已暂停使用] - [ ] **Bug 修复有失败测试复现 bug** -->
- [ ] **可读性红线通过**：无伪注释、无隐藏数据出口、导出 API 有说明、无无意义命名、无滥用类型断言、文件说明数据入口/出口

## 四、Scripts验证要求（硬门禁）

**核心理念**：Rule是软约束（AI可能忽略、绕过或"解释性执行"），Scripts是硬门禁（脚本判定通过才算完成）。

### 4.1 验证时机

每次代码修改完成后，交付前必须执行Scripts验证。

### 4.2 必须通过的验证（硬门禁）

| 验证类型 | 命令 | 通过标准 | 失败处理 |
|---------|------|---------|---------|
| **类型检查** | `npm run type-check` | 0个类型错误 | 修复类型错误，不得修改tsconfig.json放宽检查 |
| **代码规范** | `npm run lint` | 0个lint错误，0个警告 | 修复lint错误，不得使用eslint-disable注释 |
| **代码格式** | `npm run format:check` | 所有文件格式正确 | 运行`npm run format`自动修复 |
| **单元测试** | `npm run test` | 所有测试通过 | 修复失败用例或更新测试，不得删除测试 |

### 4.2.1 构建验证（建议执行，不作为硬门禁）

| 验证类型 | 命令 | 说明 |
|---------|------|------|
| **构建验证** | `npm run build` | 构建验证耗时较长，不作为每次代码变更的硬门禁。建议在以下场景执行：最终交付前、涉及构建配置变更时、添加新依赖后、长时间开发后（每天一次） |

- ✅ 通过标准：构建成功，生成 dist 目录
- ❌ 失败处理：修复构建错误后重新构建

### 4.3 基线对比机制

**目的**：防止AI将新引入的问题甩锅给"历史遗留问题"

**流程**：
```bash
# 开发前：记录基线
npm run type-check > baseline-before.log 2>&1
npm run lint > lint-before.log 2>&1

# 开发后：对比新增问题
npm run type-check > baseline-after.log 2>&1
npm run lint > lint-after.log 2>&1
diff baseline-before.log baseline-after.log
diff lint-before.log lint-after.log
```

**判定标准**：
- ✅ 允许：修复了历史问题，没有引入新问题
- ✅ 允许：没有新增错误/警告
- ❌ 拒绝：引入了新的类型错误
- ❌ 拒绝：引入了新的lint警告
- ❌ 拒绝：破坏了原有通过的测试

### 4.4 禁止行为

**绝对禁止**以下绕过验证的行为：
- ❌ 修改tsconfig.json放宽类型检查（如`"strict": false`）
- ❌ 修改.eslintrc.js放宽规则
- ❌ 使用`// @ts-ignore`或`// eslint-disable`注释
- ❌ 删除或跳过失败的测试
- ❌ 修改.prettierrc改变格式规则
- ❌ 修改vite.config.ts降低构建标准

**正确做法**：修改代码本身来满足验证标准，而不是修改验证标准来适应代码。

### 4.5 结果感知能力

Scripts层让AI从"我觉得做完了"转变为"脚本判定我通过了"：

| 传统方式（不可靠） | Scripts方式（可靠） |
|------------------|-------------------|
| AI："我已经修复了类型错误" | AI："type-check通过，0个错误" |
| AI："代码符合规范" | AI��"lint通过，0个警告" |
| AI："测试应该能通过" | AI："test通过，12/12用例通过" |
| AI："构建应该没问题" | AI："build成功，生成dist目录" |

## 五、Rule执行策略

1. **前置加载**：每次开发任务开始前，自动加载本Rule
2. **中途检查**：代码生成过程中，每完成一个模块后自检
3. **Scripts验证**：代码完成后，必须通过所有Scripts验证
4. **违规处理**：发现红线违规时，立即停止并修正，不得继续后续步骤

**重要**：Rule是软约束，Scripts是硬门禁。只有通过Scripts验证，才算真正完成任务。

## 六、Rule更新机制

- Rule的修改必须经过人工审核
- 新增Rule需要说明原因和适用场景
- Scripts验证标准不可为通过验证而降低
- 定期回顾Rule的有效性，移除不再适用的规则

---

**记住：Rule是软约束（告诉你"应该怎么做"），Scripts是硬门禁（验证"是否真的做到了"）。Rule不是为了限制创造力，而是为了减少重复性低级错误，让AI的产出更可靠、更一致。**
