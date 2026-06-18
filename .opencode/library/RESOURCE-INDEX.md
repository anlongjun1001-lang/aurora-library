# Aurora 项目资源库索引

> **作用**：AI开发时遇到需要图标、颜色、组件的场景，通过关键词匹配快速找到已有资源。
> 
> **规则**：
> 1. 开发前必须先查本索引，找到已有资源再使用
> 2. 索引中找不到时，查看 `/library/*` 页面确认
> 3. 仍找不到时向用户申请确认，禁止私自引入外部资源

---

## 独立资源库站点

本资源库已单独抽离为一个可独立运行的小项目，位于仓库根目录 `aurora-library/` 下。

```bash
cd aurora-library
yarn install
yarn dev
```

独立站点包含：

| 页面 | 路径 | 说明 |
|------|------|------|
| 首页 | `/library` | 资源库总览入口 |
| 图标库 | `/library/icons` | Iconfont + SVG 图标预览与复制 |
| 图片库 | `/library/images` | 静态图片资源预览 |
| 颜色库 | `/library/colors` | 4 套主题配色与渐变色预览 |
| UI 组件库 | `/library/components` | Aurora Plus 组件索引 |
| 工作流 | `/library/workflow` | Aurora Harness 协作规范展示，并附带相关规范文档 |

工作流相关规范文档（`agents/`、`guides/`、`library/RESOURCE-INDEX.md`）已同步到独立站点的 `public/workflow-docs/` 目录下，可在工作流页面直接点击查看。

---

## 一、图标资源

### 1.1 图标分类规则

| 图标类型 | 存放路径 | 使用方式 | CSS控制颜色 |
|---------|---------|---------|------------|
| **纯色图标** | `src/assets/icons/iconfont/` | `<i class="iconfont icon-xxx"></i>` | ✅ 可通过CSS控制颜色 |
| **多色图标** | `src/assets/icons/svg/` | `<img src="/icons/xxx.svg" />` | ❌ 固定色彩 |

### 1.2 纯色图标索引（iconfont）

#### 🔍 搜索查询类
| 图标类名 | 文件名 | 视觉特征 | 用途 | 匹配关键词 |
|---------|--------|---------|------|-----------|
| `icon-search` | search.svg | 放大镜 | 搜索、查询 | 搜索、查找、查询、放大镜、search |
| `icon-filter` | - | 漏斗 | 筛选过滤 | 筛选、过滤、条件、filter |
| `icon-selectAll` | selectAll.svg | 全选框 | 全选操作 | 全选、批量选择、select all |

#### ✏️ 编辑操作类
| 图标类名 | 文件名 | 视觉特征 | 用途 | 匹配关键词 |
|---------|--------|---------|------|-----------|
| `icon-add` | add.svg | 加号 | 添加、新增 | 添加、新增、创建、加号、plus、新增按钮 |
| `icon-edit` | edit.svg | 铅笔 | 编辑、修改 | 编辑、修改、铅笔、笔、edit |
| `icon-delete` | delete.svg | 垃圾桶 | 删除、移除 | 删除、移除、清空、垃圾桶、delete、trash |
| `icon-correct` | correct.svg | 对勾 | 正确、确认 | 正确、确认、完成、对勾、check、success |
| `icon-clear` | clear.svg | 清除符号 | 清除、清空 | 清除、清空、clean、clear |

#### 📋 订单交易类
| 图标类名 | 文件名 | 视觉特征 | 用途 | 匹配关键词 |
|---------|--------|---------|------|-----------|
| `icon-place-order` | place-order.svg | 下单标识 | 下单、委托 | 下单、委托、place order、buy |
| `icon-cancel-order` | cancel-order.svg | 取消标识 | 撤单、取消 | 撤单、取消订单、cancel、撤销 |
| `icon-ongoing` | ongoing.svg | 进行中标识 | 进行中、处理中 | 进行中、处理中、pending、ongoing |
| `icon-match` | match.svg | 匹配标识 | 成交、匹配 | 成交、匹配、match、deal |
| `icon-entrustedInfo` | entrustedInfo.svg | 委托信息 | 委托详情 | 委托、详情、entrust、order info |

