# WebSocket 测试模式

## Mock 客户端工厂

```typescript
export function createMockWebSocketClient() {
  const listeners = new Map<string, Set<Function>>()
  return {
    connect: vi.fn(),
    disconnect: vi.fn(),
    send: vi.fn(),
    request: vi.fn().mockResolvedValue({ data: {} }),
    on: vi.fn((event, cb) => {
      if (!listeners.has(event)) listeners.set(event, new Set())
      listeners.get(event)!.add(cb)
    }),
    off: vi.fn((event, cb) => {
      listeners.get(event)?.delete(cb)
    }),
    __emit: (event: string, data: any) => {
      listeners.get(event)?.forEach(cb => cb(data))
    }
  }
}
```

---

## 定时器使用规范

| 方法 | 适用场景 | 禁用场景 |
|------|---------|---------|
| `vi.runAllTimersAsync()` | 一次性定时器（如 `setTimeout` 延迟请求） | ❌ 轮询/递归 `setTimeout`（会导致 infinite loop） |
| `vi.advanceTimersByTimeAsync(ms)` | 轮询、递归定时器、需精确控制时间推进 | — |

```typescript
// ❌ 错误：轮询场景使用 runAllTimersAsync
timer = setTimeout(poll, pollingInterval) // 无限递归
await vi.runAllTimersAsync() // 跑 10000 个定时器后报错

// ✅ 正确：使用 advanceTimersByTimeAsync 精确推进
await vi.advanceTimersByTimeAsync(100)
expect(result.polling.value).toBe(true)
```
