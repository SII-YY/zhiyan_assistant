from sqlalchemy import Column, String, DateTime, Boolean, Text
from sqlalchemy.sql import func, expression
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.db.uuid_column import get_uuid_column


class User(Base):
    __tablename__ = "users"

    id = get_uuid_column()
    email = Column(String(255), unique=True, index=True, nullable=False)
    name = Column(String(100), nullable=False)
    password_hash = Column(String(255), nullable=False)
    avatar_url = Column(String(500))
    is_active = Column(Boolean, default=True)
    is_superuser = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    last_login = Column(DateTime(timezone=True))
    
    # 用户偏好设置
    preferences = Column(Text)  # JSON格式存储用户偏好
    
    # 关系
    projects = relationship("Project", foreign_keys="Project.user_id", back_populates="user", cascade="all, delete-orphan")
    events = relationship("Event", back_populates="creator")
    # uploaded_files = relationship("File", back_populates="uploader")  # 暂时注释掉
    # file_comments = relationship("FileComment", back_populates="author")  # 暂时注释掉
    # created_file_versions = relationship("FileVersion", foreign_keys="FileVersion.created_by", back_populates="creator")  # 暂时注释掉
    # created_file_shares = relationship("FileShare", foreign_keys="FileShare.created_by", back_populates="creator")  # 暂时注释掉