# 筛选类型参考

## checkbox

固定枚举值的多选筛选。适用于委托状态、结算速度、方向、报价方式等选项有限且可预先枚举的字段。

### 列配置

| meta 参数 | 必需 | 说明 |
|-----------|------|------|
| `filterable: true` | ✅ | 启用筛选 |
| `filterType: 'checkbox'` | ✅ | 筛选类型 |
| `filterColumn` | ✅ | Hook 中 `filterStates` 的字段名 |

### Hook 要求

- `FILTER_CONFIGS[column]` 中定义 `key`（持久化键名）和 `getDefaultOptions()`（默认选项列表）
- `filterStates` 初始化包含该字段（值来自 `getDefaultOptions()`）
- `filterValues` 计算属性从 `filterStates[column].filter(o => o.checked).map(o => o.id)` 提取选中 ID

### API 查询

```typescript
if (filterValues.value.direction.length > 0) {
  children.push(buildAtomicCondition('direction', 'IN', buildNumberListValue(filterValues.value.direction)))
}
```

### 持久化键名格式

`{pagePrefix}{FieldName}Filter`，如 `executionDetailsOrderStateFilter`

---

## textinput

自由文本搜索筛选。适用于股票代码、名称、指令编号等无法枚举或枚举量大的字段。

### 列配置

| meta 参数 | 必需 | 说明 |
|-----------|------|------|
| `filterable: true` | ✅ | 启用筛选 |
| `filterType: 'textinput'` | ✅ | 筛选类型 |
| `searchField` | ✅ | Hook 中 `textSearchStates` 的字段名 |

### Hook 要求

- 字段名在 `TEXT_SEARCH_FIELDS` 数组中注册
- `textSearchStates` 初始化包含该字段（值 `''`）

### API 查询

```typescript
if (textSearchStates.value.fundName) {
  children.push(buildAtomicCondition('fundName', 'LIKE', buildStringValue(textSearchStates.value.fundName)))
}
```

### 交互

- 300ms 防抖输入
- 输入即变更，不关闭弹窗
- 搜索图标 + 清空按钮，宽度 200px

### 与 AuroraSearchSelect 联动

参见 [sync-pattern.md](sync-pattern.md)。

---

## inputRange

数值范围筛选。适用于价格、收益率、数量等数值字段。

### 列配置

| meta 参数 | 必需 | 说明 |
|-----------|------|------|
| `filterable: true` | ✅ | 启用筛选 |
| `filterType: 'inputRange'` | ✅ | 筛选类型 |
| `filterColumn` | ✅ | Hook 中 `inputRangeStates` 的字段名 |
| `precision` | 否 | 小数位数（默认 0） |
| `unit` | 否 | 显示单位 |

### Hook 要求

- 字段名在 `INPUT_RANGE_FIELDS` 数组中注册
- `inputRangeStates` 初始化包含该字段（值 `{ min: null, max: null }`）
- 持久化键名格式：`detailsTable{FieldName}` 或 `inquiryTable{FieldName}` 或 `repeatTrade{FieldName}`

### API 查询

操作符 `BETWEEN`，值类型 `RANGE`。注意前端与后端的单位可能不同：

| 字段 | 前端显示 | 后端存储 | 转换 |
|------|---------|---------|------|
| yield | % | 小数 | `value / 100` |
| orderQty | 万元 | 元 | `value * 10000` |

```typescript
if (range.min !== null || range.max !== null) {
  children.push(buildAtomicCondition(field, 'BETWEEN', buildRangeValue(min, max)))
}
```

### 交互

- 双输入框：最小值 ~ 最大值，宽度 224px
- 输入即变更，不关闭弹窗

---

## asyncCheckbox

异步加载选项的多选筛选。适用于交易员、对手方等选项量大或动态变化的字段。

### 列配置

| meta 参数 | 必需 | 说明 |
|-----------|------|------|
| `filterable: true` | ✅ | 启用筛选 |
| `filterType: 'asyncCheckbox'` | ✅ | 筛选类型 |
| `filterColumn` | ✅ | Hook 中 `filterStates` 的字段名 |
| `asyncFilterConfig` | ✅ | 异步筛选配置 |

### asyncFilterConfig

