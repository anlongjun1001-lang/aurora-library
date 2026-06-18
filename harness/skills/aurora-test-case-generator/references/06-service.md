# Service/API 测试模式

## Mock 提升问题（必须使用 vi.hoisted）

```typescript
// ✅ 正确：使用 vi.hoisted 提升
const { mockPost, mockGet, mockPostEnvelope } = vi.hoisted(() => ({
  mockPost: vi.fn(),
  mockGet: vi.fn(),
  mockPostEnvelope: vi.fn(),
}))

vi.mock('@/utils/json-request', () => ({
  jsonRequest: {
    post: mockPost,
    get: mockGet,
    postEnvelope: mockPostEnvelope,
  },
}))
```

---

## 异步服务 Mock

```typescript
// ❌ 错误：vi.fn().mockResolvedValue 会导致时序问题
vi.mock('@/views/autoOrder/service', () => ({
  getSimilarDialogueList: vi.fn().mockResolvedValue([]),
}))

// ✅ 正确：使用直接函数返回
vi.mock('@/views/autoOrder/service', () => ({
  getSimilarDialogueList: () => Promise.resolve([]),
}))
```

---

## TypeScript 类型处理

```typescript
// 可选链处理可能 undefined 的属性
expect(mockPushData1.producer?.service).toBe('aurora-auto-exec')

// 类型断言处理类型不匹配
logicType: 'AND' as LogicType.AND | LogicType.OR

// 空数组类型断言
children: [] as any

// mock 数据类型断言
const item = { ... } as any
```
