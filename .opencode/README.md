# 架构决策记录索引

本目录记录项目中的重要技术决策。按模块组织，每个决策记录为什么选择了某个方案。

## 如何使用

- 开发新功能前，先查看相关模块是否有已有决策
- 如果已有决策不再适用，写新 ADR 取代它（状态改为 superseded）
- 详细规范见 `harness/skills/aurora-adr/SKILL.md`

## 索引

### data-table（数据表格）

| 序号 | 标题 | 状态 | 日期 |
|------|------|------|------|
| [001](data-table/001-weight-based-column-width-system.md) | 表格组件采用 weight-based 动态列宽系统 | accepted | 2026-05-26 |
| [002](data-table/002-tanstack-table-columns-getter-pattern.md) | TanStack Table 的 columns 配置必须使用 getter 模式 | accepted | 2026-05-26 |