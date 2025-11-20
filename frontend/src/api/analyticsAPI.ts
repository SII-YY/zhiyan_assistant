import { ApiService } from '../services/api';

// 获取仪表板统计数据
export const getDashboardStats = async (userId?: string) => {
  const params = userId ? { user_id: userId } : {};
  return await ApiService.get('/analytics/dashboard', { params });
};

// 获取项目进度数据
export const getProjectProgress = async (userId?: string) => {
  const params = userId ? { user_id: userId } : {};
  return await ApiService.get('/analytics/projects/progress', { params });
};

// 获取任务完成情况
export const getTaskCompletionByMonth = async (months?: number, userId?: string) => {
  const params: any = {};
  if (months) params.months = months;
  if (userId) params.user_id = userId;
  return await ApiService.get('/analytics/tasks/completion-by-month', { params });
};

// 获取任务状态分布
export const getTaskStatusDistribution = async (userId?: string) => {
  const params = userId ? { user_id: userId } : {};
  return await ApiService.get('/analytics/tasks/status-distribution', { params });
};

// 获取项目类型分布
export const getProjectTypeDistribution = async (userId?: string) => {
  const params = userId ? { user_id: userId } : {};
  return await ApiService.get('/analytics/projects/type-distribution', { params });
};

// 获取文件类型分布
export const getFileTypeDistribution = async (userId?: string) => {
  const params = userId ? { user_id: userId } : {};
  return await ApiService.get('/analytics/files/type-distribution', { params });
};

// 获取用户活动摘要
export const getUserActivitySummary = async (days?: number) => {
  const params = days ? { days } : {};
  return await ApiService.get('/analytics/users/activity-summary', { params });
};

// 导出所有API方法
export const analyticsAPI = {
  getDashboardStats,
  getProjectProgress,
  getTaskCompletionByMonth,
  getTaskStatusDistribution,
  getProjectTypeDistribution,
  getFileTypeDistribution,
  getUserActivitySummary,
};