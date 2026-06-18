---
name: aurora-form-harness
description: Aurora项目表单开发标准操作手册。基于VeeValidate 4 + Yup，提供表单开发的标准模板、验证规范和常见场景解决方案。
trigger:
  - aurora-form-harness
  - 表单开发
  - form
  - veevalidate
---

# Aurora 表单开发Harness - 表单组件标准操作手册

## 核心理念

表单是用户交互的核心入口。好的表单应该**验证完善、反馈及时、易于使用**。本Harness提供基于VeeValidate + Yup的表单开发规范，防止AI生成验证缺失、用户体验差的表单代码。

## 一、技术栈

- **VeeValidate 4**：表单验证框架
- **Yup**：schema验证库
- **Reka UI**：headless UI组件（可选）
- **DaisyUI**：表单样式

## 二、表单开发标准流程

### 2.1 开发步骤

```
1. 定义表单数据类型（interface）
2. 定义Yup验证schema
3. 创建useForm实例
4. 绑定表单字段（useField）
5. 渲染表单模板
6. 处理提交逻辑
7. 处理错误展示
```

### 2.2 标准模板

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useForm, useField } from 'vee-validate'
import * as yup from 'yup'
import type { InferType } from 'yup'

// ========== 类型定义 ==========
/**
 * 表单数据类型
 */
export interface OrderFormData {
  /** 订单名称 */
  name: string
  /** 订单金额 */
  amount: number
  /** 订单类型 */
  type: string
  /** 备注 */
  remark?: string
}

// ========== Yup验证Schema ==========
const schema = yup.object({
  name: yup
    .string()
    .required('请输入订单名称')
    .min(2, '订单名称至少2个字符')
    .max(50, '订单名称最多50个字符'),
  amount: yup
    .number()
    .required('请输入订单金额')
    .min(0.01, '金额必须大于0')
    .typeError('请输入有效的金额'),
  type: yup
    .string()
    .required('请选择订单类型')
    .oneOf(['buy', 'sell'], '请选择有效的订单类型'),
  remark: yup
    .string()
    .max(200, '备注最多200个字符')
    .optional()
})

type FormValues = InferType<typeof schema>

// ========== Props & Emits ==========
interface Props {
  initialData?: Partial<OrderFormData>
  submitLoading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  initialData: () => ({}),
  submitLoading: false
})

const emit = defineEmits<{
  submit: [data: OrderFormData]
  cancel: []
}>()

// ========== Form实例 ==========
const { handleSubmit, resetForm } = useForm<FormValues>({
  validationSchema: schema,
  initialValues: {
    name: props.initialData.name || '',
    amount: props.initialData.amount || undefined,
    type: props.initialData.type || '',
    remark: props.initialData.remark || ''
  }
})

// ========== 字段定义 ==========
const { value: name, errorMessage: nameError } = useField<string>('name')
const { value: amount, errorMessage: amountError } = useField<number>('amount')
const { value: type, errorMessage: typeError } = useField<string>('type')
const { value: remark, errorMessage: remarkError } = useField<string>('remark')

// ========== 方法 ==========
const onSubmit = handleSubmit((values) => {
  emit('submit', values as OrderFormData)
})

function handleCancel() {
  resetForm()
  emit('cancel')
}
</script>

<template>
  <form @submit="onSubmit" class="space-y-4">
    <!-- 名称字段 -->
    <div class="form-control">
      <label class="label">
        <span class="label-text">订单名称 <span class="text-error">*</span></span>
      </label>
      <input
        v-model="name"
        type="text"
        class="input input-bordered"
        :class="{ 'input-error': nameError }"
        placeholder="请输入订单名称"
      />
      <label v-if="nameError" class="label">
        <span class="label-text-alt text-error">{{ nameError }}</span>
      </label>
    </div>

    <!-- 金额字段 -->
    <div class="form-control">
      <label class="label">
        <span class="label-text">订单金额 <span class="text-error">*</span></span>
      </label>
      <input
        v-model.number="amount"
        type="number"
        step="0.01"
        class="input input-bordered"
        :class="{ 'input-error': amountError }"
        placeholder="请输入订单金额"
      />
      <label v-if="amountError" class="label">
        <span class="label-text-alt text-error">{{ amountError }}</span>
      </label>
    </div>

    <!-- 类型字段 -->
    <div class="form-control">
      <label class="label">
        <span class="label-text">订单类型 <span class="text-error">*</span></span>
      </label>
      <select
        v-model="type"
        class="select select-bordered"
        :class="{ 'select-error': typeError }"
      >
        <option value="">请选择</option>
        <option value="buy">买入</option>
        <option value="sell">卖出</option>
      </select>
      <label v-if="typeError" class="label">
        <span class="label-text-alt text-error">{{ typeError }}</span>
      </label>
    </div>

    <!-- 备注字段 -->
    <div class="form-control">
      <label class="label">
        <span class="label-text">备注</span>
      </label>
      <textarea
        v-model="remark"
        class="textarea textarea-bordered"
        :class="{ 'textarea-error': remarkError }"
        placeholder="请输入备注（可选）"
        rows="3"
      ></textarea>
      <label v-if="remarkError" class="label">
        <span class="label-text-alt text-error">{{ remarkError }}</span>
      </label>
    </div>

    <!-- 操作按钮 -->
    <div class="flex justify-end gap-2 pt-4">
      <button 
        type="button" 
        class="btn btn-ghost"
        @click="handleCancel"
      >
        取消
      </button>
      <button 
        type="submit" 
        class="btn btn-primary"
        :class="{ 'loading': submitLoading }"
        :disabled="submitLoading"
      >
        提交
      </button>
    </div>
  </form>
