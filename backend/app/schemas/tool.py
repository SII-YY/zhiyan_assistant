from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime


class ToolBase(BaseModel):
    name: str = Field(..., description="工具名称")
    description: Optional[str] = Field(None, description="工具描述")
    url: str = Field(..., description="工具URL")
    category: Optional[str] = Field(None, description="工具分类")
    tags: Optional[str] = Field(None, description="工具标签，JSON格式")
    icon: Optional[str] = Field(None, description="工具图标URL")


class ToolCreate(ToolBase):
    id: str = Field(..., description="工具ID")


class ToolUpdate(BaseModel):
    name: Optional[str] = Field(None, description="工具名称")
    description: Optional[str] = Field(None, description="工具描述")
    url: Optional[str] = Field(None, description="工具URL")
    category: Optional[str] = Field(None, description="工具分类")
    tags: Optional[str] = Field(None, description="工具标签，JSON格式")
    icon: Optional[str] = Field(None, description="工具图标URL")
    usage_count: Optional[int] = Field(None, description="使用次数")
    rating: Optional[int] = Field(None, description="评级，1-5星")


class ToolResponse(ToolBase):
    id: str = Field(..., description="工具ID")
    usage_count: int = Field(default=0, description="使用次数")
    rating: int = Field(default=0, description="评级，1-5星")
    created_at: datetime = Field(..., description="创建时间")
    updated_at: datetime = Field(..., description="更新时间")
    
    class Config:
        from_attributes = True


class ToolRecommendationRequest(BaseModel):
    project_id: str = Field(..., description="项目ID")
    task_id: Optional[str] = Field(None, description="任务ID")
    category: Optional[str] = Field(None, description="工具分类")
    limit: int = Field(default=10, description="推荐数量限制")


class ToolRecommendation(BaseModel):
    name: str = Field(..., description="工具名称")
    description: str = Field(..., description="工具描述")
    category: str = Field(..., description="工具分类")
    url: str = Field(..., description="工具URL")
    source: str = Field(..., description="推荐来源")
    confidence: float = Field(..., description="推荐置信度")
    tags: List[str] = Field(default=[], description="工具标签")


class ToolRecommendationResponse(BaseModel):
    recommendations: List[ToolRecommendation] = Field(..., description="推荐工具列表")
    total_found: int = Field(..., description="找到的工具总数")