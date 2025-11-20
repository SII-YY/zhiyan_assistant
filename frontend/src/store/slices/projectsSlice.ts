import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { ApiService } from '../../services/api';

// 项目接口
export interface Project {
  id: string;
  name: string;
  description?: string;
  status: 'active' | 'completed' | 'archived' | 'on_hold';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  startDate: string;
  endDate?: string;
  dueDate?: string;
  progress: number; // 0-100
  tags: string[];
  members: ProjectMember[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  tasks?: Task[];
  documents?: Document[];
}

// 项目成员接口
export interface ProjectMember {
  id: string;
  userId: string;
  username: string;
  email: string;
  avatar?: string;
  role: 'owner' | 'admin' | 'member' | 'viewer';
  joinedAt: string;
}

// 任务接口
export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assigneeId?: string;
  assigneeName?: string;
  projectId: string;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

// 文档接口
export interface Document {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  uploadedBy: string;
  uploadedByName?: string;
  projectId: string;
  createdAt: string;
}

// 项目状态接口
export interface ProjectsState {
  projects: Project[];
  currentProject: Project | null;
  isLoading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  filters: {
    status?: string;
    priority?: string;
    search?: string;
    tags?: string[];
  };
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

// 初始状态
const initialState: ProjectsState = {
  projects: [],
  currentProject: null,
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  },
  filters: {},
  sortBy: 'createdAt',
  sortOrder: 'desc',
};

// 获取项目列表异步操作
export const fetchProjects = createAsyncThunk(
  'projects/fetchProjects',
  async (params: {
    page?: number;
    limit?: number;
    status?: string;
    priority?: string;
    search?: string;
    tags?: string[];
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.get<{
        data: Project[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
        };
      }>('/projects', { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取项目列表失败');
    }
  }
);

// 获取项目详情异步操作
export const fetchProjectById = createAsyncThunk(
  'projects/fetchProjectById',
  async (projectId: string, { rejectWithValue }) => {
    try {
      const response = await ApiService.get<Project>(`/projects/${projectId}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取项目详情失败');
    }
  }
);

// 创建项目异步操作
export const createProject = createAsyncThunk(
  'projects/createProject',
  async (projectData: {
    name: string;
    description?: string;
    status?: string;
    priority?: string;
    startDate?: string;
    endDate?: string;
    dueDate?: string;
    tags?: string[];
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.post<Project>('/projects', projectData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '创建项目失败');
    }
  }
);

// 更新项目异步操作
export const updateProject = createAsyncThunk(
  'projects/updateProject',
  async ({
    projectId,
    projectData,
  }: {
    projectId: string;
    projectData: Partial<Project>;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.put<Project>(`/projects/${projectId}`, projectData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '更新项目失败');
    }
  }
);

// 删除项目异步操作
export const deleteProject = createAsyncThunk(
  'projects/deleteProject',
  async (projectId: string, { rejectWithValue }) => {
    try {
      await ApiService.delete(`/projects/${projectId}`);
      return projectId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '删除项目失败');
    }
  }
);

// 添加项目成员异步操作
export const addProjectMember = createAsyncThunk(
  'projects/addProjectMember',
  async ({
    projectId,
    memberData,
  }: {
    projectId: string;
    memberData: {
      userId: string;
      role: string;
    };
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.post<ProjectMember>(`/projects/${projectId}/members`, memberData);
      return {
        projectId,
        member: response.data,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '添加项目成员失败');
    }
  }
);

// 更新项目成员角色异步操作
export const updateProjectMemberRole = createAsyncThunk(
  'projects/updateProjectMemberRole',
  async ({
    projectId,
    memberId,
    role,
  }: {
    projectId: string;
    memberId: string;
    role: string;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.put<ProjectMember>(`/projects/${projectId}/members/${memberId}`, { role });
      return {
        projectId,
        memberId,
        member: response.data,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '更新项目成员角色失败');
    }
  }
);

// 移除项目成员异步操作
export const removeProjectMember = createAsyncThunk(
  'projects/removeProjectMember',
  async ({
    projectId,
    memberId,
  }: {
    projectId: string;
    memberId: string;
  }, { rejectWithValue }) => {
    try {
      await ApiService.delete(`/projects/${projectId}/members/${memberId}`);
      return {
        projectId,
        memberId,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '移除项目成员失败');
    }
  }
);

// 更新项目进度异步操作
export const updateProjectProgress = createAsyncThunk(
  'projects/updateProjectProgress',
  async ({
    projectId,
    progress,
  }: {
    projectId: string;
    progress: number;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.put<Project>(`/projects/${projectId}/progress`, { progress });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '更新项目进度失败');
    }
  }
);

// 创建项目切片
const projectsSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {
    // 清除错误
    clearError: (state) => {
      state.error = null;
    },
    // 设置加载状态
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    // 设置当前项目
    setCurrentProject: (state, action: PayloadAction<Project | null>) => {
      state.currentProject = action.payload;
    },
    // 清除当前项目
    clearCurrentProject: (state) => {
      state.currentProject = null;
    },
    // 设置过滤器
    setFilters: (state, action: PayloadAction<Partial<ProjectsState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    // 清除过滤器
    clearFilters: (state) => {
      state.filters = {};
    },
    // 设置排序
    setSorting: (state, action: PayloadAction<{ sortBy: string; sortOrder: 'asc' | 'desc' }>) => {
      state.sortBy = action.payload.sortBy;
      state.sortOrder = action.payload.sortOrder;
    },
    // 设置分页
    setPagination: (state, action: PayloadAction<Partial<ProjectsState['pagination']>>) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },
  },
  extraReducers: (builder) => {
    // 获取项目列表
    builder
      .addCase(fetchProjects.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.isLoading = false;
        state.projects = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 获取项目详情
    builder
      .addCase(fetchProjectById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProjectById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentProject = action.payload;
      })
      .addCase(fetchProjectById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 创建项目
    builder
      .addCase(createProject.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createProject.fulfilled, (state, action) => {
        state.isLoading = false;
        state.projects.unshift(action.payload);
      })
      .addCase(createProject.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 更新项目
    builder
      .addCase(updateProject.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateProject.fulfilled, (state, action) => {
        state.isLoading = false;
        const updatedProject = action.payload;
        const index = state.projects.findIndex(p => p.id === updatedProject.id);
        if (index !== -1) {
          state.projects[index] = updatedProject;
        }
        if (state.currentProject && state.currentProject.id === updatedProject.id) {
          state.currentProject = updatedProject;
        }
      })
      .addCase(updateProject.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 删除项目
    builder
      .addCase(deleteProject.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteProject.fulfilled, (state, action) => {
        state.isLoading = false;
        state.projects = state.projects.filter(p => p.id !== action.payload);
        if (state.currentProject && state.currentProject.id === action.payload) {
          state.currentProject = null;
        }
      })
      .addCase(deleteProject.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 添加项目成员
    builder
      .addCase(addProjectMember.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(addProjectMember.fulfilled, (state, action) => {
        state.isLoading = false;
        const { projectId, member } = action.payload;
        const project = state.projects.find(p => p.id === projectId);
        if (project) {
          project.members.push(member);
        }
        if (state.currentProject && state.currentProject.id === projectId) {
          state.currentProject.members.push(member);
        }
      })
      .addCase(addProjectMember.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 更新项目成员角色
    builder
      .addCase(updateProjectMemberRole.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateProjectMemberRole.fulfilled, (state, action) => {
        state.isLoading = false;
        const { projectId, memberId, member } = action.payload;
        const updateMemberRole = (project: Project) => {
          const memberIndex = project.members.findIndex(m => m.id === memberId);
          if (memberIndex !== -1) {
            project.members[memberIndex] = member;
          }
        };
        const project = state.projects.find(p => p.id === projectId);
        if (project) {
          updateMemberRole(project);
        }
        if (state.currentProject && state.currentProject.id === projectId) {
          updateMemberRole(state.currentProject);
        }
      })
      .addCase(updateProjectMemberRole.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 移除项目成员
    builder
      .addCase(removeProjectMember.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(removeProjectMember.fulfilled, (state, action) => {
        state.isLoading = false;
        const { projectId, memberId } = action.payload;
        const removeMember = (project: Project) => {
          project.members = project.members.filter(m => m.id !== memberId);
        };
        const project = state.projects.find(p => p.id === projectId);
        if (project) {
          removeMember(project);
        }
        if (state.currentProject && state.currentProject.id === projectId) {
          removeMember(state.currentProject);
        }
      })
      .addCase(removeProjectMember.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 更新项目进度
    builder
      .addCase(updateProjectProgress.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateProjectProgress.fulfilled, (state, action) => {
        state.isLoading = false;
        const updatedProject = action.payload;
        const index = state.projects.findIndex(p => p.id === updatedProject.id);
        if (index !== -1) {
          state.projects[index].progress = updatedProject.progress;
        }
        if (state.currentProject && state.currentProject.id === updatedProject.id) {
          state.currentProject.progress = updatedProject.progress;
        }
      })
      .addCase(updateProjectProgress.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  clearError,
  setLoading,
  setCurrentProject,
  clearCurrentProject,
  setFilters,
  clearFilters,
  setSorting,
  setPagination,
} = projectsSlice.actions;

export default projectsSlice.reducer;