#### 👤 用户权限类
| 图标类名 | 文件名 | 视觉特征 | 用途 | 匹配关键词 |
|---------|--------|---------|------|-----------|
| `icon-user` | user.svg | 人形 | 用户、账户 | 用户、账户、个人、user、account |
| `icon-adduser` | adduser.svg | 添加用户 | 新增用户 | 新增用户、添加用户、add user |
| `icon-deluser` | deluser.svg | 删除用户 | 删除用户 | 删除用户、移除用户、delete user |
| `icon-chgrole` | chgrole.svg | 切换角色 | 更改角色 | 更改角色、切换角色、change role |
| `icon-authorize` | authorize.svg | 授权标识 | 授权、权限 | 授权、权限、authorize、permission |
| `icon-power` | power.svg | 电源/权限 | 权限控制 | 权限、开关、power、enable |

#### 🔄 状态切换类
| 图标类名 | 文件名 | 视觉特征 | 用途 | 匹配关键词 |
|---------|--------|---------|------|-----------|
| `icon-switch` | switch.svg | 切换箭头 | 切换、转换 | 切换、转换、switch、toggle |
| `icon-toggle` | toggle.svg | 开关标识 | 开关、启用 | 开关、启用、toggle、on/off |
| `icon-automatic` | automatic.svg | 自动标识 | 自动模式 | 自动、automatic、auto |
| `icon-manual` | manual.svg | 手动标识 | 手动模式 | 手动、manual、hand |
| `icon-connect` | connect.svg | 连接标识 | 连接、关联 | 连接、关联、connect、link |
| `icon-transfer` | transfer.svg | 转移箭头 | 转账、转移 | 转账、转移、transfer、move |
| `icon-storage` | storage.svg | 存储标识 | 存储、保存 | 存储、保存、storage、save |

#### ⬅️ 箭头导航类
| 图标类名 | 文件名 | 视觉特征 | 用途 | 匹配关键词 |
|---------|--------|---------|------|-----------|
| `icon-arrow-left` | arrow-left.svg | 左箭头 | 向左、返回 | 向左、返回、back、left |
| `icon-arrow-right` | arrow-right.svg | 右箭头 | 向右、前进 | 向右、前进、next、right |
| `icon-arrow-up` | arrow-up.svg | 上箭头 | 向上、展开 | 向上、展开、up、expand |
| `icon-arrow-down` | arrow-down.svg | 下箭头 | 向下、收起 | 向下、收起、down、collapse |
| `icon-arrow-l` | arrow-l.svg | 左箭头（简写） | 向左、返回（简写） | 左、left、l |
| `icon-arrow-r` | arrow-r.svg | 右箭头（简写） | 向右、前进（简写） | 右、right、r |
| `icon-arrow-u` | arrow-u.svg | 上箭头（简写） | 向上、展开（简写） | 上、up、u |
| `icon-arrow-d` | arrow-d.svg | 下箭头（简写） | 向下、收起（简写） | 下、down、d |
| `icon-arrow-double-left` | arrow-double-left.svg | 双左箭头 | 快退、首页 | 快退、首页、first、rewind |
| `icon-arrow-double-right` | arrow-double-right.svg | 双右箭头 | 快进、末页 | 快进、末页、last、forward |
| `icon-collapse` | collapse.svg | 收起标识 | 收起面板 | 收起、折叠、collapse、fold |
| `icon-expand` | expand.svg | 展开标识 | 展开面板 | 展开、展开面板、expand、unfold |

#### ❓ 提示信息类
| 图标类名 | 文件名 | 视觉特征 | 用途 | 匹配关键词 |
|---------|--------|---------|------|-----------|
| `icon-info-circle` | info-circle.svg | 信息圆圈 | 信息提示 | 信息、提示、说明、info、tip |
| `icon-question` | question.svg | 问号 | 帮助、疑问 | 帮助、疑问、question、help |
| `icon-check` | check.svg | 勾选 | 选中、确认 | 选中、确认、勾选、check、selected |
| `icon-close` | close.svg | 叉号 | 关闭、取消 | 关闭、取消、关闭按钮、close、x |
| `icon-message` | message.svg | 消息气泡 | 消息、通知 | 消息、通知、message、notification |

#### 📅 时间日历类
| 图标类名 | 文件名 | 视觉特征 | 用途 | 匹配关键词 |
|---------|--------|---------|------|-----------|
| `icon-calendar` | calendar.svg | 日历 | 日期选择 | 日历、日期、date、calendar |
| `icon-time` | time.svg | 时钟 | 时间、历史 | 时间、时钟、history、time |
| `icon-refresh` | refresh.svg | 刷新箭头 | 刷新、重置 | 刷新、重置、refresh、reload、redo |

