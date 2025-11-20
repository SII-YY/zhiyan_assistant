import apiClient from './apiClient'

export interface Project {
  id: string
  name: string
  description?: string
  status: 'active' | 'completed' | 'archived'
  start_date?: string
  end_date?: string
  created_at: string
  updated_at: string
  owner_id: string
  task_count?: number
  completed_task_count?: number
}

export interface CreateProjectRequest {
  name: string
  description?: string
  start_date?: string
  end_date?: string
}

export interface UpdateProjectRequest {
  name?: string
  description?: string
  status?: 'active' | 'completed' | 'archived'
  start_date?: string
  end_date?: string
}

export interface ProjectListParams {
  skip?: number
  limit?: number
  status?: 'active' | 'completed' | 'archived'
}

export const projectsApi = {
  // 获取项目列表
  getProjects: async (params?: ProjectListParams) => {
    const response = await apiClient.get('/projects', { params })
    return response.data
  },

  // 获取单个项目
  getProject: async (id: string) => {
    const response = await apiClient.get(`/projects/${id}`)
    return response.data
  },

  // 创建项目
  createProject: async (data: CreateProjectRequest) => {
    const response = await apiClient.post('/projects', data)
    return response.data
  },

  // 更新项目
  updateProject: async (id: string, data: UpdateProjectRequest) => {
    const response = await apiClient.put(`/projects/${id}`, data)
    return response.data
  },

  // 删除项目
  deleteProject: async (id: string) => {
    const response = await apiClient.delete(`/projects/${id}`)
    return response.data
  },

  // 获取项目统计信息
  getProjectStats: async () => {
    const response = await apiClient.get('/projects/stats')
    return response.data
  },
}