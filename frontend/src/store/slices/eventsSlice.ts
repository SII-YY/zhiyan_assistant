import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { ApiService } from '../../services/api';
import type { 
  Event, 
  CreateEventRequest, 
  UpdateEventRequest, 
  EventFilters,
  CalendarViewResponse,
  EventStatisticsResponse,
  AIScheduleRequest,
  AIScheduleResponse
} from '../../services/eventsApi';

// 状态接口
interface EventsState {
  events: Event[];
  currentEvent: Event | null;
  calendarView: CalendarViewResponse | null;
  statistics: EventStatisticsResponse | null;
  aiSuggestions: AIScheduleResponse | null;
  isLoading: boolean;
  error: string | null;
  filters: EventFilters;
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
}

// 初始状态
const initialState: EventsState = {
  events: [],
  currentEvent: null,
  calendarView: null,
  statistics: null,
  aiSuggestions: null,
  isLoading: false,
  error: null,
  filters: {},
  pagination: {
    page: 1,
    pageSize: 10,
    total: 0,
  },
};

// 异步thunk - 获取事件列表
export const fetchEvents = createAsyncThunk(
  'events/fetchEvents',
  async (params?: EventFilters & { page?: number; pageSize?: number }) => {
    const response = await ApiService.get<{
      items: Event[];
      total: number;
      page: number;
      pageSize: number;
    }>('/events', { params });
    return response.data;
  }
);

// 异步thunk - 获取单个事件
export const fetchEvent = createAsyncThunk(
  'events/fetchEvent',
  async (id: string) => {
    const response = await ApiService.get<Event>(`/events/${id}`);
    return response.data;
  }
);

// 异步thunk - 创建事件
export const createEvent = createAsyncThunk(
  'events/createEvent',
  async (eventData: CreateEventRequest) => {
    const response = await ApiService.post<Event>('/events', eventData);
    return response.data;
  }
);

// 异步thunk - 更新事件
export const updateEvent = createAsyncThunk(
  'events/updateEvent',
  async ({ id, eventData }: { id: string; eventData: UpdateEventRequest }) => {
    const response = await ApiService.put<Event>(`/events/${id}`, eventData);
    return response.data;
  }
);

// 异步thunk - 删除事件
export const deleteEvent = createAsyncThunk(
  'events/deleteEvent',
  async (id: string) => {
    await ApiService.delete(`/events/${id}`);
    return id;
  }
);

// 异步thunk - 获取日历视图
export const fetchCalendarView = createAsyncThunk(
  'events/fetchCalendarView',
  async (params?: { start_date?: string; end_date?: string }) => {
    const response = await ApiService.get<CalendarViewResponse>('/events/calendar/view', { params });
    return response.data;
  }
);

// 异步thunk - 获取事件统计
export const fetchEventStatistics = createAsyncThunk(
  'events/fetchEventStatistics',
  async (params?: { start_date?: string; end_date?: string }) => {
    const response = await ApiService.get<EventStatisticsResponse>('/events/statistics', { params });
    return response.data;
  }
);

// 异步thunk - 获取AI日程建议
export const fetchAIScheduleSuggestions = createAsyncThunk(
  'events/fetchAIScheduleSuggestions',
  async (request: AIScheduleRequest) => {
    const response = await ApiService.post<AIScheduleResponse>('/events/ai/schedule', request);
    return response.data;
  }
);

// 创建slice
const eventsSlice = createSlice({
  name: 'events',
  initialState,
  reducers: {
    // 设置过滤器
    setFilters: (state, action: PayloadAction<EventFilters>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    // 清除过滤器
    clearFilters: (state) => {
      state.filters = {};
    },
    // 设置当前事件
    setCurrentEvent: (state, action: PayloadAction<Event | null>) => {
      state.currentEvent = action.payload;
    },
    // 清除错误
    clearError: (state) => {
      state.error = null;
    },
    // 设置分页
    setPagination: (state, action: PayloadAction<{ page?: number; pageSize?: number }>) => {
      if (action.payload.page !== undefined) {
        state.pagination.page = action.payload.page;
      }
      if (action.payload.pageSize !== undefined) {
        state.pagination.pageSize = action.payload.pageSize;
      }
    },
    // 清除日历视图
    clearCalendarView: (state) => {
      state.calendarView = null;
    },
    // 清除统计信息
    clearStatistics: (state) => {
      state.statistics = null;
    },
    // 清除AI建议
    clearAISuggestions: (state) => {
      state.aiSuggestions = null;
    },
  },
  extraReducers: (builder) => {
    // 获取事件列表
    builder
      .addCase(fetchEvents.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchEvents.fulfilled, (state, action) => {
        state.isLoading = false;
        state.events = action.payload.items;
        state.pagination.total = action.payload.total;
        state.pagination.page = action.payload.page;
        state.pagination.pageSize = action.payload.pageSize;
      })
      .addCase(fetchEvents.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || '获取事件列表失败';
      });

    // 获取单个事件
    builder
      .addCase(fetchEvent.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchEvent.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentEvent = action.payload;
      })
      .addCase(fetchEvent.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || '获取事件详情失败';
      });

    // 创建事件
    builder
      .addCase(createEvent.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createEvent.fulfilled, (state, action) => {
        state.isLoading = false;
        state.events.unshift(action.payload);
      })
      .addCase(createEvent.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || '创建事件失败';
      });

    // 更新事件
    builder
      .addCase(updateEvent.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateEvent.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.events.findIndex(event => event.id === action.payload.id);
        if (index !== -1) {
          state.events[index] = action.payload;
        }
        if (state.currentEvent && state.currentEvent.id === action.payload.id) {
          state.currentEvent = action.payload;
        }
      })
      .addCase(updateEvent.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || '更新事件失败';
      });

    // 删除事件
    builder
      .addCase(deleteEvent.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteEvent.fulfilled, (state, action) => {
        state.isLoading = false;
        state.events = state.events.filter(event => event.id !== action.payload);
        if (state.currentEvent && state.currentEvent.id === action.payload) {
          state.currentEvent = null;
        }
      })
      .addCase(deleteEvent.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || '删除事件失败';
      });

    // 获取日历视图
    builder
      .addCase(fetchCalendarView.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCalendarView.fulfilled, (state, action) => {
        state.isLoading = false;
        state.calendarView = action.payload;
      })
      .addCase(fetchCalendarView.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || '获取日历视图失败';
      });

    // 获取事件统计
    builder
      .addCase(fetchEventStatistics.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchEventStatistics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.statistics = action.payload;
      })
      .addCase(fetchEventStatistics.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || '获取事件统计失败';
      });

    // 获取AI日程建议
    builder
      .addCase(fetchAIScheduleSuggestions.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAIScheduleSuggestions.fulfilled, (state, action) => {
        state.isLoading = false;
        state.aiSuggestions = action.payload;
      })
      .addCase(fetchAIScheduleSuggestions.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || '获取AI日程建议失败';
      });
  },
});

// 导出actions
export const { 
  setFilters, 
  clearFilters, 
  setCurrentEvent, 
  clearError, 
  setPagination,
  clearCalendarView,
  clearStatistics,
  clearAISuggestions
} = eventsSlice.actions;

// 导出reducer
export default eventsSlice.reducer;