# Aurora 资源库

Aurora 项目资源库的独立展示站点，可脱离原项目单独运行。

## 功能

- **图标库**：预览 Iconfont 纯色图标与 SVG 多色图标，支持搜索和一键复制
- **图片库**：预览项目公共图片资源，支持搜索和复制路径
- **颜色库**：预览 4 套主题配色与渐变色，支持搜索和复制色值
- **UI 组件库**：组件索引（名称、导入路径、关键词）
- **工作流**：展示 Aurora Harness 协作规范

## 目录说明

```
.
├── index.html              # 入口 HTML
├── package.json            # 项目依赖与脚本
├── vite.config.ts          # Vite 配置
├── tsconfig.json           # TypeScript 配置
├── public/                 # 静态图片资源
├── src/
│   ├── main.ts             # 应用入口
│   ├── App.vue             # 根布局
│   ├── router.ts           # 路由
│   ├── assets/             # 图标、字体、全局样式
│   ├── stores/theme.ts     # 主题状态
│   ├── styles/theme-colors.ts  # 颜色主题数据
│   └── views/              # 各资源库页面
└── README.md
```

## 启动方式

```bash
# 进入项目目录
cd aurora-library

# 安装依赖
yarn install

# 本地开发
yarn dev

# 类型检查
yarn type-check

# 代码规范检查
yarn lint:check

# 构建生产包
yarn build
```

## 与原项目的关系

本目录是将原项目 `src/views/library/` 下的资源展示页面抽离后形成的独立项目：

- 图标源文件来自 `src/assets/icons/`
- 字体文件来自 `src/assets/fonts/`
- 图片资源来自 `public/`
- 颜色主题来自 `src/styles/theme-colors.ts`
- 组件索引来自 `.opencode/library/RESOURCE-INDEX.md`

后续资源新增时，应同步更新 `.opencode/library/RESOURCE-INDEX.md` 与本项目的对应资源。
