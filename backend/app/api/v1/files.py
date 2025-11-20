import os
import uuid
import hashlib
import shutil
from datetime import datetime, timedelta
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query, status, UploadFile, File as FastAPIFile, Form
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func, extract, desc

from app.core.deps import get_current_user, get_db
from app.models.user import User
from app.models.file import File, FileStatus, FileType, FileVersion, FileShare, FileComment
from app.models.project import Project
from app.models.task import Task
from app.schemas.file import (
    File as FileSchema,
    FileCreate,
    FileUpdate,
    FileListResponse,
    FileFilters,
    FileVersion as FileVersionSchema,
    FileVersionCreate,
    FileVersionUpdate,
    FileVersionListResponse,
    FileShare as FileShareSchema,
    FileShareCreate,
    FileShareUpdate,
    FileShareListResponse,
    FileComment as FileCommentSchema,
    FileCommentCreate,
    FileCommentUpdate,
    FileCommentListResponse,
    FileUploadResponse,
    FileUploadRequest,
    FileStatisticsResponse,
    FileSearchRequest,
    FileSearchResponse
)
from app.core.config import settings

router = APIRouter()

# 文件存储配置
UPLOAD_DIR = "uploads"
THUMBNAIL_DIR = "thumbnails"
ALLOWED_EXTENSIONS = {
    "document": [".pdf", ".doc", ".docx", ".txt", ".rtf", ".odt"],
    "image": [".jpg", ".jpeg", ".png", ".gif", ".bmp", ".svg", ".webp"],
    "video": [".mp4", ".avi", ".mov", ".wmv", ".flv", ".webm"],
    "audio": [".mp3", ".wav", ".flac", ".aac", ".ogg"],
    "archive": [".zip", ".rar", ".7z", ".tar", ".gz"],
    "code": [".py", ".js", ".html", ".css", ".java", ".cpp", ".c", ".go", ".rs"],
}

# 确保上传目录存在
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(THUMBNAIL_DIR, exist_ok=True)


def get_file_type(filename: str) -> FileType:
    """根据文件扩展名获取文件类型"""
    ext = os.path.splitext(filename)[1].lower()
    for file_type, extensions in ALLOWED_EXTENSIONS.items():
        if ext in extensions:
            return FileType(file_type)
    return FileType.OTHER


def calculate_file_hash(file_content: bytes) -> str:
    """计算文件哈希值"""
    return hashlib.sha256(file_content).hexdigest()


def get_file_path(file_id: str, filename: str) -> str:
    """获取文件存储路径"""
    return os.path.join(UPLOAD_DIR, f"{file_id}_{filename}")


def get_thumbnail_path(file_id: str, filename: str) -> str:
    """获取缩略图存储路径"""
    ext = os.path.splitext(filename)[1].lower()
    thumbnail_filename = f"{file_id}{ext}"
    return os.path.join(THUMBNAIL_DIR, thumbnail_filename)


@router.post("/upload", response_model=FileUploadResponse)
async def upload_file(
    file: UploadFile = FastAPIFile(...),
    project_id: Optional[str] = Form(None),
    task_id: Optional[str] = Form(None),
    description: Optional[str] = Form(None),
    tags: Optional[str] = Form(None),
    is_public: bool = Form(False),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """上传文件"""
    # 验证文件大小
    if file.size > settings.MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail=f"文件大小超过限制({settings.MAX_FILE_SIZE}字节)"
        )
    
    # 读取文件内容
    file_content = await file.read()
    
    # 计算文件哈希值
    file_hash = calculate_file_hash(file_content)
    
    # 检查文件是否已存在
    existing_file = db.query(File).filter(
        and_(
            File.file_hash == file_hash,
            File.uploader_id == current_user.id
        )
    ).first()
    
    if existing_file:
        raise HTTPException(
            status_code=409,
            detail="文件已存在"
        )
    
    # 验证项目权限
    if project_id:
        project = db.query(Project).filter(
            and_(Project.id == project_id, Project.user_id == current_user.id)
        ).first()
        if not project:
            raise HTTPException(status_code=404, detail="项目不存在或无权限")
    
    # 验证任务权限
    if task_id:
        task = db.query(Task).filter(Task.id == task_id).first()
        if not task:
            raise HTTPException(status_code=404, detail="任务不存在")
        # 检查任务所属项目是否属于当前用户
        if task.project and task.project.user_id != current_user.id:
            raise HTTPException(status_code=403, detail="无权限访问此任务")
    
    # 生成文件ID
    file_id = str(uuid.uuid4())
    
    # 获取文件类型
    file_type = get_file_type(file.filename)
    
    # 保存文件
    file_path = get_file_path(file_id, file.filename)
    with open(file_path, "wb") as f:
        f.write(file_content)
    
    # 创建文件记录
    db_file = File(
        id=file_id,
        filename=file.filename,
        file_path=file_path,
        file_type=file_type,
        mime_type=file.content_type,
        file_size=file.size,
        file_hash=file_hash,
        status=FileStatus.COMPLETED,
        description=description,
        tags=tags,
        is_public=is_public,
        project_id=project_id,
        task_id=task_id,
        uploader_id=current_user.id
    )
    
    db.add(db_file)
    db.commit()
    db.refresh(db_file)
    
    # 生成缩略图（如果是图片）
    thumbnail_url = None
    if file_type == FileType.IMAGE:
        try:
            # 这里应该使用图片处理库生成缩略图
            # 简化示例，实际应用中可以使用Pillow等库
            thumbnail_path = get_thumbnail_path(file_id, file.filename)
            shutil.copyfile(file_path, thumbnail_path)
            thumbnail_url = f"/api/v1/files/thumbnail/{file_id}"
        except Exception as e:
            print(f"生成缩略图失败: {e}")
    
    return FileUploadResponse(
        file_id=file_id,
        filename=file.filename,
        file_size=file.size,
        file_type=file_type,
        upload_url=f"/api/v1/files/download/{file_id}",
        thumbnail_url=thumbnail_url
    )


