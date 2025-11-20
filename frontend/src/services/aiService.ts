import apiClient from './api';
import { AIPromptRequest, AIPromptResponse } from '@/types';

export const aiService = {
  // AI任务分解
  async decomposeTasks(description: string): Promise<any> {
    const response = await apiClient.post('/ai/tasks/decompose', {
      type: 'task_decomposition',
      content: description
    });
    return response.data;
  },

  // AI工具推荐
  async recommendTools(taskId: string, description: string): Promise<any> {
    const response = await apiClient.get(`/ai/tools/recommend`, {
      params: {
        task_id: taskId,
        description: description
      }
    });
    return response.data;
  },

  // 生成工作摘要
  async generateWorkSummary(content: string, files: string[]): Promise<any> {
    const response = await apiClient.post('/ai/work-summary', {
      type: 'work_summary',
      content: content,
      context: {
        files: files
      }
    });
    return response.data;
  },

  // 智能排程
  async smartSchedule(projectId: string, timeRules: any): Promise<any> {
    const response = await apiClient.post('/ai/schedule/auto-arrange', {
      type: 'smart_schedule',
      content: '',
      context: {
        project_id: projectId,
        time_rules: timeRules
      }
    });
    return response.data;
  },

  // 智能再调度
  async smartReschedule(expiredScheduleIds: string[]): Promise<any> {
    const response = await apiClient.post('/ai/schedule/reschedule', {
      type: 'reschedule',
      content: '',
      context: {
        expired_schedules: expiredScheduleIds
      }
    });
    return response.data;
  },

  // 分析时间预估准确性
  async analyzeTimeEstimation(userId: string): Promise<any> {
    const response = await apiClient.get(`/ai/analysis/time-estimation`, {
      params: { user_id: userId }
    });
    return response.data;
  },
};