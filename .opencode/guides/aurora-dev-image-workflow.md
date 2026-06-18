# Aurora 含图片需求工作流（完整版）

## 一、Stage 0 增强：图片检测与多图片场景判断

### 1.1 检测触发条件（最先执行）

主 Agent 收到用户消息后，**第一步执行图片检测**：

```
收到用户消息
  ↓
【图片检测】（最先执行，在读取 MEMORY.md 之前或同时）
  Step 1: 检查消息中是否包含图片附件
    - 有图片 → 标记 has_image = true，统计数量
    - 无图片 → 标记 has_image = false
  Step 2: 检查文字描述中的图片关键词
    - 关键词列表：["设计稿", "原型图", "截图", "参考图", "按照图", "像图里", "看图", "图片"]
    - 命中关键词 → 标记 has_image_hint = true
  Step 3: 综合判断
    - has_image = true → 确认含图片需求，继续 1.2
    - has_image = false && has_image_hint = true → 询问用户
      "您提到了图片/设计稿，但没有收到附件，请重新发送图片"
    - has_image = false && has_image_hint = false → 标准流程（无图片）
```

### 1.2 多图片场景判断（Stage 0 内完成）

**必须在 Stage 0 完成判断**，因为结果影响复杂度评估：

```
确认含图片需求
  ↓
【多图片场景判断】
  Step 1: 判断图片数量
    - 1 张 → strategy = 'single'
    - >1 张 → 进入 Step 2
  Step 2: 观察图片相似度（快速判断）
    - 布局结构相似度 > 70%？→ 可能是同页面多状态
    - 页面类型不同（列表 vs 表单 vs 弹窗）？→ 可能是同流程多页面
    - 风格不一致（高保真 vs 线框图）？→ 可能是混合参考
  Step 3: 询问用户确认（如无法判断）
    "您发送了 X 张图片，请确认：
     1. 这些是同一页面的不同状态（如正常态+弹窗）？
     2. 还是不同页面的设计稿（如列表页+详情页）？
     3. 是否有参考图/原型图？"
  Step 4: 确定策略
    ├─ 单张图片 → strategy = 'single'
    ├─ 同页面多状态 → strategy = 'merge_states'
    ├─ 同流程多页面 → strategy = 'parallel_pages'
    └─ 混合参考 → strategy = 'primary_secondary'
```

**判断标准：**

| 观察点 | 同页面多状态 | 同流程多页面 | 混合参考 |
|--------|-------------|-------------|---------|
| 布局结构 | 高度相似（>70%） | 明显不同 | 可能相似或不同 |
| 页面类型 | 相同 | 不同 | 可能不同 |
| 组件重叠度 | 高（共用组件多） | 低 | 不确定 |
| 风格差异 | 一致 | 一致 | 可能有差异 |
| 默认策略 | merge_states | parallel_pages | primary_secondary |

**复杂度评估加成（基于策略）：**

| 策略 | 复杂度加成 | 理由 |
|------|-----------|------|
| single | +0 档 | 单图片标准分析 |
| merge_states | +0.5 档 | 多状态对比增加工作量 |
| parallel_pages | +1 档 | 多页面分析 + 跨页面关联 |
| primary_secondary | +0.5 档 | 需要判断优先级和补充分析 |

**复杂度加成后向上取整**：
- 加成后非整数时，向上取整到整数档位
- 例如：3档 + 0.5档 = 3.5档 → 按 **4档** 处理
- 例如：2档 + 0.5档 = 2.5档 → 按 **3档** 处理

### 1.3 纯图片无文字场景处理

**场景**：用户只发送了图片，没有任何文字描述。

**处理流程：**

