---
name: aurora-component-case
description: Aurora组件库案例页面开发规范。定义如何为 Aurora Plus 组件库的每个组件生成完整的展示页面，包括演示区、源代码查看、代码高亮和 API 文档表格。
trigger:
  - aurora-component-case
  - 组件库案例
  - 组件演示页面
  - component showcase
  - component demo
---

# Aurora 组件库案例开发规范

## 核心理念

每个组件库组件必须有配套的**案例展示页面**，让用户可以：
1. 直观看到组件效果
2. 查看完整的使用代码（含 `<script setup>` + `<template>`）
3. 一键复制代码
4. 查阅完整的 API 文档（Props/Events/Slots）

## 目录结构

组件目录采用**就近原则**，案例代码与组件源码放一起：

```
src/components/aurora-plus/{component-name}/
├── AuroraXxx.vue           # 组件源码
├── types.ts                # 类型定义
├── index.ts                # 入口文件
├── source-codes.ts         # 案例代码 + 高亮函数 [必需]
└── ...
```

> 案例展示页面（ComponentLibrary.vue）通过 `import { xxxSourceCodes, highlightVueCode } from '@/components/aurora-plus/xxx/source-codes'` 引入。

## source-codes.ts 规范

### 文件职责

每个 `source-codes.ts` 包含：
1. **演示代码**（完整 Vue SFC）
2. **代码高亮函数**（通用，可直接复用）

### 代码模板

```typescript
// source-codes.ts 模板
export const xxxSourceCodes: Record<string, string> = {
  basic: `<script setup lang="ts">
import AuroraXxx from '@/components/aurora-plus/xxx/AuroraXxx.vue'
</script>

<template>
  <AuroraXxx>基础用法</AuroraXxx>
</template>`,
  // ... 更多示例
}

// 代码高亮函数 - 使用分词+排序避免重叠匹配
export function highlightVueCode(code: string | undefined): string {
  if (!code) return ''

  // HTML 转义
  const text = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

  // 定义 token 匹配规则（按优先级排序）
  const tokenRules = [
    { type: 'comment', regex: /&lt;!--[\s\S]*?--&gt;/ },
    { type: 'interpolation', regex: /\{\{[\s\S]*?\}\}/ },
    { type: 'string', regex: /".*?"/ },
    { type: 'sfc', regex: /&lt;\/?(?:script|template|style)[^&]*?&gt;/ },
    { type: 'component', regex: /(?<=&lt;\/?)[A-Z][a-zA-Z0-9]*/ },
    // 属性白名单：包含 HTML 标准属性、Vue 指令、组件 Props
    { type: 'attr', regex: /(?<=\s)(?::[a-zA-Z][a-zA-Z0-9\-]*|@[a-zA-Z][a-zA-Z0-9\-]*|(?:type|size|plain|round|dashed|circle|text|link|disabled|loading|bg|lang|setup|nativeType|...))(?==|&gt;|\s)/ },
    { type: 'keyword', regex: /\b(?:import|from|const|let|var|ref|computed|true|false|as|type|export|default|function|return)\b/ },
    { type: 'number', regex: /\b\d+\b/ },
  ]

  // 收集所有 token
  interface Token { start: number; end: number; type: string; text: string }
  const tokens: Token[] = []

  tokenRules.forEach(rule => {
    const regex = new RegExp(rule.regex.source, 'g')
    let match: RegExpExecArray | null
    while ((match = regex.exec(text)) !== null) {
      tokens.push({
        start: match.index,
        end: match.index + match[0].length,
        type: rule.type,
        text: match[0],
      })
    }
  })

  // 按位置排序并去除重叠（保留先出现的）
  tokens.sort((a, b) => a.start - b.start)
  const filtered: Token[] = []
  let lastEnd = -1
  tokens.forEach(t => {
    if (t.start >= lastEnd) {
      filtered.push(t)
      lastEnd = t.end
    }
  })

  // 构建高亮结果
  let result = ''
  let pos = 0
  filtered.forEach(t => {
    result += text.substring(pos, t.start)
    result += `<span class="hl-${t.type}">${t.text}</span>`
    pos = t.end
  })
  result += text.substring(pos)

  return result
}
```

### 关键规则

