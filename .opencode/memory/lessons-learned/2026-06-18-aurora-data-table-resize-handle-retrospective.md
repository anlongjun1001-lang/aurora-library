# 2026-06-18 AuroraDataTable resize handle 消失修复复盘

## 任务信息

- **任务 ID**: `20260618-1550-table`
- **日期**: 2026-06-18
- **类型**: Bugfix（共享组件核心交互）
- **涉及组件**: `AuroraDataTable`（`aurora-plus` 基础表格组件库）

## 问题现象

`AuroraDataTable` 中任意非最后一列被拖到最窄后，表头右侧的 resize handle 消失，用户无法反向拖拽将该列恢复变宽。

## 根因分析

`useAdjacentColumnResize.ts` 中的 `canResizeHeader` 把"当前是否还能继续压缩/扩展"作为 resize handle 的显隐依据：

```ts
return currentWeight > minColumnWeight || rightAvailable > 0
```

当当前列被压缩到 `minColumnWeight` 且右侧列也无可压缩空间时，该函数返回 `false`，导致 `SortFilterHeaderCell.vue` 中的 `v-if="resizable && header.column.getCanResize()"` 不再渲染 resize handle。

## 修复方案

将 `canResizeHeader` 的职责从"动态可压缩空间判断"改为"纯结构性资格判断"：

1. 当前列在可见 leaf columns 列表中
2. 当前列配置了权重（default 或 saved）
3. 右侧至少存在一个配置了权重的 leaf column（以此排除最后一列）

拖拽边界仍由 `handleHeaderResizeStart` 和 `distributeCompression` 通过 `minColumnWeight` 独立保证。

## 关键教训

### 1. 交互入口显隐 vs 交互边界限制，必须职责分离

- **入口显隐**应只回答"这个元素是否有资格存在"（结构性判断）
- **边界限制**应回答"这次操作能走多远"（动态 clamp）
- 把动态边界判断混入口显隐，容易在边界处"锁死"用户交互

### 2. 共享组件核心交互 bugfix 必须先补测试

本次在修改实现前，先新增 `useAdjacentColumnResize.spec.ts`，用 11 个用例固化边界行为：

- 最小权重列仍显示 handle
- 右侧列也到最小权重时仍显示 handle
- 最后一列不显示 handle
- 未配置权重列不显示 handle
- 分组表头 leaf 列场景

这为后续任何人对 resize 逻辑的修改提供了回归基线。

### 3. 最小修复原则

只修改一个 hook 文件，不碰 `AuroraDataTable.vue` 和 `SortFilterHeaderCell.vue`，不改动 Props/Emits/Slots 契约，所有生产调用方直接受益而无需修改。

## 可复用模式

| 场景 | 模式 |
|------|------|
| 拖拽/resize handle 显隐 | 用结构性资格判断；边界 clamp 放在拖拽算法中 |
| 共享组件核心交互 bugfix | 先写测试锁定边界，再修改实现 |
| 相邻列 resize | visible leaf columns + 权重配置 + 右侧目标列检查 |

## 相关文件

- 实现修改：`src/components/aurora-plus/table/header/hooks/useAdjacentColumnResize.ts`
- 新增测试：`src/components/aurora-plus/table/header/hooks/useAdjacentColumnResize.spec.ts`
- 需求文档：`.opencode/requirements/【已完成】2026.06.18-AuroraDataTable列宽拖到最窄后resize handle消失/`
- 计划文档：`.opencode/plans/2026.06.18-AuroraDataTable列宽拖到最窄后resize handle消失/`