```
用户发送纯图片（无文字）
  ↓
【主 Agent】
  Step 1: 标记 has_image = true, has_text = false
  Step 2: 默认推断：用户要开发图片中的页面/功能
  Step 3: 复杂度评估调整
    - 纯图片场景至少按 2 档（Easy）评估
    - 因为需要额外的业务确认工作
    - 如涉及多页面/多状态，按标准加成
  Step 4: 进入标准含图片流程
    - 图片分析专家分析视觉需求
    - 需求分析专家基于报告向用户确认业务需求
  Step 5: 需求分析时重点确认：
    - "根据图片分析，您是要开发一个 [页面类型] 页面，对吗？"
    - "图片中的数据是真实业务数据还是示例数据？"
    - "这个页面属于哪个业务模块？"
```

**特殊处理：**
- 纯图片场景的需求分析阶段，**阻塞性疑问必须包含页面定位和业务模块确认**
- 图片分析专家的报告需要更加详细（因为没有文字描述补充上下文）
- **复杂度下限**：纯图片无文字描述的场景，复杂度至少为 2 档（Easy）

### 1.4 含图片标记写入 TaskCard

```typescript
interface TaskCard {
  context: {
    // ... 原有字段
    has_image: boolean
    image_count: number
    has_text_description: boolean  // 是否有文字描述
    image_strategy: 'single' | 'merge_states' | 'parallel_pages' | 'primary_secondary'
    image_analysis_process?: {
      analyst_calls: number
      rollback_count: number
      self_check_failures: number
      quality_gate_results: {
        attempt: number
        passed: boolean
        failures: string[]
      }[]
    }
  }
}
```

---

## 二、Stage 1：含图片需求理解（完整流程）

### 2.1 流程图（含图片）

```
用户发送含图片的需求
  ↓
【主 Agent】Stage 0
  - 读取 MEMORY.md
  - 图片检测 + 多图片场景判断（strategy 已确定）
  - 五档复杂度评估（含图片加成）
  - 创建 TaskCard
  ↓
【主 Agent】Stage 1: 需求理解（含图片）
  
  ├─ strategy = 'single' 或 'merge_states'
  │   Step 1: 调用 aurora-image-analyst（单 Agent）
  │     - 传递：图片 + 用户描述 + strategy
  │     - 等待：图片分析报告（单份/合并）
  │   Step 2: 接收报告 + 执行质量门禁
  │     - 通过 → Step 4
  │     - 不通过 → 打回重分析（最多 2 次）
  │
  ├─ strategy = 'parallel_pages'
  │   Step 1: 并行调用 N 个 aurora-image-analyst
  │     - 调用 1: 分析图片1（页面1）
  │     - 调用 2: 分析图片2（页面2）
  │     - ...
  │   Step 2: 等待所有报告完成
  │   Step 3: 分别执行质量门禁（每张报告独立）
  │     - 全部通过 → Step 4
  │     - 部分不通过 → 单独打回重分析
  │   Step 3b: 合并所有报告 + 补充跨页面关联
  │
  ├─ strategy = 'primary_secondary'
  │   Step 1: 判断优先级（高保真为主，其他为辅）
  │   Step 2: 调用 aurora-image-analyst 分析主图片
  │   Step 3: 主 Agent 自行对比辅助图片
  │   Step 4: 执行质量门禁
  │
  Step 4: 调用 aurora-requirement-analyst
    - 传递：图片分析报告 + 用户描述 + 门禁结果 + scenario
    - 等待：需求分析报告
  Step 5: 确认需求已澄清
  ↓
【主 Agent】Stage 2+: 标准流程
  - 如需计划确认（2-5档）→ 委托 aurora-plan-designer 生成计划
  - 否则直接进入代码探索/代码生成
```

### 2.2 各步骤详细说明

#### Step 1: 调用图片分析专家

**主 Agent Prompt 模板（首次调用）：**

```
你是 aurora-image-analyst，按照 .opencode/agents/aurora-image-analyst.md 的流程工作。

## 任务信息
- 用户原始需求："{user_input}"（如为纯图片则标注"无文字描述"）
- 图片数量：{image_count} 张
- 分析策略：{strategy}
- 是否纯图片：{has_text_description}

## 图片
{images}

## 你的任务
1. 加载 aurora-image-analysis skill
2. 按 {strategy} 策略分析图片
3. 输出结构化《图片分析报告》（11 章节完整）
4. 执行自检（检查清单逐项确认）
5. 自检通过后返回完整报告

## 输出要求
- 报告直接在响应中输出（不保存文件）
- 11 个章节完整，无内容标注「无」
- 不确定点分「阻塞性」和「细节确认」
- 如为纯图片场景，报告需额外详细
```

