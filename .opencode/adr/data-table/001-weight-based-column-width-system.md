# ADR-001: 表格组件采用 weight-based 动态列宽系统

**日期**：2026-05-26  
**状态**：accepted  
**模块**：data-table  
**关联文件**：
- `src/views/autoOrder/tabPages/InquiryList/inquiry-table-columns.ts`（参考实现）
- `src/views/autoOrder/tabPages/ExecutionDetails/components/sub-table-columns.ts`
- `src/views/autoOrder/tabPages/ExecutionDetails/components/SubTableContent.vue`
- `src/views/autoOrder/tabPages/ExecutionDetails/components/DialogueQuoteList/RelatedInstructionTable.vue`

## 背景

项目中有多个表格组件（InquiryTable、SubTableContent、RelatedInstructionTable）需要在不同容器宽度下自适应布局。容器宽度不固定（如弹窗、侧边栏、全屏等场景），需要一个灵活的列宽分配机制。

## 决策

采用 weight-based 动态权重系统，通过相对权重值和 scaleColumnSizes 算法实现列宽的精确分配。

## 考虑过的方案

### 方案 A：固定像素宽度
- 优点：实现简单，直接在列定义中指定 `size: 120`
- 缺点：
  - 无法适应不同容器宽度
  - 小容器会出现横向滚动条
  - ��容器会有空白区域
  - 用户体验差

### 方案 B：百分比宽度
- 优点：
  - 相对简单
  - 可以自适应容器
- 缺点：
  - 难以精确控制列宽比例
  - 小数百分比计算容易出现像素误差
  - 不同列的重要性难以体现

### 方案 C：weight-based 动态权重系统（采用）
- 优点：
  - 使用相对权重值，语义清晰（如 select: 4, name: 20）
  - 通过 scaleColumnSizes 算法精确分配像素
  - 支持用户自定义列宽后的持久化（savedColumnWeights）
  - 总宽度精确匹配容器（floor + 余数分配算法）
  - 配合 refDebounced 优化性能
- 缺点：
  - 实现相对复杂
  - 需要额外的缩放算法和容器宽度跟踪

## 选择理由

1. **一致性**：项目中已有 InquiryTable 使用 weight-based 系统，保持技术栈一致
2. **精确性**：scaleColumnSizes 算法使用 floor + 余数分配，确保总宽度精确匹配容器，不会出现像素误差
3. **可扩展性**：支持用户调整列宽后的配置持久化（savedColumnWeights 与 columnWeights 合并）
4. **性能优化**：配合 refDebounced 避免容器宽度变化时的频繁重新计算
5. **语义化**：权重值直观反映列的重要性和相对宽度

## 影响

### 对开发的影响

1. **所有新建表格组件都需要**：
   - 定义 `columnWeights` 对象，为每列指定相对权重
   - 实现或复用 `scaleColumnSizes` 函数
   - 使用 `computed columns` 配合 `tableWidth` 实现动态计算
   - 列定义函数需要接受 `totalWidth` 和 `customWeights` 参数

2. **必须的代码模式**：
   ```typescript
   // 1. 定义权重
   export const columnWeights = {
     select: 4,
     field1: 10,
     field2: 15,
     // ...
   }
   
   // 2. 缩放函数
   export function scaleColumnSizes(
     targetSum: number,
     sizes: Record<string, number>
   ): Record<string, number> {
     // floor + 余数分配算法
   }
   
   // 3. 列定义函数
   export function getColumns(
     totalWidth: number,
     customWeights?: Record<string, number>
   ) {
     const sizes = scaleColumnSizes(totalWidth, {
       ...columnWeights,
       ...customWeights
     })
     return [
       columnHelper.accessor('field', {
         size: sizes.field || 默认值,
         // ...
       })
     ]
   }
   
   // 4. 组件中使用
   const tableContainer = ref<HTMLElement>()
   const rawTableWidth = computed(() => {
     return tableContainer.value?.clientWidth || 默认宽度
   })
   const tableWidth = refDebounced(rawTableWidth, 100)
   
   const columns = computed(() => {
     return getColumns(tableWidth.value, savedColumnWeights.value)
   })
   ```

3. **约束条件**：
   - 权重值必须是正整数
   - 所有列都必须定义权重
   - 容器必须有明确的宽度（不能是 auto）
   - 必须使用 `refDebounced` 避免性能问题

### 对用户的影响

- 表格在不同容器宽度下都能良好显示
- 用户调整列宽后，配置会持久化到下次使用
- 响应式调整容器大小时，列宽会平滑过渡（100ms 防抖）

## 相关 ADR

- [ADR-002](002-tanstack-table-columns-getter-pattern.md) - TanStack Table 的 columns 配置模式
