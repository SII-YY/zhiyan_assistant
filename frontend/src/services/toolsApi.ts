import axios from 'axios';
import { api } from './api';

// 工具接口定义
export interface Tool {
  id: string;
  name: string;
  description: string;
  category: string;
  tags: string[];
  url: string;
  rating: number;
  downloads: number;
  isFree: boolean;
  isRecommended: boolean;
  icon?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateToolRequest {
  name: string;
  description: string;
  category: string;
  tags: string[];
  url: string;
  isFree: boolean;
  icon?: string;
}

export interface UpdateToolRequest {
  name?: string;
  description?: string;
  category?: string;
  tags?: string[];
  url?: string;
  rating?: number;
  isFree?: boolean;
  isRecommended?: boolean;
  icon?: string;
}

export interface ToolSearchParams {
  query?: string;
  category?: string;
  tags?: string[];
  isFree?: boolean;
  isRecommended?: boolean;
  sortBy?: 'name' | 'rating' | 'downloads' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface ToolRecommendationRequest {
  projectContext?: string;
  taskContext?: string;
  userPreferences?: {
    categories?: string[];
    freeOnly?: boolean;
  };
}

export interface ToolStatistics {
  totalTools: number;
  categoryDistribution: Record<string, number>;
  topRatedTools: Tool[];
  recentlyAdded: Tool[];
  mostDownloaded: Tool[];
}

// 工具API服务
export const toolsApi = {
  // 获取工具列表
  getTools: async (params?: ToolSearchParams): Promise<{ tools: Tool[]; total: number }> => {
    const response = await api.get<{ tools: Tool[]; total: number }>('/tools', { params });
    return response.data;
  },

  // 获取单个工具详情
  getTool: async (id: string): Promise<Tool> => {
    const response = await api.get<Tool>(`/tools/${id}`);
    return response.data;
  },

  // 创建工具
  createTool: async (data: CreateToolRequest): Promise<Tool> => {
    const response = await api.post<Tool>('/tools', data);
    return response.data;
  },

  // 更新工具
  updateTool: async (id: string, data: UpdateToolRequest): Promise<Tool> => {
    const response = await api.put<Tool>(`/tools/${id}`, data);
    return response.data;
  },

  // 删除工具
  deleteTool: async (id: string): Promise<void> => {
    await api.delete(`/tools/${id}`);
  },

  // 获取工具分类
  getCategories: async (): Promise<string[]> => {
    const response = await api.get<string[]>('/tools/categories');
    return response.data;
  },

  // 获取工具标签
  getTags: async (): Promise<string[]> => {
    const response = await api.get<string[]>('/tools/tags');
    return response.data;
  },

  // 获取推荐工具
  getRecommendedTools: async (params?: { limit?: number }): Promise<Tool[]> => {
    const response = await api.get<Tool[]>('/tools/recommended', { params });
    return response.data;
  },

  // AI工具推荐
  getAiToolRecommendations: async (data: ToolRecommendationRequest): Promise<Tool[]> => {
    const response = await api.post<Tool[]>('/tools/ai-recommendations', data);
    return response.data;
  },

  // 评价工具
  rateTool: async (id: string, rating: number): Promise<Tool> => {
    const response = await api.post<Tool>(`/tools/${id}/rate`, { rating });
    return response.data;
  },

  // 获取工具统计信息
  getToolStatistics: async (): Promise<ToolStatistics> => {
    const response = await api.get<ToolStatistics>('/tools/statistics');
    return response.data;
  },

  // 搜索工具
  searchTools: async (query: string, params?: Omit<ToolSearchParams, 'query'>): Promise<{ tools: Tool[]; total: number }> => {
    const response = await api.get<{ tools: Tool[]; total: number }>('/tools/search', {
      params: { query, ...params }
    });
    return response.data;
  }
};