**主 Agent Prompt 模板（打回重分析）：**

```
你是 aurora-image-analyst，图片分析报告需要修正。

## 任务信息
- 用户原始需求："{user_input}"
- 分析策略：{strategy}
- 当前打回次数：第 {rollback_count} 次（最多 2 次）

## 上一次报告的问题（请逐项修正）
{failure_items}

## 修正要求
- 问题 1：{具体问题描述} → 请补充/修正
- 问题 2：{具体问题描述} → 请补充/修正
...

## 图片
{images}

## 你的任务
1. 基于失败项，重新分析缺失/错误的部分
2. 输出修正后的完整报告（11 章节，不可省略）
3. 执行自检
4. 自检通过后返回完整报告
```

#### Step 2: 质量门禁

**执行时机**：收到报告后立即执行，**不超过 30 秒**。

**门禁 Checklist：**

| 检查项 | 权重 | 通过标准 | 失败处理 |
|--------|------|---------|---------|
| **结构完整** | Critical | 11 个章节都在 | 必须打回 |
| **组件识别** | Critical | 至少识别 80% 可见组件 | 必须打回 |
| **表格分析** | Critical（如有表格） | 列清单完整 | 必须打回 |
| **交互态覆盖** | Critical | 正常态+悬停态必须有，其他标「未展示」 | 必须打回 |
| **视觉规范** | Major | 颜色、字号至少一个精确值 | 标记风险，可继续 |
| **不确定点** | Critical | 有阻塞性疑问或明确标「无」 | 必须打回 |
| **无臆测** | Critical | 无明显脑补 | 必须打回 |

**决策规则：**
- **Critical 失败**：必须打回（阻断性）
- **Major 失败**：标记风险，可继续（非阻断性）
- **打回次数**：最多 2 次，超过后用户干预

**多图片额外检查（如适用）：**

| 策略 | 额外检查 | 权重 | 通过标准 | 失败处理 |
|------|---------|------|---------|---------|
| merge_states | 状态覆盖完整 | Critical | 所有图片中的状态都被识别 | 必须打回 |
| merge_states | 状态差异描述 | Major | 不同状态间有对比说明 | 标记风险 |
| parallel_pages | 页面数量匹配 | Critical | 分析报告数 = 图片数 | 必须打回 |
| parallel_pages | 跨页面关联 | Major | 主 Agent 已补充跳转逻辑 | 标记风险 |

**打回处理：**

```
门禁未通过
  ├─ 第 1 次打回
  │   → 主 Agent 发送打回话术
  │   → 图片分析专家重新分析
  │   → 主 Agent 再次门禁
  │
  └─ 第 2 次仍未通过
      → 主 Agent 向用户说明：
        "图片分析报告存在质量问题（具体问题：xxx），
         是否继续基于当前分析进行需求澄清？
         或重新提供更清晰的图片？"
      → 用户选择继续 → 标记风险，继续 Step 3
      → 用户选择重新提供 → 回到 Step 1
```

#### Step 3: 调用需求分析专家

**主 Agent Prompt 模板：**

```
你是 aurora-requirement-analyst，按照 .opencode/agents/aurora-requirement-analyst.md 的流程工作。

## 任务信息
- 用户原始需求："{user_input}"
- 含图片：是，共 {image_count} 张
- 图片分析策略：{strategy}
- 场景：{scenario}（text_only / with_image / image_only）
  - 判断规则：
    - 用户只有文字无图片 → text_only
    - 用户有文字+图片 → with_image
    - 用户只有图片无文字 → image_only

## 图片分析报告
{image_analysis_report}

## 质量门禁结果
- 门禁检查：通过 / 未通过（第 {rollback_count} 次）
- 风险提示：{risk_notes}

## 你的任务
1. 加载 aurora-requirement-session skill
2. 执行二次校验（4 个业务维度）
3. 基于报告 + 用户描述，向用户反问
4. 整合用户答复，输出《需求分析报告》

## 注意
- 先执行二次校验
- 校验结果：无遗漏 / 少量补充 / 严重遗漏
- 提问策略：先阻塞性业务问题，后视觉细节
- 纯图片场景：必须确认页面定位和业务模块
```