### 1.3 多色图标索引（svg）

| 图标名 | 视觉特征 | 用途 | 匹配关键词 |
|--------|---------|------|-----------|
| `active.svg` | 激活状态（绿色） | 已激活、启用中 | 激活、启用、active、green |
| `suspend.svg` | 暂停状态（黄色） | 已暂停、挂起 | 暂停、挂起、suspend、pause |
| `fixed.svg` | 固定标识 | 固定、锁定 | 固定、锁定、fixed、lock |
| `float.svg` | 浮动标识 | 浮动、漂移 | 浮动、漂移、float |
| `aim.svg` | 目标瞄准 | 目标、定位 | 目标、定位、aim、target |
| `convert.svg` | 转换箭头 | 转换、兑换 | 转换、兑换、convert、exchange |
| `fullScreen.svg` | 全屏标识 | 全屏、放大 | 全屏、放大、fullscreen、maximize |
| `backTop.svg` | 回到顶部 | 返回顶部 | 回到顶部、back to top |
| `error-circle.svg` | 错误圆圈（红色） | 错误提示 | 错误、失败、error、fail |
| `info-circle-gray.svg` | 信息圆圈（灰色） | 次要信息 | 信息、提示、info、tip |
| `fundWorkbench.svg` | 基金工作台 | 基金相关 | 基金、工作台、fund |
| `cashVoucherWorkbench.svg` | 代金券工作台 | 代金券相关 | 代金券、工作台、cash |
| `headerTransaction.svg` | 交易头部图标 | 交易模块 | 交易、transaction |
| `headerSettlement.svg` | 结算头部图标 | 结算模块 | 结算、settlement |
| `headerInvestment.svg` | 投资头部图标 | 投资模块 | 投资、investment |
| `iconSuper.svg` | 红色"超"字图标 | 超额提示、可卖额度超过 | 超额、超、额度、super |

### 1.4 AI匹配决策树

```
用户需要图标？
    ↓
判断图标类型
    ├─ 需要变色（不同状态不同颜色） → 用 iconfont 纯色图标
    └─ 固定颜色（品牌色、状态色） → 用 svg 多色图标
    ↓
根据用途匹配关键词：
    ├─ 搜索/查询 → icon-search
    ├─ 添加/新增 → icon-add
    ├─ 编辑/修改 → icon-edit
    ├─ 删除/移除 → icon-delete
    ├─ 下单/委托 → icon-place-order
    ├─ 撤单/取消 → icon-cancel-order
    ├─ 成交/匹配 → icon-match
    ├─ 用户/账户 → icon-user
    ├─ 权限/授权 → icon-authorize
    ├─ 刷新/重置 → icon-refresh
    ├─ 返回/后退 → icon-arrow-left / icon-arrow-l
    ├─ 前进/向右 → icon-arrow-right / icon-arrow-r
    ├─ 向上/展开 → icon-arrow-up / icon-arrow-u
    ├─ 向下/收起 → icon-arrow-down / icon-arrow-d
    ├─ 展开/收起 → icon-expand / icon-collapse
    ├─ 提示/信息 → icon-info-circle
    ├─ 帮助/疑问 → icon-question
    ├─ 关闭/取消 → icon-close
    ├─ 选中/确认 → icon-check
    ├─ 日历/日期 → icon-calendar
    ├─ 自动/手动 → icon-automatic / icon-manual
    ├─ 激活/暂停 → active.svg / suspend.svg
    └─ 找不到？ → 查看 /library/icons 或向用户确认
```

---

## 二、颜色资源

### 2.1 使用规则

**必须使用主题色系统，禁止硬编码颜色值：**

```typescript
// ❌ 错误 - 硬编码颜色
<div style="color: #FF0000"></div>
<div class="text-[#1B5DFE]"></div>

// ✅ 正确 - 使用主题色
<div class="text-primary"></div>
<div class="bg-success text-white"></div>
<div class="text-danger"></div>
```

**主题色配置在** `src/styles/theme-colors.ts`，支持多主题切换。

### 2.2 语义色索引（默认蓝主题）

