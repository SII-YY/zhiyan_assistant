"""
数据库初始化脚本
"""
import sys
import os
from pathlib import Path

# 添加项目根目录到Python路径
sys.path.append(str(Path(__file__).parent.parent))

from app.core.database import engine, Base, SessionLocal
from app.models import *  # 导入所有模型
from app.core.security import get_password_hash

def init_db():
    """初始化数据库"""
    # 创建所有表
    Base.metadata.create_all(bind=engine)
    print("数据库表创建成功")

def create_sample_data():
    """创建示例数据"""
    db = SessionLocal()
    
    try:
        # 检查是否已有用户
        existing_user = db.query(User).first()
        if existing_user:
            print("数据库中已有数据，跳过示例数据创建")
            return
        
        # 创建示例用户
        user = User(
            email="demo@example.com",
            name="演示用户",
            password_hash=get_password_hash("pass")
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        print(f"创建示例用户: {user.email}")
        
        # 创建示例项目
        project = Project(
            name="AI驱动的科研管理系统",
            description="开发一个基于AI的科研项目管理平台，帮助科研人员提高工作效率",
            project_type="research",
            user_id=user.id
        )
        db.add(project)
        db.commit()
        db.refresh(project)
        print(f"创建示例项目: {project.name}")
        
        # 创建示例任务
        task1 = Task(
            project_id=project.id,
            name="需求分析",
            description="分析系统功能需求和技术需求",
            estimated_duration=8,
            priority="high",
            deliverables="需求规格说明书",
            status="completed"
        )
        db.add(task1)
        
        task2 = Task(
            project_id=project.id,
            name="系统设计",
            description="设计系统架构和数据库结构",
            estimated_duration=16,
            priority="high",
            deliverables="系统设计文档",
            status="in_progress",
            parent_id=None
        )
        db.add(task2)
        
        task3 = Task(
            project_id=project.id,
            name="前端开发",
            description="开发React前端应用",
            estimated_duration=40,
            priority="medium",
            deliverables="前端应用",
            status="pending",
            parent_id=None
        )
        db.add(task3)
        
        task4 = Task(
            project_id=project.id,
            name="后端开发",
            description="开发FastAPI后端服务",
            estimated_duration=40,
            priority="medium",
            deliverables="后端API服务",
            status="pending",
            parent_id=None
        )
        db.add(task4)
        
        db.commit()
        print("创建示例任务")
        
        # 创建示例工具
        import json
        import uuid
        
        tools = [
            Tool(
                id=str(uuid.uuid4()),
                name="Zotero",
                description="文献管理工具，帮助收集、组织、引用和研究资料",
                category="文献管理",
                url="https://www.zotero.org/",
                tags=json.dumps(["文献", "引用", "研究"])
            ),
            Tool(
                id=str(uuid.uuid4()),
                name="Mendeley",
                description="学术文献管理软件，提供文献管理和社交网络功能",
                category="文献管理",
                url="https://www.mendeley.com/",
                tags=json.dumps(["文献", "引用", "社交"])
            ),
            Tool(
                id=str(uuid.uuid4()),
                name="Jupyter Notebook",
                description="交互式计算环境，支持多种编程语言",
                category="编程开发",
                url="https://jupyter.org/",
                tags=json.dumps(["Python", "数据分析", "可视化"])
            ),
            Tool(
                id=str(uuid.uuid4()),
                name="GitHub",
                description="代码托管平台，支持版本控制和协作开发",
                category="编程开发",
                url="https://github.com/",
                tags=json.dumps(["版本控制", "协作", "开源"])
            ),
            Tool(
                id=str(uuid.uuid4()),
                name="LaTeX",
                description="高质量的排版系统，特别适用于科技文档",
                category="论文写作",
                url="https://www.latex-project.org/",
                tags=json.dumps(["排版", "学术论文", "公式"])
            )
        ]
        
        for tool in tools:
            db.add(tool)
        
        db.commit()
        print("创建示例工具")
        
        print("示例数据创建完成")
        print("登录信息:")
        print("邮箱: demo@example.com")
        print("密码: pass")
        
    except Exception as e:
        print(f"创建示例数据失败: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    init_db()
    create_sample_data()