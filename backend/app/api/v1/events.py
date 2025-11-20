from datetime import datetime, timedelta
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func, extract

from app.api.deps import get_current_user, get_db
from app.models.user import User
from app.models.event import Event, EventStatus, EventPriority, EventType
from app.models.project import Project
from app.models.task import Task
from app.schemas.event import (
    Event as EventSchema,
    EventCreate,
    EventUpdate,
    EventListResponse,
    EventFilters,
    CalendarViewResponse,
    CalendarDay,
    EventStatisticsResponse,
    EventTypeStats,
    PriorityStats,
    AIScheduleRequest,
    AIScheduleResponse,
    AIScheduleSuggestion
)

router = APIRouter()


@router.get("/", response_model=EventListResponse)
def get_events(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    status: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    event_type: Optional[str] = Query(None),
    project_id: Optional[str] = Query(None),
    task_id: Optional[str] = Query(None),
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    search: Optional[str] = Query(None)
):
    """获取事件列表"""
    query = db.query(Event).filter(Event.creator_id == current_user.id)
    
    # 应用过滤器
    if status:
        try:
            status_enum = EventStatus(status)
            query = query.filter(Event.status == status_enum)
        except ValueError:
            raise HTTPException(status_code=400, detail="无效的状态值")
    
    if priority:
        try:
            priority_enum = EventPriority(priority)
            query = query.filter(Event.priority == priority_enum)
        except ValueError:
            raise HTTPException(status_code=400, detail="无效的优先级值")
    
    if event_type:
        try:
            type_enum = EventType(event_type)
            query = query.filter(Event.event_type == type_enum)
        except ValueError:
            raise HTTPException(status_code=400, detail="无效的事件类型值")
    
    if project_id:
        query = query.filter(Event.project_id == project_id)
    
    if task_id:
        query = query.filter(Event.task_id == task_id)
    
    if start_date:
        try:
            start_dt = datetime.fromisoformat(start_date)
            query = query.filter(Event.start_time >= start_dt)
        except ValueError:
            raise HTTPException(status_code=400, detail="无效的开始日期格式")
    
    if end_date:
        try:
            end_dt = datetime.fromisoformat(end_date)
            query = query.filter(Event.end_time <= end_dt)
        except ValueError:
            raise HTTPException(status_code=400, detail="无效的结束日期格式")
    
    if search:
        query = query.filter(
            or_(
                Event.title.contains(search),
                Event.description.contains(search),
                Event.location.contains(search)
            )
        )
    
    # 获取总数
    total = query.count()
    
    # 应用分页
    events = query.order_by(Event.start_time).offset(skip).limit(limit).all()
    
    return EventListResponse(
        items=events,
        total=total,
        page=skip // limit + 1,
        pageSize=limit
    )