@router.get("/", response_model=FileListResponse)
def get_files(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    file_type: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    project_id: Optional[str] = Query(None),
    task_id: Optional[str] = Query(None),
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    search: Optional[str] = Query(None)
):
    """获取文件列表"""
    query = db.query(File).filter(File.uploader_id == current_user.id)
    
    # 应用过滤器
    if file_type:
        try:
            type_enum = FileType(file_type)
            query = query.filter(File.file_type == type_enum)
        except ValueError:
            raise HTTPException(status_code=400, detail="无效的文件类型")
    
    if status:
        try:
            status_enum = FileStatus(status)
            query = query.filter(File.status == status_enum)
        except ValueError:
            raise HTTPException(status_code=400, detail="无效的状态值")
    
    if project_id:
        query = query.filter(File.project_id == project_id)
    
    if task_id:
        query = query.filter(File.task_id == task_id)
    
    if start_date:
        try:
            start_dt = datetime.fromisoformat(start_date)
            query = query.filter(File.created_at >= start_dt)
        except ValueError:
            raise HTTPException(status_code=400, detail="无效的开始日期格式")
    
    if end_date:
        try:
            end_dt = datetime.fromisoformat(end_date)
            query = query.filter(File.created_at <= end_dt)
        except ValueError:
            raise HTTPException(status_code=400, detail="无效的结束日期格式")
    
    if search:
        query = query.filter(
            or_(
                File.filename.contains(search),
                File.description.contains(search),
                File.tags.contains(search)
            )
        )
    
    # 获取总数
    total = query.count()
    
    # 应用分页
    files = query.order_by(desc(File.created_at)).offset(skip).limit(limit).all()
    
    return FileListResponse(
        items=files,
        total=total,
        page=skip // limit + 1,
        pageSize=limit
    )


