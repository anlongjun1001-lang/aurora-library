# 复盘：worker 接入 EDA 架构

**日期**: 2026-06-17  
**任务**: worker 接入 EDA 架构  
**任务 ID**: 20260617-0907-eda

## 关键教训

1. **新 EDA raw PB / Envelope 协议必须确认后才收口**
   - 本次在执行中经历了 HTTP 快照格式、WS 外层 Envelope 字段、EventHead 字段的多轮补充确认。
   - 如果协议层在确认前过早收口，会导致 Worker、codec、`useEdaFlow` 多处返工。
   - 后续 EDA 相关任务应先与后端 AI / 用户确认协议契约（raw PB vs `BaseEntity<T>`、head/payload 结构、字段映射）并落档，再进入编码。

2. **旧链路不要混入新链路**
   - 用户明确要求 `src/utils/websocket/` 后续弃用，新 Worker 必须独立在 `src/eda/` 内。
   - 实际执行中建立了 `src/eda/websocket/` 和 `src/eda/worker/edaWebSocket.worker.ts`，与旧链路完全隔离。
   - 后续改造任务应在一开始就明确"新链路独立成环"策略，避免新代码引用旧 packet-schema 或旧 Worker。

3. **用户验收后再标完成**
   - 本次在代码实现、Scripts 验证后进入【待验证】状态，等待用户在页面上验证。
   - 用户确认"验收完成"后，才由 workflow-scribe 将需求目录改为【已完成】。
   - 避免代码执行完成就直接标记完成，防止未经用户确认的潜在返工。

## 可复用模式

- **协议先行落档**: 对 EDA / WebSocket / PB 等二进制协议任务，先在需求分析文档中明确协议格式、字段映射、默认值，再进入计划。
- **新旧链路隔离**: 改造 WebSocket / Worker 时，新建独立目录和文件，不扩展旧实现，旧实现由后续任务处理。
- **用户验收硬门禁**: 任何"完成"标记必须以用户明确验收语句为依据，workflow-scribe 统一收尾。

## 后续关注

- lint 历史 warning 清理需单独开需求。
- API 架构规范化（如 `BaseEntity<T>` envelope 模式）需后端统一后另开任务。
- 后续 EDA 业务接入示例应基于本次 `useEdaFlow` 入口扩展，避免重复造轮子。
