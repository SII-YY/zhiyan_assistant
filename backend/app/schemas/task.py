from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID
from enum import Enum


class TaskPriority(str, Enum):
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class TaskStatus(str, Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    AWAITING_APPROVAL = "awaiting_approval"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class TaskBase(BaseModel):
    name: str
    description: Optional[str] = None
    estimated_duration: Optional[float] = Field(default=0, ge=0)
    priority: Optional[TaskPriority] = TaskPriority.MEDIUM
    deliverables: Optional[str] = None


class TaskCreate(TaskBase):
    project_id: UUID
    parent_id: Optional[UUID] = None


class TaskUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    estimated_duration: Optional[float] = Field(default=None, ge=0)
    actual_duration: Optional[float] = Field(default=None, ge=0)
    priority: Optional[TaskPriority] = None
    status: Optional[TaskStatus] = None
    deliverables: Optional[str] = None
    completion_notes: Optional[str] = None


class TaskResponse(TaskBase):
    id: UUID
    project_id: UUID
    level: int
    parent_id: Optional[UUID] = None
    actual_duration: float
    status: TaskStatus
    completion_notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class Task(TaskBase):
    id: UUID
    project_id: UUID
    level: int
    parent_id: Optional[UUID] = None
    actual_duration: float
    status: TaskStatus
    completion_notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class TaskWithChildren(Task):
    children: Optional[List['Task']] = []
    
    class Config:
        from_attributes = True


class TaskTreeResponse(BaseModel):
    """任务树响应格式"""
    tasks: List[TaskWithChildren]
    project_id: UUID
    total_tasks: int
    completed_tasks: int


class TaskDecompositionRequest(BaseModel):
    """AI任务分解请求"""
    project_description: str
    project_type: Optional[str] = "research"
    max_depth: Optional[int] = 3


class TaskDecompositionResponse(BaseModel):
    """AI任务分解响应"""
    success: bool
    tasks: List[TaskCreate]
    optimization_suggestions: Optional[str] = None
    estimated_total_hours: Optional[float] = None


# 前向引用
TaskWithChildren.model_rebuild()