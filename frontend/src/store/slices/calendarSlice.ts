import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { ApiService } from '../../services/api';

// 日历事件接口
export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  allDay: boolean;
  location?: string;
  attendees?: EventAttendee[];
  type: 'meeting' | 'task' | 'reminder' | 'deadline' | 'personal';
  status: 'confirmed' | 'tentative' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  recurrence?: {
    rule: string;
    interval?: number;
    endDate?: string;
    exceptions?: string[];
  };
  taskId?: string;
  projectId?: string;
  createdBy: string;
  createdByName?: string;
  createdAt: string;
  updatedAt: string;
}

// 事件参与者接口
export interface EventAttendee {
  id: string;
  userId: string;
  username: string;
  email: string;
  avatar?: string;
  status: 'accepted' | 'declined' | 'tentative' | 'pending';
  isOrganizer: boolean;
}

// 日历视图类型
export type CalendarViewType = 'month' | 'week' | 'day' | 'agenda';

// 日历状态接口
export interface CalendarState {
  events: CalendarEvent[];
  currentEvent: CalendarEvent | null;
  isLoading: boolean;
  error: string | null;
  currentView: CalendarViewType;
  currentDate: string;  // 改为字符串格式
  filters: {
    type?: string;
    status?: string;
    priority?: string;
    search?: string;
    dateRange?: {
      start: string;
      end: string;
    };
  };
}

// 初始状态
const initialState: CalendarState = {
  events: [],
  currentEvent: null,
  isLoading: false,
  error: null,
  currentView: 'month',
  currentDate: new Date().toISOString().split('T')[0],  // 改为YYYY-MM-DD格式的字符串
  filters: {},
};

