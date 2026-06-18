# Composable 测试模式

含 `onMounted`/`onUnmounted` 等生命周期钩子的 composable **必须通过组件上下文调用**：

## withSetup 包装器

```typescript
import { h, defineComponent } from 'vue'
import { mount } from '@vue/test-utils'

function withSetup<T>(composable: () => T) {
  let result: any
  const TestComponent = defineComponent({
    setup() {
      result = composable()
      return () => h('div')
    },
  })
  const wrapper = mount(TestComponent, { attachTo: document.body })
  return { result, wrapper }
}

// 使用示例
test('应正确获取数据', async () => {
  createMockService.mockResolvedValue({ id: 1 })
  const { result } = withSetup(() => useRequest(createMockService))
  // ...
})
```

---

## 常见错误

### Computed ref 访问

```typescript
// ❌ 直接访问 computed ref
expect(filters.searchSelectValue.length).toBe(0)

// ✅ 使用 .value
expect(filters.searchSelectValue.value.length).toBe(0)
```
