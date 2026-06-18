# 自动化文档一致性检查规范

## 目的

防止需求遗漏、范围蔓延、验收不到位。通过结构化检查，让 reviewer 从"逐行对照"升级为"审查异常"。

## 检查项

### 1. 需求覆盖度检查

**检查内容**：需求文档中的每个功能点是否在计划中有对应实现

**检查方式**：
```typescript
function checkRequirementCoverage(requirementReport: string, plan: string): Issue[] {
  const requirements = extractFunctionalRequirements(requirementReport)
  const issues = []
  
  for (const req of requirements) {
    // 检查需求关键词是否在计划中出现
    const keywords = extractKeywords(req.text)
    const foundInPlan = keywords.some(kw => plan.includes(kw))
    
    if (!foundInPlan) {
      issues.push({
        severity: 'Major',
        type: '需求遗漏',
        message: `需求 "${req.text}" 在计划文档中未找到对应实现`,
        suggestion: '在计划中补充对应实现步骤，或确认需求变更'
      })
    }
  }
  
  return issues
}
```

**判定标准**：
- ✅ 通过：所有需求都有计划对应
- ⚠️ 有条件通过：有遗漏但已标注为"二期"或"后续"
- ❌ 不通过：有遗漏且无说明

---

### 2. 文件变更范围检查

**检查内容**：计划中的文件清单是否与实际变更一致

**检查方式**：
```typescript
function checkFileChangeScope(plan: string, codeChanges: string): Issue[] {
  const plannedFiles = extractPlannedFiles(plan)
  const actualFiles = extractChangedFiles(codeChanges)
  
  const issues = []
  
  // 计划内文件未变更
  const missingFiles = plannedFiles.filter(f => !actualFiles.includes(f))
  for (const file of missingFiles) {
    issues.push({
      severity: 'Major',
      type: '计划内文件未变更',
      message: `计划中的文件 ${file} 未被修改`,
      suggestion: '确认是否遗漏实现，或从计划中移除'
    })
  }
  
  // 计划外文件被变更
  const unexpectedFiles = actualFiles.filter(f => !plannedFiles.includes(f))
  for (const file of unexpectedFiles) {
    issues.push({
      severity: 'Minor',
      type: '计划外文件被变更',
      message: `未在计划中的文件 ${file} 被修改`,
      suggestion: '确认是否为必要变更，如必要需更新计划'
    })
  }
  
  return issues
}
```

**判定标准**：
- ✅ 通过：所有计划文件都已变更，无计划外变更
- ⚠️ 有条件通过：有 Minor 级别的计划外变更（如配置文件）
- ❌ 不通过：有 Major 级别的计划内文件未变更

---

### 3. 依赖新增检查

**检查内容**：是否引入了计划外的新依赖

**检查方式**：
```typescript
function checkDependencyChanges(
  packageBefore: PackageJson, 
  packageAfter: PackageJson
): Issue[] {
  const newDeps = diffDependencies(packageBefore, packageAfter)
  const issues = []
  
  for (const dep of newDeps) {
    if (!dep.is_dev && !dep.was_approved) {
      issues.push({
        severity: 'Major',
        type: '新增生产依赖',
        message: `新增生产依赖 ${dep.name}@${dep.version}`,
        suggestion: '需审批：评估 bundle size 影响、兼容性、许可证'
      })
    }
  }
  
  return issues
}
```

**判定标准**：
- ✅ 通过：无新增依赖，或新增依赖已审批
- ❌ 不通过：新增生产依赖未审批

---

### 4. 验收标准验证检查

**检查内容**：每个验收标准是否有对应的测试或验证方式

**检查方式**：
```typescript
function checkAcceptanceCriteria(
  requirementReport: string, 
  testFiles: string[],
  codeChanges: string
): Issue[] {
  const criteria = extractAcceptanceCriteria(requirementReport)
  const issues = []
  
  for (const criterion of criteria) {
    // 检查是否有测试覆盖
    const hasTest = testFiles.some(tf => 
      tf.includes(criterion.keyword) || 
      readFile(tf).includes(criterion.test_hint)
    )
    
    // 检查代码中是否有对应实现
    const hasImplementation = codeChanges.includes(criterion.keyword)
    
    if (!hasImplementation) {
      issues.push({
        severity: 'Critical',
        type: '验收标准未实现',
        message: `验收标准 "${criterion.text}" 无对应实现`,
        suggestion: '补充实现或更新验收标准'
      })
    } else if (!hasTest && criterion.needs_test) {
      issues.push({
        severity: 'Major',
        type: '验收标准无测试',
        message: `验收标准 "${criterion.text}" 有实现但无测试`,
        suggestion: '补充测试用例'
      })
    }
  }
  
  return issues
}
```

**判定标准**：
- ✅ 通过：所有验收标准都有实现和测试
- ⚠️ 有条件通过：有实现但无测试（纯 UI 展示类）
- ❌ 不通过：有验收标准无实现

---

### 5. AI 幻觉检查

**检查内容**：计划中引用的文件路径是否真实存在

**检查方式**：
```typescript
async function checkAIHallucination(plan: string): Promise<Issue[]> {
  const fileReferences = extractFileReferences(plan)
  const issues = []
  
  for (const ref of fileReferences) {
    const exists = await fileExists(ref.path)
    if (!exists) {
      issues.push({
        severity: 'Major',
        type: '引用不存在的文件',
        message: `计划引用的文件不存在：${ref.path}`,
        suggestion: '确认文件路径正确，或标注为"需新建"'
      })
    }
  }
  
  // 检查模糊表述
  const vaguePatterns = ['应该有', '可能已有', '类似组件', '项目中已有']
  for (const pattern of vaguePatterns) {
    if (plan.includes(pattern)) {
      issues.push({
        severity: 'Minor',
        type: '模糊表述',
        message: `计划中出现模糊表述："${pattern}"`,
        suggestion: '替换为具体的文件路径或明确标注"需新建"'
      })
    }
  }
  
  return issues
}
```

**判定标准**：
- ✅ 通过：所有引用文件存在，无模糊表述
- ⚠️ 有条件通过：有 Minor 级别模糊表述
- ❌ 不通过：引用不存在的文件

---

## 执行时机

| 阶段 | 检查项 | 执行者 |
|------|--------|--------|
| Stage 3（方案设计） | 需求覆盖度、AI 幻觉 | plan-designer 自检 |
| Stage 5（自检修正） | 文件变更范围 | specialist 自检 |
| Stage 6（验证确认） | 依赖新增、验收标准验证 | aurora-dev |
| Stage 7（代码审查） | 全部检查项 | aurora-reviewer |

## 输出格式

```json
{
  "task_id": "20260605-1430-market-table",
  "check_time": "2026-06-05T15:00:00Z",
  "checks": [
    {
      "name": "需求覆盖度",
      "passed": false,
      "issues": [
        {
          "severity": "Major",
          "type": "需求遗漏",
          "message": "需求 '支持导出 Excel' 在计划中未找到对应实现",
          "suggestion": "在计划中补充导出功能实现步骤"
        }
      ]
    },
    {
      "name": "文件变更范围",
      "passed": true,
      "issues": []
    }
  ],
  "summary": {
    "total_issues": 1,
    "critical": 0,
    "major": 1,
    "minor": 0
  }
}
```

## 与 Reviewer 的关系

自动化检查**不替代** reviewer，而是**辅助** reviewer：

- **自动化**：发现"遗漏""不一致"等结构化问题
- **Reviewer**：审查逻辑正确性、代码质量、设计合理性

Reviewer 应优先处理自动化检查发现的问题，再投入深度审查。
