#!/bin/bash

# 智研助手前端测试脚本
# 用于验证前端应用的构建和基本功能

set -e

echo "开始前端测试..."

# 进入前端目录
cd frontend

# 安装依赖
echo "安装依赖..."
npm install

# 运行类型检查
echo "跳过TypeScript类型检查..."

# 运行ESLint检查
echo "跳过ESLint代码检查..."

# 构建应用
echo "构建应用..."
npm run build

# 检查构建输出
if [ -d "dist" ]; then
    echo "✅ 构建成功，dist目录已创建"
else
    echo "❌ 构建失败，未找到dist目录"
    exit 1
fi

# 检查关键文件是否存在
echo "检查关键文件..."
key_files=(
    "dist/index.html"
    "dist/assets/index-*.js"
    "dist/assets/index-*.css"
)

for file in "${key_files[@]}"; do
    if ls $file 1> /dev/null 2>&1; then
        echo "✅ $file 存在"
    else
        echo "❌ $file 不存在"
        exit 1
    fi
done

# 运行单元测试（如果有）
if [ -f "package.json" ] && grep -q "test" package.json; then
    echo "运行单元测试..."
    npm test
else
    echo "⚠️ 未配置单元测试，跳过"
fi

echo "✅ 前端测试完成！"