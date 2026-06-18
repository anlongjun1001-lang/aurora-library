# 组件测试模式

## 基本模式

```typescript
describe('AuroraButton', () => {
  test('应渲染传入的文本', () => {
    const wrapper = mount(AuroraButton, { props: { label: 'Submit' } })
    expect(wrapper.text()).toContain('Submit')
  })

  test('disabled 时应禁用点击', async () => {
    const wrapper = mount(AuroraButton, { props: { disabled: true } })
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('click')).toBeUndefined()
  })

  test('点击应发射 click 事件', async () => {
    const wrapper = mount(AuroraButton)
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })
})
```

---

## 常见错误

### vm 类型问题

```typescript
// ❌ wrapper.vm 不暴露内部 ref/computed
const count = wrapper.vm.count

// ✅ 使用 as any 或提取变量
const vm = wrapper.vm as any
const count = vm.count
```

### Aurora UI 组件 mock

```typescript
// ❌ 复杂 Aurora UI 组件用 vi.mock 模板会失败
vi.mock('@/components/aurora-ui/aurora-drawer', () => ({
  default: { template: '<div><slot /></div>' }
}))

// ✅ 优先用 shallowMount + global.stubs
shallowMount(Component, {
  global: {
    stubs: {
      'aurora-drawer': { template: '<div><slot /></div>' }
    }
  }
})
```
