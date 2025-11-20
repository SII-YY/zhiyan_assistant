from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID
from enum import Enum


class TimeStatus(str, Enum):
    FUTURE = "future"
    IN_PROGRESS = "in_progress"
    EXPIRED = "expired"


class ExecutionStatus(str, Enum):
    PENDING = "pending"
    COMPLETED = "completed"
    SKIPPED = "skipped"


class ScheduleBase(BaseModel):
    start_time: datetime
    end_time: datetime
    notes: Optional[str] = None


class ScheduleCreate(ScheduleBase):
    task_id: UUID
    project_id: UUID
    color: Optional[str] = "#3b82f6"


class ScheduleUpdate(BaseModel):
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    execution_status: Optional[ExecutionStatus] = None
    actual_duration: Optional[float] = Field(default=None, ge=0)
    notes: Optional[str] = None
    color: Optional[str] = None


class ScheduleResponse(ScheduleBase):
    id: UUID
    task_id: UUID
    project_id: UUID
    time_status: TimeStatus
    execution_status: ExecutionStatus
    actual_duration: Optional[float]
    color: str
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class Schedule(ScheduleBase):
    id: UUID
    task_id: UUID
    project_id: UUID
    time_status: TimeStatus
    execution_status: ExecutionStatus
    actual_duration: Optional[float]
    color: str
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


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


class ScheduleOptimization(BaseModel):
    """排程优化建议"""
    schedule_id: UUID
    original_time: datetime
    suggested_time: datetime
    confidence: float
    reason: str


class AutoScheduleResponse(BaseModel):
    """AI一键排程响应"""
    success: bool
    schedules: List[ScheduleCreate]
    optimizations: List[ScheduleOptimization]
    total_estimated_hours: float
    optimization_rationale: str


class SmartRescheduleRequest(BaseModel):
    """智能再调度请求"""
    expired_schedule_ids: List[UUID]
    time_rules: Optional[TimeRules] = None


class ReschedulePlan(BaseModel):
    """再调度计划"""
    original_schedule_id: UUID
    new_schedule: ScheduleCreate
    reschedule_reason: str
    confidence: float


class SmartRescheduleResponse(BaseModel):
    """智能再调度响应"""
    success: bool
    reschedule_plans: List[ReschedulePlan]
    summary: str