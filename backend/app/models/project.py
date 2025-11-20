from sqlalchemy import Column, String, DateTime, Boolean, Text, Integer, Enum, ForeignKey, ForeignKeyConstraint
from sqlalchemy.sql import func, expression
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.db.uuid_column import get_uuid_column, get_uuid_column_nullable
import enum


class ProjectStatus(enum.Enum):
    ACTIVE = "active"
    COMPLETED = "completed" 
    ARCHIVED = "archived"


class Project(Base):
    __tablename__ = "projects"

    id = get_uuid_column()
    name = Column(String(200), nullable=False)
    description = Column(Text)
    user_id = get_uuid_column_nullable()
    status = Column(Enum(ProjectStatus), default=ProjectStatus.ACTIVE)
    
    # 项目元数据
    ai_generated = Column(Boolean, default=False)
    project_type = Column(String(50))  # research, experiment, theory, etc.
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # 外键约束
    __table_args__ = (
        ForeignKeyConstraint(['user_id'], ['users.id'], name='fk_project_user_id'),
        {'extend_existing': True}
    )
    
    # 关联关系
    user = relationship("User", foreign_keys=[user_id], back_populates="projects")
    tasks = relationship("Task", back_populates="project", cascade="all, delete-orphan")
    schedules = relationship("Schedule", back_populates="project")
    events = relationship("Event", back_populates="project")
    version_snapshots = relationship("VersionSnapshot", back_populates="project")
    # files = relationship("File", back_populates="project", cascade="all, delete-orphan")  # 暂时注释掉