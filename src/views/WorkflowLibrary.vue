<script setup lang="ts">
import { ref } from 'vue'

const activeStage = ref<number | null>(null)

const stages = [
  {
    num: 0,
    title: '任务触发判断',
    desc: '评估需求复杂度（1-5档），判断是否能走快速修正路径',
    agent: '主 Agent (k2p6)',
    color: '#3B82F6',
  },
  {
    num: 1,
    title: '需求理解',
    desc: '深度分析需求，确认功能边界、数据来源、验收标准',
    agent: '需求分析专家 (gpt-5.5)',
    color: '#8B5CF6',
  },
  {
    num: 3,
    title: '方案设计',
    desc: '技术选型、文件变更清单、实现步骤、风险评估',
    agent: '方案设计专家 (gpt-5.5)',
    color: '#10B981',
  },
  {
    num: 4,
    title: '代码生成',
    desc: '按方案执行代码变更，编写测试用例',
    agent: '开发专家 (deepseek-v4-pro)',
    color: '#F59E0B',
  },
  {
    num: 6,
    title: '验证确认',
    desc: 'Scripts 硬门禁：type-check + lint + format + test',
    agent: '主 Agent (k2p6)',
    color: '#EF4444',
  },
  {
    num: 8,
    title: '交付验收',
    desc: '用户按验收清单逐项确认，通过后方可标记完成',
    agent: '用户 + 主 Agent',
    color: '#14B8A6',
  },
]

const complexityLevels = [
  {
    level: '1 档',
    name: '快速修正',
    desc: '文案修改、样式调整、简单 bugfix',
    files: '1-2 个文件',
    time: '5-15 分钟',
    color: '#10B981',
    bgColor: '#ECFDF5',
  },
  {
    level: '2 档',
    name: '简单任务',
    desc: '组件 props 调整、简单逻辑添加',
    files: '2-3 个文件',
    time: '30 分钟 - 1 小时',
    color: '#3B82F6',
    bgColor: '#EBF4FF',
  },
  {
    level: '3 档',
    name: '标准任务',
    desc: '新功能开发、多文件联动、涉及状态管理',
    files: '4-6 个文件',
    time: '2-4 小时',
    color: '#F59E0B',
    bgColor: '#FEF3C7',
  },
  {
    level: '4 档',
    name: '复杂任务',
    desc: '跨模块改造、共享组件变更、架构调整',
    files: '多个模块',
    time: '半天 - 1 天',
    color: '#EF4444',
    bgColor: '#FEF2F2',
  },
  {
    level: '5 档',
    name: 'Epic',
    desc: '大型重构、多模块协作、技术栈升级',
    files: '整个系统',
    time: '多天',
    color: '#7C3AED',
    bgColor: '#F3E8FF',
  },
]

const redLines = [
  { title: '所有任务必须生成需求文档和计划文档', desc: '即使 1 档任务也需要简要记录' },
  { title: '未经用户确认不得进入下一阶段', desc: '"需求无误" → "可以开始" → 编码 → "验收通过"' },
  { title: 'Scripts 验证不可跳过', desc: 'type-check(0错误) + lint + format + test(全通过)' },
  { title: '代码完成 ≠ 需求完成', desc: '必须通过用户验收后才能标记完成' },
  { title: '禁止修改共享组件而不做 Pre-flight', desc: '必须盘点所有调用方，评估契约影响' },
  { title: '所有资源必须从资源库获取', desc: '图标、图片、颜色、组件，禁止私自引入外部资源' },
  { title: '新增资源必须同步到资源库', desc: '获得用户确认后，同步更新到 /library 对应页面' },
]

