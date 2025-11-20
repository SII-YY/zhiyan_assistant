# 智研助手 - 部署文档

## 项目概述

智研助手是一个基于React和FastAPI的全栈智能项目管理平台，集成了AI助手功能，帮助用户高效管理项目、任务和日程。

## 系统架构

- **前端**: React + TypeScript + Vite + Ant Design
- **后端**: Python + FastAPI + SQLAlchemy
- **数据库**: PostgreSQL
- **状态管理**: Redux Toolkit
- **AI集成**: OpenAI API

## 环境要求

### 前端环境
- Node.js >= 16.0.0
- npm >= 8.0.0

### 后端环境
- Python >= 3.9
- pip >= 21.0

### 数据库
- PostgreSQL >= 12.0

## 部署步骤

### 1. 克隆项目

```bash
git clone <repository-url>
cd zhiyan_assistant
```

### 2. 后端部署

#### 2.1 创建虚拟环境

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
```

#### 2.2 安装依赖

```bash
pip install -r requirements.txt
```

#### 2.3 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件，配置数据库连接、API密钥等
```

#### 2.4 初始化数据库

```bash
python init_db.py
```

#### 2.5 启动后端服务

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### 3. 前端部署

#### 3.1 安装依赖

```bash
cd frontend
npm install
```

#### 3.2 配置环境变量

创建 `.env` 文件并配置后端API地址：

```
VITE_API_URL=http://localhost:8000
```

#### 3.3 构建生产版本

```bash
npm run build
```

#### 3.4 启动前端服务

```bash
npm run preview
```

### 4. 使用Docker部署（推荐）

#### 4.1 构建镜像

```bash
# 构建后端镜像
cd backend
docker build -t zhiyan-backend .

# 构建前端镜像
cd ../frontend
docker build -t zhiyan-frontend .
```

#### 4.2 使用Docker Compose

```bash
# 在项目根目录
docker-compose up -d
```

## 配置说明

### 后端配置 (.env)

```
# 数据库配置
DATABASE_URL=postgresql://username:password@localhost:5432/zhiyan_db

# JWT配置
SECRET_KEY=your-secret-key
ACCESS_TOKEN_EXPIRE_MINUTES=30

# AI服务配置
OPENAI_API_KEY=your-openai-api-key

# 其他配置
DEBUG=False
```

### 前端配置 (.env)

```
# API地址
VITE_API_URL=http://localhost:8000

# 其他配置
VITE_APP_TITLE=智研助手
```

## Nginx配置

如果需要使用Nginx作为反向代理，可以参考以下配置：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 前端静态文件
    location / {
        root /path/to/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # 后端API
    location /api {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## 监控与日志

### 后端日志

后端日志默认输出到控制台，可以通过以下方式重定向：

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 > app.log 2>&1 &
```

### 前端日志

前端日志可以通过浏览器开发者工具查看，生产环境中建议关闭详细日志。

## 常见问题

### 1. 数据库连接失败

- 检查数据库服务是否启动
- 验证数据库连接字符串是否正确
- 确认数据库用户权限

### 2. 前端无法连接后端

- 检查后端服务是否启动
- 验证API地址配置是否正确
- 检查防火墙设置

### 3. AI功能不可用

- 验证OpenAI API密钥是否正确
- 检查网络连接
- 确认API配额是否充足

## 更新与维护

### 更新依赖

```bash
# 后端
pip install -r requirements.txt --upgrade

# 前端
npm update
```

### 数据库迁移

```bash
# 备份数据库
pg_dump zhiyan_db > backup.sql

# 运行迁移脚本
python migrate_db.py
```

## 安全建议

1. 定期更新依赖包
2. 使用强密码和安全的密钥
3. 启用HTTPS
4. 定期备份数据
5. 限制API访问频率
6. 监控异常活动

## 性能优化

1. 使用CDN加速静态资源
2. 启用Gzip压缩
3. 配置数据库连接池
4. 使用缓存减少数据库查询
5. 优化前端资源加载

## 联系支持

如果遇到部署问题，请联系技术支持团队。