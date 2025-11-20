import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { tasksApi, Task, CreateTaskRequest, UpdateTaskRequest, TaskListParams, TaskTreeResponse } from '../services/tasksApi'

interface TasksState {
  tasks: Task[]
  currentTask: Task | null
  taskTree: TaskTreeResponse[]
  isLoading: boolean
  error: string | null
  
  // Actions
  fetchTasks: (params?: TaskListParams) => Promise<void>
  fetchTask: (id: string) => Promise<void>
  createTask: (data: CreateTaskRequest) => Promise<Task>
  updateTask: (id: string, data: UpdateTaskRequest) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  fetchTaskTree: (params?: { project_id?: string }) => Promise<void>
  aiDecomposeTask: (taskId: string) => Promise<void>
  clearCurrentTask: () => void
  clearError: () => void
}

export const useTasksStore = create<TasksState>()(
  persist(
    (set, get) => ({
      tasks: [],
      currentTask: null,
      taskTree: [],
      isLoading: false,
      error: null,

      fetchTasks: async (params?: TaskListParams) => {
        set({ isLoading: true, error: null })
        try {
          const response = await tasksApi.getTasks(params)
          set({ tasks: response.data || response, isLoading: false })
        } catch (error: any) {
          set({ 
            isLoading: false, 
            error: error.response?.data?.message || '获取任务列表失败' 
          })
        }
      },

      fetchTask: async (id: string) => {
        set({ isLoading: true, error: null })
        try {
          const response = await tasksApi.getTask(id)
          set({ currentTask: response.data || response, isLoading: false })
        } catch (error: any) {
          set({ 
            isLoading: false, 
            error: error.response?.data?.message || '获取任务详情失败' 
          })
        }
      },

      createTask: async (data: CreateTaskRequest) => {
        set({ isLoading: true, error: null })
        try {
          const response = await tasksApi.createTask(data)
          const newTask = response.data || response
          
          // 更新任务列表
          const { tasks } = get()
          set({ 
            tasks: [...tasks, newTask], 
            isLoading: false 
          })
          
          return newTask
        } catch (error: any) {
          set({ 
            isLoading: false, 
            error: error.response?.data?.message || '创建任务失败' 
          })
          throw error
        }
      },

      updateTask: async (id: string, data: UpdateTaskRequest) => {
        set({ isLoading: true, error: null })
        try {
          const response = await tasksApi.updateTask(id, data)
          const updatedTask = response.data || response
          
          // 更新任务列表
          const { tasks } = get()
          set({ 
            tasks: tasks.map(task => task.id === id ? updatedTask : task),
            currentTask: get().currentTask?.id === id ? updatedTask : get().currentTask,
            isLoading: false 
          })
        } catch (error: any) {
          set({ 
            isLoading: false, 
            error: error.response?.data?.message || '更新任务失败' 
          })
        }
      },

      deleteTask: async (id: string) => {
        set({ isLoading: true, error: null })
        try {
          await tasksApi.deleteTask(id)
          
          // 更新任务列表
          const { tasks } = get()
          set({ 
            tasks: tasks.filter(task => task.id !== id),
            currentTask: get().currentTask?.id === id ? null : get().currentTask,
            isLoading: false 
          })
        } catch (error: any) {
          set({ 
            isLoading: false, 
            error: error.response?.data?.message || '删除任务失败' 
          })
        }
      },

      fetchTaskTree: async (params?: { project_id?: string }) => {
        set({ isLoading: true, error: null })
        try {
          const response = await tasksApi.getTaskTree(params)
          set({ taskTree: response.data || response, isLoading: false })
        } catch (error: any) {
          set({ 
            isLoading: false, 
            error: error.response?.data?.message || '获取任务树失败' 
          })
        }
      },

      aiDecomposeTask: async (taskId: string) => {
        set({ isLoading: true, error: null })
        try {
          await tasksApi.aiDecomposeTask(taskId)
          
          // 刷新任务列表
          const { fetchTask } = get()
          await fetchTask(taskId)
          
          set({ isLoading: false })
        } catch (error: any) {
          set({ 
            isLoading: false, 
            error: error.response?.data?.message || 'AI任务分解失败' 
          })
        }
      },

      clearCurrentTask: () => {
        set({ currentTask: null })
      },

      clearError: () => {
        set({ error: null })
      }
    }),
    {
      name: 'tasks-storage',
      partialize: (state) => ({ 
        tasks: state.tasks,
        currentTask: state.currentTask,
        taskTree: state.taskTree
      })
    }
  )
)