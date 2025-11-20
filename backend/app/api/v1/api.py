from fastapi import APIRouter
from app.api.v1.endpoints import projects, tasks, schedules, tools, auth, events
from app.api.v1 import files, file_shares, analytics

api_router = APIRouter()
api_router.include_router(auth.router, tags=["authentication"])
api_router.include_router(projects.router, prefix="/projects", tags=["projects"])
api_router.include_router(tasks.router, prefix="/tasks", tags=["tasks"])
api_router.include_router(schedules.router, prefix="/schedules", tags=["schedules"])
api_router.include_router(events.router, prefix="/events", tags=["events"])
api_router.include_router(tools.router, prefix="/tools", tags=["tools"])
api_router.include_router(files.router, prefix="/files", tags=["files"])
api_router.include_router(file_shares.router, prefix="/file-shares", tags=["file-shares"])
api_router.include_router(analytics.router, prefix="/analytics", tags=["analytics"])