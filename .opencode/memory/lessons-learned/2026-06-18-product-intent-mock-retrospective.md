# 反思：现券意向台账接口Mock

> 任务：现券意向台账接口Mock
> 任务ID：20260617-1823-现券意向台账接口Mock
> 日期：2026-06-18
> 类型：经验教训

---

## 1. 任务概述

为「现券意向台账」表格数据接口补齐接口文档与 mock 接口能力。本任务涉及 mock 基础设施新建（非页面改造），包含 HTTP mock、WS mock skeleton、接口文档与使用说明，复杂度评估为 4 档，拆分为 3 个子需求执行。

## 2. 成功经验

### 2.1 需求阶段充分确认边界
- 对 WS mock 语义、PB/WS 深度、接口文档落点、mock 项目命名等关键边界进行了多轮用户确认。
- 明确了 WS 本轮只做 skeleton、不定义真实业务 type/topic/payload，避免了后期因接口未出而返工。

### 2.2 代码结构体现职责分工
- handler / seed / query / response helper 拆分清晰，数据入口/出口均有说明。
- 用户反馈后及时将通用响应 helper 抽出，现券意向域仅作为使用者，符合“分工明确、数据线性”原则。

### 2.3 多轮审查发现隐蔽问题
- Stage 5 自检发现筛选参数透传错误。
- Stage 8 审查发现 normalize/validate 顺序问题、WS README 具体示例名问题。
- 复审发现 page/size 空字符串绕过校验问题。
- 说明审查流程对 mock 类基础设施同样重要。

## 3. 问题与教训

### 3.1 通用能力命名不应绑定业务域
- **问题**：Stage 4 初版将通用 HTTP 响应 helper 命名为 `product-intent-response.js`，放在 utils 下却绑定业务域，用户 Stage 6 明确要求“共用的就抽出来”。
- **原因**：编码时过早以当前唯一使用方命名通用工具，未识别出“响应构造”是跨域通用能力。
- **教训**：
  - utils 下文件命名应避免业务域前缀，除非确实只服务该域。
  - 当某能力未来可能被多个业务域使用时，应优先按通用能力命名。

### 3.2 参数校验边界覆盖不足
- **问题**：Stage 8 审查发现 normalize 先于 validate 导致非法分页参数被静默吞掉；复审发现空字符串绕过校验。
- **原因**：自检阶段对 page/size 的边界用例覆盖不足，仅考虑了“未传/非法数字/越界”，未考虑空字符串、`0`、小数、对象/数组等。
- **教训**：
  - 参数校验应建立完整的边界矩阵（undefined、null、''、0、负数、小数、NaN、非数字字符串、对象、数组）。
  - normalize 与 validate 的调用顺序应始终为“先校验原始输入，再做标准化/默认值”。

### 3.3 Skeleton 文档易出现“过度设计”名称
- **问题**：WS README 和 aggregate.ts 注释中写入了具体业务 type/topic/payload/mock 函数名/handler 名，容易被误读为已确认协议。
- **原因**：skeleton 阶段为了“示例清晰”写入了具体名称，但用户已明确“不定义真实业务协议”。
- **教训**：
  - skeleton / 占位类文档应统一使用抽象占位符（如 `<type-name>`、`<payload-fields>`、`<mock-generator>`）。
  - 任何可能让读者误以为是确定契约的具体名称都应删除或加粗标注为“示例占位”。

### 3.4 CJS/ESM 选择应前置到计划阶段
- **问题**：Stage 7 lint 发现 `.mock/http-mock` 下 CommonJS `require` 违反项目 ESLint 规则，被迫在实现后期转换为 ESM。
- **原因**：计划阶段未明确 mock 项目使用 CJS 还是 ESM，Specialist 默认沿用了参考项目 `.example/node-utils/json-http-mock` 的 CJS 写法。
- **教训**：
  - 新建 Node.js 子项目时，应在计划阶段明确模块格式（CJS/ESM），并与项目 lint 规则对齐。
  - 参考项目可能是历史 CJS，不能直接照搬。

## 4. 可复用模式

### 4.1 HTTP Mock 文件组织模式
```
.mock/http-mock/
├── index.js              # Express 入口
├── mocks/
│   ├── index.js          # 路由聚合
│   └── {domain}/
│       ├── index.js
│       ├── {api}.handler.js
│       ├── {api}.query.js
│       ├── {api}.seed.js
│       └── ...
└── utils/
    └── http-response.js  # 通用响应 helper
```
- 适用于需要动态 handler、筛选分页、参数校验的表格查询 mock。

### 4.2 响应 helper 通用化模式
- 将 `{ success, data, error }` 包裹、成功响应、参数错误响应抽取为 `utils/http-response.js`。
- 业务 handler 只负责构造业务 data 或错误明细，不直接构造响应 envelope。

### 4.3 Skeleton 占位注释模式
- APIs / Schemas / Mocks / Handlers 均初始化为空数组/对象。
- 注释使用抽象占位符，避免具体业务名称。
- README 中“后续补齐步骤”同样使用占位说明。

## 5. 后续行动

- [ ] 在后续 mock 类任务中，计划阶段明确模块格式（ESM/CJS）。
- [ ] 在自检清单中增加“参数边界矩阵”检查项。
- [ ] 在 skeleton 类产出中，统一使用抽象占位符并加入审查 checklist。
- [ ] 在通用工具命名时，优先判断是否为跨域通用能力。

## 6. 相关文件

- 流程追踪：`.opencode/requirements/【已完成】2026.06.17-现券意向台账接口Mock/流程追踪-2026.06.17-现券意向台账接口Mock.md`
- 代码变更：`.opencode/tasks/20260617-1823-现券意向台账接口Mock/04-code-changes.md`
- 审查报告：`.opencode/tasks/20260617-1823-现券意向台账接口Mock/05-review-report.md`
- 工作日志：`.opencode/tasks/20260617-1823-现券意向台账接口Mock/06-work-log.md`
