# 测试 Checklist

## 通用（所有测试必须核对）

- [ ] **导入完整**：是否包含所有必要的 vitest/@vue/test-utils 导入
- [ ] **cleanup 顺序**：`afterEach` 是否先清定时器、再 restoreMocks、最后清 DOM
- [ ] **命名规范**：测试名是否描述行为（动作+预期），而非 'test1' 或 'works'
- [ ] **async flush**：涉及 Promise 的测试是否等待 `await nextTick()`
- [ ] **TypeScript 类型安全**：可选链 `?.`、类型断言 `as any` 处理运行时类型问题

---

## 组件测试

- [ ] **emits 断言**：使用 `wrapper.emitted()` 而非 `emitted().click`
- [ ] **v-model 断言**：使用 `update:modelValue` 事件名
- [ ] **vm 类型转换**：`<script setup>` 组件中 `wrapper.vm` 不暴露内部 ref/computed/method，是否使用 `as any` 或提取变量访问
- [ ] **Composable 挂载**：含 `onMounted`/`onUnmounted` 的 composable 是否通过 `mount` 包装

---

## Service/API 测试

- [ ] **vi.mock 提升**：`vi.mock()` 和依赖的 mock 函数是否使用 `vi.hoisted()` 提升
- [ ] **异步 mock 方式**：服务 mock 使用直接函数返回 `() => Promise.resolve()` 而非 `vi.fn().mockResolvedValue()`
- [ ] **API 隔离**：确保所有 API 调用已被 mock，避免真实网络请求

---

## Pinia Store 测试

- [ ] **Pinia 隔离**：每个测试是否通过 `createPinia()` 创建独立实例
- [ ] **无 $reset()**：使用 `$patch` 而非 `$reset()`
- [ ] **Store Mock**：使用共享 mock 对象正确 mock store 方法

---

## Composable 测试

- [ ] **生命周期上下文**：含生命周期的 composable 是否通过组件包装调用
- [ ] **Computed ref 访问**：使用 `.value` 访问 computed 值

---

## 复杂组件测试（Aurora UI、TanStack Table）

- [ ] **shallowMount**：优先使用 `shallowMount()` + `global.stubs` 而非 `vi.mock()`
- [ ] **Slot 渲染**：使用 `defineComponent` + render 函数而非模板字符串
- [ ] **Teleport 处理**：移除依赖 DOM 渲染的测试，保留内部方法测试

---

## 定时器测试

- [ ] **定时器选择**：无限轮询/递归定时场景使用 `advanceTimersByTimeAsync` 而非 `runAllTimersAsync`
- [ ] **清理定时器**：异步测试后是否调用 `vi.clearAllTimers()`

---

## WebSocket 测试

- [ ] **WebSocket mock**：高频数据相关测试是否使用 `createMockWebSocketClient()`

---

## 场景 A 检查清单（新功能开发 - 强制 TDD）

在每个 TDD 循环结束时检查：

- [ ] **红阶段验证**：是否看到了测试失败？失败原因是否预期？
- [ ] **绿阶段验证**：是否只写了最简实现？是否没有提前实现其他功能？
- [ ] **重构验证**：是否在测试全绿状态下重构？重构后测试是否仍然通过？
- [ ] **行为测试**：测试是否描述了用户可见的行为，而非实现细节？
- [ ] **独立性**：当前测试是否不依赖其他测试的执行顺序或结果？

在功能完成时检查：
- [ ] **覆盖度**：是否所有行为单元（包括边界条件）都有测试？
- [ ] **需求对齐**：测试集合是否完整覆盖了用户故事的所有 acceptance criteria？
- [ ] **可维护性**：测试代码是否清晰可读？命名是否描述了行为？

---

## 场景 B/C 检查清单（为已有代码生成/补充测试）

生成测试后检查：

- [ ] **行为审查**：测试是否验证了用户可见的行为？是否会在实现重构后失效？
- [ ] **实现解耦**：是否有过度使用 mock 导致测试与实现绑定？
- [ ] **边界覆盖**：是否遗漏了重要的边界条件（空值、极值、异常输入）？
- [ ] **增量生成**：如果是补充已有测试文件，是否只生成了缺失的场景？
- [ ] **命名一致性**：新生成的测试命名风格是否与已有测试一致？

运行测试后检查：
- [ ] **通过性**：所有测试是否通过？
- [ ] **独立性**：新测试是否影响了已有测试？
- [ ] **副作用**：测试是否在 afterEach 中正确清理了状态？