// 获取日历事件列表异步操作
export const fetchCalendarEvents = createAsyncThunk(
  'calendar/fetchCalendarEvents',
  async (params: {
    start?: string;
    end?: string;
    type?: string;
    status?: string;
    priority?: string;
    search?: string;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.get<CalendarEvent[]>('/calendar/events', { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取日历事件失败');
    }
  }
);

// 获取日历事件详情异步操作
export const fetchCalendarEventById = createAsyncThunk(
  'calendar/fetchCalendarEventById',
  async (eventId: string, { rejectWithValue }) => {
    try {
      const response = await ApiService.get<CalendarEvent>(`/calendar/events/${eventId}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取日历事件详情失败');
    }
  }
);

// 创建日历事件异步操作
export const createCalendarEvent = createAsyncThunk(
  'calendar/createCalendarEvent',
  async (eventData: {
    title: string;
    description?: string;
    startTime: string;
    endTime: string;
    allDay?: boolean;
    location?: string;
    type?: string;
    status?: string;
    priority?: string;
    recurrence?: {
      rule: string;
      interval?: number;
      endDate?: string;
      exceptions?: string[];
    };
    taskId?: string;
    projectId?: string;
    attendees?: {
      userId: string;
      status?: string;
    }[];
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.post<CalendarEvent>('/calendar/events', eventData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '创建日历事件失败');
    }
  }
);

// 更新日历事件异步操作
export const updateCalendarEvent = createAsyncThunk(
  'calendar/updateCalendarEvent',
  async ({
    eventId,
    eventData,
  }: {
    eventId: string;
    eventData: Partial<CalendarEvent>;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.put<CalendarEvent>(`/calendar/events/${eventId}`, eventData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '更新日历事件失败');
    }
  }
);

// 删除日历事件异步操作
export const deleteCalendarEvent = createAsyncThunk(
  'calendar/deleteCalendarEvent',
  async (eventId: string, { rejectWithValue }) => {
    try {
      await ApiService.delete(`/calendar/events/${eventId}`);
      return eventId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '删除日历事件失败');
    }
  }
);

// 添加事件参与者异步操作
export const addEventAttendee = createAsyncThunk(
  'calendar/addEventAttendee',
  async ({
    eventId,
    attendeeData,
  }: {
    eventId: string;
    attendeeData: {
      userId: string;
      status?: string;
    };
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.post<EventAttendee>(`/calendar/events/${eventId}/attendees`, attendeeData);
      return {
        eventId,
        attendee: response.data,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '添加事件参与者失败');
    }
  }
);

// 更新参与者状态异步操作
export const updateAttendeeStatus = createAsyncThunk(
  'calendar/updateAttendeeStatus',
  async ({
    eventId,
    attendeeId,
    status,
  }: {
    eventId: string;
    attendeeId: string;
    status: 'accepted' | 'declined' | 'tentative';
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.put<EventAttendee>(`/calendar/events/${eventId}/attendees/${attendeeId}`, { status });
      return {
        eventId,
        attendeeId,
        attendee: response.data,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '更新参与者状态失败');
    }
  }
);

// 移除事件参与者异步操作
export const removeEventAttendee = createAsyncThunk(
  'calendar/removeEventAttendee',
  async ({
    eventId,
    attendeeId,
  }: {
    eventId: string;
    attendeeId: string;
  }, { rejectWithValue }) => {
    try {
      await ApiService.delete(`/calendar/events/${eventId}/attendees/${attendeeId}`);
      return {
        eventId,
        attendeeId,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '移除事件参与者失败');
    }
  }
);

// 获取事件冲突异步操作
export const fetchEventConflicts = createAsyncThunk(
  'calendar/fetchEventConflicts',
  async (params: {
    startTime: string;
    endTime: string;
    attendeeIds?: string[];
    excludeEventId?: string;
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.post<CalendarEvent[]>('/calendar/events/conflicts', params);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '获取事件冲突失败');
    }
  }
);

// 导出日历异步操作
export const exportCalendar = createAsyncThunk(
  'calendar/exportCalendar',
  async (params: {
    format: 'ics' | 'json';
    start?: string;
    end?: string;
    eventIds?: string[];
  }, { rejectWithValue }) => {
    try {
      const response = await ApiService.post<Blob>('/calendar/export', params, {
        responseType: 'blob',
      });
      return {
        format: params.format,
        data: response.data,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '导出日历失败');
    }
  }
);

// 导入日历异步操作
export const importCalendar = createAsyncThunk(
  'calendar/importCalendar',
  async (params: {
    file: File;
    format: 'ics' | 'json';
    mergeStrategy?: 'skip' | 'update' | 'replace';
  }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('file', params.file);
      formData.append('format', params.format);
      if (params.mergeStrategy) {
        formData.append('mergeStrategy', params.mergeStrategy);
      }
      const response = await ApiService.post<{
        imported: number;
        skipped: number;
        updated: number;
        events: CalendarEvent[];
      }>('/calendar/import', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || '导入日历失败');
    }
  }
);

// 创建日历切片
const calendarSlice = createSlice({
  name: 'calendar',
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
    // 设置当前事件
    setCurrentEvent: (state, action: PayloadAction<CalendarEvent | null>) => {
      state.currentEvent = action.payload;
    },
    // 清除当前事件
    clearCurrentEvent: (state) => {
      state.currentEvent = null;
    },
    // 设置当前视图
    setCurrentView: (state, action: PayloadAction<CalendarViewType>) => {
      state.currentView = action.payload;
    },
    // 设置当前日期
    setCurrentDate: (state, action: PayloadAction<string>) => {
      state.currentDate = action.payload;
    },
    // 设置过滤器
    setFilters: (state, action: PayloadAction<Partial<CalendarState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    // 清除过滤器
    clearFilters: (state) => {
      state.filters = {};
    },
    // 导航到上一页
    navigatePrevious: (state) => {
      const newDate = new Date(state.currentDate);
      switch (state.currentView) {
        case 'month':
          newDate.setMonth(newDate.getMonth() - 1);
          break;
        case 'week':
          newDate.setDate(newDate.getDate() - 7);
          break;
        case 'day':
          newDate.setDate(newDate.getDate() - 1);
          break;
        default:
          break;
      }
      state.currentDate = newDate.toISOString().split('T')[0];
    },
    // 导航到下一页
    navigateNext: (state) => {
      const newDate = new Date(state.currentDate);
      switch (state.currentView) {
        case 'month':
          newDate.setMonth(newDate.getMonth() + 1);
          break;
        case 'week':
          newDate.setDate(newDate.getDate() + 7);
          break;
        case 'day':
          newDate.setDate(newDate.getDate() + 1);
          break;
        default:
          break;
      }
      state.currentDate = newDate.toISOString().split('T')[0];
    },
    // 导航到今天
    navigateToday: (state) => {
      state.currentDate = new Date().toISOString().split('T')[0];
    },
  },
  extraReducers: (builder) => {
    // 获取日历事件列表
    builder
      .addCase(fetchCalendarEvents.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCalendarEvents.fulfilled, (state, action) => {
        state.isLoading = false;
        state.events = action.payload.data;
      })
      .addCase(fetchCalendarEvents.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 获取日历事件详情
    builder
      .addCase(fetchCalendarEventById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCalendarEventById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentEvent = action.payload.data;
      })
      .addCase(fetchCalendarEventById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 创建日历事件
    builder
      .addCase(createCalendarEvent.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createCalendarEvent.fulfilled, (state, action) => {
        state.isLoading = false;
        state.events.push(action.payload.data);
      })
      .addCase(createCalendarEvent.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 更新日历事件
    builder
      .addCase(updateCalendarEvent.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateCalendarEvent.fulfilled, (state, action) => {
        state.isLoading = false;
        const updatedEvent = action.payload.data;
        const index = state.events.findIndex(e => e.id === updatedEvent.id);
        if (index !== -1) {
          state.events[index] = updatedEvent;
        }
        if (state.currentEvent && state.currentEvent.id === updatedEvent.id) {
          state.currentEvent = updatedEvent;
        }
      })
      .addCase(updateCalendarEvent.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 删除日历事件
    builder
      .addCase(deleteCalendarEvent.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteCalendarEvent.fulfilled, (state, action) => {
        state.isLoading = false;
        state.events = state.events.filter(e => e.id !== action.payload);
        if (state.currentEvent && state.currentEvent.id === action.payload) {
          state.currentEvent = null;
        }
      })
      .addCase(deleteCalendarEvent.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 添加事件参与者
    builder
      .addCase(addEventAttendee.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(addEventAttendee.fulfilled, (state, action) => {
        state.isLoading = false;
        const { eventId, attendee } = action.payload;
        const event = state.events.find(e => e.id === eventId);
        if (event && event.attendees) {
          event.attendees.push(attendee);
        }
        if (state.currentEvent && state.currentEvent.id === eventId && state.currentEvent.attendees) {
          state.currentEvent.attendees.push(attendee);
        }
      })
      .addCase(addEventAttendee.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 更新参与者状态
    builder
      .addCase(updateAttendeeStatus.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateAttendeeStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        const { eventId, attendeeId, attendee } = action.payload;
        const updateAttendee = (event: CalendarEvent) => {
          if (event.attendees) {
            const attendeeIndex = event.attendees.findIndex(a => a.id === attendeeId);
            if (attendeeIndex !== -1) {
              event.attendees[attendeeIndex] = attendee;
            }
          }
        };
        const event = state.events.find(e => e.id === eventId);
        if (event) {
          updateAttendee(event);
        }
        if (state.currentEvent && state.currentEvent.id === eventId) {
          updateAttendee(state.currentEvent);
        }
      })
      .addCase(updateAttendeeStatus.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 移除事件参与者
    builder
      .addCase(removeEventAttendee.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(removeEventAttendee.fulfilled, (state, action) => {
        state.isLoading = false;
        const { eventId, attendeeId } = action.payload;
        const removeAttendee = (event: CalendarEvent) => {
          if (event.attendees) {
            event.attendees = event.attendees.filter(a => a.id !== attendeeId);
          }
        };
        const event = state.events.find(e => e.id === eventId);
        if (event) {
          removeAttendee(event);
        }
        if (state.currentEvent && state.currentEvent.id === eventId) {
          removeAttendee(state.currentEvent);
        }
      })
      .addCase(removeEventAttendee.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // 导入日历
    builder
      .addCase(importCalendar.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(importCalendar.fulfilled, (state, action) => {
        state.isLoading = false;
        // 根据导入策略更新事件列表
        const { events } = action.payload.data;
        // 这里简化处理，直接添加导入的事件
        state.events = [...state.events, ...events];
      })
      .addCase(importCalendar.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  clearError,
  setLoading,
  setCurrentEvent,
  clearCurrentEvent,
  setCurrentView,
  setCurrentDate,
  setFilters,
  clearFilters,
  navigatePrevious,
  navigateNext,
  navigateToday,
} = calendarSlice.actions;

export default calendarSlice.reducer;