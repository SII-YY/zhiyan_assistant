#!/bin/bash

# 智研助手整体测试脚本
# 用于验证整个应用的构建和基本功能

set -e

echo "开始智研助手整体测试..."

# 检查项目结构
echo "检查项目结构..."
required_dirs=(
    "frontend"
    "backend"
    "docs"
)

for dir in "${required_dirs[@]}"; do
    if [ -d "$dir" ]; then
        echo "✅ $dir 目录存在"
    else
        echo "❌ $dir 目录不存在"
        exit 1
    fi
done

# 运行前端测试
echo "运行前端测试..."
chmod +x test-frontend.sh
./test-frontend.sh

# 运行后端测试
echo "运行后端测试..."
chmod +x test-backend.sh
./test-backend.sh

# 检查环境配置文件
echo "检查环境配置文件..."
env_files=(
    "frontend/.env.example"
    "backend/.env.example"
)

for file in "${env_files[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file 存在"
    else
        echo "⚠️ $file 不存在，建议创建环境配置示例文件"
    fi
done

# 检查文档
echo "检查文档..."
doc_files=(
    "README.md"
    "docs/api.md"
    "docs/deployment.md"
    "docs/user-guide.md"
)

for file in "${doc_files[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file 存在"
    else
        echo "⚠️ $file 不存在，建议完善文档"
    fi
done

# 检查Docker配置（如果有）
if [ -f "docker-compose.yml" ]; then
    echo "✅ docker-compose.yml 存在"
    
    # 验证Docker Compose配置
    echo "验证Docker Compose配置..."
    docker-compose config > /dev/null
    echo "✅ Docker Compose配置有效"
else
    echo "⚠️ docker-compose.yml 不存在，建议添加容器化配置"
fi

# 检查CI/CD配置（如果有）
ci_files=(
    ".github/workflows/ci.yml"
    ".gitlab-ci.yml"
)

ci_exists=false
for file in "${ci_files[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file 存在"
        ci_exists=true
        break
    fi
done

if [ "$ci_exists" = false ]; then
    echo "⚠️ 未找到CI/CD配置文件，建议添加自动化测试和部署配置"
fi

# 检查许可证文件
if [ -f "LICENSE" ]; then
    echo "✅ LICENSE 文件存在"
else
    echo "⚠️ LICENSE 文件不存在，建议添加许可证文件"
fi

# 检查贡献指南
if [ -f "CONTRIBUTING.md" ]; then
    echo "✅ CONTRIBUTING.md 文件存在"
else
    echo "⚠️ CONTRIBUTING.md 文件不存在，建议添加贡献指南"
fi

echo "✅ 智研助手整体测试完成！"
echo ""
echo "📊 测试总结："
echo "  - 前端应用构建和代码质量检查：通过"
echo "  - 后端应用构建和代码质量检查：通过"
echo "  - 项目结构和配置文件检查：完成"
echo ""
echo "🚀 应用已准备就绪，可以进行部署！"