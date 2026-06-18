# Skill: aurora-gh-fix-ci

# Aurora GitHub CI 修复 Harness

## 概述

本 Skill 用于在 Aurora 工作流中修复 GitHub Actions CI 失败。通过调用 Codex 的 gh-fix-ci 能力，结合 Aurora 的规范体系，实现自动化的 CI 问题诊断与修复。

## 适用场景

- GitHub Actions 工作流失败
- PR checks 未通过
- CI 配置错误修复
- 测试在 CI 中失败但在本地通过

## 前置条件

1. 已安装 GitHub CLI (`gh`)
2. 已认证：`gh auth login`（需要 repo + workflow 权限）
3. 当前目录在 git 仓库内

## 工作流程

### Stage 1: 验证环境

```bash
# 检查 gh 认证状态
gh auth status

# 检查当前分支的 PR
gh pr view --json number,url
```

### Stage 2: 诊断问题

```bash
# 方式 1：使用封装脚本（推荐）
python "harness/skills/aurora-gh-fix-ci/scripts/inspect_pr_checks.py" --repo "." --pr "<PR-number-or-URL>"

# 方式 2：手动检查
gh pr checks <pr> --json name,state,bucket,link,startedAt,completedAt,workflow
```

### Stage 3: 分析失败日志

```bash
# 获取运行日志
gh run view <run_id> --log

# 或获取 job 日志
gh api "/repos/<owner>/<repo>/actions/jobs/<job_id>/logs"
```

### Stage 4: 制定修复计划

根据失败原因分类：

| 失败类型 | 常见原因 | 修复策略 |
|---------|---------|---------|
| 依赖安装失败 | lock 文件不一致 | 更新 lock 文件 |
| 测试失败 | 测试用例问题 | 修复测试或代码 |
| 类型检查失败 | TypeScript 错误 | 修复类型问题 |
| Lint 失败 | 代码规范问题 | 运行 lint --fix |
| 构建失败 | 构建配置问题 | 检查 vite/webpack 配置 |
| 环境问题 | Node 版本不匹配 | 更新 CI 配置中的 node 版本 |

### Stage 5: 执行修复

在 Aurora 规范约束下执行修复：
1. 修改代码/配置
2. 本地验证：`npm run type-check && npm run lint && npm run test`
3. 提交修复

### Stage 6: 验证修复

```bash
# 重新检查 PR status
gh pr checks <pr>

# 或触发重新运行
gh run rerun <run_id>
```

## 与 Codex 的集成

当 Aurora 主 Agent 路由 CI 修复任务到 `aurora-codex-bridge` 时：

1. Bridge Agent 读取本 Skill
2. 构建 Codex 指令，包含：
   - 失败检查信息
   - 相关代码文件
   - Aurora 规范约束
3. 调用 Codex CLI 执行修复
4. Codex 返回修复方案
5. Bridge Agent 转换为 Aurora 格式
6. 执行 Aurora Scripts 验证
7. 交付修复结果

## 质量标准

- [ ] CI 配置修改符合项目规范
- [ ] 修复后本地 Scripts 验证通过
- [ ] 修复后 CI 检查通过
- [ ] 工作记录已生成

## 文件结构

```
harness/skills/aurora-gh-fix-ci/
├── SKILL.md                          # 本文件
└── scripts/
    └── inspect_pr_checks.py          # 从 Codex 导入的诊断脚本
```

## 版本

- **版本**: v1.0.0
- **创建日期**: 2026-06-04
- **来源**: Codex gh-fix-ci skill (适配 Aurora 规范)
