import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { ApiService } from '../../services/api';

// 任务接口
export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assigneeId?: string;
  assigneeName?: string;
  projectId?: string;
  projectName?: string;
  dueDate?: string;
  startDate?: string;
  completedAt?: string;
  estimatedHours?: number;
  actualHours?: number;
  tags: string[];
  attachments: TaskAttachment[];
  comments: TaskComment[];
  createdBy: string;
  createdByName?: string;
  createdAt: string;
  updatedAt: string;
}

// 任务附件接口
export interface TaskAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  uploadedBy: string;
  uploadedByName?: string;
  uploadedAt: string;
}

// 任务评论接口
export interface TaskComment {
  id: string;
  content: string;
  taskId: string;
  authorId: string;
  authorName?: string;
  authorAvatar?: string;
  createdAt: string;
  updatedAt: string;
}

// 任务状态接口
export interface TasksState {
  tasks: Task[];
  currentTask: Task | null;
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
    assigneeId?: string;
    projectId?: string;
    search?: string;
    tags?: string[];
    dueDateRange?: {
      start?: string;
      end?: string;
    };
  };
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  viewMode: 'list' | 'kanban' | 'calendar';
}

// 初始状态
const initialState: TasksState = {
  tasks: [],
  currentTask: null,
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
  filters: {},
  sortBy: 'createdAt',
  sortOrder: 'desc',
  viewMode: 'list',
};

