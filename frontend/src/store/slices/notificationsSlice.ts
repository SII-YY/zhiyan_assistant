import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { ApiService } from '../../services/api';

// 通知类型
export type NotificationType = 'info' | 'success' | 'warning' | 'error' | 'task' | 'project' | 'document' | 'calendar' | 'system';

// 通知优先级
export type NotificationPriority = 'low' | 'normal' | 'high' | 'urgent';

// 通知状态
export type NotificationStatus = 'unread' | 'read' | 'archived';

// 通知接口
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  priority: NotificationPriority;
  status: NotificationStatus;
  senderId?: string;
  senderName?: string;
  senderAvatar?: string;
  recipientId: string;
  actionUrl?: string;
  actionText?: string;
  metadata?: Record<string, any>;
  createdAt: string;
  readAt?: string;
  expiresAt?: string;
}

// 通知设置接口
export interface NotificationSettings {
  id: string;
  userId: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  inAppNotifications: boolean;
  taskNotifications: boolean;
  projectNotifications: boolean;
  documentNotifications: boolean;
  calendarNotifications: boolean;
  systemNotifications: boolean;
  dailyDigest: boolean;
  weeklyDigest: boolean;
  quietHours: {
    enabled: boolean;
    start: string;
    end: string;
    timezone: string;
  };
  createdAt: string;
  updatedAt: string;
}

// 通知状态接口
export interface NotificationsState {
  isLoading: boolean;
  error: string | null;
  notifications: Notification[];
  unreadCount: number;
  settings: NotificationSettings | null;
  filters: {
    type?: NotificationType;
    status?: NotificationStatus;
    priority?: NotificationPriority;
    dateRange?: {
      start: string;
      end: string;
    };
  };
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
}

// 初始状态
const initialState: NotificationsState = {
  isLoading: false,
  error: null,
  notifications: [],
  unreadCount: 0,
  settings: null,
  filters: {},
  pagination: {
    page: 1,
    pageSize: 20,
    total: 0,
  },
};