@router.get("/{file_id}", response_model=FileSchema)
def get_file(
    file_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取单个文件详情"""
    file = db.query(File).filter(
        and_(
            File.id == file_id,
            or_(
                File.uploader_id == current_user.id,
                File.is_public == True
            )
        )
    ).first()
    
    if not file:
        raise HTTPException(status_code=404, detail="文件不存在")
    
    return file


@router.put("/{file_id}", response_model=FileSchema)
def update_file(
    file_id: str,
    file_data: FileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """更新文件信息"""
    file = db.query(File).filter(
        and_(File.id == file_id, File.uploader_id == current_user.id)
    ).first()
    
    if not file:
        raise HTTPException(status_code=404, detail="文件不存在")
    
    # 更新文件信息
    update_data = file_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(file, field, value)
    
    db.commit()
    db.refresh(file)
    
    return file


@router.delete("/{file_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_file(
    file_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """删除文件"""
    file = db.query(File).filter(
        and_(File.id == file_id, File.uploader_id == current_user.id)
    ).first()
    
    if not file:
        raise HTTPException(status_code=404, detail="文件不存在")
    
    # 删除文件
    try:
        if os.path.exists(file.file_path):
            os.remove(file.file_path)
        
        # 删除缩略图
        if file.thumbnail_path and os.path.exists(file.thumbnail_path):
            os.remove(file.thumbnail_path)
    except Exception as e:
        print(f"删除文件失败: {e}")
    
    # 删除数据库记录
    db.delete(file)
    db.commit()
    
    return None


@router.get("/download/{file_id}")
def download_file(
    file_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """下载文件"""
    file = db.query(File).filter(
        and_(
            File.id == file_id,
            or_(
                File.uploader_id == current_user.id,
                File.is_public == True
            )
        )
    ).first()
    
    if not file:
        raise HTTPException(status_code=404, detail="文件不存在")
    
    if not os.path.exists(file.file_path):
        raise HTTPException(status_code=404, detail="文件不存在于服务器")
    
    # 增加下载次数
    file.download_count += 1
    db.commit()
    
    return FileResponse(
        path=file.file_path,
        filename=file.filename,
        media_type=file.mime_type
    )


@router.get("/thumbnail/{file_id}")
def get_thumbnail(
    file_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取文件缩略图"""
    file = db.query(File).filter(
        and_(
            File.id == file_id,
            or_(
                File.uploader_id == current_user.id,
                File.is_public == True
            )
        )
    ).first()
    
    if not file:
        raise HTTPException(status_code=404, detail="文件不存在")
    
    if not file.thumbnail_path or not os.path.exists(file.thumbnail_path):
        raise HTTPException(status_code=404, detail="缩略图不存在")
    
    return FileResponse(
        path=file.thumbnail_path,
        filename=f"thumb_{file.filename}",
        media_type="image/jpeg"
    )


# 文件版本管理
@router.post("/{file_id}/versions", response_model=FileVersionSchema)
def create_file_version(
    file_id: str,
    version_data: FileVersionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """创建文件版本"""
    # 验证文件是否存在
    file = db.query(File).filter(
        and_(File.id == file_id, File.uploader_id == current_user.id)
    ).first()
    
    if not file:
        raise HTTPException(status_code=404, detail="文件不存在")
    
    # 获取当前最大版本号
    max_version = db.query(func.max(FileVersion.version_number)).filter(
        FileVersion.file_id == file_id
    ).scalar() or 0
    
    # 创建新版本
    file_version = FileVersion(
        file_id=file_id,
        version_number=max_version + 1,
        filename=version_data.filename,
        file_path=version_data.file_path,
        file_size=version_data.file_size,
        file_hash=version_data.file_hash,
        change_description=version_data.change_description,
        created_by=current_user.id
    )
    
    db.add(file_version)
    
    # 如果设置为当前版本，则将其他版本设为非当前
    if version_data.is_current:
        db.query(FileVersion).filter(
            and_(
                FileVersion.file_id == file_id,
                FileVersion.id != file_version.id
            )
        ).update({"is_current": False})
        file_version.is_current = True
    
    db.commit()
    db.refresh(file_version)
    
    return file_version


@router.get("/{file_id}/versions", response_model=FileVersionListResponse)
def get_file_versions(
    file_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000)
):
    """获取文件版本列表"""
    # 验证文件是否存在
    file = db.query(File).filter(
        and_(
            File.id == file_id,
            or_(
                File.uploader_id == current_user.id,
                File.is_public == True
            )
        )
    ).first()
    
    if not file:
        raise HTTPException(status_code=404, detail="文件不存在")
    
    # 获取版本列表
    versions = db.query(FileVersion).filter(
        FileVersion.file_id == file_id
    ).order_by(desc(FileVersion.version_number)).offset(skip).limit(limit).all()
    
    total = db.query(FileVersion).filter(FileVersion.file_id == file_id).count()
    
    return FileVersionListResponse(
        items=versions,
        total=total,
        page=skip // limit + 1,
        pageSize=limit
    )


@router.get("/statistics", response_model=FileStatisticsResponse)
def get_file_statistics(
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取文件统计信息"""
    query = db.query(File).filter(File.uploader_id == current_user.id)
    
    # 应用日期范围过滤
    if start_date:
        try:
            start_dt = datetime.fromisoformat(start_date)
            query = query.filter(File.created_at >= start_dt)
        except ValueError:
            raise HTTPException(status_code=400, detail="无效的开始日期格式")
    
    if end_date:
        try:
            end_dt = datetime.fromisoformat(end_date)
            query = query.filter(File.created_at <= end_dt)
        except ValueError:
            raise HTTPException(status_code=400, detail="无效的结束日期格式")
    
    # 总文件数和总大小
    total_files = query.count()
    total_size = query.with_entities(func.sum(File.file_size)).scalar() or 0
    
    # 按类型统计
    file_type_counts = db.query(
        File.file_type,
        func.count(File.id).label('count')
    ).filter(File.uploader_id == current_user.id).group_by(File.file_type).all()
    
    by_type = {}
    for file_type, count in file_type_counts:
        by_type[file_type.value] = count
    
    # 按状态统计
    status_counts = db.query(
        File.status,
        func.count(File.id).label('count')
    ).filter(File.uploader_id == current_user.id).group_by(File.status).all()
    
    by_status = {}
    for status, count in status_counts:
        by_status[status.value] = count
    
    # 按月份统计
    monthly_counts = db.query(
        extract('year', File.created_at).label('year'),
        extract('month', File.created_at).label('month'),
        func.count(File.id).label('count')
    ).filter(File.uploader_id == current_user.id).group_by(
        extract('year', File.created_at),
        extract('month', File.created_at)
    ).order_by(
        extract('year', File.created_at),
        extract('month', File.created_at)
    ).all()
    
    by_month = {}
    for year, month, count in monthly_counts:
        month_key = f"{int(year)}-{int(month):02d}"
        by_month[month_key] = count
    
    # 最近上传的文件
    recent_uploads = query.order_by(desc(File.created_at)).limit(10).all()
    
    return FileStatisticsResponse(
        total_files=total_files,
        total_size=total_size,
        by_type=by_type,
        by_status=by_status,
        by_month=by_month,
        recent_uploads=recent_uploads
    )