import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { ApiService } from '../../services/api';

// 分析数据时间范围类型
export type AnalyticsTimeRange = 'today' | 'week' | 'month' | 'quarter' | 'year' | 'custom' | 'last-30-days';

// 分析图表类型
export type AnalyticsChartType = 'line' | 'bar' | 'pie' | 'area' | 'scatter' | 'table';

// 分析数据点接口
export interface AnalyticsDataPoint {
  label: string;
  value: number;
  timestamp?: string;
  metadata?: Record<string, any>;
}

// 分析图表数据接口
export interface AnalyticsChartData {
  id: string;
  title: string;
  type: AnalyticsChartType;
  data: AnalyticsDataPoint[];
  xAxisLabel?: string;
  yAxisLabel?: string;
  timeRange: AnalyticsTimeRange;
  lastUpdated: string;
  filters?: Record<string, any>;
}

// 项目统计接口
export interface ProjectStats {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  overdueProjects: number;
  projectsByStatus: AnalyticsDataPoint[];
  projectsByPriority: AnalyticsDataPoint[];
  projectsByProgress: AnalyticsDataPoint[];
  projectCompletionRate: number;
  averageProjectDuration: number;
}

// 任务统计接口
export interface TaskStats {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
  tasksByStatus: AnalyticsDataPoint[];
  tasksByPriority: AnalyticsDataPoint[];
  tasksByAssignee: AnalyticsDataPoint[];
  taskCompletionRate: number;
  averageTaskCompletionTime: number;
}

// 用户活动统计接口
export interface UserActivityStats {
  activeUsers: number;
  totalUsers: number;
  newUsers: number;
  userActivityByDay: AnalyticsDataPoint[];
  topActiveUsers: AnalyticsDataPoint[];
  userLoginFrequency: AnalyticsDataPoint[];
}

// 文档统计接口
export interface DocumentStats {
  totalDocuments: number;
  totalSize: number;
  documentsByType: AnalyticsDataPoint[];
  documentsBySize: AnalyticsDataPoint[];
  recentlyAccessed: AnalyticsDataPoint[];
  mostDownloaded: AnalyticsDataPoint[];
}

// 时间跟踪统计接口
export interface TimeTrackingStats {
  totalHoursTracked: number;
  hoursByProject: AnalyticsDataPoint[];
  hoursByUser: AnalyticsDataPoint[];
  hoursByDay: AnalyticsDataPoint[];
  averageHoursPerTask: number;
}

// 分析仪表板接口
export interface AnalyticsDashboard {
  id: string;
  name: string;
  description?: string;
  widgets: AnalyticsWidget[];
  layout: DashboardLayout;
  isDefault: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  data?: any; // 添加可选的data属性以兼容API响应
}

// 分析小部件接口
export interface AnalyticsWidget {
  id: string;
  type: 'chart' | 'metric' | 'table' | 'list';
  title: string;
  dataSource: string;
  config: WidgetConfig;
  position: WidgetPosition;
  size: WidgetSize;
}

