from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.core.deps import get_current_user
from app.schemas.task import (
    TaskCreate, TaskUpdate, TaskResponse, 
    TaskDecompositionRequest, TaskDecompositionResponse
)
from app.models.task import Task
from app.models.project import Project
from app.services.ai_service import AIService
import uuid
from datetime import datetime

router = APIRouter(prefix="/api/v1/tasks", tags=["tasks"])

ai_service = AIService()

# 任务API
@router.post("/", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
async def create_task(
    task: TaskCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """创建新任务"""
    try:
        # 验证项目存在且属于当前用户
        project = db.query(Project).filter(
            Project.id == task.project_id,
            Project.created_by == current_user["id"]
        ).first()
        if not project:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="项目未找到或无权限访问"
            )
        
        db_task = Task(
            project_id=task.project_id,
            name=task.name,
            description=task.description,
            parent_id=task.parent_id,
            estimated_duration=task.estimated_duration,
            priority=task.priority,
            deliverables=task.deliverables,
            due_date=task.due_date
        )
        db.add(db_task)
        db.commit()
        db.refresh(db_task)
        return db_task
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"创建任务失败: {str(e)}"
        )

@router.get("/", response_model=List[TaskResponse])
async def get_tasks(
    project_id: Optional[str] = None,
    parent_id: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """获取任务列表"""
    try:
        query = db.query(Task).join(Project).filter(
            Project.created_by == current_user["id"]
        )
        
        if project_id:
            query = query.filter(Task.project_id == project_id)
        
        if parent_id:
            query = query.filter(Task.parent_id == parent_id)
        else:
            # 只返回顶级任务，如果指定parent_id=null
            query = query.filter(Task.parent_id == parent_id)
        
        tasks = query.offset(skip).limit(limit).all()
        return tasks
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"获取任务列表失败: {str(e)}"
        )

@router.get("/{task_id}", response_model=TaskResponse)
async def get_task(
    task_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """获取特定任务"""
    try:
        task = db.query(Task).join(Project).filter(
            Task.id == task_id,
            Project.created_by == current_user["id"]
        ).first()
        if not task:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="任务未找到"
            )
        return task
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"获取任务失败: {str(e)}"
        )

@router.put("/{task_id}", response_model=TaskResponse)
async def update_task(
    task_id: str,
    task_update: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """更新任务信息"""
    try:
        task = db.query(Task).join(Project).filter(
            Task.id == task_id,
            Project.created_by == current_user["id"]
        ).first()
        if not task:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="任务未找到"
            )
        
        for field, value in task_update.dict(exclude_unset=True).items():
            setattr(task, field, value)
        
        task.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(task)
        return task
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"更新任务失败: {str(e)}"
        )

@router.delete("/{task_id}")
async def delete_task(
    task_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """删除任务"""
    try:
        task = db.query(Task).join(Project).filter(
            Task.id == task_id,
            Project.created_by == current_user["id"]
        ).first()
        if not task:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="任务未找到"
            )
        
        db.delete(task)
        db.commit()
        return {"message": "任务删除成功"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"删除任务失败: {str(e)}"
        )

# AI辅助功能
@router.post("/decompose", response_model=TaskDecompositionResponse)
async def ai_decompose_project(
    request: TaskDecompositionRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """AI任务分解"""
    try:
        # 验证项目存在且属于当前用户
        project = db.query(Project).filter(
            Project.id == request.project_id,
            Project.created_by == current_user["id"]
        ).first()
        if not project:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="项目未找到或无权限访问"
            )
        
        # 使用AI服务进行任务分解
        result = await ai_service.decompose_project(
            project=project,
            project_description=request.project_description,
            max_depth=request.max_depth
        )
        
        # 如果成功，创建任务到数据库
        if result.success and result.tasks:
            for task_create in result.tasks:
                task = Task(
                    project_id=request.project_id,
                    name=task_create.name,
                    description=task_create.description,
                    estimated_duration=task_create.estimated_duration,
                    priority=task_create.priority,
                    deliverables=task_create.deliverables
                )
                db.add(task)
            
            db.commit()
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        return TaskDecompositionResponse(
            success=False,
            tasks=[],
            error=f"AI任务分解失败: {str(e)}"
        )

@router.get("/tree/{project_id}")
async def get_task_tree(
    project_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """获取任务树结构"""
    try:
        # 验证项目权限
        project = db.query(Project).filter(
            Project.id == project_id,
            Project.created_by == current_user["id"]
        ).first()
        if not project:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="项目未找到或无权限访问"
            )
        
        # 获取所有任务
        tasks = db.query(Task).filter(Task.project_id == project_id).all()
        
        # 构建树结构
        task_dict = {}
        for task in tasks:
            task_dict[task.id] = {
                'id': task.id,
                'name': task.name,
                'description': task.description,
                'priority': task.priority,
                'status': task.status,
                'estimated_duration': task.estimated_duration,
                'actual_duration': task.actual_duration,
                'due_date': task.due_date,
                'progress': task.progress,
                'children': []
            }
        
        # 构建父子关系
        tree = []
        for task_id, task_data in task_dict.items():
            parent_id = next((t.parent_id for t in tasks if t.id == task_id), None)
            if parent_id and parent_id in task_dict:
                task_dict[parent_id]['children'].append(task_data)
            else:
                tree.append(task_data)
        
        return tree
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"获取任务树失败: {str(e)}"
        )