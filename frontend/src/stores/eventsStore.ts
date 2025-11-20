import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { eventsApi, Event, CreateEventRequest, UpdateEventRequest, EventListParams } from '../services/eventsApi'

interface EventsState {
  events: Event[]
  currentEvent: Event | null
  calendarEvents: any[]
  isLoading: boolean
  error: string | null
  
  // Actions
  fetchEvents: (params?: EventListParams) => Promise<void>
  fetchEvent: (id: string) => Promise<void>
  createEvent: (data: CreateEventRequest) => Promise<Event>
  updateEvent: (id: string, data: UpdateEventRequest) => Promise<void>
  deleteEvent: (id: string) => Promise<void>
  fetchCalendarEvents: (params?: { start_date?: string; end_date?: string }) => Promise<void>
  aiScheduleSuggestion: (params: { tasks?: string[], duration?: number, preferences?: string }) => Promise<void>
  clearCurrentEvent: () => void
  clearError: () => void
}

export const useEventsStore = create<EventsState>()(
  persist(
    (set, get) => ({
      events: [],
      currentEvent: null,
      calendarEvents: [],
      isLoading: false,
      error: null,

      fetchEvents: async (params?: EventListParams) => {
        set({ isLoading: true, error: null })
        try {
          const response = await eventsApi.getEvents(params)
          set({ events: response.data || response, isLoading: false })
        } catch (error: any) {
          set({ 
            isLoading: false, 
            error: error.response?.data?.message || '获取日程列表失败' 
          })
        }
      },

      fetchEvent: async (id: string) => {
        set({ isLoading: true, error: null })
        try {
          const response = await eventsApi.getEvent(id)
          set({ currentEvent: response.data || response, isLoading: false })
        } catch (error: any) {
          set({ 
            isLoading: false, 
            error: error.response?.data?.message || '获取日程详情失败' 
          })
        }
      },

      createEvent: async (data: CreateEventRequest) => {
        set({ isLoading: true, error: null })
        try {
          const response = await eventsApi.createEvent(data)
          const newEvent = response.data || response
          
          // 更新事件列表
          const { events } = get()
          set({ 
            events: [...events, newEvent], 
            isLoading: false 
          })
          
          return newEvent
        } catch (error: any) {
          set({ 
            isLoading: false, 
            error: error.response?.data?.message || '创建日程失败' 
          })
          throw error
        }
      },

      updateEvent: async (id: string, data: UpdateEventRequest) => {
        set({ isLoading: true, error: null })
        try {
          const response = await eventsApi.updateEvent(id, data)
          const updatedEvent = response.data || response
          
          // 更新事件列表
          const { events } = get()
          set({ 
            events: events.map(event => event.id === id ? updatedEvent : event),
            currentEvent: get().currentEvent?.id === id ? updatedEvent : get().currentEvent,
            isLoading: false 
          })
        } catch (error: any) {
          set({ 
            isLoading: false, 
            error: error.response?.data?.message || '更新日程失败' 
          })
        }
      },

      deleteEvent: async (id: string) => {
        set({ isLoading: true, error: null })
        try {
          await eventsApi.deleteEvent(id)
          
          // 更新事件列表
          const { events } = get()
          set({ 
            events: events.filter(event => event.id !== id),
            currentEvent: get().currentEvent?.id === id ? null : get().currentEvent,
            isLoading: false 
          })
        } catch (error: any) {
          set({ 
            isLoading: false, 
            error: error.response?.data?.message || '删除日程失败' 
          })
        }
      },

      fetchCalendarEvents: async (params?: { start_date?: string; end_date?: string }) => {
        set({ isLoading: true, error: null })
        try {
          const response = await eventsApi.getCalendarEvents(params)
          set({ calendarEvents: response.data || response, isLoading: false })
        } catch (error: any) {
          set({ 
            isLoading: false, 
            error: error.response?.data?.message || '获取日历事件失败' 
          })
        }
      },

      aiScheduleSuggestion: async (params: { tasks?: string[], duration?: number, preferences?: string }) => {
        set({ isLoading: true, error: null })
        try {
          const response = await eventsApi.aiScheduleSuggestion(params)
          const suggestedEvents = response.data || response
          
          // 将建议的事件添加到事件列表
          const { events } = get()
          set({ 
            events: [...events, ...suggestedEvents],
            isLoading: false 
          })
          
          return suggestedEvents
        } catch (error: any) {
          set({ 
            isLoading: false, 
            error: error.response?.data?.message || 'AI日程建议失败' 
          })
          throw error
        }
      },

      clearCurrentEvent: () => {
        set({ currentEvent: null })
      },

      clearError: () => {
        set({ error: null })
      }
    }),
    {
      name: 'events-storage',
      partialize: (state) => ({ 
        events: state.events,
        currentEvent: state.currentEvent,
        calendarEvents: state.calendarEvents
      })
    }
  )
)