from pydantic_settings import BaseSettings
from typing import Optional
import os


class Settings(BaseSettings):
    # 数据库配置
    database_url: str = "sqlite:///./zhiyan.db"
    
    # Redis配置
    redis_url: str = "redis://localhost:6379/0"
    
    # JWT配置
    secret_key: str = "your-secret-key-here-change-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    
    # AI服务配置
    deepseek_api_key: str = ""
    deepseek_base_url: str = "https://api.deepseek.com/v1"
    openai_api_key: str = ""
    openai_base_url: str = "https://api.openai.com/v1"
    
    # 文件存储配置
    upload_dir: str = "./uploads"
    max_file_size: int = 100 * 1024 * 1024  # 100MB
    allowed_file_types: list = [
        "document", "image", "video", "audio", "archive", "code", "other"
    ]
    allowed_extensions: dict = {
        "document": [".pdf", ".doc", ".docx", ".txt", ".rtf", ".odt"],
        "image": [".jpg", ".jpeg", ".png", ".gif", ".bmp", ".svg", ".webp"],
        "video": [".mp4", ".avi", ".mov", ".wmv", ".flv", ".webm"],
        "audio": [".mp3", ".wav", ".flac", ".aac", ".ogg"],
        "archive": [".zip", ".rar", ".7z", ".tar", ".gz"],
        "code": [".py", ".js", ".html", ".css", ".java", ".cpp", ".c", ".go", ".rs"],
    }
    
    # API配置
    api_host: str = "0.0.0.0"
    api_port: int = 8000
    debug: bool = False
    
    # 额外的配置项
    max_upload_size: int = 10 * 1024 * 1024  # 10MB
    api_v1_str: str = "/api/v1"
    project_name: str = "灵析"
    backend_cors_origins: list = ["http://localhost:3000", "http://localhost:5173"]
    yanweb_api_base_url: str = "https://yanweb.top/api"
    
    class Config:
        env_file = ".env"
        case_sensitive = False


settings = Settings()