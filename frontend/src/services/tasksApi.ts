import apiClient from './apiClient'

export interface Task {
  id: string
  title: string
  description?: string
  status: 'todo' | 'in_progress' | 'completed' | 'cancelled'
  priority: 'low' | 'medium' | 'high'
  due_date?: string
  project_id?: string
  parent_id?: string
  created_at: string
  updated_at: string
  owner_id: string
  project_name?: string
  subtasks?: Task[]
  tags?: string[]
}

export interface CreateTaskRequest {
  title: string
  description?: string
  priority?: 'low' | 'medium' | 'high'
  due_date?: string
  project_id?: string
  parent_id?: string
  tags?: string[]
}

export interface UpdateTaskRequest {
  title?: string
  description?: string
  status?: 'todo' | 'in_progress' | 'completed' | 'cancelled'
  priority?: 'low' | 'medium' | 'high'
  due_date?: string
  project_id?: string
  parent_id?: string
  tags?: string[]
}

export interface TaskListParams {
  skip?: number
  limit?: number
  status?: 'todo' | 'in_progress' | 'completed' | 'cancelled'
  priority?: 'low' | 'medium' | 'high'
  project_id?: string
  parent_id?: string
  search?: string
}

export interface TaskTreeResponse {
  id: string
  title: string
  status: string
  priority: string
  due_date?: string
  project_id?: string
  children: TaskTreeResponse[]
}

export const tasksApi = {
  // 获取任务列表
  getTasks: async (params?: TaskListParams) => {
    const response = await apiClient.get('/tasks', { params })
    return response.data
  },

  // 获取单个任务
  getTask: async (id: string) => {
    const response = await apiClient.get(`/tasks/${id}`)
    return response.data
  },

  // 创建任务
  createTask: async (data: CreateTaskRequest) => {
    const response = await apiClient.post('/tasks', data)
    return response.data
  },

  // 更新任务
  updateTask: async (id: string, data: UpdateTaskRequest) => {
    const response = await apiClient.put(`/tasks/${id}`, data)
    return response.data
  },

  // 删除任务
  deleteTask: async (id: string) => {
    const response = await apiClient.delete(`/tasks/${id}`)
    return response.data
  },

  // 获取任务树结构
  getTaskTree: async (params?: { project_id?: string }) => {
    const response = await apiClient.get('/tasks/tree', { params })
    return response.data
  },

  // AI任务分解
  aiDecomposeTask: async (taskId: string) => {
    const response = await apiClient.post(`/tasks/${taskId}/ai-decompose`)
    return response.data
  },

  // 获取任务统计信息
  getTaskStats: async () => {
    const response = await apiClient.get('/tasks/stats')
    return response.data
  },
}