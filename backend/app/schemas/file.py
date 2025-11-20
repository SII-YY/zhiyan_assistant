from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field, validator
from enum import Enum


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


# 文件相关Schema
class FileBase(BaseModel):
    """文件基础模型"""
    filename: str = Field(..., description="文件名")
    description: Optional[str] = Field(None, description="文件描述")
    tags: Optional[str] = Field(None, description="文件标签，逗号分隔")
    is_public: bool = Field(False, description="是否公开")


class FileCreate(FileBase):
    """创建文件请求模型"""
    file_type: FileType = Field(..., description="文件类型")
    mime_type: str = Field(..., description="MIME类型")
    file_size: int = Field(..., description="文件大小(字节)")
    file_hash: str = Field(..., description="文件哈希值")
    project_id: Optional[str] = Field(None, description="关联项目ID")
    task_id: Optional[str] = Field(None, description="关联任务ID")


class FileUpdate(BaseModel):
    """更新文件请求模型"""
    filename: Optional[str] = Field(None, description="文件名")
    description: Optional[str] = Field(None, description="文件描述")
    tags: Optional[str] = Field(None, description="文件标签，逗号分隔")
    is_public: Optional[bool] = Field(None, description="是否公开")
    status: Optional[FileStatus] = Field(None, description="文件状态")


class FileInDB(FileBase):
    """数据库中的文件模型"""
    id: str
    file_path: str
    file_type: FileType
    mime_type: str
    file_size: int
    file_hash: str
    status: FileStatus
    download_count: int = 0
    thumbnail_path: Optional[str] = None
    project_id: Optional[str] = None
    task_id: Optional[str] = None
    uploader_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True


class File(FileInDB):
    """文件响应模型"""
    pass


class FileListResponse(BaseModel):
    """文件列表响应模型"""
    items: List[File]
    total: int
    page: int
    pageSize: int


class FileFilters(BaseModel):
    """文件过滤器模型"""
    file_type: Optional[FileType] = None
    status: Optional[FileStatus] = None
    project_id: Optional[str] = None
    task_id: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    search: Optional[str] = None


# 文件版本相关Schema
class FileVersionBase(BaseModel):
    """文件版本基础模型"""
    change_description: Optional[str] = Field(None, description="版本变更描述")


class FileVersionCreate(FileVersionBase):
    """创建文件版本请求模型"""
    file_id: str = Field(..., description="文件ID")
    version_number: int = Field(..., description="版本号")
    filename: str = Field(..., description="版本文件名")
    file_path: str = Field(..., description="版本文件存储路径")
    file_size: int = Field(..., description="版本文件大小(字节)")
    file_hash: str = Field(..., description="版本文件哈希值")


class FileVersionUpdate(BaseModel):
    """更新文件版本请求模型"""
    change_description: Optional[str] = Field(None, description="版本变更描述")
    is_current: Optional[bool] = Field(None, description="是否为当前版本")


class FileVersionInDB(FileVersionBase):
    """数据库中的文件版本模型"""
    id: str
    file_id: str
    version_number: int
    filename: str
    file_path: str
    file_size: int
    file_hash: str
    is_current: bool
    created_by: str
    created_at: datetime

    class Config:
        orm_mode = True


class FileVersion(FileVersionInDB):
    """文件版本响应模型"""
    pass


class FileVersionListResponse(BaseModel):
    """文件版本列表响应模型"""
    items: List[FileVersion]
    total: int
    page: int
    pageSize: int


# 文件分享相关Schema
class FileShareBase(BaseModel):
    """文件分享基础模型"""
    password: Optional[str] = Field(None, description="分享密码")
    expires_at: Optional[datetime] = Field(None, description="过期时间")
    download_limit: Optional[int] = Field(None, description="下载次数限制")


class FileShareCreate(FileShareBase):
    """创建文件分享请求模型"""
    file_id: str = Field(..., description="文件ID")


class FileShareUpdate(BaseModel):
    """更新文件分享请求模型"""
    password: Optional[str] = Field(None, description="分享密码")
    expires_at: Optional[datetime] = Field(None, description="过期时间")
    download_limit: Optional[int] = Field(None, description="下载次数限制")
    is_active: Optional[bool] = Field(None, description="是否激活")


class FileShareInDB(FileShareBase):
    """数据库中的文件分享模型"""
    id: str
    file_id: str
    share_token: str
    download_count: int
    is_active: bool
    created_by: str
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True


class FileShare(FileShareInDB):
    """文件分享响应模型"""
    pass


class FileShareListResponse(BaseModel):
    """文件分享列表响应模型"""
    items: List[FileShare]
    total: int
    page: int
    pageSize: int


# 文件评论相关Schema
class FileCommentBase(BaseModel):
    """文件评论基础模型"""
    content: str = Field(..., description="评论内容")
    parent_id: Optional[str] = Field(None, description="父评论ID")


class FileCommentCreate(FileCommentBase):
    """创建文件评论请求模型"""
    file_id: str = Field(..., description="文件ID")


class FileCommentUpdate(BaseModel):
    """更新文件评论请求模型"""
    content: str = Field(..., description="评论内容")


class FileCommentInDB(FileCommentBase):
    """数据库中的文件评论模型"""
    id: str
    file_id: str
    author_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True


class FileComment(FileCommentInDB):
    """文件评论响应模型"""
    author_name: Optional[str] = None
    replies: Optional[List["FileComment"]] = []


# 解决循环引用问题
FileComment.update_forward_refs()


class FileCommentListResponse(BaseModel):
    """文件评论列表响应模型"""
    items: List[FileComment]
    total: int
    page: int
    pageSize: int


# 文件上传相关Schema
class FileUploadResponse(BaseModel):
    """文件上传响应模型"""
    file_id: str
    filename: str
    file_size: int
    file_type: FileType
    upload_url: Optional[str] = None
    thumbnail_url: Optional[str] = None


class FileUploadRequest(BaseModel):
    """文件上传请求模型"""
    filename: str = Field(..., description="文件名")
    file_type: FileType = Field(..., description="文件类型")
    file_size: int = Field(..., description="文件大小(字节)")
    project_id: Optional[str] = Field(None, description="关联项目ID")
    task_id: Optional[str] = Field(None, description="关联任务ID")
    description: Optional[str] = Field(None, description="文件描述")
    tags: Optional[str] = Field(None, description="文件标签，逗号分隔")
    is_public: bool = Field(False, description="是否公开")


# 文件统计相关Schema
class FileStatisticsResponse(BaseModel):
    """文件统计响应模型"""
    total_files: int
    total_size: int  # 总大小(字节)
    by_type: dict
    by_status: dict
    by_month: dict
    recent_uploads: List[File]


# 文件搜索相关Schema
class FileSearchRequest(BaseModel):
    """文件搜索请求模型"""
    query: str = Field(..., description="搜索关键词")
    file_type: Optional[FileType] = None
    project_id: Optional[str] = None
    task_id: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    page: int = Field(1, ge=1, description="页码")
    page_size: int = Field(20, ge=1, le=100, description="每页数量")


class FileSearchResponse(BaseModel):
    """文件搜索响应模型"""
    items: List[File]
    total: int
    page: int
    page_size: int
    query: str