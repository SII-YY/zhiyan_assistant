from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.core.deps import get_current_user
from app.schemas.schedule import (
    ScheduleCreate, ScheduleUpdate, ScheduleResponse, 
    AutoScheduleRequest, SmartRescheduleRequest
)
from app.models.schedule import Schedule
from app.models.task import Task
from app.models.project import Project
from app.services.ai_service import AIService
from datetime import datetime, timedelta
import json

router = APIRouter(prefix="/api/v1/schedules", tags=["schedules"])

ai_service = AIService()

# 日程API
@router.post("/", response_model=ScheduleResponse, status_code=status.HTTP_201_CREATED)
async def create_schedule(
    schedule: ScheduleCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """创建新日程"""
    try:
        # 验证项目存在且属于当前用户
        project = db.query(Project).filter(
            Project.id == schedule.project_id,
            Project.created_by == current_user["id"]
        ).first()
        if not project:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="项目未找到或无权限访问"
            )
        
        # 如果指定了task_id，验证任务存在且属于该项目
        if schedule.task_id:
            task = db.query(Task).filter(
                Task.id == schedule.task_id,
                Task.project_id == schedule.project_id
            ).first()
            if not task:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="任务未找到或无权限访问"
                )
        
        db_schedule = Schedule(
            task_id=schedule.task_id,
            project_id=schedule.project_id,
            title=schedule.title,
            description=schedule.description,
            start_time=schedule.start_time,
            end_time=schedule.end_time,
            all_day=schedule.all_day,
            recurrence=schedule.recurrence,
            reminder=schedule.reminder
        )
        db.add(db_schedule)
        db.commit()
        db.refresh(db_schedule)
        return db_schedule
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"创建日程失败: {str(e)}"
        )

@router.get("/", response_model=List[ScheduleResponse])
async def get_schedules(
    project_id: Optional[str] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """获取日程列表"""
    try:
        query = db.query(Schedule).join(Project).filter(
            Project.created_by == current_user["id"]
        )
        
        if project_id:
            query = query.filter(Schedule.project_id == project_id)
        
        if start_date:
            query = query.filter(Schedule.start_time >= start_date)
        
        if end_date:
            query = query.filter(Schedule.start_time <= end_date)
        
        schedules = query.order_by(Schedule.start_time).offset(skip).limit(limit).all()
        return schedules
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"获取日程列表失败: {str(e)}"
        )

@router.get("/{schedule_id}", response_model=ScheduleResponse)
async def get_schedule(
    schedule_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """获取特定日程"""
    try:
        schedule = db.query(Schedule).join(Project).filter(
            Schedule.id == schedule_id,
            Project.created_by == current_user["id"]
        ).first()
        if not schedule:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="日程未找到"
            )
        return schedule
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"获取日程失败: {str(e)}"
        )

@router.put("/{schedule_id}", response_model=ScheduleResponse)
async def update_schedule(
    schedule_id: str,
    schedule_update: ScheduleUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """更新日程信息"""
    try:
        schedule = db.query(Schedule).join(Project).filter(
            Schedule.id == schedule_id,
            Project.created_by == current_user["id"]
        ).first()
        if not schedule:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="日程未找到"
            )
        
        for field, value in schedule_update.dict(exclude_unset=True).items():
            setattr(schedule, field, value)
        
        schedule.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(schedule)
        return schedule
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"更新日程失败: {str(e)}"
        )

@router.delete("/{schedule_id}")
async def delete_schedule(
    schedule_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """删除日程"""
    try:
        schedule = db.query(Schedule).join(Project).filter(
            Schedule.id == schedule_id,
            Project.created_by == current_user["id"]
        ).first()
        if not schedule:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="日程未找到"
            )
        
        db.delete(schedule)
        db.commit()
        return {"message": "日程删除成功"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"删除日程失败: {str(e)}"
        )

# AI辅助功能
@router.post("/auto-schedule")
async def auto_schedule(
    request: AutoScheduleRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """AI智能排程"""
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
        
        # 获取项目中的所有任务
        tasks = db.query(Task).filter(
            Task.project_id == request.project_id,
            Task.status != "completed"
        ).all()
        
        if not tasks:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="项目中没有找到可安排的任务"
            )
        
        # 使用AI服务进行排程优化
        result = await ai_service.optimize_schedule(
            tasks=tasks,
            time_rules=request.time_rules,
            preferences=request.preferences
        )
        
        # 如果AI优化成功，创建日程安排
        if "schedules" in result and result["schedules"]:
            created_schedules = []
            for schedule_info in result["schedules"]:
                try:
                    # 查找对应的任务
                    task = next((t for t in tasks if t.name == schedule_info["task_name"]), None)
                    if task:
                        start_time = datetime.fromisoformat(schedule_info["start_time"].replace("Z", "+00:00"))
                        end_time = datetime.fromisoformat(schedule_info["end_time"].replace("Z", "+00:00"))
                        
                        db_schedule = Schedule(
                            task_id=task.id,
                            project_id=request.project_id,
                            title=task.name,
                            description=f"AI优化安排 - {schedule_info.get('reason', '智能排程')}",
                            start_time=start_time,
                            end_time=end_time,
                            all_day=False
                        )
                        db.add(db_schedule)
                        created_schedules.append(db_schedule)
                except Exception as schedule_error:
                    print(f"创建日程失败: {schedule_error}")
                    continue
            
            if created_schedules:
                db.commit()
                for schedule in created_schedules:
                    db.refresh(schedule)
        
        return {
            "success": True,
            "ai_result": result,
            "created_schedules": len(created_schedules) if 'created_schedules' in locals() else 0
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"AI智能排程失败: {str(e)}"
        )

@router.post("/reschedule")
async def smart_reschedule(
    request: SmartRescheduleRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """智能再调度"""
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
        
        # 获取所有未完成的任务和日程
        tasks = db.query(Task).filter(
            Task.project_id == request.project_id,
            Task.status != "completed"
        ).all()
        
        schedules = db.query(Schedule).filter(
            Schedule.project_id == request.project_id
        ).all()
        
        # 这里可以实现更复杂的重新调度逻辑
        # 暂时返回简化结果
        return {
            "success": True,
            "message": "智能再调度功能开发中",
            "affected_tasks": len(tasks),
            "affected_schedules": len(schedules)
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"智能再调度失败: {str(e)}"
        )