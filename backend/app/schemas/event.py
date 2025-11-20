from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from uuid import UUID
from enum import Enum


class EventStatus(str, Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class EventPriority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    URGENT = "urgent"


class EventType(str, Enum):
    MEETING = "meeting"
    DEADLINE = "deadline"
    REMINDER = "reminder"
    MILESTONE = "milestone"
    PERSONAL = "personal"
    WORK = "work"
    OTHER = "other"


class EventBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    location: Optional[str] = None
    start_time: datetime
    end_time: datetime
    is_all_day: bool = False
    status: EventStatus = EventStatus.PENDING
    priority: EventPriority = EventPriority.MEDIUM
    event_type: EventType = EventType.OTHER
    reminder_minutes: int = Field(default=15, ge=0)
    has_reminder: bool = False
    is_recurring: bool = False
    recurring_pattern: Optional[str] = None
    recurring_end_date: Optional[datetime] = None
    color: str = Field(default="#3b82f6", pattern=r"^#[0-9A-Fa-f]{6}$")


class EventCreate(EventBase):
    project_id: UUID
    task_id: Optional[UUID] = None


class EventUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    location: Optional[str] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    is_all_day: Optional[bool] = None
    status: Optional[EventStatus] = None
    priority: Optional[EventPriority] = None
    event_type: Optional[EventType] = None
    reminder_minutes: Optional[int] = Field(None, ge=0)
    has_reminder: Optional[bool] = None
    is_recurring: Optional[bool] = None
    recurring_pattern: Optional[str] = None
    recurring_end_date: Optional[datetime] = None
    color: Optional[str] = Field(None, pattern=r"^#[0-9A-Fa-f]{6}$")
    task_id: Optional[UUID] = None
    project_id: Optional[UUID] = None


class Event(EventBase):
    id: UUID
    task_id: Optional[UUID]
    project_id: UUID
    created_by: UUID
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class EventResponse(Event):
    """事件响应模型，与Event相同但为了语义清晰而单独定义"""
    pass


class EventListParams(BaseModel):
    """事件列表查询参数"""
    project_id: Optional[UUID] = None
    task_id: Optional[UUID] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    search: Optional[str] = None
    is_all_day: Optional[bool] = None
    skip: int = Field(default=0, ge=0)
    limit: int = Field(default=100, ge=1, le=1000)


class EventFilters(BaseModel):
    """事件过滤器"""
    search: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    project_id: Optional[UUID] = None
    task_id: Optional[UUID] = None
    is_all_day: Optional[bool] = None


class CalendarViewResponse(BaseModel):
    """日历视图响应"""
    events: List[Event]
    start_date: datetime
    end_date: datetime


class EventStatisticsResponse(BaseModel):
    """事件统计响应"""
    total_events: int
    completed_events: int
    in_progress_events: int
    pending_events: int
    all_day_events: int
    with_task_events: int
    project_statistics: Dict[str, Dict[str, Any]]


class TimeRules(BaseModel):
    """时间规则配置"""
    available_days: List[int] = Field(..., description="可用日期 0-6 (周日到周六)")
    available_hours: dict = Field(..., description="可用时间段 {\"09:00\": \"18:00\"}")
    max_hours_per_day: int = Field(default=8, ge=1, le=16)


class AutoScheduleRequest(BaseModel):
    """AI一键排程请求"""
    project_id: UUID
    time_rules: TimeRules
    preferences: Optional[dict] = None


class EventOptimization(BaseModel):
    """事件优化建议"""
    event_id: UUID
    original_time: datetime
    suggested_time: datetime
    confidence: float
    reason: str


class AutoScheduleResponse(BaseModel):
    """AI一键排程响应"""
    success: bool
    events: List[EventCreate]
    optimizations: List[EventOptimization]
    total_estimated_hours: float
    optimization_rationale: str


class SmartRescheduleRequest(BaseModel):
    """智能再调度请求"""
    project_id: UUID
    expired_event_ids: Optional[List[UUID]] = None
    time_rules: Optional[TimeRules] = None


class ReschedulePlan(BaseModel):
    """再调度计划"""
    original_event_id: UUID
    new_event: EventCreate
    reschedule_reason: str
    confidence: float


class SmartRescheduleResponse(BaseModel):
    """智能再调度响应"""
    success: bool
    reschedule_plans: List[ReschedulePlan]
    summary: str