#### 品牌主色
| 语义名 | Tailwind类名 | 色值 | 用途 | 匹配关键词 |
|--------|-------------|------|------|-----------|
| **主色** | `primary` | `#1B5DFE` | 主按钮、链接、品牌标识 | 主色、主题色、品牌色、蓝色、primary、main、brand |
| **主色浅色** | `primary-light` | `#EBF4FF` | 主色背景、悬停背景 | 主色背景、浅色背景、light blue |
| **主色悬停** | `primary-hover` | `#1548C8` | 按钮悬停状态 | 悬停、hover、深色蓝 |
| **主色亮** | - | `#5988F9` | 高亮、强调 | 亮蓝、bright、highlight |

#### 状态色
| 语义名 | Tailwind类名 | 色值 | 用途 | 匹配关键词 |
|--------|-------------|------|------|-----------|
| **成功** | `success` | `#10B981` | 成功状态、通过、上涨 | 成功、绿色、通过、success、green、up |
| **成功浅色** | `success-light` | `#ECFDF5` | 成功背景、提示背景 | 成功背景、浅绿、success bg |
| **警告** | `warning` | `#F59E0B` | 警告、提醒、注意 | 警告、黄色、提醒、warning、yellow、caution |
| **警告浅色** | `warning-light` | `#FEF3C7` | 警告背景 | 警告背景、浅黄、warning bg |
| **危险/错误** | `danger` / `error` | `#EF4444` | 错误、失败、危险、下跌 | 错误、红色、危险、失败、error、danger、red、down |
| **危险浅色** | `danger-light` | `#FEF2F2` | 错误背景 | 错误背景、浅红、error bg |
| **信息** | `info` | `#3D9CFE` | 信息提示、说明 | 信息、蓝色、提示、info、blue、tip |
| **信息浅色** | `info-light` | `#EFF6FF` | 信息背景 | 信息背景、浅蓝、info bg |

#### 金融专用色（买入/卖出）
| 语义名 | 色值 | 用途 | 匹配关键词 |
|--------|------|------|-----------|
| **买入背景深** | `#FFDFE1` | 买入操作背景（深） | 买入背景、红色背景、buy bg |
| **买入背景浅** | `#FFF8F6` | 买入操作背景（浅） | 买入浅背景、buy light |
| **买入文字** | `#C71B00` | 买入文字颜色 | 买入文字、红色文字、buy text |
| **卖出背景深** | `#D3F3E3` | 卖出操作背景（深） | 卖出背景、绿色背景、sell bg |
| **卖出背景浅** | `#F5FCF9` | 卖出操作背景（浅） | 卖出浅背景、sell light |
| **卖出文字** | `#016E48` | 卖出文字颜色 | 卖出文字、绿色文字、sell text |

#### 中性色
| 语义名 | Tailwind类名 | 色值 | 用途 | 匹配关键词 |
|--------|-------------|------|------|-----------|
| **页面背景** | `bg-base-100` | `#F8F9FA` | 页面底色 | 背景、底色、背景色、background、page bg |
| **卡片背景** | `bg-base-200` | `#FFFFFF` | 卡片、面板背景 | 卡片、白色、card、white |
| **边框** | `border-base-300` | `#E5E7EB` | 边框、分割线 | 边框、分割线、border、divider |
| **中性边框** | - | `#C5C8CF` | 表单边框 | 表单边框、中性边框、neutral border |
| **主要文字** | `text-base-content` | `#1A1B1E` | 正文、标题 | 文字、正文、黑色、text、content、black |
| **次要文字** | - | `#676768` | 次要信息、说明 | 次要文字、灰色文字、secondary text、gray |
| **禁用** | `disabled` | `#D1D5DB` | 禁用状态 | 禁用、置灰、disabled、grayed |
| **禁用文字** | - | `#9EA2B0` | 禁用文字 | 禁用文字、置灰文字、disabled text |
| **占位符** | `placeholder` | `#C1C4C8` | 输入框占位符 | 占位符、提示文字、placeholder、hint |
| **浅灰背景** | - | `#F3F4F6` | 斑马纹、交替背景 | 浅灰背景、斑马纹、striped、alternate |
| **选中背景** | - | `#F3F8FF` | 选中行背景 | 选中背景、selected bg、active bg |

