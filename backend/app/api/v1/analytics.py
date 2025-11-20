from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
from app.core.deps import get_current_user, get_db
from app.models.user import User
from app.services.analytics_service import analytics_service
from app.schemas.analytics import (
    DashboardStatsResponse,
    ProjectProgressResponse,
    TaskCompletionByMonthResponse,
    TaskStatusDistributionResponse,
    ProjectTypeDistributionResponse,
    FileTypeDistributionResponse,
    UserActivitySummaryResponse
)

router = APIRouter()


@router.get("/dashboard", response_model=DashboardStatsResponse)
async def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    user_id: Optional[str] = Query(None, description="用户ID，如果提供则只统计该用户的数据")
):
    """
    获取仪表板统计数据
    """
    try:
        stats = analytics_service.get_dashboard_stats(db, user_id)
        return {"data": stats}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取仪表板统计数据失败: {str(e)}")


@router.get("/projects/progress", response_model=ProjectProgressResponse)
async def get_project_progress(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    user_id: Optional[str] = Query(None, description="用户ID，如果提供则只统计该用户的项目")
):
    """
    获取项目进度数据
    """
    try:
        progress_data = analytics_service.get_project_progress_data(db, user_id)
        return {"data": progress_data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取项目进度数据失败: {str(e)}")


@router.get("/tasks/completion-by-month", response_model=TaskCompletionByMonthResponse)
async def get_task_completion_by_month(
    months: int = Query(12, ge=1, le=24, description="统计月份数"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    user_id: Optional[str] = Query(None, description="用户ID，如果提供则只统计该用户的任务")
):
    """
    获取按月统计的任务完成情况
    """
    try:
        completion_data = analytics_service.get_task_completion_by_month(db, months, user_id)
        return {"data": completion_data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取任务完成数据失败: {str(e)}")


@router.get("/tasks/status-distribution", response_model=TaskStatusDistributionResponse)
async def get_task_status_distribution(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    user_id: Optional[str] = Query(None, description="用户ID，如果提供则只统计该用户的任务")
):
    """
    获取任务状态分布
    """
    try:
        distribution = analytics_service.get_task_status_distribution(db, user_id)
        return {"data": distribution}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取任务状态分布失败: {str(e)}")


@router.get("/projects/type-distribution", response_model=ProjectTypeDistributionResponse)
async def get_project_type_distribution(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    user_id: Optional[str] = Query(None, description="用户ID，如果提供则只统计该用户的项目")
):
    """
    获取项目类型分布
    """
    try:
        distribution = analytics_service.get_project_type_distribution(db, user_id)
        return {"data": distribution}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取项目类型分布失败: {str(e)}")


@router.get("/files/type-distribution", response_model=FileTypeDistributionResponse)
async def get_file_type_distribution(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    user_id: Optional[str] = Query(None, description="用户ID，如果提供则只统计该用户的文件")
):
    """
    获取文件类型分布
    """
    try:
        distribution = analytics_service.get_file_type_distribution(db, user_id)
        return {"data": distribution}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取文件类型分布失败: {str(e)}")


@router.get("/users/activity-summary", response_model=UserActivitySummaryResponse)
async def get_user_activity_summary(
    days: int = Query(30, ge=1, le=365, description="统计天数"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    获取用户活动摘要
    """
    try:
        activity_data = analytics_service.get_user_activity_summary(db, days)
        return {"data": activity_data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取用户活动摘要失败: {str(e)}")