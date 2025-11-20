from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.core.deps import get_current_user
from app.schemas.tool import ToolResponse, ToolRecommendationRequest, ToolRecommendationResponse
from app.models.tool import Tool
from app.models.project import Project
from app.models.task import Task
from app.services.ai_service import AIService
from app.core.config import settings
import json
import httpx

router = APIRouter(prefix="/api/v1/tools", tags=["tools"])

ai_service = AIService()

# 工具API
@router.get("/", response_model=List[ToolResponse])
async def get_tools(
    category: Optional[str] = None,
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """获取工具列表"""
    try:
        query = db.query(Tool)
        
        if category:
            query = query.filter(Tool.category == category)
        
        if search:
            query = query.filter(
                (Tool.name.ilike(f"%{search}%")) | 
                (Tool.description.ilike(f"%{search}%"))
            )
        
        tools = query.offset(skip).limit(limit).all()
        return tools
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"获取工具列表失败: {str(e)}"
        )

@router.get("/{tool_id}", response_model=ToolResponse)
async def get_tool(
    tool_id: str,
    db: Session = Depends(get_db)
):
    """获取特定工具"""
    try:
        tool = db.query(Tool).filter(Tool.id == tool_id).first()
        if not tool:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="工具未找到"
            )
        return tool
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"获取工具失败: {str(e)}"
        )

@router.get("/categories/list")
async def get_tool_categories(
    db: Session = Depends(get_db)
):
    """获取工具分类列表"""
    try:
        categories = db.query(Tool.category).distinct().all()
        return [category[0] for category in categories if category[0]]
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"获取工具分类失败: {str(e)}"
        )

# AI辅助功能
@router.post("/recommend", response_model=ToolRecommendationResponse)
async def recommend_tools(
    request: ToolRecommendationRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """AI工具推荐"""
    try:
        # 验证项目权限
        project = db.query(Project).filter(
            Project.id == request.project_id,
            Project.created_by == current_user["id"]
        ).first()
        if not project:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="项目未找到或无权限访问"
            )
        
        # 如果指定了task_id，获取任务信息
        task = None
        if request.task_id:
            task = db.query(Task).filter(
                Task.id == request.task_id,
                Task.project_id == request.project_id
            ).first()
        
        # 使用AI服务推荐工具
        task_name = task.name if task else project.name
        task_description = task.description if task else project.description
        category = request.category
        
        ai_recommendations = await ai_service.recommend_tools_for_task(
            task_name=task_name,
            task_description=task_description,
            category=category
        )
        
        # 尝试从yanweb.top获取工具信息
        yanweb_tools = []
        try:
            async with httpx.AsyncClient() as client:
                # 这里应该调用yanweb.top的API，但由于没有具体API，先使用模拟数据
                # 实际实现时需要根据yanweb.top的API文档调整
                search_query = task_name if task else project.name
                response = await client.get(
                    f"{settings.yanweb_api_base_url}/tools/search",
                    params={"q": search_query, "limit": 10}
                )
                
                if response.status_code == 200:
                    yanweb_data = response.json()
                    yanweb_tools = yanweb_data.get("tools", [])
        except Exception as e:
            print(f"从yanweb.top获取工具信息失败: {e}")
        
        # 合并AI推荐和yanweb工具
        all_recommendations = []
        
        # 添加AI推荐
        for rec in ai_recommendations:
            all_recommendations.append({
                "name": rec.get("name", ""),
                "description": rec.get("description", ""),
                "category": rec.get("category", category or "general"),
                "url": "",  # AI推荐可能没有URL
                "source": "ai",
                "confidence": rec.get("confidence", 0.7),
                "tags": rec.get("key_features", [])
            })
        
        # 添加yanweb工具
        for tool in yanweb_tools:
            all_recommendations.append({
                "name": tool.get("name", ""),
                "description": tool.get("description", ""),
                "category": tool.get("category", category or "general"),
                "url": tool.get("url", ""),
                "source": "yanweb",
                "confidence": 0.9,  # 来自yanweb的工具置信度较高
                "tags": tool.get("tags", [])
            })
        
        # 去重并排序
        unique_tools = {}
        for tool in all_recommendations:
            key = tool["name"].lower()
            if key not in unique_tools or tool["confidence"] > unique_tools[key]["confidence"]:
                unique_tools[key] = tool
        
        # 按置信度排序
        sorted_tools = sorted(unique_tools.values(), key=lambda x: x["confidence"], reverse=True)
        
        return ToolRecommendationResponse(
            recommendations=sorted_tools[:request.limit],
            total_found=len(sorted_tools)
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"AI工具推荐失败: {str(e)}"
        )

@router.post("/sync-yanweb")
async def sync_yanweb_tools(
    db: Session = Depends(get_db)
):
    """同步yanweb.top工具数据库"""
    try:
        # 这里应该实现从yanweb.top同步工具数据的逻辑
        # 由于没有具体API，先返回模拟结果
        # 实际实现时需要根据yanweb.top的API文档调整
        
        async with httpx.AsyncClient() as client:
            # 获取所有工具分类
            categories_response = await client.get(
                f"{settings.yanweb_api_base_url}/categories"
            )
            
            if categories_response.status_code != 200:
                raise Exception("获取工具分类失败")
            
            categories = categories_response.json().get("categories", [])
            
            # 为每个分类获取工具
            total_synced = 0
            for category in categories:
                tools_response = await client.get(
                    f"{settings.yanweb_api_base_url}/tools",
                    params={"category": category, "limit": 100}
                )
                
                if tools_response.status_code == 200:
                    tools_data = tools_response.json().get("tools", [])
                    
                    for tool_data in tools_data:
                        # 检查工具是否已存在
                        existing_tool = db.query(Tool).filter(
                            Tool.name == tool_data.get("name")
                        ).first()
                        
                        if not existing_tool:
                            # 创建新工具
                            new_tool = Tool(
                                name=tool_data.get("name"),
                                description=tool_data.get("description"),
                                category=tool_data.get("category", category),
                                url=tool_data.get("url"),
                                tags=tool_data.get("tags", []),
                                source="yanweb"
                            )
                            db.add(new_tool)
                            total_synced += 1
                        else:
                            # 更新现有工具
                            existing_tool.description = tool_data.get("description", existing_tool.description)
                            existing_tool.url = tool_data.get("url", existing_tool.url)
                            existing_tool.tags = tool_data.get("tags", existing_tool.tags)
            
            db.commit()
            
            return {
                "success": True,
                "message": f"成功同步 {total_synced} 个工具",
                "categories_synced": len(categories)
            }
            
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"同步工具失败: {str(e)}"
        )