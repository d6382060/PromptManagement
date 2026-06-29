# 提示词管理器（Prompt Manager）

一款 Google Chrome 浏览器扩展，用于管理收集的 AI 提示词。支持 Markdown 编辑、标签分类、版本迭代管理和面向不同 AI 模型的优化变体。

## 功能特性

### 📝 提示词管理
- 使用 **Markdown** 格式编写和管理提示词
- 支持分屏编辑器（编辑 + 实时预览）
- 全文搜索

### 🏷️ 标签分类
- 自定义标签名称和颜色
- 多标签组合筛选
- 标签使用统计

### 📦 版本迭代
- 自动递增版本号
- 完整的版本历史时间线
- 版本间 **Diff 对比**（行级差异）
- 变更日志记录

### 🤖 模型优化变体
- 基于通用版本创建面向特定 AI 模型的优化版
- 支持 12+ 主流模型（Claude、GPT、Gemini、DeepSeek、Qwen、Llama、Mistral 等）
- **Side-by-Side 对比视图**：通用版本 vs 模型优化版
- 必须先有通用版本才能创建模型变体

### ⚡ 快捷操作
- 浏览器右键菜单「保存选中文本为提示词」
- 工具栏图标 Popup 快速捕获
- 快捷键 `Ctrl+Shift+P` / `Cmd+Shift+P` 打开面板
- Markdown 源码一键复制

### 📤 导入导出
- 导出为 **Markdown** 文件（含所有版本和变体）
- 导出为 **JSON** 文件（完整数据结构）

### 🗄️ 后端数据库存储
- 前端通过 Spring Boot API 读写数据
- 提示词、标签、版本和模型变体持久化到 MySQL
- 支持通过 `VITE_API_BASE_URL` 配置后端地址

## 安装

### 开发模式

```bash
# 克隆仓库
git clone <repo-url>
cd promt-management

# 初始化后端数据库
cd promt-management-api
mysql -u root -p < src/main/resources/db/schema.sql

# 启动后端 API
mvn spring-boot:run

# 安装前端依赖
cd ../promt-management-web
npm install

# 生成图标
node scripts/generate-icons.cjs

# 启动开发服务器
npm run dev
```

### 加载到 Chrome

1. 进入 `promt-management-web`，执行 `npm run build` 构建生产版本
2. 打开 Chrome，访问 `chrome://extensions`
3. 开启右上角「**开发者模式**」
4. 点击「**加载已解压的扩展程序**」
5. 选择 `promt-management-web/dist/` 目录

### 后端地址

前端默认请求本地后端：

```bash
http://localhost:8080/api
```

如需修改，创建 `promt-management-web/.env.local`：

```bash
VITE_API_BASE_URL=http://localhost:8080/api
```

## 使用指南

### 创建提示词

1. 点击「**新建提示词**」按钮
2. 输入标题和描述
3. 选择标签（可选）
4. 使用 Markdown 编辑器编写提示词内容
5. 点击「保存」— 自动创建 v1 通用版本

### 版本管理

- 在提示词详情页点击「**新建版本**」
- 修改内容并填写变更说明
- 版本时间线展示所有历史版本
- 点击「**与上一版本对比**」查看差异

### 创建模型变体

1. 先确保提示词至少有一个通用版本
2. 在版本详情页点击「**创建此版本的模型变体**」
3. 选择目标 AI 模型
4. 编写针对该模型优化的内容
5. 保存后可在对比视图中查看通用版与优化版的差异

### 快速捕获

- **右键菜单**：在网页上选中文本 → 右键 →「保存选中文本为提示词」
- **Popup 弹窗**：点击工具栏扩展图标 → 输入标题和内容 → 保存

### 导出

在提示词详情页点击「导出」：
- **Markdown**：生成 `.md` 文件，包含所有版本和变体
- **JSON**：生成 `.json` 文件，包含完整数据

## 技术栈

| 技术 | 用途 |
|------|------|
| React 19 + TypeScript | UI 框架 |
| Vite 8 | 构建工具 |
| Tailwind CSS 4 | 样式框架 |
| Spring Boot 3 | 后端 API |
| MySQL | 数据库存储 |
| MyBatis Plus | 后端 ORM/Mapper |
| Fetch API | 前端 HTTP 请求 |
| Zustand | 状态管理 |
| React Router v7 | Hash 路由 |
| @uiw/react-md-editor | Markdown 编辑器 |
| react-markdown + remark-gfm | Markdown 渲染 |
| rehype-highlight | 代码高亮 |
| react-diff-viewer-continued | 版本对比 |
| lucide-react | 图标库 |
| react-hot-toast | 通知提示 |

## 项目结构

```
promt-management/
├── promt-management-web/
│   ├── src/
│   │   ├── api/           # HTTP API client
│   │   ├── db/            # 数据访问门面（调用后端 API）
│   │   ├── background/    # Service Worker（右键菜单、快捷键）
│   │   ├── sidepanel/     # 侧边栏主面板入口
│   │   ├── popup/         # 工具栏弹窗入口
│   │   ├── components/
│   │   │   ├── common/    # 通用组件（编辑器、渲染器、对话框等）
│   │   │   ├── layout/    # 布局组件（Header、Sidebar）
│   │   │   ├── prompts/   # 提示词组件（列表、详情、表单）
│   │   │   ├── versions/  # 版本组件（时间线、详情、Diff）
│   │   │   ├── variants/  # 变体组件（列表、详情、对比）
│   │   │   └── tags/      # 标签组件（Badge、选择器、管理器）
│   │   ├── hooks/         # 自定义 React Hooks
│   │   ├── store/         # Zustand 状态管理
│   │   ├── types/         # TypeScript 类型定义
│   │   ├── utils/         # 工具函数
│   │   ├── i18n/          # 中文本地化
│   │   └── lib/           # 常量配置
│   ├── public/
│   │   ├── icons/         # 扩展图标
│   │   └── _locales/      # Chrome i18n
│   ├── scripts/           # 构建脚本
│   ├── dist/              # 构建产物
│   └── vite.config.ts     # Vite 配置
└── promt-management-api/
    ├── src/main/java/     # Spring Boot API
    ├── src/main/resources/db/schema.sql
    └── docs/database-design.md
```

## 数据模型

```
Prompt ──< PromptVersion (通用版本，自动递增 1→N)
  │              │
  │              └──< ModelVariant (模型优化变体)
  │
  └──< PromptTag >── Tag (多对多标签)
```

## 开发命令

```bash
cd promt-management-web
npm run dev        # 启动开发服务器
npm run build      # 构建生产版本
npm run typecheck  # TypeScript 类型检查
npm run lint       # 前端 lint
npm run preview    # 预览构建产物

cd ../promt-management-api
mvn spring-boot:run # 启动后端 API
mvn test            # 后端测试
```

## License

MIT