</template>
```

## 三、Yup验证规范

### 3.1 常用验证规则

```typescript
// 字符串
yup.string()
  .required('必填项')
  .min(2, '最少2个字符')
  .max(50, '最多50个字符')
  .email('请输入有效的邮箱')
  .matches(/^[a-zA-Z]+$/, '只能输入字母')

// 数字
yup.number()
  .required('必填项')
  .min(0, '不能小于0')
  .max(100, '不能大于100')
  .integer('必须为整数')
  .typeError('请输入有效的数字')

// 日期
yup.date()
  .required('必填项')
  .min(new Date(), '不能早于今天')
  .typeError('请输入有效的日期')

// 数组
yup.array()
  .min(1, '至少选择一项')
  .max(5, '最多选择5项')

// 布尔
yup.boolean()
  .oneOf([true], '必须同意')

// 枚举
yup.string()
  .oneOf(['option1', 'option2'], '请选择有效选项')
```

### 3.2 自定义验证

```typescript
// 自定义验证方法
yup.string().test(
  'is-valid-code',
  '请输入有效的验证码',
  (value) => {
    if (!value) return true
    return /^\d{6}$/.test(value)
  }
)

// 自定义验证（异步）
yup.string().test(
  'is-unique',
  '该名称已存在',
  async (value) => {
    if (!value) return true
    const exists = await checkNameExists(value)
    return !exists
  }
)

// 字段联动验证
yup.object({
  password: yup.string().required('请输入密码'),
  confirmPassword: yup
    .string()
    .required('请确认密码')
    .oneOf([yup.ref('password')], '两次输入的密码不一致')
})
```

### 3.3 错误消息规范

```typescript
// 错误消息应该：
// 1. 明确指出了问题
// 2. 告诉用户如何修正
// 3. 使用中文

const schema = yup.object({
  name: yup
    .string()
    .required('请输入名称')  // ✅ 明确+指导
    .min(2, '名称至少2个字符'),
  
  // ❌ 避免这种模糊的消息
  email: yup
    .string()
    .required('必填')  // ❌ 太简略
    .email('格式错误')  // ❌ 不够具体
})
```

## 四、表单组件设计规范

### 4.1 表单组件接口

```typescript
interface FormProps<T> {
  /** 初始数据（编辑模式） */
  initialData?: Partial<T>
  /** 提交加载状态 */
  submitLoading?: boolean
  /** 是否只读 */
  readonly?: boolean
}

interface FormEmits<T> {
  /** 表单提交 */
  submit: [data: T]
  /** 取消/关闭 */
  cancel: []
  /** 值变更（支持v-model） */
  'update:modelValue': [data: Partial<T>]
}
```

### 4.2 表单布局规范

```vue
<template>
  <!-- 单列布局（默认） -->
  <form class="space-y-4">
    <!-- 字段 -->
  </form>

  <!-- 双列布局 -->
  <form class="grid grid-cols-2 gap-4">
    <!-- 字段 -->
  </form>

  <!-- 三列布局（仅适用于简单表单） -->
  <form class="grid grid-cols-3 gap-4">
    <!-- 字段 -->
  </form>
</template>
```

### 4.3 字段排列顺序

1. **必填字段在前**，可选字段在后
2. **相关字段相邻**（如：开始时间-结束时间）
3. **重要字段在上**，次要字段在下
4. **操作按钮在底部**

## 五、常见表单场景

### 5.1 搜索表单

```vue
<script setup lang="ts">
import { useForm, useField } from 'vee-validate'
import * as yup from 'yup'

const schema = yup.object({
  keyword: yup.string().optional(),
  status: yup.string().optional(),
  dateRange: yup.array().optional()
})

const { handleSubmit } = useForm({
  validationSchema: schema,
  initialValues: {
    keyword: '',
    status: '',
    dateRange: []
  }
})

const onSubmit = handleSubmit((values) => {
  emit('search', values)
})
</script>

