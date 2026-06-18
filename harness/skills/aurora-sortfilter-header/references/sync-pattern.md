# 双向同步（AuroraSearchSelect）

## 作用

实现**表格表头 textinput 筛选**与**页面顶部 AuroraSearchSelect 搜索框**之间的双向同步。

## 适用条件

1. 表格中有 `filterType: 'textinput'` 的列
2. 页面顶部有 `AuroraSearchSelect`，且搜索字段有交集

## 数据格式

```
Hook:  textSearchStates = { instructionId: 'xxx', fundName: '', ... }
        ↕ (通过 searchOptions 标签映射转换)
AS:    searchSelectValue = [{ value: 'instructionId', label: '指令编号: xxx', searchField: '指令编号', searchContent: 'xxx' }]
```

## 方向 1：表头 → AuroraSearchSelect

在 `index.vue` 中 watch Hook 的 `textSearchStates`：

```typescript
watch(textSearchStates, () => {
  const result: SelectedOption[] = []
  textSearchFields.forEach(field => {
    const content = textSearchStates.value[field]
    if (content?.trim()) {
      const option = searchOptions.find(o => o.value === field)
      result.push({
        value: field,
        label: `${option?.label || field}: ${content}`,
        searchField: option?.label || field,
        searchContent: content
      })
    }
  })
  searchSelectValue.value = result
}, { deep: true })
```

## 方向 2：AuroraSearchSelect → 表头

```typescript
const handleSearchSelectChange = () => {
  // 1. 重置所有 textSearchStates 字段
  textSearchFields.forEach(field => {
    textSearchStates.value[field] = ''
    userShowInfoStore.setConfigValue(moduleName, `textSearch_${field}`, '')
  })

  // 2. 应用当前选中项
  searchSelectValue.value.forEach(item => {
    const field = item.value
    if (textSearchFields.includes(field)) {
      textSearchStates.value[field] = item.searchContent || ''
      userShowInfoStore.setConfigValue(moduleName, `textSearch_${field}`, item.searchContent || '')
    }
  })

  // 3. 重新加载
  reloadData()
}
```

## 注意事项

1. `watch` 使用 `{ deep: true }`，因为 `textSearchStates` 是嵌套对象
2. `textSearchFields`（watch 中）和 `searchOptions` 的 value 必须一致
3. 防抖由 `TextInputFilterContent` 处理，同步逻辑不需要额外防抖
4. 不需要 Table 组件 emit 额外事件（`watch` 在 `index.vue` 中直接完成）
