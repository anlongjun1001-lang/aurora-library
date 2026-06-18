# 表格交互设计决策

## 决策：行情表格筛选使用表头内筛选，不使用顶部大筛选区

**背景**：
表格列多（通常 10-20 列），用户需要局部筛选和排序。顶部大筛选区会占用大量空间，且不适合多列组合筛选。

**适用范围**：
- 行情、订单、持仓、历史成交等数据表格
- 列数 > 5 的表格
- 需要频繁切换筛选条件的场景

**实现模式**：
- 使用 `SortFilterHeaderCell` 组件作为表头单元格
- 支持单字段排序和多字段排序
- 支持表头下拉筛选（文本、数字、日期、枚举）
- 排序状态存储在 URL query 中（刷新保持）

**参考文件**：
- `src/components/aurora-ui/table/SortFilterHeaderCell.vue`
- `src/views/market/components/MarketTable.vue`（示例用法）

**反例**：
- ❌ 不要为每个字段额外堆叠顶部表单
- ❌ 不要自己写排序逻辑，必须用 SortFilterHeaderCell
- ❌ 不要把筛选条件放在表格外部的大表单中

---

## 决策：表格空态统一使用 AuroraEmpty 组件

**背景**：
多个页面表格空态实现不一致，有的用 "暂无数据"，有的用 "No Data"，有的用自定义 div。

**适用范围**：
- 所有数据表格
- 所有数据列表

**实现模式**：
- 空数据：`AuroraEmpty` icon="inbox" title="暂无数据" description="当前条件下无记录"
- 加载中：`AuroraEmpty` loading title="加载中..."
- 错误：`AuroraEmpty` icon="alert" title="加载失败" description="点击重试" action="refresh"

**参考文件**：
- `src/components/aurora-ui/empty/AuroraEmpty.vue`

**反例**：
- ❌ 不要用 "No Data" 纯文本
- ❌ 不要用自定义 div 拼空态
- ❌ 不要在表格区域留空白

---

## 决策：表格加载态使用骨架屏（Skeleton）

**背景**：
数据加载时表格空白会导致用户困惑，loading spinner 会遮挡表头。

**适用范围**：
- 首次加载数据的表格
- 切换筛选条件后重新加载

**实现模式**：
- 使用 `AuroraSkeletonTable` 组件
- 骨架行数：默认 5 行，根据表格高度自适应
- 骨架列数：与真实表格列数一致
- 过渡动画：fade-in/fade-out，时长 200ms

**参考文件**：
- `src/components/aurora-ui/skeleton/AuroraSkeletonTable.vue`

**反例**：
- ❌ 不要用全屏 loading 遮挡表格
- ❌ 不要让表格区域完全空白

---

## 决策：实时数据表格使用行高亮（Flash）提示更新

**背景**：
行情数据实时推送，用户需要直观看到哪些数据发生了变化。

**适用范围**：
- WebSocket 实时推送的表格
- 价格、数量等频繁变化的字段

**实现模式**：
- 数据更新时，对应单元格背景色闪烁（fade-in/fade-out）
- 上涨：绿色高亮（#10B981），持续 500ms
- 下跌：红色高亮（#EF4444），持续 500ms
- 使用 CSS transition，不使用 JS 动画（性能更好）

**参考文件**：
- `src/views/market/components/RealTimePriceCell.vue`

**反例**：
- ❌ 不要整行闪烁（过于刺眼）
- ❌ 不要用弹窗/Toast 提示每个数据更新（过于打扰）
- ❌ 高亮持续时间不要超过 1 秒