<template>
  <form @submit="onSubmit" class="flex gap-4 items-end">
    <div class="form-control">
      <input v-model="keyword" class="input input-bordered" placeholder="关键词" />
    </div>
    <div class="form-control">
      <select v-model="status" class="select select-bordered">
        <option value="">全部状态</option>
        <option value="active">启用</option>
        <option value="inactive">禁用</option>
      </select>
    </div>
    <button type="submit" class="btn btn-primary">搜索</button>
    <button type="button" class="btn btn-ghost" @click="resetForm">重置</button>
  </form>
</template>
```

### 5.2 弹窗表单

```vue
<script setup lang="ts">
// 弹窗表单需要处理关闭时重置
import { watch } from 'vue'

interface Props {
  visible: boolean
}

const props = defineProps<Props>()
const { resetForm } = useForm({...})

// 弹窗关闭时重置表单
watch(() => props.visible, (visible) => {
  if (!visible) {
    resetForm()
  }
})
</script>

<template>
  <Teleport to="body">
    <dialog :open="visible" class="modal">
      <div class="modal-box">
        <h3 class="font-bold text-lg">新增订单</h3>
        <!-- 表单内容 -->
        <div class="modal-action">
          <button class="btn" @click="emit('cancel')">取消</button>
          <button class="btn btn-primary" @click="onSubmit">确定</button>
        </div>
      </div>
    </dialog>
  </Teleport>
</template>
```

### 5.3 分步表单

```vue
<script setup lang="ts">
const currentStep = ref(1)
const totalSteps = 3

const stepSchemas = [
  yup.object({ /* 第一步验证 */ }),
  yup.object({ /* 第二步验证 */ }),
  yup.object({ /* 第三步验证 */ })
]

function handleNext() {
  // 验证当前步骤
  // 通过后进入下一步
}

function handlePrev() {
  currentStep.value--
}
</script>

<template>
  <div>
    <!-- 步骤指示器 -->
    <ul class="steps">
      <li 
        v-for="step in totalSteps" 
        :key="step"
        class="step"
        :class="{ 'step-primary': step <= currentStep }"
      >
        步骤 {{ step }}
      </li>
    </ul>
    
    <!-- 步骤内容 -->
    <div class="mt-4">
      <StepOne v-if="currentStep === 1" />
      <StepTwo v-if="currentStep === 2" />
      <StepThree v-if="currentStep === 3" />
    </div>
  </div>
</template>
```

## 六、表单开发检查清单

### 6.1 开发前

- [ ] 确认表单字段和验证规则
- [ ] 确认是新增还是编辑模式
- [ ] 确认表单提交后的行为

### 6.2 开发中

- [ ] 每个字段都有Yup验证
- [ ] 必填字段有星号标记
- [ ] 错误消息清晰明确
- [ ] 表单有加载状态
- [ ] 表单有关闭/取消功能

### 6.3 开发后

- [ ] 验证规则正常工作
- [ ] 错误提示正确显示
- [ ] 提交按钮有加载状态
- [ ] 表单重置功能正常
- [ ] 键盘操作支持（Tab、Enter）

## 七、常见反模式

### 7.1 缺少验证

```typescript
// ❌ 错误：没有验证
const { handleSubmit } = useForm()

// ✅ 正确：完善的验证
const schema = yup.object({
  name: yup.string().required('请输入名称')
})
const { handleSubmit } = useForm({ validationSchema: schema })
```

### 7.2 验证消息不清晰

```typescript
// ❌ 错误：模糊的验证消息
.required('必填')

// ✅ 正确：具体的验证消息
.required('请输入订单名称')
```

### 7.3 不处理加载状态

```vue
<!-- ❌ 错误：没有加载状态 -->
<button type="submit">提交</button>

<!-- ✅ 正确：有加载状态 -->
<button 
  type="submit" 
  :class="{ 'loading': loading }"
  :disabled="loading"
>
  提交
</button>
```

## 完成标准（Scripts验证）

代码生成完成后，必须通过以下验证：

### 必须通过的Scripts验证

1. **类型检查**：`npm run type-check` 通过（0个类型错误）
2. **代码规范**：`npm run lint` 通过（0个lint错误）
3. **代码格式**：`npm run format:check` 通过（格式正确）
4. **单元测试**：`npm run test` 通过（所有测试通过，如有）
5. **构建验证**：`npm run build` 通过（构建成功）

### 表单特定检查

- [ ] 表单字段有完整的类型定义
- [ ] 验证规则完整（必填、格式、范围等）
- [ ] 错误提示清晰友好
- [ ] 提交时有loading状态
- [ ] 表单在浏览器中正常工作（如可测试）

### 禁止行为

- ❌ 不得修改tsconfig.json/eslintrc放宽规则
- ❌ 不得使用@ts-ignore或eslint-disable绕过检查
- ❌ 不得删除或跳过失败的测试

**只有所有验证通过，才算完成本Skill的开发任务。**

---

**记住：表单是用户与系统交互的主要方式。完善的验证、清晰的反馈、良好的用户体验是表单开发的三大核心。遵循本Harness，让AI生成用户友好的表单代码。**
