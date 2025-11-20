"""
事件管理API端点
"""
from datetime import datetime, timedelta
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc

from app.core.deps import get_current_user, get_db
from app.models.event import Event
from app.models.project import Project
from app.models.task import Task
from app.schemas.event import (
    Event as EventSchema,
    EventCreate,
    EventUpdate,
    EventResponse,
    EventListParams,
    EventFilters,
    CalendarViewResponse,
    EventStatisticsResponse,
    AutoScheduleRequest,
    SmartRescheduleRequest
)
from app.services.ai_service import ai_service

router = APIRouter()

@router.get("/", response_model=List[EventResponse])
async def get_events(
    project_id: Optional[str] = Query(None, description="项目ID"),
    task_id: Optional[str] = Query(None, description="任务ID"),
    start_date: Optional[datetime] = Query(None, description="开始日期"),
    end_date: Optional[datetime] = Query(None, description="结束日期"),
    search: Optional[str] = Query(None, description="搜索关键词"),
    is_all_day: Optional[bool] = Query(None, description="是否全天事件"),
    skip: int = Query(0, ge=0, description="跳过记录数"),
    limit: int = Query(100, ge=1, le=1000, description="返回记录数"),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """获取事件列表"""
    try:
        # 构建查询条件
        query = db.query(Event).join(Project).filter(Project.created_by == current_user["id"])
        
        # 应用过滤条件
        if project_id:
            query = query.filter(Event.project_id == project_id)
        
        if task_id:
            query = query.filter(Event.task_id == task_id)
        
        if start_date:
            query = query.filter(Event.start_time >= start_date)
        
        if end_date:
            query = query.filter(Event.end_time <= end_date)
        
        if search:
            query = query.filter(
                or_(
                    Event.title.contains(search),
                    Event.description.contains(search),
                    Event.location.contains(search)
                )
            )
        
        if is_all_day is not None:
            query = query.filter(Event.is_all_day == is_all_day)
        
        # 按开始时间降序排序
        events = query.order_by(desc(Event.start_time)).offset(skip).limit(limit).all()
        
        return events
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"获取事件列表失败: {str(e)}"
        )

@router.get("/calendar", response_model=CalendarViewResponse)
async def get_calendar_view(
    start_date: datetime = Query(..., description="开始日期"),
    end_date: datetime = Query(..., description="结束日期"),
    project_id: Optional[str] = Query(None, description="项目ID"),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """获取日历视图数据"""
    try:
        # 验证日期范围
        if end_date <= start_date:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="结束日期必须晚于开始日期"
            )
        
        # 限制查询范围不超过一年
        if end_date - start_date > timedelta(days=365):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="查询范围不能超过一年"
            )
        
        # 构建查询条件
        query = db.query(Event).join(Project).filter(
            Project.created_by == current_user["id"],
            Event.start_time >= start_date,
            Event.end_time <= end_date
        )
        
        if project_id:
            query = query.filter(Event.project_id == project_id)
        
        events = query.order_by(Event.start_time).all()
        
        return CalendarViewResponse(
            events=events,
            start_date=start_date,
            end_date=end_date
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"获取日历视图失败: {str(e)}"
        )

@router.get("/statistics", response_model=EventStatisticsResponse)
async def get_event_statistics(
    start_date: Optional[datetime] = Query(None, description="开始日期"),
    end_date: Optional[datetime] = Query(None, description="结束日期"),
    project_id: Optional[str] = Query(None, description="项目ID"),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """获取事件统计信息"""
    try:
        # 构建基础查询
        query = db.query(Event).join(Project).filter(Project.created_by == current_user["id"])
        
        # 应用时间范围过滤
        if start_date:
            query = query.filter(Event.start_time >= start_date)
        
        if end_date:
            query = query.filter(Event.end_time <= end_date)
        
        # 应用项目过滤
        if project_id:
            query = query.filter(Event.project_id == project_id)
        
        # 计算总事件数
        total_events = query.count()
        
        # 计算已完成事件数
        completed_events = query.filter(Event.status == "completed").count()
        
        # 计算进行中事件数
        in_progress_events = query.filter(Event.status == "in_progress").count()
        
        # 计算待开始事件数
        pending_events = query.filter(Event.status == "pending").count()
        
        # 计算全天事件数
        all_day_events = query.filter(Event.is_all_day == True).count()
        
        # 计算有任务关联的事件数
        with_task_events = query.filter(Event.task_id.isnot(None)).count()
        
        # 按项目分组统计
        project_stats = {}
        if not project_id:  # 只有在没有指定项目时才按项目分组
            projects = db.query(Project).filter(Project.created_by == current_user["id"]).all()
            for project in projects:
                project_query = query.filter(Event.project_id == project.id)
                project_stats[project.id] = {
                    "name": project.name,
                    "total": project_query.count(),
                    "completed": project_query.filter(Event.status == "completed").count()
                }
        
        return EventStatisticsResponse(
            total_events=total_events,
            completed_events=completed_events,
            in_progress_events=in_progress_events,
            pending_events=pending_events,
            all_day_events=all_day_events,
            with_task_events=with_task_events,
            project_statistics=project_stats
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"获取事件统计失败: {str(e)}"
        )

@router.get("/{event_id}", response_model=EventResponse)
async def get_event(
    event_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """获取单个事件详情"""
    try:
        event = db.query(Event).join(Project).filter(
            Event.id == event_id,
            Project.created_by == current_user["id"]
        ).first()
        
        if not event:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="事件未找到"
            )
        
        return event
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"获取事件详情失败: {str(e)}"
        )

