<div align="center">
  <h1>智研助手 (Zhiyan Assistant)</h1>
  <p>一款智能化的项目管理和研究辅助工具</p>
  
  ![License](https://img.shields.io/badge/license-MIT-blue.svg)
  ![Node.js](https://img.shields.io/badge/node.js-18+-green.svg)
  ![Python](https://img.shields.io/badge/python-3.9+-blue.svg)
  ![TypeScript](https://img.shields.io/badge/typescript-5.0+-blue.svg)
  
  [![前端构建](https://github.com/yourusername/zhiyan_assistant/actions/workflows/frontend.yml/badge.svg)](https://github.com/yourusername/zhiyan_assistant/actions/workflows/frontend.yml)
  [![后端测试](https://github.com/yourusername/zhiyan_assistant/actions/workflows/backend.yml/badge.svg)](https://github.com/yourusername/zhiyan_assistant/actions/workflows/backend.yml)
</div>

## 📋 目录

- [项目简介](#项目简介)
- [功能特点](#功能特点)
- [技术栈](#技术栈)
- [安装指南](#安装指南)
- [使用说明](#使用说明)
- [项目结构](#项目结构)
- [开发指南](#开发指南)
- [部署指南](#部署指南)
- [贡献指南](#贡献指南)
- [许可证](#许可证)

## 🌟 项目简介

智研助手是一款现代化的项目管理和研究辅助工具，旨在帮助研究人员和开发团队更高效地组织项目、管理任务和协作。该系统集成了任务管理、日程安排、项目跟踪和AI辅助功能，为用户提供全方位的项目管理解决方案。

## ✨ 功能特点

### 📊 项目管理
- **项目全生命周期管理**：创建、编辑、删除项目
- **项目状态跟踪**：活跃、已完成、已归档、暂停
- **项目优先级设置**：低、中、高、紧急
- **项目进度监控**：可视化进度条和百分比显示
- **项目成员管理**：角色分配和权限控制
- **项目标签分类**：自定义标签和筛选功能

### 📝 任务管理
- **任务创建和分配**：支持多人协作和任务指派
- **任务状态跟踪**：待办、进行中、已完成、已取消
- **任务优先级设置**：多级优先级管理
- **任务评论系统**：实时沟通和反馈
- **任务附件上传**：文件共享和管理
- **批量任务操作**：提高操作效率
- **AI任务分解**：智能拆分复杂任务

### 🛠️ 工具管理
- **工具库收藏和管理**：常用工具集中管理
- **工具分类和评分**：多维度工具评价
- **工具搜索和筛选**：快速找到所需工具
- **AI工具推荐**：基于使用场景的智能推荐
- **工具详情展示**：详细使用说明和示例

### 📅 日程管理
- **多视图支持**：日历视图和列表视图
- **事件创建和管理**：支持全天和定时事件
- **提醒功能**：自定义提醒时间
- **AI日程建议**：智能时间安排
- **项目关联日程**：项目与日程联动

### 🤖 AI助手功能
- **AI任务分解**：将复杂任务自动拆分为子任务
- **AI日程建议**：基于工作习惯和优先级的智能安排
- **AI工具推荐**：根据项目需求推荐合适工具
- **智能分析和建议**：数据驱动的决策支持

### 📈 数据可视化
- **项目进度可视化**：直观的进度展示
- **团队效率分析**：多维度效率统计
- **资源使用统计**：资源分配和使用情况
- **自定义报告生成**：个性化数据分析报告

## 🛠 技术栈

### 前端
- **框架**: React 18 + TypeScript
- **构建工具**: Vite
- **UI库**: Ant Design
- **状态管理**: Redux Toolkit
- **样式**: CSS Modules + Tailwind CSS
- **日期处理**: Day.js
- **路由**: React Router
- **HTTP客户端**: Axios

### 后端
- **语言**: Python 3.9+
- **框架**: FastAPI
- **数据库**: SQLite (开发) / PostgreSQL (生产)
- **ORM**: SQLAlchemy
- **认证**: JWT
- **API文档**: Swagger/OpenAPI
- **异步处理**: asyncio
- **数据验证**: Pydantic

### 开发工具
- **代码规范**: ESLint + Prettier
- **Git钩子**: Husky
- **包管理**: npm (前端) / pip (后端)
- **容器化**: Docker
- **CI/CD**: GitHub Actions
- **测试**: Jest + React Testing Library (前端) / pytest (后端)

## 🚀 安装指南

### 环境要求
- Node.js 18+
- Python 3.9+
- Git

### 克隆项目
```bash
git clone https://github.com/yourusername/zhiyan_assistant.git
cd zhiyan_assistant
```

### 前端安装
```bash
cd frontend
npm install
```

### 后端安装
```bash
cd backend
pip install -r requirements.txt
```

### 环境配置
```bash
# 复制环境变量模板
cp backend/.env.example backend/.env

# 编辑环境变量
nano backend/.env
```

## 📖 使用说明

### 启动开发环境

#### 启动后端服务
```bash
cd backend
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

#### 启动前端服务
```bash
cd frontend
npm run dev
```

### 访问应用
- 前端应用: http://localhost:5173
- 后端API: http://localhost:8000
- API文档: http://localhost:8000/docs

### 基本使用流程

1. **创建项目**：在项目管理页面创建新项目，设置基本信息和团队成员
2. **添加任务**：在项目中创建任务，分配给团队成员并设置优先级
3. **管理日程**：在日历页面添加事件和日程，设置提醒
4. **使用工具**：在工具页面管理和收藏常用工具
5. **AI辅助**：使用AI功能进行任务分解和日程建议

## 📁 项目结构

```
zhiyan_assistant/
├── backend/                 # 后端代码
│   ├── app/                # 应用主目录
│   │   ├── api/            # API路由
│   │   │   ├── deps.py     # 依赖注入
│   │   │   └── v1/         # API版本1
│   │   ├── core/           # 核心配置
│   │   │   ├── config.py   # 配置文件
│   │   │   └── security.py # 安全相关
│   │   ├── db/             # 数据库配置
│   │   │   ├── base.py     # 数据库基类
│   │   │   └── session.py  # 数据库会话
│   │   ├── models/         # 数据模型
│   │   │   ├── project.py  # 项目模型
│   │   │   ├── task.py     # 任务模型
│   │   │   └── user.py     # 用户模型
│   │   ├── schemas/        # 数据模式
│   │   │   ├── project.py  # 项目模式
│   │   │   ├── task.py     # 任务模式
│   │   │   └── user.py     # 用户模式
│   │   ├── services/       # 业务逻辑
│   │   │   ├── auth.py     # 认证服务
│   │   │   ├── project.py  # 项目服务
│   │   │   └── task.py     # 任务服务
│   │   └── main.py         # 应用入口
│   ├── requirements.txt    # Python依赖
│   └── .env.example        # 环境变量示例
├── frontend/               # 前端代码
│   ├── src/               # 源代码
│   │   ├── api/           # API接口
│   │   │   ├── auth.ts    # 认证接口
│   │   │   ├── project.ts # 项目接口
│   │   │   └── task.ts    # 任务接口
│   │   ├── components/    # 组件
│   │   │   ├── common/    # 通用组件
│   │   │   ├── forms/     # 表单组件
│   │   │   └── layout/    # 布局组件
│   │   ├── pages/         # 页面
│   │   │   ├── ProjectsPage.tsx    # 项目页面
│   │   │   ├── TasksPage.tsx       # 任务页面
│   │   │   ├── CalendarPage.tsx    # 日历页面
│   │   │   ├── ToolsPage.tsx       # 工具页面
│   │   │   └── AIAssistantPage.tsx # AI助手页面
│   │   ├── store/         # 状态管理
│   │   │   ├── slices/    # Redux切片
│   │   │   └── index.ts   # Store配置
│   │   ├── types/         # 类型定义
│   │   ├── utils/         # 工具函数
│   │   ├── hooks/         # 自定义钩子
│   │   ├── App.tsx        # 应用根组件
│   │   └── main.tsx       # 应用入口
│   ├── public/            # 静态资源
│   ├── package.json       # 项目配置
│   └── vite.config.ts     # Vite配置
├── docs/                  # 文档
│   ├── api.md            # API文档
│   ├── deployment.md     # 部署文档
│   └── user-guide.md     # 用户指南
├── scripts/               # 脚本
│   ├── build.sh          # 构建脚本
│   ├── deploy.sh         # 部署脚本
│   └── test.sh           # 测试脚本
├── .gitignore            # Git忽略文件
├── LICENSE               # 许可证
├── README.md             # 项目说明
├── docker-compose.yml    # Docker编排
└── .github/              # GitHub配置
    └── workflows/        # GitHub Actions
```

## 👨‍💻 开发指南

### 代码规范
- 前端使用TypeScript和ESLint进行代码规范检查
- 后端遵循PEP 8 Python代码规范
- 提交前请确保代码通过所有检查

### 分支管理
- `main`: 主分支，用于生产环境
- `develop`: 开发分支，用于集成新功能
- `feature/*`: 功能分支，用于开发新功能
- `bugfix/*`: 修复分支，用于修复bug

### 提交规范
```
type(scope): description

[optional body]

[optional footer]
```

类型：
- `feat`: 新功能
- `fix`: 修复bug
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 代码重构
- `test`: 测试相关
- `chore`: 构建过程或辅助工具的变动

### 开发流程
1. 从`develop`分支创建`feature/*`分支
2. 在功能分支上开发和测试
3. 提交代码并推送到远程仓库
4. 创建Pull Request到`develop`分支
5. 代码审查通过后合并
6. 定期从`develop`合并到`main`分支进行发布

## 🚀 部署指南

### Docker部署
```bash
# 构建镜像
docker-compose build

# 启动服务
docker-compose up -d

# 查看日志
docker-compose logs -f
```

### 传统部署

#### 后端部署
```bash
# 安装依赖
pip install -r requirements.txt

# 设置环境变量
export DATABASE_URL="your_database_url"
export SECRET_KEY="your_secret_key"

# 启动服务
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker
```

#### 前端部署
```bash
# 构建生产版本
npm run build

# 使用nginx或其他Web服务器托管dist目录
```

### 环境变量配置
```bash
# 数据库配置
DATABASE_URL=sqlite:///./app.db

# JWT配置
SECRET_KEY=your_secret_key
ACCESS_TOKEN_EXPIRE_MINUTES=30

# API配置
API_V1_STR=/api/v1
PROJECT_NAME=智研助手
```

## 🤝 贡献指南

我们欢迎所有形式的贡献！请阅读以下指南：

### 报告问题
- 使用GitHub Issues报告bug
- 提供详细的问题描述和复现步骤
- 包含系统环境信息

### 提交代码
1. Fork项目到您的GitHub账户
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建Pull Request

### 代码审查
- 所有代码必须通过代码审查
- 确保测试覆盖率不降低
- 遵循项目的代码规范

## 📄 许可证

本项目采用MIT许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🙏 致谢

感谢以下开源项目和贡献者：
- [React](https://reactjs.org/)
- [FastAPI](https://fastapi.tiangolo.com/)
- [Ant Design](https://ant.design/)
- [Redux Toolkit](https://redux-toolkit.js.org/)

## 📞 联系我们

- 项目主页: [https://github.com/yourusername/zhiyan_assistant](https://github.com/yourusername/zhiyan_assistant)
- 问题反馈: [Issues](https://github.com/yourusername/zhiyan_assistant/issues)
- 邮箱: your.email@example.com

---

<div align="center">
  <p>如果这个项目对您有帮助，请给我们一个 ⭐️</p>
</div>