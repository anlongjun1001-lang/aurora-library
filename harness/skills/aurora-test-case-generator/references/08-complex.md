# 复杂组件测试

## Aurora UI、TanStack Table 等

### 优先使用 shallowMount + global.stubs

```typescript
shallowMount(Component, {
  global: {
    stubs: {
      'aurora-drawer': { template: '<div><slot /></div>' },
      'aurora-table': { template: '<div />' }
    }
  }
})
```

### Slot 渲染问题

```typescript
// ❌ 模板字符串 mock 不渲染 slot
defineComponent({ template: '<div><slot /></div>' })

// ✅ 使用 render 函数
defineComponent({
  render() {
    return h('div', { class: 'mock-popover' }, this.$slots.default?.())
  }
})
```

### Teleport 组件

移除依赖 DOM 渲染的测试，保留内部方法和 props 验证。

---

## TanStack Table 组件

TanStack Table 组件有大量运行时依赖（`createColumnHelper` 在模块加载时调用），建议使用**集成测试**而非单元测试。