#### 功能色
| 语义名 | 色值 | 用途 | 匹配关键词 |
|--------|------|------|-----------|
| **必填色** | `#FF3737` | 必填项标记 | 必填、红色星号、required、asterisk |
| **禁用主色** | `#93C5FD` | 主按钮禁用 | 主色禁用、primary disabled |
| **滚动条** | `#C3C6CD` | 滚动条颜色 | 滚动条、scrollbar |
| **滚动条悬停** | `#A0A2A8` | 滚动条悬停 | 滚动条悬停、scrollbar hover |
| **开关禁用** | `#D9D9D9` | Switch禁用背景 | 开关禁用、switch disabled |
| **轨道背景** | `#E6E7EA` | Slider/Progress轨道 | 轨道、track |

#### 语义文字+背景组合色
| 语义 | 文字色值 | 背景色值 | 用途 | 匹配关键词 |
|------|---------|---------|------|-----------|
| **蓝色文字+背景** | `#1B5DFE` / `#EBF2FF` | 信息标签 | 蓝色标签、info tag |
| **绿色文字+背景** | `#007286` / `#E5F4F6` | 成功标签 | 绿色标签、success tag |
| **紫色文字+背景** | `#BD13C2` / `#FDE4FF` | 特殊标签 | 紫色标签、purple tag |
| **橙色文字+背景** | `#FF6900` / `#FEF0E1` | 警告标签 | 橙色标签、warning tag |
| **蓝紫色文字+背景** | `#5B1EFF` / `#E9E7FF` | 特色标签 | 蓝紫色标签、feature tag |

### 2.3 AI颜色匹配决策树

```
用户描述颜色？
    ↓
判断颜色语义：
    ├─ 主按钮/品牌/链接 → primary (#1B5DFE)
    ├─ 成功/通过/上涨/买入文字 → success (#10B981)
    ├─ 警告/提醒/注意 → warning (#F59E0B)
    ├─ 错误/失败/危险/下跌/必填 → danger (#EF4444)
    ├─ 信息/提示/说明 → info (#3D9CFE)
    ├─ 买入操作 → 买入背景 (#FFDFE1) + 买入文字 (#C71B00)
    ├─ 卖出操作 → 卖出背景 (#D3F3E3) + 卖出文字 (#016E48)
    ├─ 页面背景 → bg-base-100 (#F8F9FA)
    ├─ 卡片背景 → bg-base-200 (#FFFFFF)
    ├─ 边框/分割线 → border-base-300 (#E5E7EB)
    ├─ 主要文字 → text-base-content (#1A1B1E)
    ├─ 次要文字 → text-secondary (#676768)
    ├─ 禁用状态 → disabled (#D1D5DB)
    ├─ 占位符 → placeholder (#C1C4C8)
    ├─ 标签(蓝) → Blue Text (#1B5DFE) + Blue Background (#EBF2FF)
    ├─ 标签(绿) → Green Text (#007286) + Green Background (#E5F4F6)
    ├─ 标签(橙) → Orange Text (#FF6900) + Orange Background (#FEF0E1)
    └─ 其他颜色？ → 查看 /library/colors 或向用户确认
```

### 2.4 主题切换说明

项目支持4套主题：
- **default**（默认蓝）：`#1B5DFE`
- **purple**（极光紫）：`#8B5CF6`
- **green**（森林绿）：`#059669`
- **orange**（暖橙）：`#EA580C`

AI使用颜色时只需使用语义名（如 `primary`、`success`），无需关心具体色值，系统会自动根据当前主题切换。

---

## 三、组件资源

### 3.1 Aurora Plus 组件库

#### 基础表单组件
| 组件名 | 导入路径 | 功能描述 | 匹配关键词 |
|--------|---------|---------|-----------|
| `AuroraInput` | `@/components/aurora-plus/input` | 输入框 | 输入框、input、文本框、text field |
| `AuroraInputSelect` | `@/components/aurora-plus/input-select` | 输入选择器（下拉） | 下拉选择、select、dropdown、选择器 |
| `AuroraDualInputSelect` | `@/components/aurora-plus/input-select` | 双输入选择器（范围） | 范围选择、双输入、区间、range、 dual |
| `AuroraSearchSelect` | `@/components/aurora-plus/search-select` | 搜索选择器（可搜索） | 搜索选择、可搜索下拉、search select、 searchable |
| `AuroraCheckbox` | `@/components/aurora-plus/checkbox` | 复选框 | 复选框、多选、checkbox |
| `AuroraCheckboxGroup` | `@/components/aurora-plus/checkbox` | 复选框组 | 多选组、checkbox group |
| `AuroraRadio` | `@/components/aurora-plus/radio` | 单选框 | 单选框、radio |
| `AuroraRadioGroup` | `@/components/aurora-plus/radio` | 单选框组 | 单选组、radio group |
| `AuroraSwitch` | `@/components/aurora-plus/switch` | 开关 | 开关、切换、switch、toggle |