// 获取任务列表异步操作
export const fetchTasks = createAsyncThunk(
  'tasks/fetchTasks',
  async (params: {
    page?: number;
    limit?: number;
    status?: string;
    priority?: string;
    assigneeId?: string;
    projectId?: string;
    search?: string;
    tags?: string[];
    dueDateRange?: {
      start?: string;
      end?: string;
    };
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.get<{
        data: Task[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
        };
      }>('/tasks', { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取任务列表失败');
    }
  }
);

// 获取任务详情异步操作
export const fetchTaskById = createAsyncThunk(
  'tasks/fetchTaskById',
  async (taskId: string, { rejectWithValue }) => {
    try {
      const response = await ApiService.get<Task>(`/tasks/${taskId}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取任务详情失败');
    }
  }
);

// 创建任务异步操作
export const createTask = createAsyncThunk(
  'tasks/createTask',
  async (taskData: {
    title: string;
    description?: string;
    status?: string;
    priority?: string;
    assigneeId?: string;
    projectId?: string;
    dueDate?: string;
    startDate?: string;
    estimatedHours?: number;
    tags?: string[];
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.post<Task>('/tasks', taskData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '创建任务失败');
    }
  }
);

// 更新任务异步操作
export const updateTask = createAsyncThunk(
  'tasks/updateTask',
  async ({
    taskId,
    taskData,
  }: {
    taskId: string;
    taskData: Partial<Task>;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.put<Task>(`/tasks/${taskId}`, taskData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '更新任务失败');
    }
  }
);

// 删除任务异步操作
export const deleteTask = createAsyncThunk(
  'tasks/deleteTask',
  async (taskId: string, { rejectWithValue }) => {
    try {
      await ApiService.delete(`/tasks/${taskId}`);
      return taskId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '删除任务失败');
    }
  }
);

// 更新任务状态异步操作
export const updateTaskStatus = createAsyncThunk(
  'tasks/updateTaskStatus',
  async ({
    taskId,
    status,
  }: {
    taskId: string;
    status: string;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.patch<Task>(`/tasks/${taskId}/status`, { status });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '更新任务状态失败');
    }
  }
);

// 分配任务异步操作
export const assignTask = createAsyncThunk(
  'tasks/assignTask',
  async ({
    taskId,
    assigneeId,
  }: {
    taskId: string;
    assigneeId: string;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.patch<Task>(`/tasks/${taskId}/assign`, { assigneeId });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '分配任务失败');
    }
  }
);

// 添加任务评论异步操作
export const addTaskComment = createAsyncThunk(
  'tasks/addTaskComment',
  async ({
    taskId,
    content,
  }: {
    taskId: string;
    content: string;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.post<TaskComment>(`/tasks/${taskId}/comments`, { content });
      return {
        taskId,
        comment: response.data,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '添加评论失败');
    }
  }
);

// 更新任务评论异步操作
export const updateTaskComment = createAsyncThunk(
  'tasks/updateTaskComment',
  async ({
    taskId,
    commentId,
    content,
  }: {
    taskId: string;
    commentId: string;
    content: string;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.put<TaskComment>(`/tasks/${taskId}/comments/${commentId}`, { content });
      return {
        taskId,
        commentId,
        comment: response.data,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '更新评论失败');
    }
  }
);

// 删除任务评论异步操作
export const deleteTaskComment = createAsyncThunk(
  'tasks/deleteTaskComment',
  async ({
    taskId,
    commentId,
  }: {
    taskId: string;
    commentId: string;
  }, { rejectWithValue }) => {
    try {
      await ApiService.delete(`/tasks/${taskId}/comments/${commentId}`);
      return {
        taskId,
        commentId,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '删除评论失败');
    }
  }
);

// 上传任务附件异步操作
export const uploadTaskAttachment = createAsyncThunk(
  'tasks/uploadTaskAttachment',
  async ({
    taskId,
    file,
  }: {
    taskId: string;
    file: File;
  }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await ApiService.post<TaskAttachment>(`/tasks/${taskId}/attachments`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return {
        taskId,
        attachment: response.data,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '上传附件失败');
    }
  }
);

// 删除任务附件异步操作
export const deleteTaskAttachment = createAsyncThunk(
  'tasks/deleteTaskAttachment',
  async ({
    taskId,
    attachmentId,
  }: {
    taskId: string;
    attachmentId: string;
  }, { rejectWithValue }) => {
    try {
      await ApiService.delete(`/tasks/${taskId}/attachments/${attachmentId}`);
      return {
        taskId,
        attachmentId,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '删除附件失败');
    }
  }
);

// 批量更新任务状态异步操作
export const batchUpdateTaskStatus = createAsyncThunk(
  'tasks/batchUpdateTaskStatus',
  async ({
    taskIds,
    status,
  }: {
    taskIds: string[];
    status: string;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.patch<{ updatedTasks: Task[] }>('/tasks/batch/status', { taskIds, status });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '批量更新任务状态失败');
    }
  }
);

// 批量分配任务异步操作
export const batchAssignTasks = createAsyncThunk(
  'tasks/batchAssignTasks',
  async ({
    taskIds,
    assigneeId,
  }: {
    taskIds: string[];
    assigneeId: string;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.patch<{ updatedTasks: Task[] }>('/tasks/batch/assign', { taskIds, assigneeId });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '批量分配任务失败');
    }
  }
);

// AI任务分解异步操作
export const aiDecomposeTask = createAsyncThunk(
  'tasks/aiDecomposeTask',
  async (taskId: string, { rejectWithValue }) => {
    try {
      const response = await ApiService.post<{ subtasks: Task[] }>(`/tasks/${taskId}/ai-decompose`);
      return {
        taskId,
        subtasks: response.data.subtasks,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'AI任务分解失败');
    }
  }
);

// 创建任务切片
const tasksSlice = createSlice({
  name: 'tasks',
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
    // 设置当前任务
    setCurrentTask: (state, action: PayloadAction<Task | null>) => {
      state.currentTask = action.payload;
    },
    // 清除当前任务
    clearCurrentTask: (state) => {
      state.currentTask = null;
    },
    // 设置过滤器
    setFilters: (state, action: PayloadAction<Partial<TasksState['filters']>>) => {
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
    setPagination: (state, action: PayloadAction<Partial<TasksState['pagination']>>) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },
    // 设置视图模式
    setViewMode: (state, action: PayloadAction<'list' | 'kanban' | 'calendar'>) => {
      state.viewMode = action.payload;
    },
  },
  extraReducers: (builder) => {
    // 获取任务列表
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tasks = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 获取任务详情
    builder
      .addCase(fetchTaskById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTaskById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentTask = action.payload;
      })
      .addCase(fetchTaskById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 创建任务
    builder
      .addCase(createTask.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tasks.unshift(action.payload);
      })
      .addCase(createTask.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 更新任务
    builder
      .addCase(updateTask.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        state.isLoading = false;
        const updatedTask = action.payload;
        const index = state.tasks.findIndex(t => t.id === updatedTask.id);
        if (index !== -1) {
          state.tasks[index] = updatedTask;
        }
        if (state.currentTask && state.currentTask.id === updatedTask.id) {
          state.currentTask = updatedTask;
        }
      })
      .addCase(updateTask.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 删除任务
    builder
      .addCase(deleteTask.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tasks = state.tasks.filter(t => t.id !== action.payload);
        if (state.currentTask && state.currentTask.id === action.payload) {
          state.currentTask = null;
        }
      })
      .addCase(deleteTask.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 更新任务状态
    builder
      .addCase(updateTaskStatus.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateTaskStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        const updatedTask = action.payload;
        const index = state.tasks.findIndex(t => t.id === updatedTask.id);
        if (index !== -1) {
          state.tasks[index] = updatedTask;
        }
        if (state.currentTask && state.currentTask.id === updatedTask.id) {
          state.currentTask = updatedTask;
        }
      })
      .addCase(updateTaskStatus.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 分配任务
    builder
      .addCase(assignTask.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(assignTask.fulfilled, (state, action) => {
        state.isLoading = false;
        const updatedTask = action.payload;
        const index = state.tasks.findIndex(t => t.id === updatedTask.id);
        if (index !== -1) {
          state.tasks[index] = updatedTask;
        }
        if (state.currentTask && state.currentTask.id === updatedTask.id) {
          state.currentTask = updatedTask;
        }
      })
      .addCase(assignTask.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 添加任务评论
    builder
      .addCase(addTaskComment.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(addTaskComment.fulfilled, (state, action) => {
        state.isLoading = false;
        const { taskId, comment } = action.payload;
        const task = state.tasks.find(t => t.id === taskId);
        if (task) {
          task.comments.push(comment);
        }
        if (state.currentTask && state.currentTask.id === taskId) {
          state.currentTask.comments.push(comment);
        }
      })
      .addCase(addTaskComment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 更新任务评论
    builder
      .addCase(updateTaskComment.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateTaskComment.fulfilled, (state, action) => {
        state.isLoading = false;
        const { taskId, commentId, comment } = action.payload;
        const updateComment = (task: Task) => {
          const commentIndex = task.comments.findIndex(c => c.id === commentId);
          if (commentIndex !== -1) {
            task.comments[commentIndex] = comment;
          }
        };
        const task = state.tasks.find(t => t.id === taskId);
        if (task) {
          updateComment(task);
        }
        if (state.currentTask && state.currentTask.id === taskId) {
          updateComment(state.currentTask);
        }
      })
      .addCase(updateTaskComment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 删除任务评论
    builder
      .addCase(deleteTaskComment.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteTaskComment.fulfilled, (state, action) => {
        state.isLoading = false;
        const { taskId, commentId } = action.payload;
        const removeComment = (task: Task) => {
          task.comments = task.comments.filter(c => c.id !== commentId);
        };
        const task = state.tasks.find(t => t.id === taskId);
        if (task) {
          removeComment(task);
        }
        if (state.currentTask && state.currentTask.id === taskId) {
          removeComment(state.currentTask);
        }
      })
      .addCase(deleteTaskComment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 上传任务附件
    builder
      .addCase(uploadTaskAttachment.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(uploadTaskAttachment.fulfilled, (state, action) => {
        state.isLoading = false;
        const { taskId, attachment } = action.payload;
        const task = state.tasks.find(t => t.id === taskId);
        if (task) {
          task.attachments.push(attachment);
        }
        if (state.currentTask && state.currentTask.id === taskId) {
          state.currentTask.attachments.push(attachment);
        }
      })
      .addCase(uploadTaskAttachment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 删除任务附件
    builder
      .addCase(deleteTaskAttachment.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteTaskAttachment.fulfilled, (state, action) => {
        state.isLoading = false;
        const { taskId, attachmentId } = action.payload;
        const removeAttachment = (task: Task) => {
          task.attachments = task.attachments.filter(a => a.id !== attachmentId);
        };
        const task = state.tasks.find(t => t.id === taskId);
        if (task) {
          removeAttachment(task);
        }
        if (state.currentTask && state.currentTask.id === taskId) {
          removeAttachment(state.currentTask);
        }
      })
      .addCase(deleteTaskAttachment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 批量更新任务状态
    builder
      .addCase(batchUpdateTaskStatus.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(batchUpdateTaskStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        const { updatedTasks } = action.payload;
        updatedTasks.forEach(updatedTask => {
          const index = state.tasks.findIndex(t => t.id === updatedTask.id);
          if (index !== -1) {
            state.tasks[index] = updatedTask;
          }
        });
      })
      .addCase(batchUpdateTaskStatus.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 批量分配任务
    builder
      .addCase(batchAssignTasks.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(batchAssignTasks.fulfilled, (state, action) => {
        state.isLoading = false;
        const { updatedTasks } = action.payload;
        updatedTasks.forEach(updatedTask => {
          const index = state.tasks.findIndex(t => t.id === updatedTask.id);
          if (index !== -1) {
            state.tasks[index] = updatedTask;
          }
        });
      })
      .addCase(batchAssignTasks.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // AI任务分解
    builder
      .addCase(aiDecomposeTask.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(aiDecomposeTask.fulfilled, (state) => {
        state.isLoading = false;
        // 在这里可以处理分解后的子任务，例如添加到任务列表中
        // 暂时只显示成功消息
      })
      .addCase(aiDecomposeTask.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  clearError,
  setLoading,
  setCurrentTask,
  clearCurrentTask,
  setFilters,
  clearFilters,
  setSorting,
  setPagination,
  setViewMode,
} = tasksSlice.actions;

export default tasksSlice.reducer;