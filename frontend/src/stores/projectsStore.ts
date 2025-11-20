import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { Project, CreateProjectRequest, UpdateProjectRequest, ProjectListParams } from '../services/projectsApi'
import { projectsApi } from '../services/projectsApi'

interface ProjectsState {
  projects: Project[]
  currentProject: Project | null
  isLoading: boolean
  error: string | null
  
  // Actions
  fetchProjects: (params?: ProjectListParams) => Promise<void>
  fetchProject: (id: string) => Promise<void>
  createProject: (data: CreateProjectRequest) => Promise<{ success: boolean; error?: string }>
  updateProject: (id: string, data: UpdateProjectRequest) => Promise<{ success: boolean; error?: string }>
  deleteProject: (id: string) => Promise<{ success: boolean; error?: string }>
  clearCurrentProject: () => void
  clearError: () => void
}

export const useProjectsStore = create<ProjectsState>()(
  devtools(
    (set, get) => ({
      projects: [],
      currentProject: null,
      isLoading: false,
      error: null,

      fetchProjects: async (params?: ProjectListParams) => {
        set({ isLoading: true, error: null })
        
        try {
          const data = await projectsApi.getProjects(params)
          set({ projects: data.items || data, isLoading: false })
        } catch (error: any) {
          set({ 
            error: error.response?.data?.detail || '获取项目列表失败',
            isLoading: false 
          })
        }
      },

      fetchProject: async (id: string) => {
        set({ isLoading: true, error: null })
        
        try {
          const project = await projectsApi.getProject(id)
          set({ currentProject: project, isLoading: false })
        } catch (error: any) {
          set({ 
            error: error.response?.data?.detail || '获取项目详情失败',
            isLoading: false 
          })
        }
      },

      createProject: async (data: CreateProjectRequest) => {
        set({ isLoading: true, error: null })
        
        try {
          const newProject = await projectsApi.createProject(data)
          
          // 更新项目列表
          const { projects } = get()
          set({ 
            projects: [newProject, ...projects],
            isLoading: false 
          })
          
          return { success: true }
        } catch (error: any) {
          const errorMessage = error.response?.data?.detail || '创建项目失败'
          set({ 
            error: errorMessage,
            isLoading: false 
          })
          
          return { success: false, error: errorMessage }
        }
      },

      updateProject: async (id: string, data: UpdateProjectRequest) => {
        set({ isLoading: true, error: null })
        
        try {
          const updatedProject = await projectsApi.updateProject(id, data)
          
          // 更新项目列表
          const { projects } = get()
          const updatedProjects = projects.map(project => 
            project.id === id ? updatedProject : project
          )
          
          set({ 
            projects: updatedProjects,
            currentProject: updatedProject,
            isLoading: false 
          })
          
          return { success: true }
        } catch (error: any) {
          const errorMessage = error.response?.data?.detail || '更新项目失败'
          set({ 
            error: errorMessage,
            isLoading: false 
          })
          
          return { success: false, error: errorMessage }
        }
      },

      deleteProject: async (id: string) => {
        set({ isLoading: true, error: null })
        
        try {
          await projectsApi.deleteProject(id)
          
          // 更新项目列表
          const { projects } = get()
          const updatedProjects = projects.filter(project => project.id !== id)
          
          set({ 
            projects: updatedProjects,
            currentProject: null,
            isLoading: false 
          })
          
          return { success: true }
        } catch (error: any) {
          const errorMessage = error.response?.data?.detail || '删除项目失败'
          set({ 
            error: errorMessage,
            isLoading: false 
          })
          
          return { success: false, error: errorMessage }
        }
      },

      clearCurrentProject: () => set({ currentProject: null }),
      clearError: () => set({ error: null }),
    }),
    {
      name: 'projects-store',
    }
  )
)