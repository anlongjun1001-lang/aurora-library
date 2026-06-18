# 重构指南（测试驱动下的安全重构）

本文档描述在 TDD 流程中如何安全地进行重构。

## 核心原则

**重构的前提**：所有测试必须当前通过。

**重构的定义**：只改变代码结构，不改变代码行为。

**重构的时机**：绿阶段之后，下一个红阶段之前。

---

## 重构检查清单

开始重构前，必须确认：

- [ ] 所有测试当前都是通过的（Green 状态）
- [ ] 重构范围明确（只改当前功能，不引入新功能）
- [ ] 理解当前代码的行为（通过测试用例理解）
- [ ] 有版本控制（可以回退）

重构完成后，必须确认：

- [ ] 所有测试仍然通过
- [ ] 没有测试因为实现变化而失效
- [ ] 如果测试需要修改，确认是测试绑定实现细节导致的（应同步修改测试）

---

## 常见重构操作

### 1. 提取函数/组件

**何时提取**：
- 函数超过 20 行
- 一段代码有明确的功能边界
- 同一逻辑在多处重复

**示例**：
```typescript
// 重构前
const handleSubmit = () => {
  if (!email.value) {
    error.value = '邮箱必填'
    return
  }
  if (!email.value.includes('@')) {
    error.value = '邮箱格式不正确'
    return
  }
  if (!password.value) {
    error.value = '密码必填'
    return
  }
  if (password.value.length < 6) {
    error.value = '密码至少6位'
    return
  }
  // ...
}

// 重构后
const validateField = (field: string, value: string): string | null => {
  switch (field) {
    case 'email':
      if (!value) return '邮箱必填'
      if (!value.includes('@')) return '邮箱格式不正确'
      return null
    case 'password':
      if (!value) return '密码必填'
      if (value.length < 6) return '密码至少6位'
      return null
    default:
      return null
  }
}

const handleSubmit = () => {
  const emailError = validateField('email', email.value)
  if (emailError) {
    error.value = emailError
    return
  }
  
  const passwordError = validateField('password', password.value)
  if (passwordError) {
    error.value = passwordError
    return
  }
  // ...
}
```

### 2. 重命名

**何时重命名**：
- 变量名不能清晰表达用途
- 函数名与行为不符
- 使用了缩写或拼音

**示例**：
```typescript
// 重构前
const fn = (d: string) => { /* ... */ }  // 不清晰

// 重构后
const formatDate = (dateString: string) => { /* ... */ }  // 清晰
```

### 3. 消除重复

**何时消除**：
- 相同的逻辑出现在两处以上
- 类似逻辑只有微小差异

**示例**：
```typescript
// 重构前
const validateEmail = (email: string) => {
  if (!email) return '邮箱必填'
  if (!email.includes('@')) return '邮箱格式不正确'
  return null
}

const validateUsername = (username: string) => {
  if (!username) return '用户名必填'
  if (username.length < 3) return '用户名至少3位'
  return null
}

// 重构后
interface ValidationRule {
  required?: boolean
  minLength?: number
  pattern?: RegExp
}

const validateField = (
  value: string, 
  fieldName: string, 
  rules: ValidationRule
): string | null => {
  if (rules.required && !value) {
    return `${fieldName}必填`
  }
  if (rules.minLength && value.length < rules.minLength) {
    return `${fieldName}至少${rules.minLength}位`
  }
  if (rules.pattern && !rules.pattern.test(value)) {
    return `${fieldName}格式不正确`
  }
  return null
}
```

### 4. 简化条件表达式

**何时简化**：
- 嵌套 if 超过 3 层
- 条件判断复杂难懂

**示例**：
```typescript
// 重构前
if (user) {
  if (user.isActive) {
    if (user.hasPermission) {
      // ...
    }
  }
}

// 重构后
const canAccess = user?.isActive && user?.hasPermission
if (canAccess) {
  // ...
}
```

### 5. 拆分组件

**何时拆分**：
- 组件超过 200 行
- 组件处理多个独立功能
- 部分 UI 逻辑可以复用

**示例**：
```vue
<!-- 重构前：一个巨大的表单组件 -->
<template>
  <form>
    <!-- 20+ 个输入框 -->
    <!-- 复杂的验证逻辑 -->
    <!-- 提交处理 -->
  </form>
</template>

<!-- 重构后：拆分为多个小组件 -->
<template>
  <form>
    <FormField 
      v-for="field in fields" 
      :key="field.name"
      v-bind="field"
      v-model="formData[field.name]"
    />
    
    <SubmitButton :disabled="!isValid" @click="handleSubmit" />
  </form>
</template>
```

---

## 重构时的测试处理

### 情况 1：测试不受影响

大部分重构（重命名、提取函数、简化条件）不会改变测试，因为测试验证的是行为而非实现。

### 情况 2：测试需要同步更新

如果重构改变了被测代码的接口（如函数签名变化），测试需要同步更新。

**注意**：如果重构导致大量测试失效，说明测试过度绑定了实现细节。应该：
1. 回退重构
2. 先修改测试，使其更关注行为
3. 重新进行重构

### 情况 3：测试绑定实现细节

以下情况说明测试绑定了实现细节，需要重构测试：

```typescript
// 坏：测试内部状态
test('提交后内部状态变为 submitted', () => {
  const wrapper = mount(Form)
  await wrapper.find('button').trigger('click')
  expect(wrapper.vm.internalState).toBe('submitted')  // 绑定实现
})

// 好：测试用户可见的行为
test('提交成功后显示确认信息', () => {
  const wrapper = mount(Form)
  await wrapper.find('button').trigger('click')
  expect(wrapper.text()).toContain('提交成功')  // 测试行为
})
```

---

## 重构流程

```
1. 确认所有测试通过
2. 小步重构（一次只做一种重构）
3. 运行测试
4. 如果测试失败：
   a. 如果是预期内的（接口变化），更新测试
   b. 如果是意外的，回退并分析
5. 重复步骤 2-4 直到完成
6. 运行全量测试确认无副作用
```

---

## 禁止事项

- ❌ 在测试失败状态下重构
- ❌ 重构时引入新功能
- ❌ 一次进行多种重构（增加回滚难度）
- ❌ 重构时不运行测试（可能引入隐性 bug）
- ❌ 为了"完美"而过度重构（YAGNI 原则）