---

## 三、报告传递规范

### 3.1 内存传递原则

- **图片分析报告**：图片分析专家 → 主 Agent → 需求分析专家，全程内存传递
- **不保存文件**：用户不看，不需要持久化
- **超长处理**：如报告超过 context limit，保存到 `.opencode/temp/image-analysis-{task_id}.md`，任务完成后清理

### 3.2 传递给需求分析专家的上下文格式

```
## 需求分析任务

### 用户原始需求
{user_input}

### 图片分析报告
{image_analysis_report}

### 质量门禁结果
- 检查时间：{timestamp}
- 检查结果：通过 / 未通过（第 X 次）
- 失败项（如有）：{failures}
- 风险提示：{risk_notes}

### 要求
请基于以上信息，向用户澄清业务需求，输出《需求分析报告》。
```

---

## 四、异常处理

### 4.1 图片无法识别

```
图片分析专家："图片无法清晰识别（原因：模糊/分辨率低/遮挡）"
  ↓
主 Agent：
  Step 1: 向用户说明
    "您提供的图片无法清晰识别，请重新提供：
     1. 更清晰的截图
     2. 或导出为 PNG/JPG 后发送
     3. 或文字描述补充"
  Step 2: 等待用户重新提供
  Step 3: 重新执行图片分析
```

### 4.2 图片与描述矛盾

```
主 Agent：对比用户描述 vs 图片内容
  ↓
发现矛盾
  ↓
主 Agent：
  Step 1: 标记矛盾点
  Step 2: 在传给需求分析专家时标注
  Step 3: 需求分析时向用户确认：
    "您提到做 XXX，但图片展示的是 YYY，请确认以哪个为准？"
```

### 4.3 图片格式不支持

```
主 Agent：检测到 PSD/Sketch/Figma/AI 等格式
  ↓
向用户说明：
  "目前支持 PNG/JPG/JPEG/GIF/WebP/BMP
   请导出为 PNG/JPG 后重新发送"
```

### 4.4 图片数量过多（>5 张）

```
主 Agent：检测到 N 张图片（N > 5）
  ↓
向用户确认优先级：
  "您发送了 X 张图片，请确认：
   1. 优先级顺序？
   2. 是否有重复或不需要的？
   3. 是否先分析关键页面？"
  ↓
按用户确认分批分析
```

### 4.5 连续 2 次门禁失败

```
第 2 次打回后仍未通过
  ↓
主 Agent 向用户说明：
  "图片分析报告存在质量问题（具体：xxx），
   是否：
   1. 继续基于当前分析进行需求澄清？
   2. 重新提供更清晰的图片？"
  ↓
用户选择 1 → 标记风险，继续需求分析
用户选择 2 → 回到图片分析 Step 1
```

---

## 五、不含图片时的流程

当 `has_image = false` 时，不走本工作流，按**标准工作流**执行：

