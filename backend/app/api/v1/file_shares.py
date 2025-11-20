from datetime import datetime, timedelta
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func, desc

from app.core.deps import get_current_user, get_db
from app.models.user import User
from app.models.file import File, FileShare, FileComment
from app.schemas.file import (
    FileShare as FileShareSchema,
    FileShareCreate,
    FileShareUpdate,
    FileShareListResponse,
    FileComment as FileCommentSchema,
    FileCommentCreate,
    FileCommentUpdate,
    FileCommentListResponse
)

router = APIRouter()


# 文件分享管理
@router.post("/{file_id}/shares", response_model=FileShareSchema)
def create_file_share(
    file_id: str,
    share_data: FileShareCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """创建文件分享"""
    # 验证文件是否存在
    file = db.query(File).filter(
        and_(File.id == file_id, File.uploader_id == current_user.id)
    ).first()
    
    if not file:
        raise HTTPException(status_code=404, detail="文件不存在")
    
    # 如果分享对象是用户，验证用户是否存在
    if share_data.shared_with_user_id:
        shared_user = db.query(User).filter(
            User.id == share_data.shared_with_user_id
        ).first()
        if not shared_user:
            raise HTTPException(status_code=404, detail="分享用户不存在")
    
    # 创建分享
    file_share = FileShare(
        file_id=file_id,
        shared_by=current_user.id,
        shared_with_user_id=share_data.shared_with_user_id,
        share_type=share_data.share_type,
        permission=share_data.permission,
        expires_at=share_data.expires_at,
        is_active=share_data.is_active
    )
    
    db.add(file_share)
    db.commit()
    db.refresh(file_share)
    
    return file_share


@router.get("/{file_id}/shares", response_model=FileShareListResponse)
def get_file_shares(
    file_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000)
):
    """获取文件分享列表"""
    # 验证文件是否存在
    file = db.query(File).filter(
        and_(File.id == file_id, File.uploader_id == current_user.id)
    ).first()
    
    if not file:
        raise HTTPException(status_code=404, detail="文件不存在")
    
    # 获取分享列表
    shares = db.query(FileShare).filter(
        FileShare.file_id == file_id
    ).order_by(desc(FileShare.created_at)).offset(skip).limit(limit).all()
    
    total = db.query(FileShare).filter(FileShare.file_id == file_id).count()
    
    return FileShareListResponse(
        items=shares,
        total=total,
        page=skip // limit + 1,
        pageSize=limit
    )


@router.put("/shares/{share_id}", response_model=FileShareSchema)
def update_file_share(
    share_id: str,
    share_data: FileShareUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """更新文件分享"""
    # 验证分享是否存在
    share = db.query(FileShare).filter(
        and_(
            FileShare.id == share_id,
            FileShare.shared_by == current_user.id
        )
    ).first()
    
    if not share:
        raise HTTPException(status_code=404, detail="分享不存在")
    
    # 更新分享信息
    update_data = share_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(share, field, value)
    
    db.commit()
    db.refresh(share)
    
    return share


@router.delete("/shares/{share_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_file_share(
    share_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """删除文件分享"""
    # 验证分享是否存在
    share = db.query(FileShare).filter(
        and_(
            FileShare.id == share_id,
            FileShare.shared_by == current_user.id
        )
    ).first()
    
    if not share:
        raise HTTPException(status_code=404, detail="分享不存在")
    
    # 删除分享
    db.delete(share)
    db.commit()
    
    return None


# 文件评论管理
@router.post("/{file_id}/comments", response_model=FileCommentSchema)
def create_file_comment(
    file_id: str,
    comment_data: FileCommentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """创建文件评论"""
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
    
    # 创建评论
    file_comment = FileComment(
        file_id=file_id,
        user_id=current_user.id,
        content=comment_data.content,
        parent_id=comment_data.parent_id
    )
    
    db.add(file_comment)
    db.commit()
    db.refresh(file_comment)
    
    return file_comment


@router.get("/{file_id}/comments", response_model=FileCommentListResponse)
def get_file_comments(
    file_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000)
):
    """获取文件评论列表"""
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
    
    # 获取评论列表
    comments = db.query(FileComment).filter(
        FileComment.file_id == file_id
    ).order_by(FileComment.created_at).offset(skip).limit(limit).all()
    
    total = db.query(FileComment).filter(FileComment.file_id == file_id).count()
    
    return FileCommentListResponse(
        items=comments,
        total=total,
        page=skip // limit + 1,
        pageSize=limit
    )


@router.put("/comments/{comment_id}", response_model=FileCommentSchema)
def update_file_comment(
    comment_id: str,
    comment_data: FileCommentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """更新文件评论"""
    # 验证评论是否存在
    comment = db.query(FileComment).filter(
        and_(
            FileComment.id == comment_id,
            FileComment.user_id == current_user.id
        )
    ).first()
    
    if not comment:
        raise HTTPException(status_code=404, detail="评论不存在")
    
    # 更新评论内容
    update_data = comment_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(comment, field, value)
    
    db.commit()
    db.refresh(comment)
    
    return comment


@router.delete("/comments/{comment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_file_comment(
    comment_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """删除文件评论"""
    # 验证评论是否存在
    comment = db.query(FileComment).filter(
        and_(
            FileComment.id == comment_id,
            FileComment.user_id == current_user.id
        )
    ).first()
    
    if not comment:
        raise HTTPException(status_code=404, detail="评论不存在")
    
    # 删除评论
    db.delete(comment)
    db.commit()
    
    return None


# 获取分享给我的文件
@router.get("/shared-with-me", response_model=FileShareListResponse)
def get_shared_files(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000)
):
    """获取分享给我的文件"""
    # 获取分享给我的记录
    shares = db.query(FileShare).filter(
        and_(
            FileShare.shared_with_user_id == current_user.id,
            FileShare.is_active == True,
            or_(
                FileShare.expires_at.is_(None),
                FileShare.expires_at > datetime.utcnow()
            )
        )
    ).order_by(desc(FileShare.created_at)).offset(skip).limit(limit).all()
    
    total = db.query(FileShare).filter(
        and_(
            FileShare.shared_with_user_id == current_user.id,
            FileShare.is_active == True,
            or_(
                FileShare.expires_at.is_(None),
                FileShare.expires_at > datetime.utcnow()
            )
        )
    ).count()
    
    return FileShareListResponse(
        items=shares,
        total=total,
        page=skip // limit + 1,
        pageSize=limit
    )


# 获取我分享的文件
@router.get("/shared-by-me", response_model=FileShareListResponse)
def get_my_shared_files(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000)
):
    """获取我分享的文件"""
    # 获取我分享的记录
    shares = db.query(FileShare).filter(
        FileShare.shared_by == current_user.id
    ).order_by(desc(FileShare.created_at)).offset(skip).limit(limit).all()
    
    total = db.query(FileShare).filter(
        FileShare.shared_by == current_user.id
    ).count()
    
    return FileShareListResponse(
        items=shares,
        total=total,
        page=skip // limit + 1,
        pageSize=limit
    )