const resourceRules = [
  {
    category: '图标',
    icon: 'M4 8h4V4H4v4zm6 12h4v-4h-4v4zm-6 0h4v-4H4v4zm0-6h4v-4H4v4zm6 0h4v-4h-4v4zm6-10v4h4V4h-4zm-6 4h4V4h-4v4zm6 6h4v-4h-4v4zm0 6h4v-4h-4v4z',
    rules: [
      '必须使用 src/assets/icons/svg/ 目录下的已有图标',
      '纯色图标：使用 FontIcon 写法 <i class="iconfont icon-xxx">',
      '多色图标：使用 Img 标签 <img src="/icons/xxx.svg">',
      '禁止引入外部图标库（FontAwesome、Material Icons 等）',
      '如需新图标，先查询 /library/icons，确认不存在后向用户申请',
    ],
    color: '#3B82F6',
    bgColor: '#EBF4FF',
  },
  {
    category: '图片',
    icon: 'M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z',
    rules: [
      '必须使用 src/assets/images/ 或 public/ 目录下的已有图片',
      '禁止引入外部图片链接（CDN、第三方图床等）',
      '禁止在代码中硬编码 base64 图片（完全禁止，无例外）',
      '如需新图片，先查询 /library/images，确认不存在后向用户申请',
    ],
    color: '#10B981',
    bgColor: '#ECFDF5',
  },
  {
    category: '颜色',
    icon: 'M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8zm-5.5 9c-.83 0-1.5-.67-1.5-1.5S5.67 9 6.5 9 8 9.67 8 10.5 7.33 12 6.5 12zm3-4C8.67 8 8 7.33 8 6.5S8.67 5 9.5 5s1.5.67 1.5 1.5S10.33 8 9.5 8zm5 0c-.83 0-1.5-.67-1.5-1.5S13.67 5 14.5 5s1.5.67 1.5 1.5S15.33 8 14.5 8zm3 4c-.83 0-1.5-.67-1.5-1.5S16.67 9 17.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z',
    rules: [
      '必须使用项目定义的颜色变量或 DaisyUI 语义色',
      '禁止硬编码十六进制颜色值（如 #FF0000）',
      '禁止引入新的 CSS 变量或主题色（除非获批准）',
      '查看可用颜色：/library/colors，确需新增向用户申请',
    ],
    color: '#F59E0B',
    bgColor: '#FEF3C7',
  },
  {
    category: '组件',
    icon: 'M4 8h4V4H4v4zm6 12h4v-4h-4v4zm-6 0h4v-4H4v4zm0-6h4v-4H4v4zm6 0h4v-4h-4v4zm6-10v4h4V4h-4zm-6 4h4V4h-4v4zm6 6h4v-4h-4v4zm0 6h4v-4h-4v4z',
    rules: [
      '必须使用项目已有的组件（Aurora UI、Aurora Plus）',
      '禁止引入外部 UI 库（Element Plus、Ant Design Vue 等）',
      '禁止在业务代码中重复实现已有组件的功能',
      '查看可用组件：/library/components，确需新增向用户申请',
    ],
    color: '#8B5CF6',
    bgColor: '#F3E8FF',
  },
]

const quickTips = [
  {
    icon: 'M13 10V3L4 14h7v7l9-11h-7z',
    title: '快速修正路径',
    desc: '1 档低风险任务可走轻量流程：简述 → 确认 → 修改 → 验证，跳过需求分析和方案设计',
  },
  {
    icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
    title: '用户确认点',
    desc: 'Stage 1: "需求无误" → Stage 3: "可以开始" → Stage 8: "验收通过"，三个关键确认不可跳过',
  },
  {
    icon: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z',
    title: 'AI 幻觉防护',
    desc: 'Agent 引用代码时必须提供文件路径和验证方式，禁止"应该有""可能已有"等模糊表述',
  },
  {
    icon: 'M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
    title: '基线对比',
    desc: '开发前后对比 type-check 和 lint 结果，防止把新问题甩锅给"历史遗留"',
  },
]

const agentRoles = [
  {
    name: '主 Agent (k2p6)',
    role: '任务路由、进度协调、Scripts 硬门禁、用户沟通',
    color: '#3B82F6',
  },
  { name: '需求分析 (gpt-5.5)', role: '需求澄清、边界确认、子需求拆分建议', color: '#8B5CF6' },
  { name: '方案设计 (gpt-5.5)', role: '技术选型、执行计划、风险评估', color: '#10B981' },
  { name: '代码审查 (gpt-5.5)', role: '代码质量、文档一致性、红线检查', color: '#EF4444' },
  {
    name: '开发专家 (deepseek-v4-pro)',
    role: 'API / 表格 / 表单 / 组件 / 测试开发',
    color: '#F59E0B',
  },
]

const docList = [
  {
    category: 'Agent 定义',
    items: [
      { name: 'aurora-dev.md', path: '/workflow-docs/agents/aurora-dev.md' },
      {
        name: 'aurora-requirement-analyst.md',
        path: '/workflow-docs/agents/aurora-requirement-analyst.md',
      },
      { name: 'aurora-plan-designer.md', path: '/workflow-docs/agents/aurora-plan-designer.md' },
      { name: 'aurora-reviewer.md', path: '/workflow-docs/agents/aurora-reviewer.md' },
    ],
  },
  {
    category: '工作流指南',
    items: [
      { name: 'QUALITY-GATES.md', path: '/workflow-docs/guides/QUALITY-GATES.md' },
      { name: 'TASK-PROTOCOL.md', path: '/workflow-docs/guides/TASK-PROTOCOL.md' },
      { name: 'ERROR-HANDLING.md', path: '/workflow-docs/guides/ERROR-HANDLING.md' },
      { name: 'TDD-RED-EVIDENCE.md', path: '/workflow-docs/guides/TDD-RED-EVIDENCE.md' },
    ],
  },
  {
    category: '资源索引',
    items: [{ name: 'RESOURCE-INDEX.md', path: '/workflow-docs/library/RESOURCE-INDEX.md' }],
  },
]
</script>

