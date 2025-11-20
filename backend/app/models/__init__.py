"""
导入所有模型，确保它们都被注册到SQLAlchemy的元数据中
"""
from app.models.user import User
from app.models.project import Project
from app.models.task import Task
from app.models.schedule import Schedule
from app.models.tool import Tool
from app.models.version import VersionSnapshot
from app.models.file import File, FileVersion, FileShare, FileComment
from app.models.event import Event

# 确保所有模型都被包含在__all__中
__all__ = [
    'User',
    'Project',
    'Task',
    'Schedule',
    'Tool',
    'VersionSnapshot',
    'File',
    'FileVersion',
    'FileShare',
    'FileComment',
    'Event'
]