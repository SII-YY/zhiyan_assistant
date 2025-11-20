from sqlalchemy.orm import Session
from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, SystemMessage
from app.core.config import settings
from app.models.task import Task
from app.models.project import Project
from app.schemas.task import TaskCreate, TaskDecompositionResponse
from app.schemas.schedule import TimeRules
from typing import List, Dict, Any
import json
import uuid


class AIService:
    def __init__(self):
        self.llm = ChatOpenAI(
            api_key=settings.deepseek_api_key or settings.openai_api_key,
            base_url=settings.deepseek_base_url if settings.deepseek_api_key else settings.openai_base_url,
            model="deepseek-chat" if settings.deepseek_api_key else "gpt-3.5-turbo",
            temperature=0.7,
            max_tokens=2000
        )
    
    async def decompose_project(self, project: Project, project_description: str, max_depth: int = 3) -> TaskDecompositionResponse:
        """AI任务分解"""
        try:
            prompt = f"""
            你是一个专业的科研项目规划助手。请基于以下科研课题，生成结构化的任务分解：

            项目名称: {project.name}
            项目描述: {project.description}
            课题详情: {project_description}
            项目类型: {project.project_type or 'research'}

            请按照以下要求进行任务分解：
            1. 生成2-4层级的任务结构
            2. 每个任务包含：名称、描述、预估耗时（小时）、优先级、交付物描述
            3. 考虑任务的逻辑依赖关系和执行顺序
            4. 预估耗时要合理，考虑科研工作的实际特点
            5. 优先级分为high、medium、low三个等级

            请以JSON格式返回，格式如下：
            {{
                "tasks": [
                    {{
                        "name": "任务名称",
                        "description": "任务详细描述",
                        "estimated_duration": 预估小时数,
                        "priority": "high/medium/low",
                        "deliverables": "交付物描述",
                        "parent_id": null,
                        "level": 1
                    }}
                ],
                "total_estimated_hours": 总预估小时数,
                "optimization_suggestions": "优化建议"
            }}

            生成的顶级任务应该parent_id为null，level为1，子任务按层级递增level值。
            """
            
            messages = [
                SystemMessage(content="你是一个专业的科研项目规划助手，擅长将复杂的科研课题分解为可执行的任务结构。"),
                HumanMessage(content=prompt)
            ]
            
            response = await self.llm.ainvoke(messages)
            content = response.content.strip()
            
            # 尝试解析JSON响应
            try:
                # 尝试直接解析JSON
                result = json.loads(content)
            except json.JSONDecodeError:
                # 如果直接解析失败，尝试提取JSON部分
                start_idx = content.find('{')
                end_idx = content.rfind('}') + 1
                if start_idx != -1 and end_idx != 0:
                    json_content = content[start_idx:end_idx]
                    result = json.loads(json_content)
                else:
                    raise ValueError("无法从AI响应中提取有效的JSON数据")
            
            # 转换为TaskCreate对象
            tasks = []
            for task_data in result.get('tasks', []):
                # 生成UUID，但保持JSON中的parent_id逻辑
                task_id = str(uuid.uuid4())
                task_create = TaskCreate(
                    project_id=project.id,
                    name=task_data.get('name', ''),
                    description=task_data.get('description', ''),
                    estimated_duration=task_data.get('estimated_duration', 0),
                    priority=task_data.get('priority', 'medium').lower(),
                    deliverables=task_data.get('deliverables', ''),
                    parent_id=None  # 在后端处理父子关系
                )
                tasks.append(task_create)
            
            return TaskDecompositionResponse(
                success=True,
                tasks=tasks,
                optimization_suggestions=result.get('optimization_suggestions'),
                estimated_total_hours=result.get('total_estimated_hours')
            )
            
        except Exception as e:
            return TaskDecompositionResponse(
                success=False,
                tasks=[],
                error=str(e)
            )
    
    async def generate_work_summary(self, work_content: str, files: List[str], task_context: str = "") -> str:
        """生成工作摘要"""
        try:
            prompt = f"""
            请基于以下工作内容和相关文件，为科研任务生成一份结构化的工作摘要：

            工作内容：
            {work_content}

            相关文件：
            {', '.join(files)}

            任务上下文：
            {task_context}

            请按照以下格式返回：
            - 本次工作主要成果
            - 遇到的问题及解决方案
            - 下一步工作计划
            - 关键发现或洞察
            - 数据和结果记录

            要求：
            1. 内容要简洁明确，突出重点
            2. 适合科研工作者阅读和记录
            3. 便于后续回顾和追踪进展
            """
            
            messages = [
                SystemMessage(content="你是一个专业的科研助手，擅长总结和分析科研工作过程和成果。"),
                HumanMessage(content=prompt)
            ]
            
            response = await self.llm.ainvoke(messages)
            return response.content.strip()
            
        except Exception as e:
            return f"生成摘要时出错: {str(e)}"
    
    async def optimize_schedule(self, tasks: List[Task], time_rules: TimeRules, preferences: Dict = None) -> Dict[str, Any]:
        """AI排程优化"""
        try:
            task_summary = []
            for task in tasks:
                task_summary.append({
                    'name': task.name,
                    'description': task.description,
                    'duration': task.estimated_duration,
                    'priority': task.priority,
                    'status': task.status
                })
            
            prompt = f"""
            请为以下科研任务安排最优的时间计划：

            任务列表：
            {json.dumps(task_summary, ensure_ascii=False, indent=2)}

            时间规则：
            可用日期: {time_rules.available_days}
            可用时间: {time_rules.available_hours}
            每日最大工作时间: {time_rules.max_hours_per_day}小时

            用户偏好：{json.dumps(preferences or {}, ensure_ascii=False, indent=2)}

            请考虑以下因素：
            1. 任务优先级和依赖关系
            2. 任务的预估耗时与可用时间槽匹配
            3. 任务的逻辑执行顺序
            4. 工作效率最佳时间段
            5. 避免连续安排过于密集的高强度任务

            返回格式：
            {{
                "schedules": [
                    {{
                        "task_name": "任务名称",
                        "start_time": "建议开始时间(ISO格式)",
                        "end_time": "建议结束时间(ISO格式)",
                        "confidence": 0.95,
                        "reason": "安排理由"
                    }}
                ],
                "optimization_summary": "优化总结"
            }}
            """
            
            messages = [
                SystemMessage(content="你是一个专业的科研项目排程优化助手，擅长基于任务特性和时间规则制定高效的执行计划。"),
                HumanMessage(content=prompt)
            ]
            
            response = await self.llm.ainvoke(messages)
            content = response.content.strip()
            
            # 解析响应
            try:
                result = json.loads(content)
                return result
            except json.JSONDecodeError:
                # 尝试提取JSON部分
                start_idx = content.find('{')
                end_idx = content.rfind('}') + 1
                if start_idx != -1 and end_idx != 0:
                    json_content = content[start_idx:end_idx]
                    return json.loads(json_content)
                else:
                    raise ValueError("无法从AI响应中提取有效的JSON数据")
                    
        except Exception as e:
            return {
                "schedules": [],
                "error": f"排程优化失败: {str(e)}"
            }
    
    async def recommend_tools_for_task(self, task_name: str, task_description: str, category: str = None) -> List[Dict[str, Any]]:
        """为任务推荐相关工具"""
        try:
            prompt = f"""
            请为以下科研任务推荐合适的工具：

            任务名称: {task_name}
            任务描述: {task_description}
            任务类别: {category or 'general'}

            推荐要求：
            1. 推荐3-8个相关工具
            2. 工具类型包括：文献管理、编程开发、数据分析、论文写作、实验记录等
            3. 每个工具需要包含：名称、描述、适用场景、关键功能
            4. 优先推荐在yanweb.top网站可找到的工具

            返回格式：
            {{
                "recommendations": [
                    {{
                        "name": "工具名称",
                        "description": "工具描述",
                        "category": "工具类别",
                        "use_case": "适用场景",
                        "key_features": ["功能1", "功能2"],
                        "confidence": 0.85
                    }}
                ]
            }}
            """
            
            messages = [
                SystemMessage(content="你是一个科研工具专家，对各种科研软件和工具有深入了解。"),
                HumanMessage(content=prompt)
            ]
            
            response = await self.llm.ainvoke(messages)
            content = response.content.strip()
            
            try:
                result = json.loads(content)
                return result.get('recommendations', [])
            except json.JSONDecodeError:
                return []
                
        except Exception as e:
            return []


# 创建全局实例
ai_service = AIService()