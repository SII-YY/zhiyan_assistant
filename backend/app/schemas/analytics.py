from pydantic import BaseModel
from typing import Dict, List, Any, Optional


class DashboardStatsResponse(BaseModel):
    """仪表板统计数据响应模型"""
    data: Dict[str, Any]


class ProjectProgressResponse(BaseModel):
    """项目进度数据响应模型"""
    data: List[Dict[str, Any]]


class TaskCompletionByMonthResponse(BaseModel):
    """任务完成情况响应模型"""
    data: List[Dict[str, Any]]


class TaskStatusDistributionResponse(BaseModel):
    """任务状态分布响应模型"""
    data: Dict[str, int]


class ProjectTypeDistributionResponse(BaseModel):
    """项目类型分布响应模型"""
    data: Dict[str, int]


class FileTypeDistributionResponse(BaseModel):
    """文件类型分布响应模型"""
    data: Dict[str, int]


class UserActivitySummaryResponse(BaseModel):
    """用户活动摘要响应模型"""
    data: List[Dict[str, Any]]