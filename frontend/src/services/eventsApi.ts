import apiClient from './apiClient'

export interface Event {
  id: string
  title: string
  description?: string
  start_time: string
  end_time: string
  location?: string
  is_all_day: boolean
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  event_type: 'meeting' | 'deadline' | 'reminder' | 'milestone' | 'personal' | 'work' | 'other'
  reminder_minutes?: number
  has_reminder: boolean
  is_recurring: boolean
  recurring_pattern?: string
  recurring_end_date?: string
  color?: string
  task_id?: string
  project_id: string
  created_by: string
  created_at: string
  updated_at: string
  task_title?: string
  project_name?: string
}

export interface CreateEventRequest {
  title: string
  description?: string
  start_time: string
  end_time: string
  location?: string
  is_all_day?: boolean
  status?: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  priority?: 'low' | 'medium' | 'high' | 'urgent'
  event_type?: 'meeting' | 'deadline' | 'reminder' | 'milestone' | 'personal' | 'work' | 'other'
  reminder_minutes?: number
  has_reminder?: boolean
  is_recurring?: boolean
  recurring_pattern?: string
  recurring_end_date?: string
  color?: string
  task_id?: string
  project_id: string
}

export interface UpdateEventRequest {
  title?: string
  description?: string
  start_time?: string
  end_time?: string
  location?: string
  is_all_day?: boolean
  status?: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  priority?: 'low' | 'medium' | 'high' | 'urgent'
  event_type?: 'meeting' | 'deadline' | 'reminder' | 'milestone' | 'personal' | 'work' | 'other'
  reminder_minutes?: number
  has_reminder?: boolean
  is_recurring?: boolean
  recurring_pattern?: string
  recurring_end_date?: string
  color?: string
  task_id?: string
  project_id?: string
}

export interface EventListParams {
  skip?: number
  limit?: number
  start_date?: string
  end_date?: string
  project_id?: string
  task_id?: string
  search?: string
  is_all_day?: boolean
}

export interface EventFilters {
  search?: string
  start_date?: string
  end_date?: string
  project_id?: string
  task_id?: string
  is_all_day?: boolean
}

export interface CalendarViewResponse {
  events: Event[]
  start_date: string
  end_date: string
}

export interface EventStatisticsResponse {
  total_events: number
  completed_events: number
  in_progress_events: number
  pending_events: number
  all_day_events: number
  with_task_events: number
  project_statistics: Record<string, {
    name: string
    total: number
    completed: number
  }>
}

export interface CalendarEvent {
  id: string
  title: string
  start: Date
  end: Date
  allDay?: boolean
  resource?: any
}

export interface TimeRules {
  available_days: number[]
  available_hours: Record<string, string>
  max_hours_per_day?: number
}

export interface AutoScheduleRequest {
  project_id: string
  time_rules: TimeRules
  preferences?: Record<string, any>
}

export interface SmartRescheduleRequest {
  project_id: string
  expired_event_ids?: string[]
  time_rules?: TimeRules
}

export interface AIScheduleRequest {
  tasks: string[]
  duration: number
  preferences?: string
}

export interface AIScheduleResponse {
  events: Event[]
  message?: string
}

export const eventsApi = {
  // 获取事件列表
  getEvents: async (params?: EventListParams) => {
    const response = await apiClient.get('/events', { params })
    return response.data
  },

  // 获取单个事件
  getEvent: async (id: string) => {
    const response = await apiClient.get(`/events/${id}`)
    return response.data
  },

  // 创建事件
  createEvent: async (data: CreateEventRequest) => {
    const response = await apiClient.post('/events', data)
    return response.data
  },

  // 更新事件
  updateEvent: async (id: string, data: UpdateEventRequest) => {
    const response = await apiClient.put(`/events/${id}`, data)
    return response.data
  },

  // 删除事件
  deleteEvent: async (id: string) => {
    const response = await apiClient.delete(`/events/${id}`)
    return response.data
  },

  // 获取日历视图数据
  getCalendarView: async (params: { start_date: string; end_date: string; project_id?: string }) => {
    const response = await apiClient.get('/events/calendar', { params })
    return response.data
  },

  // 获取事件统计信息
  getEventStatistics: async (params?: { start_date?: string; end_date?: string; project_id?: string }) => {
    const response = await apiClient.get('/events/statistics', { params })
    return response.data
  },

  // AI智能排程
  autoSchedule: async (data: AutoScheduleRequest) => {
    const response = await apiClient.post('/events/auto-schedule', data)
    return response.data
  },

  // 智能再调度
  smartReschedule: async (data: SmartRescheduleRequest) => {
    const response = await apiClient.post('/events/reschedule', data)
    return response.data
  },
}