```
用户发送纯文字需求
  ↓
【主 Agent】Stage 0
  - 读取 MEMORY.md
  - 五档复杂度评估（标准）
  - 创建 TaskCard
  ↓
【主 Agent】Stage 1: 需求理解（标准）
  Step 1: 调用 aurora-requirement-analyst
    - 传递：用户原始描述
    - scenario = 'text_only'
  Step 2: 接收需求分析报告
  Step 3: 确认需求已澄清
  ↓
【主 Agent】Stage 1.5: 子需求拆分（如 3-5 档）
  - 3-5 档：拆分为 ≤3档 的子需求
  - 创建 .opencode/requirements/【未开始】{需求名}-{日期}/
  - 用户确认子需求列表
  ↓
【主 Agent】Stage 2: 计划确认（所有档位必须走）
  - 创建 plans 文件夹（如尚未创建）：`.opencode/plans/{需求名}-{日期}/`
  - 1 档：简要计划（几句话），落档到 `.opencode/plans/{需求名}-{日期}/子计划01-{日期}-{需求名}.md`
  - 2-5 档 / 子需求：委托 aurora-plan-designer 生成计划，落档到 `.opencode/plans/{需求名}-{日期}/`
    - 单需求：`子计划01-{日期}-{需求名}.md`
    - 子需求：`子计划XX-{日期}-{子需求名}.md`
    - 与需求文档一一对应
  - 计划必须经过用户确认"可以开始"
  ↓
【主 Agent】Stage 3+: 按子需求逐个执行
  - 每个子需求独立代码生成
  - 每个子需求独立 Scripts 验证
  - 每个子需求完成用户确认
```

## 六、含图片与标准工作流衔接

| 阶段 | 标准工作流 | 含图片补充 |
|------|-----------|-----------|
| Stage 0 | 触发判断 | + 图片检测 + 多图片场景判断 + 复杂度加成 |
| Stage 1 | 需求分析 | + 图片分析 → 门禁 → 需求分析 |
| Stage 1.5 | **子需求拆分与确认** | **3-5档需求拆分，用户确认子需求列表** |
| Stage 2 | 计划确认 | **每个子需求独立委托 aurora-plan-designer**（见子需求管理规范） |
| Stage 3+ | 代码探索/代码生成 | 按子需求逐个执行 |

**核心原则**：
1. 图片分析不改变后续流程，只是 Stage 1 前置子步骤
2. **计划确认不可跳过**：含图片的 **2-5 档**任务，需求分析完成后仍需委托 aurora-plan-designer 生成计划
3. **子需求管理**：3-5档需求必须拆分，按 `aurora-dev-subtask-management.md` 执行
4. 报告内存传递，不保存文件
5. 质量层层把关：自检 → 门禁 → 二次校验
6. 异常 graceful degradation，不阻塞流程

## 七、与子需求管理方案的衔接

含图片的 3-5 档需求，需求分析完成后进入子需求管理流程：

```
【Stage 1】需求分析完成
  ↓
【Stage 1.5】子需求拆分（如 3-5 档）
  - 按 aurora-dev-subtask-management.md 执行
  - 创建 .opencode/requirements/【未开始】{需求名}-{日期}/
  - 拆分为 ≤3档 的子需求
  - 用户确认子需求列表
  ↓
【Stage 2】子需求逐个执行
  - 每个子需求独立委托 aurora-plan-designer（2-3档子需求必须落档计划）
  - 计划文件命名：{需求名}-子需求XX-{子需求名}-计划-{日期}.md
  - 计划文件与需求文档一一对应
  - 用户确认计划后开始编码
  ↓
【Stage 3+】代码生成 → Scripts验证 → 用户确认
  - 子需求完成 → 标记【已完成】
  - 继续下一个子需求
  ↓
【收尾】所有子需求完成
  - 更新大需求状态为【已完成】
  - 整体回归验证
```

**参考文档**：`.opencode/guides/aurora-dev-subtask-management.md`

---

## 六、质量度量

每次含图片任务完成后记录：

```json
{
  "task_id": "20260529-1645-autoOrder",
  "image_analysis": {
    "image_count": 3,
    "strategy": "merge_states",
    "analyst_calls": 2,
    "self_check_failures": 1,
    "rollback_count": 1,
    "quality_gate_attempts": [
      { "attempt": 1, "passed": false, "failures": ["交互态覆盖不全"] },
      { "attempt": 2, "passed": true, "failures": [] }
    ],
    "requirement_supplement_questions": 5
  }
}
```

记录到 `.opencode/memory/lessons-learned/`，用于持续优化。
