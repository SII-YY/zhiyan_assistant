from sqlalchemy import Column, String, DateTime, Text, Integer
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from app.core.database import Base
import uuid


class Tool(Base):
    __tablename__ = "tools"

    id = Column(String(50), primary_key=True)  # 使用字符串ID，方便外部工具引用
    name = Column(String(200), nullable=False)
    description = Column(Text)
    url = Column(String(500), nullable=False)
    category = Column(String(50), index=True)  # literature, coding, data, etc.
    tags = Column(Text)  # JSON格式存储标签列表
    icon = Column(String(200))  # 图标URL
    
    # 使用统计
    usage_count = Column(Integer, default=0)
    rating = Column(Integer, default=0)  # 1-5星评级
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())