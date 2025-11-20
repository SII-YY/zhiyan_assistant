import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import apiClient from '../services/apiClient'

interface User {
  id: string
  email: string
  name: string
  preferences?: Record<string, any>
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  register: (email: string, name: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  updateProfile: (data: Partial<User>) => Promise<{ success: boolean; error?: string }>
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string }>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email: string, password: string) => {
        try {
          set({ isLoading: true })
          
          const formData = new FormData()
          formData.append('username', email)
          formData.append('password', password)
          
          const response = await apiClient.post('/auth/login', formData, {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          })
          
          const { access_token, user_id } = response.data
          
          // 获取用户信息
          const userResponse = await apiClient.get('/auth/me', {
            headers: {
              Authorization: `Bearer ${access_token}`,
            },
          })
          
          set({
            user: userResponse.data,
            token: access_token,
            isAuthenticated: true,
            isLoading: false,
          })
          
          // 设置API客户端的默认授权头
          apiClient.defaults.headers.common['Authorization'] = `Bearer ${access_token}`
          
          return { success: true }
        } catch (error: any) {
          set({ isLoading: false })
          return {
            success: false,
            error: error.response?.data?.detail || '登录失败，请检查您的凭据',
          }
        }
      },

      register: async (email: string, name: string, password: string) => {
        try {
          set({ isLoading: true })
          
          await apiClient.post('/auth/register', {
            email,
            name,
            password,
          })
          
          set({ isLoading: false })
          return { success: true }
        } catch (error: any) {
          set({ isLoading: false })
          return {
            success: false,
            error: error.response?.data?.detail || '注册失败，请稍后再试',
          }
        }
      },

      logout: () => {
        // 清除API客户端的授权头
        delete apiClient.defaults.headers.common['Authorization']
        
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        })
      },

      updateProfile: async (data: Partial<User>) => {
        try {
          set({ isLoading: true })
          
          const response = await apiClient.put('/auth/me', data)
          
          set({
            user: response.data,
            isLoading: false,
          })
          
          return { success: true }
        } catch (error: any) {
          set({ isLoading: false })
          return {
            success: false,
            error: error.response?.data?.detail || '更新个人信息失败',
          }
        }
      },

      changePassword: async (currentPassword: string, newPassword: string) => {
        try {
          set({ isLoading: true })
          
          await apiClient.post('/auth/change-password', {
            current_password: currentPassword,
            new_password: newPassword,
          })
          
          set({ isLoading: false })
          return { success: true }
        } catch (error: any) {
          set({ isLoading: false })
          return {
            success: false,
            error: error.response?.data?.detail || '修改密码失败',
          }
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.token) {
          // 恢复API客户端的授权头
          apiClient.defaults.headers.common['Authorization'] = `Bearer ${state.token}`
        }
      },
    }
  )
)