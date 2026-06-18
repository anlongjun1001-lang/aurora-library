# WebSocket 实时数据模式

## 决策：WebSocket 连接使用统一封装 Composable

**背景**：
多个页面可能都需要 WebSocket 连接，各自管理会导致代码重复、连接泄漏、重连逻辑不一致。

**适用范围**：
- 所有需要 WebSocket 的页面/组件
- 行情推送、订单状态变更、系统通知

**实现模式**：
- 使用 `useWebSocket` composable 统一管理
- 自动重连（指数退避：1s, 2s, 4s, 8s, 最大 30s）
- 心跳检测（每 30s 发送 ping）
- 连接状态暴露：connecting / connected / disconnected / reconnecting

**参考文件**：
- `src/composables/useWebSocket.ts`

**反例**：
- ❌ 不要在每个页面单独创建 WebSocket 实例
- ❌ 不要没有重连逻辑
- ❌ 不要没有心跳检测（会被服务器/防火墙断开）

---

## 决策：WebSocket 数据使用 Throttle 防渲染过载

**背景**：
高频推送（如 100ms 一次）会导致 Vue 频繁重渲染，CPU 占用高、页面卡顿。

**适用范围**：
- 推送频率 > 5次/秒 的场景
- 表格、列表等大量 DOM 更新的场景

**实现模式**：
- 使用 throttle（非 debounce）
- 推荐间隔：50-200ms（根据场景调整）
- 在 composable 层 throttle，不在组件层（减少重渲染次数）
- 使用 requestAnimationFrame 做批量 DOM 更新（如适用）

**参考文件**：
- `src/composables/useWebSocketTable.ts`

**反例**：
- ❌ 不要每条消息都立即更新 UI
- ❌ 不要用 debounce（会丢失中间状态）
- ❌ 不要在组件层做 throttle（每个组件独立 throttle 会导致不一致）

---

## 决策：组件卸载时必须 Unsubscribe

**背景**：
组件卸载后如果继续接收 WebSocket 消息，会导致内存泄漏和报错（操作已卸载组件）。

**适用范围**：
- 所有订阅 WebSocket 的组件
- 所有使用 EventBus / Mitt 的组件

**实现模式**：
- 在 `onUnmounted` 中调用 unsubscribe
- 使用 `useWebSocket` composable 时自动处理（返回的 subscribe 函数在组件卸载时自动取消）
- 手动订阅时，必须保存 unsubscribe 函数并在 onUnmounted 中调用

**参考文件**：
- `src/composables/useWebSocket.ts`

**反例**：
- ❌ 不要在组件卸载后还接收消息
- ❌ 不要依赖垃圾回收自动清理（Vue 的响应式引用会阻止 GC）

---

## 决策：WebSocket 断线时使用降级方案

**背景**：
WebSocket 可能因网络问题断开，用户体验不能中断。

**适用范围**：
- 所有依赖 WebSocket 的核心功能

**实现模式**：
- 断线时自动切换到 HTTP 轮询（降级）
- 显示"实时连接已断开，使用轮询模式"提示
- 恢复 WebSocket 后自动切换回推送模式
- 断线期间的数据变更，重连后通过 HTTP 请求补齐

**参考文件**：
- `src/composables/useWebSocket.ts`（降级逻辑）

**反例**：
- ❌ 不要断线后页面完全无数据
- ❌ 不要断线后一直显示 loading