<template>
  <div class="workflow-page">
    <!-- 头部 -->
    <div class="page-header">
      <div class="header-badge">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
        </svg>
        AI 协作规范
      </div>
      <h1>Aurora Harness 工作流</h1>
      <p>从需求到交付的标准化 AI 协作流程，确保代码质量稳定、风格一致、减少低级错误</p>
    </div>

    <!-- 工作流总览 -->
    <section class="section">
      <h2 class="section-title">
        <span class="title-dot" style="background: #3b82f6"></span>
        工作流总览
      </h2>
      <p class="section-desc">9 个 Stage 构成完整闭环，每个阶段都有明确的责任人和交付标准</p>

      <div class="flow-diagram">
        <div
          v-for="(stage, index) in stages"
          :key="stage.num"
          class="flow-node"
          :class="{ active: activeStage === stage.num }"
          @mouseenter="activeStage = stage.num"
          @mouseleave="activeStage = null"
        >
          <div class="node-num" :style="{ background: stage.color }">
            {{ stage.num }}
          </div>
          <div class="node-content">
            <div class="node-title">{{ stage.title }}</div>
            <div class="node-desc">{{ stage.desc }}</div>
            <div class="node-agent" :style="{ color: stage.color }">{{ stage.agent }}</div>
          </div>
          <div v-if="index < stages.length - 1" class="node-arrow">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#D1D5DB"
              stroke-width="2"
            >
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </section>

    <!-- 复杂度档位 -->
    <section class="section">
      <h2 class="section-title">
        <span class="title-dot" style="background: #f59e0b"></span>
        复杂度档位
      </h2>
      <p class="section-desc">根据任务范围、依赖关系、风险程度自动评估，匹配合适的流程深度</p>

      <div class="complexity-grid">
        <div
          v-for="item in complexityLevels"
          :key="item.level"
          class="complexity-card"
          :style="{ borderColor: item.color }"
        >
          <div class="complexity-header" :style="{ background: item.bgColor }">
            <span class="complexity-level" :style="{ color: item.color }">{{ item.level }}</span>
            <span class="complexity-name">{{ item.name }}</span>
          </div>
          <div class="complexity-body">
            <p class="complexity-desc">{{ item.desc }}</p>
            <div class="complexity-meta">
              <span class="meta-item">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#9CA3AF"
                  stroke-width="2"
                >
                  <path
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                {{ item.files }}
              </span>
              <span class="meta-item">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#9CA3AF"
                  stroke-width="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 6v6l4 2" />
                </svg>
                {{ item.time }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="quick-fix-banner">
        <div class="banner-icon">⚡</div>
        <div class="banner-content">
          <strong>快速修正路径</strong>
          <span>1 档低风险任务可走轻量流程：简述 → 确认 → 修改 → 验证，跳过需求分析和方案设计</span>
        </div>
      </div>
    </section>

    <!-- 核心红线 -->
    <section class="section">
      <h2 class="section-title">
        <span class="title-dot" style="background: #ef4444"></span>
        核心红线（不可违反）
      </h2>
      <p class="section-desc">这些规则是 Aurora Harness 的底线，违反任何一条都视为不合格产出</p>

      <div class="redline-list">
        <div v-for="(item, index) in redLines" :key="index" class="redline-item">
          <div class="redline-num">{{ index + 1 }}</div>
          <div class="redline-content">
            <div class="redline-title">{{ item.title }}</div>
            <div class="redline-desc">{{ item.desc }}</div>
          </div>
        </div>
      </div>
    </section>

    <!-- 资源库使用规范 -->
    <section class="section">
      <h2 class="section-title">
        <span class="title-dot" style="background: #f59e0b"></span>
        资源库使用规范
      </h2>
      <p class="section-desc">开发中使用的所有资源必须从资源库获取，禁止私自引入外部资源</p>

      <div class="resource-grid">
        <div
          v-for="item in resourceRules"
          :key="item.category"
          class="resource-card"
          :style="{ borderColor: item.color }"
        >
          <div class="resource-header" :style="{ background: item.bgColor }">
            <div class="resource-icon" :style="{ background: item.color }">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff">
                <path :d="item.icon" />
              </svg>
            </div>
            <span class="resource-category" :style="{ color: item.color }">{{
              item.category
            }}</span>
          </div>
          <div class="resource-body">
            <ul class="resource-rules">
              <li v-for="(rule, idx) in item.rules" :key="idx">{{ rule }}</li>
            </ul>
          </div>
        </div>
      </div>

      <div class="resource-notice">
        <div class="notice-icon">📋</div>
        <div class="notice-content">
          <strong>新增资源流程</strong>
          <span
            >如需新增资源，必须先确认资源库中是否已存在，如确需新增，获得用户确认后，同步更新到
            /library 对应页面</span
          >
        </div>
      </div>
    </section>

    <!-- 使用技巧 -->
    <section class="section">
      <h2 class="section-title">
        <span class="title-dot" style="background: #10b981"></span>
        使用技巧
      </h2>
      <p class="section-desc">掌握这些技巧，让 AI 协作更高效</p>

      <div class="tips-grid">
        <div v-for="(tip, index) in quickTips" :key="index" class="tip-card">
          <div class="tip-icon">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#3B82F6"
              stroke-width="2"
            >
              <path :d="tip.icon" />
            </svg>
          </div>
          <div class="tip-title">{{ tip.title }}</div>
          <div class="tip-desc">{{ tip.desc }}</div>
        </div>
      </div>
    </section>

    <!-- Agent 分工 -->
    <section class="section">
      <h2 class="section-title">
        <span class="title-dot" style="background: #8b5cf6"></span>
        Agent 分工
      </h2>
      <p class="section-desc">多 Agent 协作，每个 Agent 专注于自己的擅长领域</p>

      <div class="agent-list">
        <div v-for="agent in agentRoles" :key="agent.name" class="agent-item">
          <div class="agent-dot" :style="{ background: agent.color }"></div>
          <div class="agent-name">{{ agent.name }}</div>
          <div class="agent-role">{{ agent.role }}</div>
        </div>
      </div>
    </section>

    <!-- 规范文档 -->
    <section class="section">
      <h2 class="section-title">
        <span class="title-dot" style="background: #f59e0b"></span>
        规范文档
      </h2>
      <p class="section-desc">工作流相关规范已同步到本站点，点击可查看原始 Markdown 文件</p>

      <div class="doc-grid">
        <div v-for="group in docList" :key="group.category" class="doc-card">
          <div class="doc-card-header">{{ group.category }}</div>
          <div class="doc-card-body">
            <a
              v-for="doc in group.items"
              :key="doc.name"
              class="doc-link"
              :href="doc.path"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
              </svg>
              <span>{{ doc.name }}</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- 底部 -->
    <div class="page-footer">
      <p>Aurora Harness v2.0 · 标准化 AI 协作流程 · 持续迭代优化</p>
    </div>
  </div>
</template>

<style scoped>
.workflow-page {
  padding: 48px 32px;
  min-height: calc(100vh - 56px);
  max-width: 1200px;
  margin: 0 auto;
}

/* 头部 */
.page-header {
  margin-bottom: 48px;
  text-align: center;
}

.header-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  background: #ebf4ff;
  color: #3b82f6;
  font-size: 13px;
  font-weight: 500;
  border-radius: 20px;
  margin-bottom: 16px;
}