| 参数 | 必需 | 默认值 | 说明 |
|------|------|--------|------|
| `fetchFn` | ✅ | — | 异步获取选项，签名为 `(keyword: string) => Promise<{id:string, label:string}[]>` |
| `placeholder` | 否 | `'请输入搜索内容'` | 搜索框占位符 |
| `debounceMs` | 否 | `300` | 防抖延迟 |
| `minKeywordLength` | 否 | `1` | 最小触发搜索长度 |
| `maxDisplayCount` | 否 | `200`（上限 200） | 最多展示选项，防 DOM 卡顿 |
| `showMoreOptionsTip` | 否 | `false` | 超限时是否显示提示 |

### fetchFn 约定

- 接收 `keyword: string`，空字符串返回默认数据
- 返回 `{ id: string, label: string }[]`，**不含 `checked` 字段**（选中状态由 Hook 统一管理）
- ID 必须转为字符串

### 与 checkbox 的差异

| 维度 | checkbox | asyncCheckbox |
|------|----------|---------------|
| 数据来源 | 前端静态配置 | 后端 API 异步 |
| 搜索 | 前端过滤 | 触发后端搜索（防抖） |
| 初始加载 | 无需请求 | `onMounted` 自动请求 |
| 持久化 | 完整选项 | 建议仅存 ID 列表 |

### API 查询

**注意字段名映射**：`filterColumn`（如 `rivalOrgName`）可能映射到后端不同字段名（如 `rivalOrgId`）：

```typescript
if (filterValues.value.rivalOrgName.length > 0) {
  children.push(buildAtomicCondition('rivalOrgId', 'IN', buildNumberListValue(filterValues.value.rivalOrgName)))
}
```

### 交互

- `onMounted` 自动加载默认数据
- 输入后 300ms 防抖搜索
- 选中/取消不关闭弹窗
- 加载状态、错误状态、空结果提示

---

## dateRange

日期时间范围筛选。目前仅在 RepeatTrade 场景中使用。

### 列配置

| meta 参数 | 必需 | 说明 |
|-----------|------|------|
| `filterable: true` | ✅ | 启用筛选 |
| `filterType: 'dateRange'` | ✅ | 筛选类型 |
| `filterColumn` | ✅ | Hook 中的字段名 |
| `dateFormat` | 否 | 默认 `'YYYY-MM-DD HH:mm:ss'`，支持 `YYYY-MM-DD` / `HH:mm` 变体 |

### Hook 要求

- `dateRangeStates` 初始化（格式 `{ start: string|null, end: string|null }`）
- `handleDateRangeChange` 实现
- `dateRangePopoverOpenStates` 弹窗管理
- 持久化键名格式：`repeatTrade{FieldName}`

### API 查询

操作符 `BETWEEN`，值类型 `RANGE` of `STRING`。

```typescript
if (dateRange.start || dateRange.end) {
  children.push(buildAtomicCondition('directionDate', 'BETWEEN', {
    type: ValueType.RANGE,
    ...(dateRange.start ? { from: { type: ValueType.STRING, value: dateRange.start } } : {}),
    ...(dateRange.end ? { to: { type: ValueType.STRING, value: dateRange.end } } : {}),
  }))
}
```

### 交互

- 两个输入框（开始/结束），各有独立日历 + 时间选择器
- 自动判断向上/向下弹出
- 同一天时，开始 ≤ 结束时间互斥
- 需点击"确认"或"清空"

---

## custom

通过具名插槽实现完全自定义的筛选内容。

### 使用

```vue
<SortFilterHeaderCell :filter-type="'custom'" :custom-slot="'myFilter'">
  <template #filter-myFilter="{ close, value, onChange, field }">
    <MyCustomFilter :value="value" @change="onChange" @done="close" />
  </template>
</SortFilterHeaderCell>
```

插槽参数：
- `close: () => void` — 关闭弹窗
- `value: FilterValue` — 当前筛选值
- `onChange: (v: FilterValue) => void` — 值变更回调
- `field: string` — 字段标识

### 预留扩展：FilterComponentConfig

`SortFilterHeaderCell` 中定义了 `FilterComponentConfig` 接口，用于未来通过注册表动态注册筛选组件（而非插槽方式）。当前未使用，是预留的扩展点。

```typescript
interface FilterComponentConfig<T = FilterValue> {
  component: Component
  defaultProps?: Record<string, unknown>
  hasValue: (value: T) => boolean
  getDefaultValue: () => T
}
```
