from sqlalchemy import Column, String, DateTime, Boolean, Text, Integer, Enum, ForeignKey, Float, ForeignKeyConstraint
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.db.uuid_column import get_uuid_column, get_uuid_column_nullable
import enum


class EventStatus(enum.Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class EventPriority(enum.Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    URGENT = "urgent"


class EventType(enum.Enum):
    MEETING = "meeting"
    DEADLINE = "deadline"
    REMINDER = "reminder"
    MILESTONE = "milestone"
    PERSONAL = "personal"
    WORK = "work"
    OTHER = "other"


class Event(Base):
    __tablename__ = "events"

    id = get_uuid_column()
    task_id = get_uuid_column_nullable()
    project_id = get_uuid_column_nullable()
    created_by = get_uuid_column_nullable()
    
    # 基本信息
    title = Column(String(255), nullable=False)
    description = Column(Text)
    location = Column(String(255))
    
    # 时间信息
    start_time = Column(DateTime(timezone=True), nullable=False)
    end_time = Column(DateTime(timezone=True), nullable=False)
    is_all_day = Column(Boolean, default=False)
    
    # 状态和优先级
    status = Column(Enum(EventStatus), default=EventStatus.PENDING)
    priority = Column(Enum(EventPriority), default=EventPriority.MEDIUM)
    event_type = Column(Enum(EventType), default=EventType.OTHER)
    
    # 提醒设置
    reminder_minutes = Column(Integer, default=15)  # 提前多少分钟提醒
    has_reminder = Column(Boolean, default=False)
    
    # 重复设置
    is_recurring = Column(Boolean, default=False)
    recurring_pattern = Column(String(50))  # daily, weekly, monthly等
    recurring_end_date = Column(DateTime(timezone=True))
    
    # 颜色和显示
    color = Column(String(7), default="#3b82f6")  # 十六进制颜色值
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # 外键约束
    __table_args__ = (
        ForeignKeyConstraint(['created_by'], ['users.id'], name='fk_event_created_by'),
        ForeignKeyConstraint(['project_id'], ['projects.id'], name='fk_event_project_id'),
        ForeignKeyConstraint(['task_id'], ['tasks.id'], name='fk_event_task_id'),
        {'extend_existing': True}
    )
    
    # 关联关系
    task = relationship("Task", back_populates="events")
    project = relationship("Project", back_populates="events")
    creator = relationship("User", back_populates="events")