.page-header h1 {
  font-size: 32px;
  font-weight: 600;
  color: #1a1b1e;
  margin: 0 0 12px 0;
  letter-spacing: -0.5px;
}

.page-header p {
  font-size: 15px;
  color: #9ca3af;
  margin: 0;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
  line-height: 1.6;
}

/* 章节 */
.section {
  margin-bottom: 48px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 20px;
  font-weight: 600;
  color: #1a1b1e;
  margin: 0 0 8px 0;
}

.title-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.section-desc {
  font-size: 14px;
  color: #9ca3af;
  margin: 0 0 24px 0;
}

/* 流程图 */
.flow-diagram {
  display: flex;
  flex-direction: column;
  gap: 0;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
}

.flow-node {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 20px 24px;
  cursor: pointer;
  transition: background 0.2s;
  position: relative;
}

.flow-node:hover,
.flow-node.active {
  background: #f9fafb;
}

.flow-node:not(:last-child) {
  border-bottom: 1px solid #f3f4f6;
}

.node-num {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
}

.node-content {
  flex: 1;
  min-width: 0;
}

.node-title {
  font-size: 15px;
  font-weight: 600;
  color: #1a1b1e;
  margin-bottom: 4px;
}

.node-desc {
  font-size: 13px;
  color: #6b7280;
  margin-bottom: 6px;
  line-height: 1.5;
}