// 小部件配置接口
export interface WidgetConfig {
  chartType?: AnalyticsChartType;
  timeRange?: AnalyticsTimeRange;
  filters?: Record<string, any>;
  showLegend?: boolean;
  showGrid?: boolean;
  colors?: string[];
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// 小部件位置接口
export interface WidgetPosition {
  x: number;
  y: number;
}

// 小部件尺寸接口
export interface WidgetSize {
  width: number;
  height: number;
}

// 仪表板布局接口
export interface DashboardLayout {
  columns: number;
  rowHeight: number;
  margin: [number, number];
  containerPadding: [number, number];
}

// 分析状态接口
export interface AnalyticsState {
  isLoading: boolean;
  timeRange: AnalyticsTimeRange;
  customDateRange?: {
    start: string;
    end: string;
  };
  dashboards: AnalyticsDashboard[];
  currentDashboard: AnalyticsDashboard | null;
  charts: AnalyticsChartData[];
  projectStats: ProjectStats | null;
  taskStats: TaskStats | null;
  userActivityStats: UserActivityStats | null;
  documentStats: DocumentStats | null;
  timeTrackingStats: TimeTrackingStats | null;
  filters: Record<string, any>;
  // 新增字段
  dashboardStats: any | null;
  projectProgress: any[] | null;
  taskCompletionByMonth: any[] | null;
  taskStatusDistribution: any[] | null;
  projectTypeDistribution: any[] | null;
  fileTypeDistribution: any[] | null;
  userActivitySummary: any[] | null;
  loading: {
    dashboard: boolean;
    projectProgress: boolean;
    taskCompletion: boolean;
    taskStatus: boolean;
    projectType: boolean;
    fileType: boolean;
    userActivity: boolean;
  };
  error: {
    dashboard: string | null;
    projectProgress: string | null;
    taskCompletion: string | null;
    taskStatus: string | null;
    projectType: string | null;
    fileType: string | null;
    userActivity: string | null;
  };
}

// 初始状态
const initialState: AnalyticsState = {
  isLoading: false,
  timeRange: 'last-30-days',
  dashboards: [],
  currentDashboard: null,
  charts: [],
  projectStats: null,
  taskStats: null,
  userActivityStats: null,
  documentStats: null,
  timeTrackingStats: null,
  filters: {},
  // 新增字段初始值
  dashboardStats: null,
  projectProgress: null,
  taskCompletionByMonth: null,
  taskStatusDistribution: null,
  projectTypeDistribution: null,
  fileTypeDistribution: null,
  userActivitySummary: null,
  loading: {
    dashboard: false,
    projectProgress: false,
    taskCompletion: false,
    taskStatus: false,
    projectType: false,
    fileType: false,
    userActivity: false,
  },
  error: {
    dashboard: null,
    projectProgress: null,
    taskCompletion: null,
    taskStatus: null,
    projectType: null,
    fileType: null,
    userActivity: null,
  },
};

// 获取项目统计异步操作
export const fetchProjectStats = createAsyncThunk(
  'analytics/fetchProjectStats',
  async (params: {
    timeRange?: AnalyticsTimeRange;
    startDate?: string;
    endDate?: string;
    filters?: Record<string, any>;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.get<ProjectStats>('/analytics/projects', { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取项目统计失败');
    }
  }
);

// 获取任务统计异步操作
export const fetchTaskStats = createAsyncThunk(
  'analytics/fetchTaskStats',
  async (params: {
    timeRange?: AnalyticsTimeRange;
    startDate?: string;
    endDate?: string;
    filters?: Record<string, any>;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.get<TaskStats>('/analytics/tasks', { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取任务统计失败');
    }
  }
);

// 获取用户活动统计异步操作
export const fetchUserActivityStats = createAsyncThunk(
  'analytics/fetchUserActivityStats',
  async (params: {
    timeRange?: AnalyticsTimeRange;
    startDate?: string;
    endDate?: string;
    filters?: Record<string, any>;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.get<UserActivityStats>('/analytics/user-activity', { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取用户活动统计失败');
    }
  }
);

// 获取文档统计异步操作
export const fetchDocumentStats = createAsyncThunk(
  'analytics/fetchDocumentStats',
  async (params: {
    timeRange?: AnalyticsTimeRange;
    startDate?: string;
    endDate?: string;
    filters?: Record<string, any>;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.get<DocumentStats>('/analytics/documents', { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取文档统计失败');
    }
  }
);

// 获取时间跟踪统计异步操作
export const fetchTimeTrackingStats = createAsyncThunk(
  'analytics/fetchTimeTrackingStats',
  async (params: {
    timeRange?: AnalyticsTimeRange;
    startDate?: string;
    endDate?: string;
    filters?: Record<string, any>;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.get<TimeTrackingStats>('/analytics/time-tracking', { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取时间跟踪统计失败');
    }
  }
);

// 获取图表数据异步操作
export const fetchChartData = createAsyncThunk(
  'analytics/fetchChartData',
  async (params: {
    chartId: string;
    timeRange?: AnalyticsTimeRange;
    startDate?: string;
    endDate?: string;
    filters?: Record<string, any>;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.get<AnalyticsChartData>(`/analytics/charts/${params.chartId}`, { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取图表数据失败');
    }
  }
);

// 获取仪表板列表异步操作
export const fetchDashboards = createAsyncThunk(
  'analytics/fetchDashboards',
  async (_, { rejectWithValue }) => {
    try {
      const response = await ApiService.get<AnalyticsDashboard[]>('/analytics/dashboards');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取仪表板列表失败');
    }
  }
);

// 获取仪表板详情异步操作
export const fetchDashboardById = createAsyncThunk(
  'analytics/fetchDashboardById',
  async (dashboardId: string, { rejectWithValue }) => {
    try {
      const response = await ApiService.get<AnalyticsDashboard>(`/analytics/dashboards/${dashboardId}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取仪表板详情失败');
    }
  }
);

// 创建仪表板异步操作
export const createDashboard = createAsyncThunk(
  'analytics/createDashboard',
  async (dashboardData: {
    name: string;
    description?: string;
    widgets: AnalyticsWidget[];
    layout: DashboardLayout;
    isDefault?: boolean;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.post<AnalyticsDashboard>('/analytics/dashboards', dashboardData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '创建仪表板失败');
    }
  }
);

// 更新仪表板异步操作
export const updateDashboard = createAsyncThunk(
  'analytics/updateDashboard',
  async ({
    dashboardId,
    dashboardData,
  }: {
    dashboardId: string;
    dashboardData: Partial<AnalyticsDashboard>;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.put<AnalyticsDashboard>(`/analytics/dashboards/${dashboardId}`, dashboardData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '更新仪表板失败');
    }
  }
);

// 删除仪表板异步操作
export const deleteDashboard = createAsyncThunk(
  'analytics/deleteDashboard',
  async (dashboardId: string, { rejectWithValue }) => {
    try {
      await ApiService.delete(`/analytics/dashboards/${dashboardId}`);
      return dashboardId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '删除仪表板失败');
    }
  }
);

// 导出分析数据异步操作
export const exportAnalyticsData = createAsyncThunk(
  'analytics/exportAnalyticsData',
  async (params: {
    type: 'projects' | 'tasks' | 'user-activity' | 'documents' | 'time-tracking';
    format: 'csv' | 'xlsx' | 'pdf';
    timeRange?: AnalyticsTimeRange;
    startDate?: string;
    endDate?: string;
    filters?: Record<string, any>;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.post<Blob>('/analytics/export', params, {
        responseType: 'blob',
      });
      return {
        type: params.type,
        format: params.format,
        data: response.data,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '导出分析数据失败');
    }
  }
);

// 获取仪表板统计数据
export const fetchDashboardStats = createAsyncThunk(
  'analytics/fetchDashboardStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await ApiService.get('/analytics/dashboard/stats');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取仪表板统计数据失败');
    }
  }
);

// 获取项目进度数据
export const fetchProjectProgress = createAsyncThunk(
  'analytics/fetchProjectProgress',
  async (params: { userId?: string }, { rejectWithValue }) => {
    try {
      const response = await ApiService.get('/analytics/project-progress', { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取项目进度数据失败');
    }
  }
);

// 获取任务按月完成情况
export const fetchTaskCompletionByMonth = createAsyncThunk(
  'analytics/fetchTaskCompletionByMonth',
  async (params: { months: number; userId?: string }, { rejectWithValue }) => {
    try {
      const response = await ApiService.get('/analytics/task-completion-by-month', { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取任务完成趋势数据失败');
    }
  }
);

// 获取任务状态分布
export const fetchTaskStatusDistribution = createAsyncThunk(
  'analytics/fetchTaskStatusDistribution',
  async (params: { userId?: string }, { rejectWithValue }) => {
    try {
      const response = await ApiService.get('/analytics/task-status-distribution', { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取任务状态分布数据失败');
    }
  }
);

// 获取项目类型分布
export const fetchProjectTypeDistribution = createAsyncThunk(
  'analytics/fetchProjectTypeDistribution',
  async (params: { userId?: string }, { rejectWithValue }) => {
    try {
      const response = await ApiService.get('/analytics/project-type-distribution', { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取项目类型分布数据失败');
    }
  }
);

// 获取文件类型分布
export const fetchFileTypeDistribution = createAsyncThunk(
  'analytics/fetchFileTypeDistribution',
  async (params: { userId?: string }, { rejectWithValue }) => {
    try {
      const response = await ApiService.get('/analytics/file-type-distribution', { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取文件类型分布数据失败');
    }
  }
);

// 获取用户活动摘要
export const fetchUserActivitySummary = createAsyncThunk(
  'analytics/fetchUserActivitySummary',
  async (days: number, { rejectWithValue }) => {
    try {
      const response = await ApiService.get('/analytics/user-activity-summary', { params: { days } });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取用户活动摘要数据失败');
    }
  }
);

// 创建分析切片
const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {
    // 清除错误
    clearError: (state, action) => {
      const errorType = action.payload;
      if (errorType && state.error[errorType as keyof typeof state.error] !== undefined) {
        state.error[errorType as keyof typeof state.error] = null;
      } else {
        state.error = {
          dashboard: null,
          projectProgress: null,
          taskCompletion: null,
          taskStatus: null,
          projectType: null,
          fileType: null,
          userActivity: null,
        };
      }
    },
    // 设置加载状态
    setLoading: (state, action) => {
      const { type, isLoading } = action.payload;
      if (type && state.loading[type as keyof typeof state.loading] !== undefined) {
        state.loading[type as keyof typeof state.loading] = isLoading;
      }
    },
    // 设置时间范围
    setTimeRange: (state, action: PayloadAction<AnalyticsTimeRange>) => {
      state.timeRange = action.payload;
    },
    // 设置自定义日期范围
    setCustomDateRange: (state, action: PayloadAction<{ start: string; end: string }>) => {
      state.customDateRange = action.payload;
      state.timeRange = 'custom';
    },
    // 设置过滤器
    setFilters: (state, action: PayloadAction<Record<string, any>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    // 清除过滤器
    clearFilters: (state) => {
      state.filters = {};
    },
    // 设置当前仪表板
    setCurrentDashboard: (state, action: PayloadAction<AnalyticsDashboard | null>) => {
      state.currentDashboard = action.payload;
    },
    // 清除当前仪表板
    clearCurrentDashboard: (state) => {
      state.currentDashboard = null;
    },
    // 更新仪表板小部件
    updateDashboardWidget: (state, action: PayloadAction<{
      dashboardId: string;
      widgetId: string;
      updates: Partial<AnalyticsWidget>;
    }>) => {
      const { dashboardId, widgetId, updates } = action.payload;
      const dashboard = state.dashboards.find(d => d.id === dashboardId);
      if (dashboard) {
        const widget = dashboard.widgets.find(w => w.id === widgetId);
        if (widget) {
          Object.assign(widget, updates);
        }
      }
      if (state.currentDashboard && state.currentDashboard.id === dashboardId) {
        const widget = state.currentDashboard.widgets.find(w => w.id === widgetId);
        if (widget) {
          Object.assign(widget, updates);
        }
      }
    },
    // 添加仪表板小部件
    addDashboardWidget: (state, action: PayloadAction<{
      dashboardId: string;
      widget: AnalyticsWidget;
    }>) => {
      const { dashboardId, widget } = action.payload;
      const dashboard = state.dashboards.find(d => d.id === dashboardId);
      if (dashboard) {
        dashboard.widgets.push(widget);
      }
      if (state.currentDashboard && state.currentDashboard.id === dashboardId) {
        state.currentDashboard.widgets.push(widget);
      }
    },
    // 移除仪表板小部件
    removeDashboardWidget: (state, action: PayloadAction<{
      dashboardId: string;
      widgetId: string;
    }>) => {
      const { dashboardId, widgetId } = action.payload;
      const removeWidget = (dashboard: AnalyticsDashboard) => {
        dashboard.widgets = dashboard.widgets.filter(w => w.id !== widgetId);
      };
      const dashboard = state.dashboards.find(d => d.id === dashboardId);
      if (dashboard) {
        removeWidget(dashboard);
      }
      if (state.currentDashboard && state.currentDashboard.id === dashboardId) {
        removeWidget(state.currentDashboard);
      }
    },
  },
  extraReducers: (builder) => {
    // fetchDashboardStats
    builder
      .addCase(fetchDashboardStats.pending, (state) => {
        state.loading.dashboard = true;
        state.error.dashboard = null;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.loading.dashboard = false;
        state.dashboardStats = action.payload;
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.loading.dashboard = false;
        state.error.dashboard = action.payload as string;
      });
    
    // fetchProjectProgress
    builder
      .addCase(fetchProjectProgress.pending, (state) => {
        state.loading.projectProgress = true;
        state.error.projectProgress = null;
      })
      .addCase(fetchProjectProgress.fulfilled, (state, action) => {
        state.loading.projectProgress = false;
        state.projectProgress = action.payload;
      })
      .addCase(fetchProjectProgress.rejected, (state, action) => {
        state.loading.projectProgress = false;
        state.error.projectProgress = action.payload as string;
      });
    
    // fetchTaskCompletionByMonth
    builder
      .addCase(fetchTaskCompletionByMonth.pending, (state) => {
        state.loading.taskCompletion = true;
        state.error.taskCompletion = null;
      })
      .addCase(fetchTaskCompletionByMonth.fulfilled, (state, action) => {
        state.loading.taskCompletion = false;
        state.taskCompletionByMonth = action.payload;
      })
      .addCase(fetchTaskCompletionByMonth.rejected, (state, action) => {
        state.loading.taskCompletion = false;
        state.error.taskCompletion = action.payload as string;
      });
    
    // fetchTaskStatusDistribution
    builder
      .addCase(fetchTaskStatusDistribution.pending, (state) => {
        state.loading.taskStatus = true;
        state.error.taskStatus = null;
      })
      .addCase(fetchTaskStatusDistribution.fulfilled, (state, action) => {
        state.loading.taskStatus = false;
        state.taskStatusDistribution = action.payload;
      })
      .addCase(fetchTaskStatusDistribution.rejected, (state, action) => {
        state.loading.taskStatus = false;
        state.error.taskStatus = action.payload as string;
      });
    
    // fetchProjectTypeDistribution
    builder
      .addCase(fetchProjectTypeDistribution.pending, (state) => {
        state.loading.projectType = true;
        state.error.projectType = null;
      })
      .addCase(fetchProjectTypeDistribution.fulfilled, (state, action) => {
        state.loading.projectType = false;
        state.projectTypeDistribution = action.payload;
      })
      .addCase(fetchProjectTypeDistribution.rejected, (state, action) => {
        state.loading.projectType = false;
        state.error.projectType = action.payload as string;
      });
    
    // fetchFileTypeDistribution
    builder
      .addCase(fetchFileTypeDistribution.pending, (state) => {
        state.loading.fileType = true;
        state.error.fileType = null;
      })
      .addCase(fetchFileTypeDistribution.fulfilled, (state, action) => {
        state.loading.fileType = false;
        state.fileTypeDistribution = action.payload;
      })
      .addCase(fetchFileTypeDistribution.rejected, (state, action) => {
        state.loading.fileType = false;
        state.error.fileType = action.payload as string;
      });
    
    // fetchUserActivitySummary
    builder
      .addCase(fetchUserActivitySummary.pending, (state) => {
        state.loading.userActivity = true;
        state.error.userActivity = null;
      })
      .addCase(fetchUserActivitySummary.fulfilled, (state, action) => {
        state.loading.userActivity = false;
        state.userActivitySummary = action.payload;
      })
      .addCase(fetchUserActivitySummary.rejected, (state, action) => {
        state.loading.userActivity = false;
        state.error.userActivity = action.payload as string;
      });
    
    // 获取项目统计
    builder
      .addCase(fetchProjectStats.pending, (state) => {
        state.isLoading = true;
        // 清除所有错误，因为这是全局统计操作
        state.error.dashboard = null;
        state.error.projectProgress = null;
        state.error.taskCompletion = null;
        state.error.taskStatus = null;
        state.error.projectType = null;
        state.error.fileType = null;
        state.error.userActivity = null;
      })
      .addCase(fetchProjectStats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.projectStats = action.payload;
      })
      .addCase(fetchProjectStats.rejected, (state, action) => {
        state.isLoading = false;
        // 将错误设置到dashboard属性，因为这是全局统计操作
        state.error.dashboard = action.payload as string;
      });

    // 获取任务统计
    builder
      .addCase(fetchTaskStats.pending, (state) => {
        state.isLoading = true;
        // 清除所有错误，因为这是全局统计操作
        state.error.dashboard = null;
        state.error.projectProgress = null;
        state.error.taskCompletion = null;
        state.error.taskStatus = null;
        state.error.projectType = null;
        state.error.fileType = null;
        state.error.userActivity = null;
      })
      .addCase(fetchTaskStats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.taskStats = action.payload;
      })
      .addCase(fetchTaskStats.rejected, (state, action) => {
        state.isLoading = false;
        // 将错误设置到dashboard属性，因为这是全局统计操作
        state.error.dashboard = action.payload as string;
      });

    // 获取用户活动统计
    builder
      .addCase(fetchUserActivityStats.pending, (state) => {
        state.isLoading = true;
        // 清除所有错误，因为这是全局统计操作
        state.error.dashboard = null;
        state.error.projectProgress = null;
        state.error.taskCompletion = null;
        state.error.taskStatus = null;
        state.error.projectType = null;
        state.error.fileType = null;
        state.error.userActivity = null;
      })
      .addCase(fetchUserActivityStats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.userActivityStats = action.payload;
      })
      .addCase(fetchUserActivityStats.rejected, (state, action) => {
        state.isLoading = false;
        // 将错误设置到dashboard属性，因为这是全局统计操作
        state.error.dashboard = action.payload as string;
      });

    // 获取文档统计
    builder
      .addCase(fetchDocumentStats.pending, (state) => {
        state.isLoading = true;
        // 清除所有错误，因为这是全局统计操作
        state.error.dashboard = null;
        state.error.projectProgress = null;
        state.error.taskCompletion = null;
        state.error.taskStatus = null;
        state.error.projectType = null;
        state.error.fileType = null;
        state.error.userActivity = null;
      })
      .addCase(fetchDocumentStats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.documentStats = action.payload;
      })
      .addCase(fetchDocumentStats.rejected, (state, action) => {
        state.isLoading = false;
        // 将错误设置到dashboard属性，因为这是全局统计操作
        state.error.dashboard = action.payload as string;
      });

    // 获取时间跟踪统计
    builder
      .addCase(fetchTimeTrackingStats.pending, (state) => {
        state.isLoading = true;
        // 清除所有错误，因为这是全局统计操作
        state.error.dashboard = null;
        state.error.projectProgress = null;
        state.error.taskCompletion = null;
        state.error.taskStatus = null;
        state.error.projectType = null;
        state.error.fileType = null;
        state.error.userActivity = null;
      })
      .addCase(fetchTimeTrackingStats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.timeTrackingStats = action.payload;
      })
      .addCase(fetchTimeTrackingStats.rejected, (state, action) => {
        state.isLoading = false;
        // 将错误设置到dashboard属性，因为这是全局统计操作
        state.error.dashboard = action.payload as string;
      });

    // 获取图表数据
    builder
      .addCase(fetchChartData.pending, (state) => {
        state.isLoading = true;
        // 清除所有错误，因为这是全局统计操作
        state.error.dashboard = null;
        state.error.projectProgress = null;
        state.error.taskCompletion = null;
        state.error.taskStatus = null;
        state.error.projectType = null;
        state.error.fileType = null;
        state.error.userActivity = null;
      })
      .addCase(fetchChartData.fulfilled, (state, action) => {
        state.isLoading = false;
        const chartData = action.payload;
        const existingIndex = state.charts.findIndex(c => c.id === chartData.id);
        if (existingIndex !== -1) {
          state.charts[existingIndex] = chartData;
        } else {
          state.charts.push(chartData);
        }
      })
      .addCase(fetchChartData.rejected, (state, action) => {
        state.isLoading = false;
        // 将错误设置到dashboard属性，因为这是全局统计操作
        state.error.dashboard = action.payload as string;
      });

    // 获取仪表板列表
    builder
      .addCase(fetchDashboards.pending, (state) => {
        state.isLoading = true;
        // 清除所有错误，因为这是全局操作
        state.error.dashboard = null;
        state.error.projectProgress = null;
        state.error.taskCompletion = null;
        state.error.taskStatus = null;
        state.error.projectType = null;
        state.error.fileType = null;
        state.error.userActivity = null;
      })
      .addCase(fetchDashboards.fulfilled, (state, action) => {
        state.isLoading = false;
        state.dashboards = action.payload;
      })
      .addCase(fetchDashboards.rejected, (state, action) => {
        state.isLoading = false;
        // 将错误设置到dashboard属性，因为这是全局操作
        state.error.dashboard = action.payload as string;
      });

    // 获取仪表板详情
    builder
      .addCase(fetchDashboardById.pending, (state) => {
        state.isLoading = true;
        // 清除所有错误，因为这是全局操作
        state.error.dashboard = null;
        state.error.projectProgress = null;
        state.error.taskCompletion = null;
        state.error.taskStatus = null;
        state.error.projectType = null;
        state.error.fileType = null;
        state.error.userActivity = null;
      })
      .addCase(fetchDashboardById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentDashboard = action.payload;
      })
      .addCase(fetchDashboardById.rejected, (state, action) => {
        state.isLoading = false;
        // 将错误设置到dashboard属性，因为这是全局操作
        state.error.dashboard = action.payload as string;
      });

    // 创建仪表板
    builder
      .addCase(createDashboard.pending, (state) => {
        state.isLoading = true;
        // 清除所有错误，因为这是全局操作
        state.error.dashboard = null;
        state.error.projectProgress = null;
        state.error.taskCompletion = null;
        state.error.taskStatus = null;
        state.error.projectType = null;
        state.error.fileType = null;
        state.error.userActivity = null;
      })
      .addCase(createDashboard.fulfilled, (state, action) => {
        state.isLoading = false;
        state.dashboards.push(action.payload.data);
      })
      .addCase(createDashboard.rejected, (state, action) => {
        state.isLoading = false;
        // 将错误设置到dashboard属性，因为这是全局操作
        state.error.dashboard = action.payload as string;
      });

    // 更新仪表板
    builder
      .addCase(updateDashboard.pending, (state) => {
        state.isLoading = true;
        // 清除所有错误，因为这是全局操作
        state.error.dashboard = null;
        state.error.projectProgress = null;
        state.error.taskCompletion = null;
        state.error.taskStatus = null;
        state.error.projectType = null;
        state.error.fileType = null;
        state.error.userActivity = null;
      })
      .addCase(updateDashboard.fulfilled, (state, action) => {
        state.isLoading = false;
        const updatedDashboard = action.payload.data;
        const index = state.dashboards.findIndex(d => d.id === updatedDashboard.id);
        if (index !== -1) {
          state.dashboards[index] = updatedDashboard;
        }
        if (state.currentDashboard && state.currentDashboard.id === updatedDashboard.id) {
          state.currentDashboard = updatedDashboard;
        }
      })
      .addCase(updateDashboard.rejected, (state, action) => {
        state.isLoading = false;
        // 将错误设置到dashboard属性，因为这是全局操作
        state.error.dashboard = action.payload as string;
      });

    // 删除仪表板
    builder
      .addCase(deleteDashboard.pending, (state) => {
        state.isLoading = true;
        // 清除所有错误，因为这是全局操作
        state.error.dashboard = null;
        state.error.projectProgress = null;
        state.error.taskCompletion = null;
        state.error.taskStatus = null;
        state.error.projectType = null;
        state.error.fileType = null;
        state.error.userActivity = null;
      })
      .addCase(deleteDashboard.fulfilled, (state, action) => {
        state.isLoading = false;
        state.dashboards = state.dashboards.filter(d => d.id !== action.payload);
        if (state.currentDashboard && state.currentDashboard.id === action.payload) {
          state.currentDashboard = null;
        }
      })
      .addCase(deleteDashboard.rejected, (state, action) => {
        state.isLoading = false;
        // 将错误设置到dashboard属性，因为这是全局操作
        state.error.dashboard = action.payload as string;
      });

    // 导出分析数据
    builder
      .addCase(exportAnalyticsData.pending, (state) => {
        state.isLoading = true;
        // 清除所有错误，因为这是全局操作
        state.error.dashboard = null;
        state.error.projectProgress = null;
        state.error.taskCompletion = null;
        state.error.taskStatus = null;
        state.error.projectType = null;
        state.error.fileType = null;
        state.error.userActivity = null;
      })
      .addCase(exportAnalyticsData.fulfilled, (state) => {
        state.isLoading = false;
        // 导出成功，不需要更新状态
      })
      .addCase(exportAnalyticsData.rejected, (state, action) => {
        state.isLoading = false;
        // 将错误设置到dashboard属性，因为这是全局操作
        state.error.dashboard = action.payload as string;
      });
  },
});

export const {
  clearError,
  setLoading,
  setTimeRange,
  setCustomDateRange,
  setFilters,
  clearFilters,
  setCurrentDashboard,
  clearCurrentDashboard,
  updateDashboardWidget,
  addDashboardWidget,
  removeDashboardWidget,
} = analyticsSlice.actions;

export default analyticsSlice.reducer;