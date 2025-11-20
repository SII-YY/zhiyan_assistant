from sqlalchemy import Column, String, DateTime, Boolean, Text, Integer, Enum, ForeignKey, Float, ForeignKeyConstraint
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.db.uuid_column import get_uuid_column, get_uuid_column_nullable
import enum


class TaskPriority(enum.Enum):
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class TaskStatus(enum.Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    AWAITING_APPROVAL = "awaiting_approval"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class Task(Base):
    __tablename__ = "tasks"

    id = get_uuid_column()
    project_id = get_uuid_column_nullable()
    name = Column(String(200), nullable=False)
    description = Column(Text)
    level = Column(Integer, default=1, nullable=False)  # 任务层级
    parent_id = get_uuid_column_nullable()
    
    # 时间管理
    estimated_duration = Column(Float, default=0)  # 预估耗时（小时）
    actual_duration = Column(Float, default=0)    # 实际耗时（小时）
    
    # 状态管理
    priority = Column(Enum(TaskPriority), default=TaskPriority.MEDIUM)
    status = Column(Enum(TaskStatus), default=TaskStatus.PENDING)
    
    # 交付物描述
    deliverables = Column(Text)
    completion_notes = Column(Text)  # 完成备注
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # 外键约束
    __table_args__ = (
        ForeignKeyConstraint(['project_id'], ['projects.id'], name='fk_task_project_id'),
        ForeignKeyConstraint(['parent_id'], ['tasks.id'], name='fk_task_parent_id'),
        {'extend_existing': True}
    )
    
    # 关联关系
    project = relationship("Project", back_populates="tasks")
    parent = relationship("Task", remote_side=[id], backref="children")
    schedules = relationship("Schedule", back_populates="task")
    events = relationship("Event", back_populates="task")
    version_snapshots = relationship("VersionSnapshot", back_populates="task")
    # files = relationship("File", back_populates="task", cascade="all, delete-orphan")  # 暂时注释掉