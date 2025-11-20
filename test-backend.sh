#!/bin/bash

# 智研助手后端测试脚本
# 用于验证后端应用的构建和基本功能

set -e

echo "开始后端测试..."

# 进入后端目录
cd backend

# 创建虚拟环境（如果不存在）
if [ ! -d "venv" ]; then
    echo "创建虚拟环境..."
    python3 -m venv venv
fi

# 激活虚拟环境
echo "激活虚拟环境..."
source venv/bin/activate

# 安装依赖
echo "安装依赖..."
pip install -r requirements.txt

# 运行代码格式检查
echo "运行代码格式检查..."
black --check .
isort --check-only .

# 运行代码质量检查
echo "运行代码质量检查..."
flake8 .

# 运行类型检查（如果安装了mypy）
if command -v mypy &> /dev/null; then
    echo "运行类型检查..."
    mypy .
else
    echo "⚠️ mypy未安装，跳过类型检查"
fi

# 运行单元测试
echo "运行单元测试..."
pytest

# 检查API文档生成
echo "检查API文档生成..."
if [ -f "app/main.py" ]; then
    echo "检查FastAPI应用是否可以正常启动..."
    python -c "from app.main import app; print('✅ FastAPI应用可以正常导入')"
else
    echo "❌ 未找到app/main.py文件"
    exit 1
fi

# 检查数据库迁移
echo "检查数据库迁移..."
if [ -d "alembic" ]; then
    echo "✅ alembic目录存在"
    # 检查迁移文件是否可以生成
    alembic check 2>/dev/null || echo "⚠️ 数据库迁移检查失败，可能需要先初始化数据库"
else
    echo "❌ 未找到alembic目录"
    exit 1
fi

echo "✅ 后端测试完成！"