#### 按钮交互组件
| 组件名 | 导入路径 | 功能描述 | 匹配关键词 |
|--------|---------|---------|-----------|
| `AuroraButton` | `@/components/aurora-plus/button` | 按钮 | 按钮、button、btn |
| `AuroraDropdownButton` | `@/components/aurora-plus/dropdown-button` | 下拉按钮 | 下拉按钮、下拉菜单、dropdown button |
| `AuroraSegmented` | `@/components/aurora-plus/segmented` | 分段控制器 | 分段控制、选项卡切换、segmented、tab switch |

#### 数据展示组件
| 组件名 | 导入路径 | 功能描述 | 匹配关键词 |
|--------|---------|---------|-----------|
| `AuroraDataTable` | `@/components/aurora-plus/data-table` | 数据表格 | 表格、列表、数据展示、table、data grid |

#### 消息通知组件
| 组件名 | 导入路径 | 功能描述 | 匹配关键词 |
|--------|---------|---------|-----------|
| `MessageContainer` | `@/components/aurora-plus/message` | 消息容器 | 消息提示、通知、message、notification、toast |
| `MessageItem` | `@/components/aurora-plus/message` | 消息项 | 单条消息、message item |

### 3.2 AI组件匹配决策树

```
用户需要组件？
    ↓
判断组件类型：
    ├─ 输入框/文本框 → AuroraInput
    ├─ 下拉选择/选择器 → AuroraInputSelect（普通）/ AuroraSearchSelect（可搜索）
    ├─ 范围选择/双输入 → AuroraDualInputSelect
    ├─ 复选框/多选 → AuroraCheckbox / AuroraCheckboxGroup
    ├─ 单选框/单选 → AuroraRadio / AuroraRadioGroup
    ├─ 开关/切换 → AuroraSwitch
    ├─ 按钮 → AuroraButton
    ├─ 下拉按钮/下拉菜单 → AuroraDropdownButton
    ├─ 分段控制/选项切换 → AuroraSegmented
    ├─ 表格/数据列表 → AuroraDataTable
    ├─ 消息提示/通知 → MessageContainer
    └─ 找不到？ → 查看 /library/components 或向用户确认
```

---

## 四、快速检索表

### 4.1 按场景检索

| 场景 | 图标 | 颜色 | 组件 |
|------|------|------|------|
| **搜索查询** | icon-search | primary | AuroraInput + icon-search |
| **添加新增** | icon-add | primary | AuroraButton + icon-add |
| **编辑修改** | icon-edit | primary | AuroraButton + icon-edit |
| **删除移除** | icon-delete | danger | AuroraButton + icon-delete |
| **保存提交** | icon-correct | success | AuroraButton + icon-correct |
| **取消关闭** | icon-close | neutral | AuroraButton + icon-close |
| **刷新重置** | icon-refresh | primary | AuroraButton + icon-refresh |
| **下单委托** | icon-place-order | primary | AuroraButton + icon-place-order |
| **撤单取消** | icon-cancel-order | danger | AuroraButton + icon-cancel-order |
| **用户管理** | icon-user | primary | - |
| **权限设置** | icon-authorize | warning | AuroraSwitch |
| **日期选择** | icon-calendar | primary | AuroraInput（日期类型）+ icon-calendar |
| **表格展示** | - | - | AuroraDataTable |
| **成功提示** | icon-correct | success | MessageContainer |
| **错误提示** | icon-close | danger | MessageContainer |
| **警告提示** | icon-info-circle | warning | MessageContainer |
| **信息提示** | icon-info-circle | info | MessageContainer |
| **加载中** | icon-refresh（旋转） | primary | AuroraButton（loading状态） |

### 4.2 按关键词检索

