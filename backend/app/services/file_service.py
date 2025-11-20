import os
import shutil
import uuid
from typing import Optional, BinaryIO, List
from fastapi import UploadFile, HTTPException
from PIL import Image
import io
from app.core.config import settings


class FileService:
    """文件服务类，处理文件上传、存储和管理"""
    
    @staticmethod
    def get_file_type(filename: str) -> str:
        """根据文件扩展名获取文件类型"""
        _, ext = os.path.splitext(filename.lower())
        
        for file_type, extensions in settings.allowed_extensions.items():
            if ext in extensions:
                return file_type
        
        return "other"
    
    @staticmethod
    def is_file_allowed(filename: str) -> bool:
        """检查文件类型是否允许上传"""
        file_type = FileService.get_file_type(filename)
        return file_type in settings.allowed_file_types
    
    @staticmethod
    async def save_upload_file(
        upload_file: UploadFile, 
        subdirectory: str = "",
        user_id: Optional[str] = None
    ) -> tuple[str, str, int]:
        """
        保存上传的文件
        
        Args:
            upload_file: 上传的文件
            subdirectory: 子目录路径
            user_id: 用户ID，用于创建用户专属目录
            
        Returns:
            tuple: (文件路径, 文件名, 文件大小)
        """
        # 检查文件类型
        if not FileService.is_file_allowed(upload_file.filename):
            raise HTTPException(
                status_code=400,
                detail=f"文件类型不允许。允许的类型: {', '.join(settings.allowed_file_types)}"
            )
        
        # 检查文件大小
        if upload_file.size and upload_file.size > settings.max_file_size:
            raise HTTPException(
                status_code=400,
                detail=f"文件大小超过限制。最大允许: {settings.max_file_size / (1024*1024):.1f}MB"
            )
        
        # 创建目录结构
        upload_path = settings.upload_dir
        if user_id:
            upload_path = os.path.join(upload_path, "users", user_id)
        
        if subdirectory:
            upload_path = os.path.join(upload_path, subdirectory)
        
        os.makedirs(upload_path, exist_ok=True)
        
        # 生成唯一文件名
        file_id = str(uuid.uuid4())
        original_filename = upload_file.filename
        _, ext = os.path.splitext(original_filename)
        filename = f"{file_id}{ext}"
        file_path = os.path.join(upload_path, filename)
        
        # 保存文件
        file_content = await upload_file.read()
        file_size = len(file_content)
        
        with open(file_path, "wb") as f:
            f.write(file_content)
        
        # 返回相对路径
        relative_path = os.path.relpath(file_path, start=settings.upload_dir)
        
        return relative_path, filename, file_size
    
    @staticmethod
    def delete_file(file_path: str) -> bool:
        """删除文件"""
        full_path = os.path.join(settings.upload_dir, file_path)
        
        if not os.path.exists(full_path):
            return False
        
        try:
            os.remove(full_path)
            return True
        except Exception:
            return False
    
    @staticmethod
    def create_thumbnail(
        image_path: str, 
        max_width: int = 200, 
        max_height: int = 200,
        quality: int = 85
    ) -> Optional[str]:
        """
        为图片创建缩略图
        
        Args:
            image_path: 图片路径
            max_width: 最大宽度
            max_height: 最大高度
            quality: 图片质量
            
        Returns:
            缩略图路径，如果失败返回None
        """
        full_path = os.path.join(settings.upload_dir, image_path)
        
        if not os.path.exists(full_path):
            return None
        
        # 检查是否为图片
        file_type = FileService.get_file_type(full_path)
        if file_type != "image":
            return None
        
        try:
            # 打开图片
            with Image.open(full_path) as img:
                # 转换为RGB模式（处理RGBA等模式）
                if img.mode != "RGB":
                    img = img.convert("RGB")
                
                # 计算缩略图尺寸
                img.thumbnail((max_width, max_height))
                
                # 创建缩略图路径
                dir_path, filename = os.path.split(image_path)
                name, ext = os.path.splitext(filename)
                thumbnail_filename = f"{name}_thumb.jpg"
                thumbnail_path = os.path.join(dir_path, thumbnail_filename)
                thumbnail_full_path = os.path.join(settings.upload_dir, thumbnail_path)
                
                # 确保目录存在
                os.makedirs(os.path.dirname(thumbnail_full_path), exist_ok=True)
                
                # 保存缩略图
                img.save(thumbnail_full_path, "JPEG", quality=quality)
                
                return thumbnail_path
        except Exception as e:
            print(f"创建缩略图失败: {e}")
            return None
    
    @staticmethod
    def get_file_info(file_path: str) -> dict:
        """获取文件信息"""
        full_path = os.path.join(settings.upload_dir, file_path)
        
        if not os.path.exists(full_path):
            return {}
        
        stat = os.stat(full_path)
        file_type = FileService.get_file_type(full_path)
        
        return {
            "path": file_path,
            "size": stat.st_size,
            "type": file_type,
            "created_at": stat.st_ctime,
            "modified_at": stat.st_mtime,
        }
    
    @staticmethod
    def get_file_url(file_path: str) -> str:
        """获取文件访问URL"""
        # 这里应该根据你的CDN或静态文件服务配置来生成URL
        # 暂时返回相对路径
        return f"/files/{file_path}"


# 创建全局文件服务实例
file_service = FileService()