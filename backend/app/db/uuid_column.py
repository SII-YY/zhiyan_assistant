from sqlalchemy import Column, String
from sqlalchemy.dialects.postgresql import UUID
from app.core.config import settings
import uuid

# 检查是否使用 SQLite
is_sqlite = settings.database_url.startswith("sqlite")

# 根据数据库类型选择合适的列类型
def get_uuid_column():
    """获取适用于当前数据库的 UUID 列"""
    if is_sqlite:
        return Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    else:
        return Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

def get_uuid_column_nullable():
    """获取适用于当前数据库的可为空的 UUID 列"""
    if is_sqlite:
        return Column(String(36), nullable=True)
    else:
        return Column(UUID(as_uuid=True), nullable=True)