| 关键词 | 匹配资源 |
|--------|---------|
| **搜索、查询、查找** | icon-search、AuroraSearchSelect |
| **添加、新增、创建** | icon-add、AuroraButton |
| **编辑、修改** | icon-edit |
| **删除、移除、清空** | icon-delete |
| **保存、确认、完成** | icon-correct、success色 |
| **取消、关闭** | icon-close、close.svg |
| **刷新、重置** | icon-refresh |
| **用户、账户** | icon-user、icon-adduser、icon-deluser |
| **权限、授权** | icon-authorize、icon-power |
| **订单、委托** | icon-place-order、icon-cancel-order、icon-entrustedInfo |
| **成交、匹配** | icon-match |
| **日期、时间** | icon-calendar、icon-time |
| **自动、手动** | icon-automatic、icon-manual |
| **激活、暂停** | active.svg、suspend.svg |
| **展开、收起** | icon-expand、icon-collapse |
| **返回、后退** | icon-arrow-left、icon-arrow-l |
| **前进、向右** | icon-arrow-right、icon-arrow-r |
| **向上** | icon-arrow-up、icon-arrow-u |
| **向下** | icon-arrow-down、icon-arrow-d |
| **表格、列表** | AuroraDataTable |
| **选择器、下拉** | AuroraInputSelect、AuroraSearchSelect |
| **输入框** | AuroraInput |
| **复选框** | AuroraCheckbox |
| **单选框** | AuroraRadio |
| **开关** | AuroraSwitch |
| **按钮** | AuroraButton |
| **消息、通知** | MessageContainer |
| **成功** | success色 (#10B981) |
| **错误、危险** | danger色 (#EF4444) |
| **警告** | warning色 (#F59E0B) |
| **信息** | info色 (#3D9CFE) |
| **主色** | primary色 (#1B5DFE) |
| **买入** | 买入文字 (#C71B00)、买入背景 (#FFDFE1) |
| **卖出** | 卖出文字 (#016E48)、卖出背景 (#D3F3E3) |

---

## 五、使用示例

### 示例1：搜索按钮
```vue
<!-- 用户说"加一个搜索按钮" -->
<AuroraButton>
  <i class="iconfont icon-search"></i>
  搜索
</AuroraButton>
```

### 示例2：删除操作
```vue
<!-- 用户说"删除用红色" -->
<AuroraButton class="btn-error">
  <i class="iconfont icon-delete"></i>
  删除
</AuroraButton>
<!-- 匹配：icon-delete + danger色 -->
```

### 示例3：成功提示
```vue
<!-- 用户说"操作成功给个提示" -->
<div class="text-success">
  <i class="iconfont icon-correct"></i>
  操作成功
</div>
<!-- 匹配：icon-correct + success色 -->
```

### 示例4：表格展示
```vue
<!-- 用户说"用表格展示数据" -->
<AuroraDataTable :data="list" :columns="columns" />
<!-- 匹配：AuroraDataTable -->
```

### 示例5：买入卖出标签
```vue
<!-- 用户说"买入用红色标签，卖出用绿色标签" -->
<!-- 买入 -->
<span class="text-[#C71B00] bg-[#FFDFE1]">买入</span>
<!-- 卖出 -->
<span class="text-[#016E48] bg-[#D3F3E3]">卖出</span>
<!-- 匹配：买入/卖出专用色 -->
```

---

## 六、资源库页面

| 页面路径 | 内容 |
|---------|------|
| `/library/icons` | 所有可用图标预览（含 iconfont 和 svg） |
| `/library/colors` | 所有可用颜色预览（含4套主题） |
| `/library/components` | 所有可用组件预览和API文档 |

**AI规则**：不确定时先查看对应资源库页面确认。

---

## 七、新增资源流程

1. **先搜索**：检查 `/library/{资源类型}` 页面是否已有类似资源
2. **如存在**：直接使用，并补充到本索引
3. **如不存在**：向用户申请 → "需要使用 [资源描述]，当前资源库中没有，是否可以新增？"
4. **获批后**：同步添加到 `src/assets/` + `/library/` + 本索引

---

## 版本历史

| 版本 | 日期 | 变更 |
|------|------|------|
| 1.0.0 | 2026-06-06 | 初始版本，基于项目实际资源生成 |
| 1.0.1 | 2026-06-08 | 新增简写箭头图标：arrow-l、arrow-r、arrow-u、arrow-d |

---

> **维护人**：项目团队
> **更新频率**：新增资源时立即更新
> **问题反馈**：如发现索引不准确或缺失，向团队反馈
