# Pinia Store 测试模式

## 基本模式

```typescript
describe('StoreName Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia()) // 每个测试创建全新 Pinia 实例
  })

  test('应正确初始化状态', () => {
    const store = useStore()
    expect(store.someState).toBe(false)
  })

  // ⚠️ Pinia 3 setup store 不支持 $reset()，改用 $patch
  test('应支持手动重置', () => {
    const store = useStore()
    store.$patch({ someState: true })
    store.$patch({ someState: false }) // 手动重置
  })
})
```

---

## 常见错误

### Store Mock 配置

```typescript
// ❌ 错误的 store mock
const store = { getConfigValue: vi.fn() } // 方法未正确绑定

// ✅ 正确的 store mock
const mockUserShowInfoStore = {
  getConfigValue: vi.fn(),
  setConfigValue: vi.fn()
}
vi.mock('@/stores/user-show-info', () => ({
  useUserShowInfoStore: () => mockUserShowInfoStore
}))
```