.node-agent {
  font-size: 12px;
  font-weight: 500;
}

.node-arrow {
  display: flex;
  align-items: center;
  padding-top: 4px;
}

/* 复杂度 */
.complexity-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.complexity-card {
  background: #fff;
  border: 2px solid;
  border-radius: 12px;
  overflow: hidden;
  transition:
    transform 0.2s,
    box-shadow 0.2s;
}

.complexity-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.complexity-header {
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.complexity-level {
  font-size: 18px;
  font-weight: 700;
}

.complexity-name {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.complexity-body {
  padding: 0 16px 16px;
}

.complexity-desc {
  font-size: 13px;
  color: #6b7280;
  margin: 0 0 12px 0;
  line-height: 1.5;
}

.complexity-meta {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #9ca3af;
}

/* 快速修正横幅 */
.quick-fix-banner {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 24px;
  padding: 20px 24px;
  background: #fef3c7;
  border: 1px solid #fde68a;
  border-radius: 12px;
}

.banner-icon {
  font-size: 28px;
  flex-shrink: 0;
}

.banner-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.banner-content strong {
  font-size: 15px;
  font-weight: 600;
  color: #92400e;
}

.banner-content span {
  font-size: 13px;
  color: #a16207;
  line-height: 1.5;
}

/* 红线 */
.redline-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.redline-item {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 16px 20px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 10px;
}

.redline-num {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #ef4444;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  flex-shrink: 0;
}

.redline-content {
  flex: 1;
  min-width: 0;
}

.redline-title {
  font-size: 14px;
  font-weight: 600;
  color: #991b1b;
  margin-bottom: 4px;
}

.redline-desc {
  font-size: 13px;
  color: #b91c1c;
}

/* 资源库 */
.resource-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.resource-card {
  background: #fff;
  border: 2px solid;
  border-radius: 12px;
  overflow: hidden;
  transition:
    transform 0.2s,
    box-shadow 0.2s;
}

.resource-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.resource-header {
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.resource-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.resource-category {
  font-size: 16px;
  font-weight: 600;
}

.resource-body {
  padding: 0 16px 16px;
}

.resource-rules {
  margin: 0;
  padding-left: 18px;
  list-style: none;
}

.resource-rules li {
  font-size: 13px;
  color: #6b7280;
  line-height: 1.6;
  margin-bottom: 6px;
  position: relative;
  padding-left: 14px;
}

.resource-rules li::before {
  content: '•';
  position: absolute;
  left: 0;
  color: #9ca3af;
}

.resource-notice {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 24px;
  padding: 20px 24px;
  background: #f0f9ff;
  border: 1px solid #bae6fd;
  border-radius: 12px;
}

.notice-icon {
  font-size: 28px;
  flex-shrink: 0;
}

.notice-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.notice-content strong {
  font-size: 15px;
  font-weight: 600;
  color: #0369a1;
}

.notice-content span {
  font-size: 13px;
  color: #0ea5e9;
  line-height: 1.5;
}

/* 技巧 */
.tips-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
}

.tip-card {
  padding: 20px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  transition: box-shadow 0.2s;
}

.tip-card:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.tip-icon {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: #ebf4ff;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
}

.tip-title {
  font-size: 15px;
  font-weight: 600;
  color: #1a1b1e;
  margin-bottom: 6px;
}

.tip-desc {
  font-size: 13px;
  color: #6b7280;
  line-height: 1.6;
}

/* Agent */
.agent-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.agent-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
}

.agent-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.agent-name {
  font-size: 14px;
  font-weight: 600;
  color: #1a1b1e;
  min-width: 180px;
}

.agent-role {
  font-size: 13px;
  color: #6b7280;
  flex: 1;
}

/* 规范文档 */
.doc-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.doc-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
}

.doc-card-header {
  padding: 14px 18px;
  background: #f9fafb;
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  border-bottom: 1px solid #e5e7eb;
}

.doc-card-body {
  padding: 12px;
  display: flex;
  flex-direction: column;
}

.doc-link {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 8px;
  color: #3d9cfe;
  text-decoration: none;
  font-size: 13px;
  transition: all 0.15s;
}

.doc-link:hover {
  background: #eff6ff;
}

.doc-link svg {
  flex-shrink: 0;
  color: #9ca3af;
}

/* 底部 */
.page-footer {
  margin-top: 48px;
  padding-top: 24px;
  border-top: 1px solid #e5e7eb;
  text-align: center;
}

.page-footer p {
  font-size: 12px;
  color: #d1d5db;
  margin: 0;
}
</style>
