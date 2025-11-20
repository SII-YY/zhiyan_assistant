from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.core.deps import get_current_user
from app.schemas.project import ProjectCreate, ProjectUpdate, ProjectResponse
from app.schemas.task import TaskCreate, TaskUpdate, TaskResponse, TaskDecompositionRequest
from app.schemas.schedule import ScheduleCreate, ScheduleUpdate, ScheduleResponse, AutoScheduleRequest
from app.models.project import Project
from app.models.task import Task
from app.models.schedule import Schedule
from app.services.ai_service import AIService
import uuid
from datetime import datetime, timedelta
import json

router = APIRouter(prefix="/api/v1", tags=["projects"])

# 项目API
@router.post("/projects/", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
async def create_project(
    project: ProjectCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """创建新项目"""
    try:
        db_project = Project(
            name=project.name,
            description=project.description,
            project_type=project.project_type,
            created_by=current_user["id"]
        )
        db.add(db_project)
        db.commit()
        db.refresh(db_project)
        return db_project
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"创建项目失败: {str(e)}"
        )

@router.get("/projects/", response_model=List[ProjectResponse])
async def get_projects(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """获取用户项目列表"""
    try:
        projects = db.query(Project).filter(
            Project.created_by == current_user["id"]
        ).offset(skip).limit(limit).all()
        return projects
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"获取项目列表失败: {str(e)}"
        )

@router.get("/projects/{project_id}", response_model=ProjectResponse)
async def get_project(
    project_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """获取特定项目"""
    try:
        project = db.query(Project).filter(
            Project.id == project_id,
            Project.created_by == current_user["id"]
        ).first()
        if not project:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="项目未找到"
            )
        return project
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"获取项目失败: {str(e)}"
        )

@router.put("/projects/{project_id}", response_model=ProjectResponse)
async def update_project(
    project_id: str,
    project_update: ProjectUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """更新项目信息"""
    try:
        project = db.query(Project).filter(
            Project.id == project_id,
            Project.created_by == current_user["id"]
        ).first()
        if not project:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="项目未找到"
            )
        
        for field, value in project_update.dict(exclude_unset=True).items():
            setattr(project, field, value)
        
        db.commit()
        db.refresh(project)
        return project
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"更新项目失败: {str(e)}"
        )

@router.delete("/projects/{project_id}")
async def delete_project(
    project_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """删除项目"""
    try:
        project = db.query(Project).filter(
            Project.id == project_id,
            Project.created_by == current_user["id"]
        ).first()
        if not project:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="项目未找到"
            )
        
        db.delete(project)
        db.commit()
        return {"message": "项目删除成功"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"删除项目失败: {str(e)}"
        )