1. **演示代码必须是完整 Vue SFC**：包含 `<script setup lang="ts">` 和 `<template>`
2. **属性白名单**：`hl-attr` 必须使用白名单正则，避免误匹配 JS 关键字
3. **布尔属性也要高亮**：如 `disabled`、`plain`、`round`、`dashed`、`loading`、`text`、`link` 等
4. **动态属性也要高亮**：如 `:loading`、`@click`

## ComponentLibrary.vue 展示页规范

### 页面结构

每个组件的展示区域必须包含：

```
1. 组件介绍区（intro-section）
   - 组件描述
   - 使用场景列表
   - 功能特性列表

2. 演示区块（demo-block）× N
   - 标题（h3，18px，加粗）
   - 演示区域（demo-wrapper）
     - 实际组件展示（demo-row）
     - 操作按钮（source-actions）
       - "查看源代码" / "隐藏源代码"
     - 源代码展示（source-code）
       - 完整 Vue SFC 代码
       - 语法高亮
       - 可折叠

3. API 文档区（doc-section）
   - Attributes 表格
     - 属性名 / 说明 / 类型 / 默认值
   - Events 表格
     - 事件名 / 说明 / 回调参数
   - Slots 表格（如有）
     - 插槽名 / 说明
```

### 样式规范

```css
/* 演示区边框 */
.demo-wrapper {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}

/* 代码展示区 */
.source-code {
  margin: 0;
  padding: 16px 20px;
  background: #f5f7fa;
  color: #2c3e50;
  font-family: 'JetBrains Mono', 'Fira Code', 'Consolas', monospace;
  font-size: 13px;
  line-height: 1.6;
  overflow-x: auto;
  border-top: 1px solid #e5e7eb;
  white-space: pre;  /* 必须保留换行 */
}

/* 代码高亮颜色（需配合 :deep() 使用） */
:deep(.hl-sfc) { color: #22863a; font-weight: 600; }
:deep(.hl-component) { color: #d73a49; }
:deep(.hl-attr) { color: #6f42c1; }
:deep(.hl-string) { color: #032f62; }
:deep(.hl-keyword) { color: #d73a49; }
:deep(.hl-number) { color: #005cc5; }
:deep(.hl-comment) { color: #6a737d; font-style: italic; }
:deep(.hl-interpolation) { color: #e36209; }
```

### v-html 与 scoped CSS 注意事项

由于源代码通过 `v-html` 动态插入，**scoped CSS 无法直接作用于其内部元素**，必须使用 `:deep()`：

```vue
<!-- 错误 -->
<pre class="source-code" v-html="highlightVueCode(sourceCodes.basic)"></pre>
<style scoped>
.hl-keyword { color: #d73a49; }  /* 不生效 */
</style>

<!-- 正确 -->
<pre class="source-code" v-html="highlightVueCode(sourceCodes.basic)"></pre>
<style scoped>
:deep(.hl-keyword) { color: #d73a49; }  /* 生效 */
</style>
```

## 开发检查清单

### source-codes.ts
- [ ] 每个示例都是完整 Vue SFC（含 script setup + template）
- [ ] 代码高亮函数放在同一个文件中
- [ ] 布尔属性（disabled/plain/round 等）也有高亮
- [ ] 动态属性（:loading/@click 等）也有高亮

### ComponentLibrary.vue 引用
- [ ] 从 `@/components/aurora-plus/xxx/source-codes` 引入
- [ ] 使用 `v-html` 渲染高亮代码
- [ ] 使用 `:deep()` 定义高亮样式
- [ ] 源代码区域有 `white-space: pre`
- [ ] 每个演示有独立的展开/收起控制
- [ ] API 表格完整（Props/Events/Slots）

## 禁止行为

- ❌ source-codes.ts 放在 views/library/ 下（必须就近放在组件目录）
- ❌ 代码不是完整 Vue SFC（缺少 script setup 或 import）
- ❌ 布尔属性没有高亮
- ❌ 使用普通 CSS 类名而非 `:deep()` 定义高亮样式
- ❌ `<pre>` 缺少 `white-space: pre` 导致换行丢失
- ❌ 高亮函数使用链式 replace（会导致标签嵌套错乱）

## 参考实现

Button 组件的完整参考：
- 组件源码：`src/components/aurora-plus/button/AuroraButton.vue`
- 案例代码：`src/components/aurora-plus/button/source-codes.ts`
- 展示页面：`src/views/library/ComponentLibrary.vue` (button 部分)