// 获取通知列表异步操作
export const fetchNotifications = createAsyncThunk(
  'notifications/fetchNotifications',
  async (params?: {
    page?: number;
    pageSize?: number;
    type?: NotificationType;
    status?: NotificationStatus;
    priority?: NotificationPriority;
    startDate?: string;
    endDate?: string;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.get<{
        data: Notification[];
        pagination: {
          page: number;
          pageSize: number;
          total: number;
        };
        unreadCount: number;
      }>('/notifications', { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取通知列表失败');
    }
  }
);

// 获取未读通知数量异步操作
export const fetchUnreadCount = createAsyncThunk(
  'notifications/fetchUnreadCount',
  async (_, { rejectWithValue }) => {
    try {
      const response = await ApiService.get<{ count: number }>('/notifications/unread-count');
      return response.data.count;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取未读通知数量失败');
    }
  }
);

// 获取通知详情异步操作
export const fetchNotificationById = createAsyncThunk(
  'notifications/fetchNotificationById',
  async (notificationId: string, { rejectWithValue }) => {
    try {
      const response = await ApiService.get<Notification>(`/notifications/${notificationId}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取通知详情失败');
    }
  }
);

// 标记通知为已读异步操作
export const markNotificationAsRead = createAsyncThunk(
  'notifications/markNotificationAsRead',
  async (notificationId: string, { rejectWithValue }) => {
    try {
      await ApiService.patch(`/notifications/${notificationId}/read`);
      return notificationId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '标记通知为已读失败');
    }
  }
);

// 批量标记通知为已读异步操作
export const markMultipleNotificationsAsRead = createAsyncThunk(
  'notifications/markMultipleNotificationsAsRead',
  async (notificationIds: string[], { rejectWithValue }) => {
    try {
      await ApiService.post('/notifications/mark-read', { notificationIds });
      return notificationIds;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '批量标记通知为已读失败');
    }
  }
);

// 标记所有通知为已读异步操作
export const markAllNotificationsAsRead = createAsyncThunk(
  'notifications/markAllNotificationsAsRead',
  async (_, { rejectWithValue }) => {
    try {
      await ApiService.post('/notifications/mark-all-read');
      return true;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '标记所有通知为已读失败');
    }
  }
);

// 归档通知异步操作
export const archiveNotification = createAsyncThunk(
  'notifications/archiveNotification',
  async (notificationId: string, { rejectWithValue }) => {
    try {
      await ApiService.patch(`/notifications/${notificationId}/archive`);
      return notificationId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '归档通知失败');
    }
  }
);

// 批量归档通知异步操作
export const archiveMultipleNotifications = createAsyncThunk(
  'notifications/archiveMultipleNotifications',
  async (notificationIds: string[], { rejectWithValue }) => {
    try {
      await ApiService.post('/notifications/archive', { notificationIds });
      return notificationIds;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '批量归档通知失败');
    }
  }
);

// 删除通知异步操作
export const deleteNotification = createAsyncThunk(
  'notifications/deleteNotification',
  async (notificationId: string, { rejectWithValue }) => {
    try {
      await ApiService.delete(`/notifications/${notificationId}`);
      return notificationId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '删除通知失败');
    }
  }
);

// 批量删除通知异步操作
export const deleteMultipleNotifications = createAsyncThunk(
  'notifications/deleteMultipleNotifications',
  async (notificationIds: string[], { rejectWithValue }) => {
    try {
      await ApiService.post('/notifications/delete', { notificationIds });
      return notificationIds;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '批量删除通知失败');
    }
  }
);

// 获取通知设置异步操作
export const fetchNotificationSettings = createAsyncThunk(
  'notifications/fetchNotificationSettings',
  async (_, { rejectWithValue }) => {
    try {
      const response = await ApiService.get<NotificationSettings>('/notifications/settings');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取通知设置失败');
    }
  }
);

// 更新通知设置异步操作
export const updateNotificationSettings = createAsyncThunk(
  'notifications/updateNotificationSettings',
  async (settings: Partial<NotificationSettings>, { rejectWithValue }) => {
    try {
      const response = await ApiService.put<NotificationSettings>('/notifications/settings', settings);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '更新通知设置失败');
    }
  }
);

// 创建通知异步操作（系统内部使用）
export const createNotification = createAsyncThunk(
  'notifications/createNotification',
  async (notification: {
    title: string;
    message: string;
    type: NotificationType;
    priority?: NotificationPriority;
    recipientId: string;
    senderId?: string;
    actionUrl?: string;
    actionText?: string;
    metadata?: Record<string, any>;
    expiresAt?: string;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.post<Notification>('/notifications', notification);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '创建通知失败');
    }
  }
);

// 发送测试通知异步操作
export const sendTestNotification = createAsyncThunk(
  'notifications/sendTestNotification',
  async (params: {
    type: NotificationType;
    title: string;
    message: string;
  }, { rejectWithValue }) => {
    try {
      await ApiService.post('/notifications/test', params);
      return true;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '发送测试通知失败');
    }
  }
);

// 创建通知切片
const notificationsSlice = createSlice({
  name: 'notifications',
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
    // 添加新通知（用于WebSocket推送）
    addNotification: (state, action: PayloadAction<Notification>) => {
      state.notifications.unshift(action.payload);
      if (action.payload.status === 'unread') {
        state.unreadCount += 1;
      }
    },
    // 更新通知
    updateNotification: (state, action: PayloadAction<{ id: string; updates: Partial<Notification> }>) => {
      const { id, updates } = action.payload;
      const index = state.notifications.findIndex(n => n.id === id);
      if (index !== -1) {
        const oldStatus = state.notifications[index].status;
        state.notifications[index] = { ...state.notifications[index], ...updates };
        
        // 更新未读计数
        if (oldStatus === 'unread' && updates.status !== 'unread') {
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        } else if (oldStatus !== 'unread' && updates.status === 'unread') {
          state.unreadCount += 1;
        }
      }
    },
    // 设置过滤器
    setFilters: (state, action: PayloadAction<Partial<NotificationsState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    // 清除过滤器
    clearFilters: (state) => {
      state.filters = {};
    },
    // 设置分页
    setPagination: (state, action: PayloadAction<Partial<NotificationsState['pagination']>>) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },
    // 重置分页
    resetPagination: (state) => {
      state.pagination = {
        page: 1,
        pageSize: 20,
        total: 0,
      };
    },
  },
  extraReducers: (builder) => {
    // 获取通知列表
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.isLoading = false;
        state.notifications = action.payload.data.data;
        state.pagination = action.payload.data.pagination;
        state.unreadCount = action.payload.data.unreadCount;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 获取未读通知数量
    builder
      .addCase(fetchUnreadCount.pending, (state) => {
        state.error = null;
      })
      .addCase(fetchUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload;
      })
      .addCase(fetchUnreadCount.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // 获取通知详情
    builder
      .addCase(fetchNotificationById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchNotificationById.fulfilled, (state, action) => {
        state.isLoading = false;
        const notification = action.payload.data;
        const index = state.notifications.findIndex(n => n.id === notification.id);
        if (index !== -1) {
          state.notifications[index] = notification;
        } else {
          state.notifications.unshift(notification);
        }
      })
      .addCase(fetchNotificationById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 标记通知为已读
    builder
      .addCase(markNotificationAsRead.pending, (state) => {
        state.error = null;
      })
      .addCase(markNotificationAsRead.fulfilled, (state, action) => {
        const notificationId = action.payload;
        const notification = state.notifications.find(n => n.id === notificationId);
        if (notification && notification.status === 'unread') {
          notification.status = 'read';
          notification.readAt = new Date().toISOString();
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      })
      .addCase(markNotificationAsRead.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // 批量标记通知为已读
    builder
      .addCase(markMultipleNotificationsAsRead.pending, (state) => {
        state.error = null;
      })
      .addCase(markMultipleNotificationsAsRead.fulfilled, (state, action) => {
        const notificationIds = action.payload;
        const readAt = new Date().toISOString();
        let readCount = 0;
        
        notificationIds.forEach(id => {
          const notification = state.notifications.find(n => n.id === id);
          if (notification && notification.status === 'unread') {
            notification.status = 'read';
            notification.readAt = readAt;
            readCount++;
          }
        });
        
        state.unreadCount = Math.max(0, state.unreadCount - readCount);
      })
      .addCase(markMultipleNotificationsAsRead.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // 标记所有通知为已读
    builder
      .addCase(markAllNotificationsAsRead.pending, (state) => {
        state.error = null;
      })
      .addCase(markAllNotificationsAsRead.fulfilled, (state) => {
        const readAt = new Date().toISOString();
        state.notifications.forEach(notification => {
          if (notification.status === 'unread') {
            notification.status = 'read';
            notification.readAt = readAt;
          }
        });
        state.unreadCount = 0;
      })
      .addCase(markAllNotificationsAsRead.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // 归档通知
    builder
      .addCase(archiveNotification.pending, (state) => {
        state.error = null;
      })
      .addCase(archiveNotification.fulfilled, (state, action) => {
        const notificationId = action.payload;
        const notification = state.notifications.find(n => n.id === notificationId);
        if (notification) {
          notification.status = 'archived';
          if (notification.status === 'unread') {
            state.unreadCount = Math.max(0, state.unreadCount - 1);
          }
        }
      })
      .addCase(archiveNotification.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // 批量归档通知
    builder
      .addCase(archiveMultipleNotifications.pending, (state) => {
        state.error = null;
      })
      .addCase(archiveMultipleNotifications.fulfilled, (state, action) => {
        const notificationIds = action.payload;
        let archivedUnreadCount = 0;
        
        notificationIds.forEach(id => {
          const notification = state.notifications.find(n => n.id === id);
          if (notification) {
            if (notification.status === 'unread') {
              archivedUnreadCount++;
            }
            notification.status = 'archived';
          }
        });
        
        state.unreadCount = Math.max(0, state.unreadCount - archivedUnreadCount);
      })
      .addCase(archiveMultipleNotifications.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // 删除通知
    builder
      .addCase(deleteNotification.pending, (state) => {
        state.error = null;
      })
      .addCase(deleteNotification.fulfilled, (state, action) => {
        const notificationId = action.payload;
        const index = state.notifications.findIndex(n => n.id === notificationId);
        if (index !== -1) {
          const notification = state.notifications[index];
          if (notification.status === 'unread') {
            state.unreadCount = Math.max(0, state.unreadCount - 1);
          }
          state.notifications.splice(index, 1);
        }
      })
      .addCase(deleteNotification.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // 批量删除通知
    builder
      .addCase(deleteMultipleNotifications.pending, (state) => {
        state.error = null;
      })
      .addCase(deleteMultipleNotifications.fulfilled, (state, action) => {
        const notificationIds = action.payload;
        let deletedUnreadCount = 0;
        
        notificationIds.forEach(id => {
          const index = state.notifications.findIndex(n => n.id === id);
          if (index !== -1) {
            const notification = state.notifications[index];
            if (notification.status === 'unread') {
              deletedUnreadCount++;
            }
            state.notifications.splice(index, 1);
          }
        });
        
        state.unreadCount = Math.max(0, state.unreadCount - deletedUnreadCount);
      })
      .addCase(deleteMultipleNotifications.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // 获取通知设置
    builder
      .addCase(fetchNotificationSettings.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchNotificationSettings.fulfilled, (state, action) => {
        state.isLoading = false;
        state.settings = action.payload.data;
      })
      .addCase(fetchNotificationSettings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 更新通知设置
    builder
      .addCase(updateNotificationSettings.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateNotificationSettings.fulfilled, (state, action) => {
        state.isLoading = false;
        state.settings = action.payload.data;
      })
      .addCase(updateNotificationSettings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 创建通知
    builder
      .addCase(createNotification.pending, (state) => {
        state.error = null;
      })
      .addCase(createNotification.fulfilled, (state, action) => {
        const notification = action.payload.data;
        state.notifications.unshift(notification);
        if (notification.status === 'unread') {
          state.unreadCount += 1;
        }
      })
      .addCase(createNotification.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // 发送测试通知
    builder
      .addCase(sendTestNotification.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(sendTestNotification.fulfilled, (state) => {
        state.isLoading = false;
        // 测试通知成功，不需要更新状态
      })
      .addCase(sendTestNotification.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  clearError,
  setLoading,
  addNotification,
  updateNotification,
  setFilters,
  clearFilters,
  setPagination,
  resetPagination,
} = notificationsSlice.actions;

export default notificationsSlice.reducer;