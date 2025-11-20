from sqlalchemy import Column, String, DateTime, Text, ForeignKey, JSON, ForeignKeyConstraint
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.db.uuid_column import get_uuid_column, get_uuid_column_nullable


class VersionSnapshot(Base):
    __tablename__ = "version_snapshots"

    id = get_uuid_column()
    schedule_id = get_uuid_column_nullable()
    task_id = get_uuid_column_nullable()
    project_id = get_uuid_column_nullable()
    
    # 文件信息
    files = Column(JSON)  # [{"id": "uuid", "name": "文件名", "url": "文件URL", "size": 1024, "type": "pdf"}]
    
    # 内容描述
    ai_summary = Column(Text)  # AI生成的摘要
    user_notes = Column(Text)  # 用户备注
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # 外键约束
    __table_args__ = (
        ForeignKeyConstraint(['schedule_id'], ['schedules.id'], name='fk_version_snapshot_schedule_id'),
        ForeignKeyConstraint(['task_id'], ['tasks.id'], name='fk_version_snapshot_task_id'),
        ForeignKeyConstraint(['project_id'], ['projects.id'], name='fk_version_snapshot_project_id'),
        {'extend_existing': True}
    )
    
    # 关联关系
    schedule = relationship("Schedule", back_populates="version_snapshots")
    task = relationship("Task", back_populates="version_snapshots")
    project = relationship("Project", back_populates="version_snapshots")