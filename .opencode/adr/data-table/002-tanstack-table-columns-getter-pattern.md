# ADR-002: TanStack Table 的 columns 配置必须使用 getter 模式

**日期**：2026-05-26  
**状态**：accepted  
**模块**：data-table  
**关联文件**：
- 所有使用 `useVueTable` 和 `computed columns` 的组件
- `src/views/autoOrder/tabPages/InquiryList/components/InquiryTable.vue`（参考实现）
- `src/views/autoOrder/tabPages/ExecutionDetails/components/SubTableContent.vue`
- `src/views/autoOrder/tabPages/ExecutionDetails/components/DialogueQuoteList/RelatedInstructionTable.vue`

## 背景

在实现动态列宽功能时，需要使用 Vue 的 `computed` 来根据容器宽度和用户配置动态计算列定义。但在将 `computed` 返回的列定义传递给 TanStack Table 的 `useVueTable` 时，遇到了运行时错误：

```
Uncaught (in promise) TypeError: columnDefs2.map is not a function
    at recurseColumns (@tanstack_vue-table.js:2580:28)
```

这个错误表明 TanStack Table 接收到的 `columns` 不是数组，而是一个 `ComputedRef` 对象。

## 决策

在 `useVueTable` 配置中，必须使用 getter 模式并显式解包 `.value`：

```typescript
const table = useVueTable({
  get columns() {
    return columns.value  // 必须解包 .value
  },
  // ...
})
```

而不是直接传递 `columns`：

```typescript
const table = useVueTable({
  columns,  // ❌ 错误：传递的是 ComputedRef，不是数组
  // ...
})
```

## 考虑过的方案

### 方案 A：直接传递 computed ref
```typescript
const columns = computed(() => [...])
const table = useVueTable({
  columns,  // 直接传递
  // ...
})
```
- 优点：代码简洁
- 缺点：
  - 运行时错误：`columnDefs2.map is not a function`
  - TanStack Table 无法识别 ComputedRef
  - 不符合 TanStack Table 的 API 设计

### 方案 B：使用 getter 模式（采用）
```typescript
const columns = computed(() => [...])
const table = useVueTable({
  get columns() {
    return columns.value  // 使用 getter + .value
  },
  // ...
})
```
- 优点：
  - 正确解包 ComputedRef
  - TanStack Table 能正确识别数组
  - 保持响应式更新
  - 符合 TanStack Table 的 API 设计
- 缺点：
  - 代码稍微冗长（但这是必需的）

### 方案 C：不使用 computed，直接定义数组
```typescript
const columns = [...]  // 静态数组
const table = useVueTable({
  columns,
  // ...
})
```
- 优点：简单，不需要 getter
- 缺点：
  - 无法实现动态列宽
  - 失去响应式能力
  - 不符合需求

## 选择理由

1. **技术正确性**：TanStack Table 的 `useVueTable` 在处理配置对象时，会直接访问属性值。如果传递 `ComputedRef`，它无法自动解包，导致接收到的是 ref 对象而不是数组。

2. **Vue 响应式系统**：Vue 3 的 `computed` 返回的是 `ComputedRef<T>` 类型，需要通过 `.value` 访问实际值。getter 模式允许在访问时动态解包。

3. **参考实现一致**：项目中的 InquiryTable.vue 使用了相同的模式：
   ```typescript
   const table = useVueTable({
     get data() { return props.data },
     get columns() { return columns.value },
     // ...
   })
   ```

4. **保持响应式**：getter 模式确保每次访问 `columns` 时都能获取最新的计算结果，保持响应式更新。

## 影响

### 对开发的影响

1. **强制模式**：所有使用 `computed columns` 的表格组件都必须遵循此模式

2. **代码模板**：
   ```typescript
   // ✅ 正确写法
   const columns = computed(() => {
     return getColumns(tableWidth.value, savedColumnWeights.value)
   })
   
   const table = useVueTable({
     get data() {
       return tableData.value
     },
     get columns() {
       return columns.value  // 必须用 getter + .value
     },
     getCoreRowModel: getCoreRowModel(),
     // ...
   })
   ```

3. **类型安全**：TypeScript 会正确推断类型，不会有类型错误

4. **调试提示**：如果忘记使用 getter 模式，会在运行时立即报错（`columnDefs2.map is not a function`），便于快速定位问题

### 对其他配置项的影响

同样的模式也适用于其他响应式配置项：
```typescript
const table = useVueTable({
  get data() { return tableData.value },
  get columns() { return columns.value },
  state: {
    get columnOrder() { return columnOrder.value },
    get columnVisibility() { return columnVisibility.value }
  }
})
```

### 注意事项

- 如果 `columns` 不是 `computed`，而是普通的 `ref` 或静态数组，也建议使用 getter 模式保持一致性
- 不要尝试在 getter 外部解包（如 `columns: columns.value`），这会失去响应式
- 这个模式是 TanStack Table Vue 适配器的设计要求，不是 bug

## 相关 ADR

- [ADR-001](001-weight-based-column-width-system.md) - 表格组件采用 weight-based 动态列宽系统
