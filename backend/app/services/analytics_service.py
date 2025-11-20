from sqlalchemy import func, extract, and_, or_
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional
from app.models.project import Project
from app.models.task import Task
from app.models.user import User
from app.models.file import File
from app.models.event import Event


class AnalyticsService:
    """数据分析服务类，提供各种统计和报表功能"""
    
    @staticmethod
    def get_dashboard_stats(db: Session, user_id: Optional[str] = None) -> Dict[str, Any]:
        """
        获取仪表板统计数据
        
        Args:
            db: 数据库会话
            user_id: 用户ID，如果提供则只统计该用户的数据
            
        Returns:
            包含各种统计数据的字典
        """
        # 基础查询条件
        project_filter = Project.created_by == user_id if user_id else True
        task_filter = Task.assignee_id == user_id if user_id else True
        
        # 项目统计
        total_projects = db.query(func.count(Project.id)).filter(project_filter).scalar()
        active_projects = db.query(func.count(Project.id)).filter(
            and_(project_filter, Project.status == 'active')
        ).scalar()
        completed_projects = db.query(func.count(Project.id)).filter(
            and_(project_filter, Project.status == 'completed')
        ).scalar()
        
        # 任务统计
        total_tasks = db.query(func.count(Task.id)).filter(task_filter).scalar()
        completed_tasks = db.query(func.count(Task.id)).filter(
            and_(task_filter, Task.status == 'completed')
        ).scalar()
        pending_tasks = db.query(func.count(Task.id)).filter(
            and_(task_filter, Task.status == 'pending')
        ).scalar()
        in_progress_tasks = db.query(func.count(Task.id)).filter(
            and_(task_filter, Task.status == 'in_progress')
        ).scalar()
        
        # 文件统计
        file_filter = File.uploader_id == user_id if user_id else True
        total_files = db.query(func.count(File.id)).filter(file_filter).scalar()
        
        # 事件统计
        event_filter = Event.user_id == user_id if user_id else True
        upcoming_events = db.query(func.count(Event.id)).filter(
            and_(
                event_filter,
                Event.start_time >= datetime.now(),
                Event.start_time <= datetime.now() + timedelta(days=7)
            )
        ).scalar()
        
        # 计算完成率
        project_completion_rate = (
            (completed_projects / total_projects * 100) if total_projects > 0 else 0
        )
        task_completion_rate = (
            (completed_tasks / total_tasks * 100) if total_tasks > 0 else 0
        )
        
        return {
            "projects": {
                "total": total_projects,
                "active": active_projects,
                "completed": completed_projects,
                "completion_rate": round(project_completion_rate, 2)
            },
            "tasks": {
                "total": total_tasks,
                "completed": completed_tasks,
                "pending": pending_tasks,
                "in_progress": in_progress_tasks,
                "completion_rate": round(task_completion_rate, 2)
            },
            "files": {
                "total": total_files
            },
            "events": {
                "upcoming": upcoming_events
            }
        }
    
    @staticmethod
    def get_project_progress_data(db: Session, user_id: Optional[str] = None) -> List[Dict[str, Any]]:
        """
        获取项目进度数据
        
        Args:
            db: 数据库会话
            user_id: 用户ID，如果提供则只统计该用户的项目
            
        Returns:
            项目进度数据列表
        """
        project_filter = Project.created_by == user_id if user_id else True
        
        # 查询项目及其任务统计
        projects = db.query(Project).filter(project_filter).all()
        
        result = []
        for project in projects:
            total_tasks = db.query(func.count(Task.id)).filter(Task.project_id == project.id).scalar()
            completed_tasks = db.query(func.count(Task.id)).filter(
                and_(
                    Task.project_id == project.id,
                    Task.status == 'completed'
                )
            ).scalar()
            
            progress = (completed_tasks / total_tasks * 100) if total_tasks > 0 else 0
            
            result.append({
                "id": project.id,
                "name": project.name,
                "total_tasks": total_tasks,
                "completed_tasks": completed_tasks,
                "progress": round(progress, 2),
                "status": project.status,
                "created_at": project.created_at.isoformat() if project.created_at else None
            })
        
        return result
    
    @staticmethod
    def get_task_completion_by_month(db: Session, months: int = 12, user_id: Optional[str] = None) -> List[Dict[str, Any]]:
        """
        获取按月统计的任务完成情况
        
        Args:
            db: 数据库会话
            months: 统计月份数
            user_id: 用户ID，如果提供则只统计该用户的任务
            
        Returns:
            按月统计的任务完成数据列表
        """
        task_filter = Task.assignee_id == user_id if user_id else True
        
        # 计算起始日期
        end_date = datetime.now().replace(day=1)  # 本月第一天
        start_date = end_date - timedelta(days=months * 30)  # 往前推N个月
        
        # 查询每月完成的任务数
        results = db.query(
            extract('year', Task.updated_at).label('year'),
            extract('month', Task.updated_at).label('month'),
            func.count(Task.id).label('count')
        ).filter(
            and_(
                task_filter,
                Task.status == 'completed',
                Task.updated_at >= start_date,
                Task.updated_at < end_date
            )
        ).group_by(
            extract('year', Task.updated_at),
            extract('month', Task.updated_at)
        ).order_by(
            extract('year', Task.updated_at),
            extract('month', Task.updated_at)
        ).all()
        
        # 转换为字典格式
        monthly_data = {}
        for year, month, count in results:
            month_key = f"{int(year)}-{int(month):02d}"
            monthly_data[month_key] = count
        
        # 生成完整的月份序列
        result = []
        current_date = start_date
        while current_date < end_date:
            month_key = f"{current_date.year}-{current_date.month:02d}"
            result.append({
                "month": month_key,
                "completed_tasks": monthly_data.get(month_key, 0)
            })
            # 下个月
            if current_date.month == 12:
                current_date = current_date.replace(year=current_date.year + 1, month=1)
            else:
                current_date = current_date.replace(month=current_date.month + 1)
        
        return result
    
    @staticmethod
    def get_task_status_distribution(db: Session, user_id: Optional[str] = None) -> Dict[str, int]:
        """
        获取任务状态分布
        
        Args:
            db: 数据库会话
            user_id: 用户ID，如果提供则只统计该用户的任务
            
        Returns:
            任务状态分布字典
        """
        task_filter = Task.assignee_id == user_id if user_id else True
        
        results = db.query(
            Task.status,
            func.count(Task.id).label('count')
        ).filter(task_filter).group_by(Task.status).all()
        
        return {status: count for status, count in results}
    
    @staticmethod
    def get_project_type_distribution(db: Session, user_id: Optional[str] = None) -> Dict[str, int]:
        """
        获取项目类型分布
        
        Args:
            db: 数据库会话
            user_id: 用户ID，如果提供则只统计该用户的项目
            
        Returns:
            项目类型分布字典
        """
        project_filter = Project.created_by == user_id if user_id else True
        
        results = db.query(
            Project.project_type,
            func.count(Project.id).label('count')
        ).filter(project_filter).group_by(Project.project_type).all()
        
        return {project_type: count for project_type, count in results}
    
    @staticmethod
    def get_file_type_distribution(db: Session, user_id: Optional[str] = None) -> Dict[str, int]:
        """
        获取文件类型分布
        
        Args:
            db: 数据库会话
            user_id: 用户ID，如果提供则只统计该用户的文件
            
        Returns:
            文件类型分布字典
        """
        file_filter = File.uploader_id == user_id if user_id else True
        
        results = db.query(
            File.file_type,
            func.count(File.id).label('count')
        ).filter(file_filter).group_by(File.file_type).all()
        
        return {file_type: count for file_type, count in results}
    
    @staticmethod
    def get_user_activity_summary(db: Session, days: int = 30) -> List[Dict[str, Any]]:
        """
        获取用户活动摘要
        
        Args:
            db: 数据库会话
            days: 统计天数
            
        Returns:
            用户活动摘要列表
        """
        start_date = datetime.now() - timedelta(days=days)
        
        # 查询用户活动统计
        results = db.query(
            User.id,
            User.name,
            func.count(Project.id).label('projects_created'),
            func.count(Task.id).label('tasks_completed'),
            func.count(File.id).label('files_uploaded')
        ).outerjoin(
            Project, and_(Project.created_by == User.id, Project.created_at >= start_date)
        ).outerjoin(
            Task, and_(
                Task.assignee_id == User.id,
                Task.status == 'completed',
                Task.updated_at >= start_date
            )
        ).outerjoin(
            File, and_(File.uploader_id == User.id, File.created_at >= start_date)
        ).group_by(User.id).all()
        
        return [
            {
                "user_id": user_id,
                "name": name,
                "projects_created": projects_created,
                "tasks_completed": tasks_completed,
                "files_uploaded": files_uploaded
            }
            for user_id, name, projects_created, tasks_completed, files_uploaded in results
        ]


# 创建全局分析服务实例
analytics_service = AnalyticsService()