@router.post("/", response_model=EventResponse)
async def create_event(
    event_data: EventCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """创建新事件"""
    try:
        # 验证项目权限
        project = db.query(Project).filter(
            Project.id == event_data.project_id,
            Project.created_by == current_user["id"]
        ).first()
        if not project:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="项目未找到或无权限访问"
            )
        
        # 如果指定了任务，验证任务是否存在且属于该项目
        if event_data.task_id:
            task = db.query(Task).filter(
                Task.id == event_data.task_id,
                Task.project_id == event_data.project_id
            ).first()
            if not task:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="任务未找到或不属于该项目"
                )
        
        # 验证时间逻辑
        if event_data.end_time <= event_data.start_time:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="结束时间必须晚于开始时间"
            )
        
        # 创建事件
        db_event = Event(
            title=event_data.title,
            description=event_data.description,
            start_time=event_data.start_time,
            end_time=event_data.end_time,
            location=event_data.location,
            is_all_day=event_data.is_all_day,
            status=event_data.status or "pending",
            project_id=event_data.project_id,
            task_id=event_data.task_id,
            created_by=current_user["id"]
        )
        
        db.add(db_event)
        db.commit()
        db.refresh(db_event)
        
        return db_event
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"创建事件失败: {str(e)}"
        )

@router.put("/{event_id}", response_model=EventResponse)
async def update_event(
    event_id: str,
    event_update: EventUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """更新事件信息"""
    try:
        event = db.query(Event).join(Project).filter(
            Event.id == event_id,
            Project.created_by == current_user["id"]
        ).first()
        if not event:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="事件未找到"
            )
        
        # 如果更新了项目，验证新项目的权限
        if "project_id" in event_update.dict(exclude_unset=True) and event_update.project_id != event.project_id:
            project = db.query(Project).filter(
                Project.id == event_update.project_id,
                Project.created_by == current_user["id"]
            ).first()
            if not project:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="项目未找到或无权限访问"
                )
        
        # 如果更新了任务，验证任务是否存在且属于该项目
        if "task_id" in event_update.dict(exclude_unset=True) and event_update.task_id:
            project_id = event_update.project_id if "project_id" in event_update.dict(exclude_unset=True) else event.project_id
            task = db.query(Task).filter(
                Task.id == event_update.task_id,
                Task.project_id == project_id
            ).first()
            if not task:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="任务未找到或不属于该项目"
                )
        
        # 更新字段
        for field, value in event_update.dict(exclude_unset=True).items():
            setattr(event, field, value)
        
        # 验证时间逻辑（如果同时更新了开始和结束时间）
        if "start_time" in event_update.dict(exclude_unset=True) and "end_time" in event_update.dict(exclude_unset=True):
            if event.end_time <= event.start_time:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="结束时间必须晚于开始时间"
                )
        
        event.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(event)
        return event
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"更新事件失败: {str(e)}"
        )

@router.delete("/{event_id}")
async def delete_event(
    event_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """删除事件"""
    try:
        event = db.query(Event).join(Project).filter(
            Event.id == event_id,
            Project.created_by == current_user["id"]
        ).first()
        if not event:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="事件未找到"
            )
        
        db.delete(event)
        db.commit()
        return {"message": "事件删除成功"}
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"删除事件失败: {str(e)}"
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
        
        # 如果AI优化成功，创建事件安排
        if "events" in result and result["events"]:
            created_events = []
            for event_info in result["events"]:
                try:
                    # 查找对应的任务
                    task = next((t for t in tasks if t.name == event_info["task_name"]), None)
                    if task:
                        start_time = datetime.fromisoformat(event_info["start_time"].replace("Z", "+00:00"))
                        end_time = datetime.fromisoformat(event_info["end_time"].replace("Z", "+00:00"))
                        
                        db_event = Event(
                            task_id=task.id,
                            project_id=request.project_id,
                            title=task.name,
                            description=f"AI优化安排 - {event_info.get('reason', '智能排程')}",
                            start_time=start_time,
                            end_time=end_time,
                            is_all_day=False,
                            status="pending",
                            created_by=current_user["id"]
                        )
                        db.add(db_event)
                        created_events.append(db_event)
                except Exception as event_error:
                    print(f"创建事件失败: {event_error}")
                    continue
            
            if created_events:
                db.commit()
                for event in created_events:
                    db.refresh(event)
        
        return {
            "success": True,
            "ai_result": result,
            "created_events": len(created_events) if 'created_events' in locals() else 0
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
        
        # 获取所有未完成的任务和事件
        tasks = db.query(Task).filter(
            Task.project_id == request.project_id,
            Task.status != "completed"
        ).all()
        
        events = db.query(Event).filter(
            Event.project_id == request.project_id
        ).all()
        
        # 这里可以实现更复杂的重新调度逻辑
        # 暂时返回简化结果
        return {
            "success": True,
            "message": "智能再调度功能开发中",
            "affected_tasks": len(tasks),
            "affected_events": len(events)
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"智能再调度失败: {str(e)}"
        )