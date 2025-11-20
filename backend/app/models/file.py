from datetime import datetime
from enum import Enum
from typing import Optional

from sqlalchemy import Column, String, DateTime, Integer, Text, Boolean, ForeignKey, Float, ForeignKeyConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.db.base_class import Base
from app.db.uuid_column import get_uuid_column, get_uuid_column_nullable


class FileType(str, Enum):
    """文件类型枚举"""
    DOCUMENT = "document"  # 文档
    IMAGE = "image"  # 图片
    VIDEO = "video"  # 视频
    AUDIO = "audio"  # 音频
    ARCHIVE = "archive"  # 压缩包
    CODE = "code"  # 代码文件
    OTHER = "other"  # 其他


class FileStatus(str, Enum):
    """文件状态枚举"""
    UPLOADING = "uploading"  # 上传中
    PROCESSING = "processing"  # 处理中
    COMPLETED = "completed"  # 已完成
    FAILED = "failed"  # 失败
    DELETED = "deleted"  # 已删除


class File(Base):
    """文件模型"""
    __tablename__ = "files"

    id = get_uuid_column()
    filename = Column(String(255), nullable=False, comment="原始文件名")
    file_path = Column(String(500), nullable=False, comment="文件存储路径")
    file_type = Column(String(50), nullable=False, comment="文件类型")
    mime_type = Column(String(100), nullable=False, comment="MIME类型")
    file_size = Column(Integer, nullable=False, comment="文件大小(字节)")
    file_hash = Column(String(64), nullable=False, index=True, comment="文件哈希值")
    status = Column(String(20), nullable=False, default=FileStatus.UPLOADING, comment="文件状态")
    description = Column(Text, nullable=True, comment="文件描述")
    tags = Column(Text, nullable=True, comment="文件标签，逗号分隔")
    is_public = Column(Boolean, default=False, comment="是否公开")
    download_count = Column(Integer, default=0, comment="下载次数")
    thumbnail_path = Column(String(500), nullable=True, comment="缩略图路径")
    
    # 关联字段
    project_id = get_uuid_column_nullable()
    task_id = get_uuid_column_nullable()
    uploader_id = get_uuid_column_nullable()
    
    # 时间戳
    created_at = Column(DateTime(timezone=True), server_default=func.now(), comment="创建时间")
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), comment="更新时间")
    
    # 外键约束
    __table_args__ = (
        ForeignKeyConstraint(['project_id'], ['projects.id'], name='fk_file_project_id'),
        ForeignKeyConstraint(['task_id'], ['tasks.id'], name='fk_file_task_id'),
        ForeignKeyConstraint(['uploader_id'], ['users.id'], name='fk_file_uploader_id'),
        {'extend_existing': True}
    )
    
    # 关联关系
    project = relationship("Project", back_populates="files")
    task = relationship("Task", back_populates="files")
    uploader = relationship("User", back_populates="uploaded_files")
    versions = relationship("FileVersion", back_populates="file", cascade="all, delete-orphan")


class FileVersion(Base):
    """文件版本模型"""
    __tablename__ = "file_versions"

    id = get_uuid_column()
    file_id = get_uuid_column_nullable()
    version_number = Column(Integer, nullable=False, comment="版本号")
    filename = Column(String(255), nullable=False, comment="版本文件名")
    file_path = Column(String(500), nullable=False, comment="版本文件存储路径")
    file_size = Column(Integer, nullable=False, comment="版本文件大小(字节)")
    file_hash = Column(String(64), nullable=False, comment="版本文件哈希值")
    change_description = Column(Text, nullable=True, comment="版本变更描述")
    is_current = Column(Boolean, default=False, comment="是否为当前版本")
    
    # 关联字段
    created_by = get_uuid_column_nullable()
    
    # 时间戳
    created_at = Column(DateTime(timezone=True), server_default=func.now(), comment="创建时间")
    
    # 外键约束
    __table_args__ = (
        ForeignKeyConstraint(['file_id'], ['files.id'], name='fk_file_version_file_id'),
        ForeignKeyConstraint(['created_by'], ['users.id'], name='fk_file_version_created_by'),
        {'extend_existing': True}
    )
    
    # 关联关系
    file = relationship("File", back_populates="versions")
    creator = relationship("User", back_populates="created_file_versions")


class FileShare(Base):
    """文件分享模型"""
    __tablename__ = "file_shares"

    id = get_uuid_column()
    file_id = get_uuid_column_nullable()
    share_token = Column(String(64), nullable=False, unique=True, index=True, comment="分享令牌")
    password = Column(String(255), nullable=True, comment="分享密码")
    expires_at = Column(DateTime(timezone=True), nullable=True, comment="过期时间")
    download_limit = Column(Integer, nullable=True, comment="下载次数限制")
    download_count = Column(Integer, default=0, comment="已下载次数")
    is_active = Column(Boolean, default=True, comment="是否激活")
    
    # 关联字段
    created_by = get_uuid_column_nullable()
    
    # 时间戳
    created_at = Column(DateTime(timezone=True), server_default=func.now(), comment="创建时间")
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), comment="更新时间")
    
    # 外键约束
    __table_args__ = (
        ForeignKeyConstraint(['file_id'], ['files.id'], name='fk_file_share_file_id'),
        ForeignKeyConstraint(['created_by'], ['users.id'], name='fk_file_share_created_by'),
        {'extend_existing': True}
    )
    
    # 关联关系
    file = relationship("File")
    creator = relationship("User", back_populates="created_file_shares")


class FileComment(Base):
    """文件评论模型"""
    __tablename__ = "file_comments"

    id = get_uuid_column()
    file_id = get_uuid_column_nullable()
    content = Column(Text, nullable=False, comment="评论内容")
    
    # 关联字段
    author_id = get_uuid_column_nullable()
    parent_id = get_uuid_column_nullable()
    
    # 时间戳
    created_at = Column(DateTime(timezone=True), server_default=func.now(), comment="创建时间")
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), comment="更新时间")
    
    # 外键约束
    __table_args__ = (
        ForeignKeyConstraint(['file_id'], ['files.id'], name='fk_file_comment_file_id'),
        ForeignKeyConstraint(['author_id'], ['users.id'], name='fk_file_comment_author_id'),
        ForeignKeyConstraint(['parent_id'], ['file_comments.id'], name='fk_file_comment_parent_id'),
        {'extend_existing': True}
    )
    
    # 关联关系
    file = relationship("File")
    author = relationship("User", back_populates="file_comments")
    parent = relationship("FileComment", remote_side=[id])
    replies = relationship("FileComment", cascade="all, delete-orphan")