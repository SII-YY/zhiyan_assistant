import apiClient from './api';
import { Project } from '@/types';

export const projectService = {
  // 获取用户的所有项目
  async getProjects(): Promise<Project[]> {
    const response = await apiClient.get('/projects');
    return response.data.data;
  },

  // 获取单个项目详情
  async getProject(id: string): Promise<Project> {
    const response = await apiClient.get(`/projects/${id}`);
    return response.data.data;
  },

  // 创建新项目
  async createProject(data: Partial<Project>): Promise<Project> {
    const response = await apiClient.post('/projects', data);
    return response.data.data;
  },

  // 更新项目
  async updateProject(id: string, data: Partial<Project>): Promise<Project> {
    const response = await apiClient.put(`/projects/${id}`, data);
    return response.data.data;
  },

  // 删除项目
  async deleteProject(id: string): Promise<void> {
    await apiClient.delete(`/projects/${id}`);
  },

  // AI分解项目任务
  async decomposeProject(id: string, description: string): Promise<any> {
    const response = await apiClient.post(`/projects/${id}/tasks/decompose`, {
      project_description: description
    });
    return response.data;
  },
};