@router.get("/{event_id}", response_model=EventSchema)
def get_event(
    event_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取单个事件详情"""
    event = db.query(Event).filter(
        and_(Event.id == event_id, Event.creator_id == current_user.id)
    ).first()
    
    if not event:
        raise HTTPException(status_code=404, detail="事件不存在")
    
    return event


@router.post("/", response_model=EventSchema, status_code=status.HTTP_201_CREATED)
def create_event(
    event_data: EventCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """创建新事件"""
    # 验证项目是否存在且用户有权限
    if event_data.project_id:
        project = db.query(Project).filter(
            and_(Project.id == event_data.project_id, Project.user_id == current_user.id)
        ).first()
        if not project:
            raise HTTPException(status_code=404, detail="项目不存在或无权限")
    
    # 验证任务是否存在且用户有权限
    if event_data.task_id:
        task = db.query(Task).filter(Task.id == event_data.task_id).first()
        if not task:
            raise HTTPException(status_code=404, detail="任务不存在")
        # 检查任务所属项目是否属于当前用户
        if task.project and task.project.user_id != current_user.id:
            raise HTTPException(status_code=403, detail="无权限访问此任务")
    
    # 创建事件
    event = Event(
        title=event_data.title,
        description=event_data.description,
        start_time=event_data.start_time,
        end_time=event_data.end_time,
        location=event_data.location,
        is_all_day=event_data.is_all_day,
        status=event_data.status,
        priority=event_data.priority,
        event_type=event_data.event_type,
        project_id=event_data.project_id,
        task_id=event_data.task_id,
        creator_id=current_user.id,
        reminder_minutes=event_data.reminder_minutes,
        is_recurring=event_data.is_recurring,
        recurrence_pattern=event_data.recurrence_pattern,
        recurrence_end_date=event_data.recurrence_end_date
    )
    
    db.add(event)
    db.commit()
    db.refresh(event)
    
    return event


@router.put("/{event_id}", response_model=EventSchema)
def update_event(
    event_id: str,
    event_data: EventUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """更新事件"""
    event = db.query(Event).filter(
        and_(Event.id == event_id, Event.creator_id == current_user.id)
    ).first()
    
    if not event:
        raise HTTPException(status_code=404, detail="事件不存在")
    
    # 验证项目权限
    if event_data.project_id is not None:
        if event_data.project_id:
            project = db.query(Project).filter(
                and_(Project.id == event_data.project_id, Project.user_id == current_user.id)
            ).first()
            if not project:
                raise HTTPException(status_code=404, detail="项目不存在或无权限")
    
    # 验证任务权限
    if event_data.task_id is not None:
        if event_data.task_id:
            task = db.query(Task).filter(Task.id == event_data.task_id).first()
            if not task:
                raise HTTPException(status_code=404, detail="任务不存在")
            # 检查任务所属项目是否属于当前用户
            if task.project and task.project.user_id != current_user.id:
                raise HTTPException(status_code=403, detail="无权限访问此任务")
    
    # 更新事件
    update_data = event_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(event, field, value)
    
    db.commit()
    db.refresh(event)
    
    return event


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(
    event_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """删除事件"""
    event = db.query(Event).filter(
        and_(Event.id == event_id, Event.creator_id == current_user.id)
    ).first()
    
    if not event:
        raise HTTPException(status_code=404, detail="事件不存在")
    
    db.delete(event)
    db.commit()
    
    return None


@router.get("/calendar/view", response_model=CalendarViewResponse)
def get_calendar_view(
    start_date: str = Query(...),
    end_date: str = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取日历视图数据"""
    try:
        start_dt = datetime.fromisoformat(start_date)
        end_dt = datetime.fromisoformat(end_date)
    except ValueError:
        raise HTTPException(status_code=400, detail="无效的日期格式")
    
    # 获取日期范围内的事件
    events = db.query(Event).filter(
        and_(
            Event.creator_id == current_user.id,
            Event.start_time >= start_dt,
            Event.end_time <= end_dt
        )
    ).all()
    
    # 按日期组织事件
    calendar_days = {}
    current_date = start_dt.date()
    end_date_only = end_dt.date()
    
    while current_date <= end_date_only:
        next_date = current_date + timedelta(days=1)
        day_events = [
            event for event in events
            if event.start_time.date() == current_date
        ]
        
        calendar_days[current_date.isoformat()] = CalendarDay(
            date=current_date.isoformat(),
            events=day_events,
            has_events=len(day_events) > 0
        )
        
        current_date = next_date
    
    return CalendarViewResponse(
        start_date=start_date,
        end_date=end_date,
        days=calendar_days
    )


@router.get("/statistics", response_model=EventStatisticsResponse)
def get_event_statistics(
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取事件统计信息"""
    query = db.query(Event).filter(Event.creator_id == current_user.id)
    
    # 应用日期范围过滤
    if start_date:
        try:
            start_dt = datetime.fromisoformat(start_date)
            query = query.filter(Event.start_time >= start_dt)
        except ValueError:
            raise HTTPException(status_code=400, detail="无效的开始日期格式")
    
    if end_date:
        try:
            end_dt = datetime.fromisoformat(end_date)
            query = query.filter(Event.end_time <= end_dt)
        except ValueError:
            raise HTTPException(status_code=400, detail="无效的结束日期格式")
    
    # 总事件数
    total_events = query.count()
    
    # 按类型统计
    event_type_counts = db.query(
        Event.event_type,
        func.count(Event.id).label('count')
    ).filter(Event.creator_id == current_user.id).group_by(Event.event_type).all()
    
    event_type_stats = {}
    for event_type, count in event_type_counts:
        event_type_stats[event_type.value] = count
    
    # 按优先级统计
    priority_counts = db.query(
        Event.priority,
        func.count(Event.id).label('count')
    ).filter(Event.creator_id == current_user.id).group_by(Event.priority).all()
    
    priority_stats = {}
    for priority, count in priority_counts:
        priority_stats[priority.value] = count
    
    # 按状态统计
    status_counts = db.query(
        Event.status,
        func.count(Event.id).label('count')
    ).filter(Event.creator_id == current_user_id).group_by(Event.status).all()
    
    status_stats = {}
    for status, count in status_counts:
        status_stats[status.value] = count
    
    # 按月份统计
    monthly_counts = db.query(
        extract('year', Event.start_time).label('year'),
        extract('month', Event.start_time).label('month'),
        func.count(Event.id).label('count')
    ).filter(Event.creator_id == current_user.id).group_by(
        extract('year', Event.start_time),
        extract('month', Event.start_time)
    ).order_by(
        extract('year', Event.start_time),
        extract('month', Event.start_time)
    ).all()
    
    monthly_stats = {}
    for year, month, count in monthly_counts:
        month_key = f"{int(year)}-{int(month):02d}"
        monthly_stats[month_key] = count
    
    return EventStatisticsResponse(
        total_events=total_events,
        by_type=event_type_stats,
        by_priority=priority_stats,
        by_status=status_stats,
        by_month=monthly_stats
    )


@router.post("/ai/schedule", response_model=AIScheduleResponse)
def get_ai_schedule_suggestions(
    request: AIScheduleRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取AI日程建议"""
    # 这里应该调用AI服务，现在返回模拟数据
    # 在实际应用中，这里会调用AI模型来生成日程建议
    
    # 获取用户在指定时间段内的事件
    start_dt = datetime.fromisoformat(request.start_date)
    end_dt = datetime.fromisoformat(request.end_date)
    
    existing_events = db.query(Event).filter(
        and_(
            Event.creator_id == current_user.id,
            Event.start_time >= start_dt,
            Event.end_time <= end_dt
        )
    ).all()
    
    # 模拟AI建议
    suggestions = [
        AIScheduleSuggestion(
            title="团队会议",
            suggested_time=start_dt + timedelta(hours=1),
            duration=60,
            reason="基于您的工作习惯和项目优先级，建议在上午安排团队会议"
        ),
        AIScheduleSuggestion(
            title="项目评审",
            suggested_time=start_dt + timedelta(days=1, hours=14),
            duration=90,
            reason="您有多个项目即将到期，建议安排项目评审会议"
        )
    ]
    
    return AIScheduleResponse(
        suggestions=suggestions,
        conflicts=[],
        optimized_schedule=[]
    )