from sqlalchemy import Column, String, DateTime, Boolean, Text, Integer, Enum, ForeignKey, Float, ForeignKeyConstraint
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.db.uuid_column import get_uuid_column, get_uuid_column_nullable
import enum


class TimeStatus(enum.Enum):
    FUTURE = "future"
    IN_PROGRESS = "in_progress"
    EXPIRED = "expired"


class ExecutionStatus(enum.Enum):
    PENDING = "pending"
    COMPLETED = "completed"
    SKIPPED = "skipped"


class Schedule(Base):
    __tablename__ = "schedules"

    id = get_uuid_column()
    task_id = get_uuid_column_nullable()
    project_id = get_uuid_column_nullable()
    
    # 时间信息
    start_time = Column(DateTime(timezone=True), nullable=False)
    end_time = Column(DateTime(timezone=True), nullable=False)
    actual_duration = Column(Float)  # 实际耗时（分钟）
    
    # 状态管理
    time_status = Column(Enum(TimeStatus), default=TimeStatus.FUTURE)
    execution_status = Column(Enum(ExecutionStatus), default=ExecutionStatus.PENDING)
    
    # 展示配置
    color = Column(String(7), default="#3b82f6")  # 十六进制颜色值
    notes = Column(Text)  # 日程备注
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # 外键约束
    __table_args__ = (
        ForeignKeyConstraint(['task_id'], ['tasks.id'], name='fk_schedule_task_id'),
        ForeignKeyConstraint(['project_id'], ['projects.id'], name='fk_schedule_project_id'),
        {'extend_existing': True}
    )
    
    # 关联关系
    task = relationship("Task", back_populates="schedules")
    project = relationship("Project", back_populates="schedules")
    version_snapshots = relationship("VersionSnapshot", back_populates="schedule")