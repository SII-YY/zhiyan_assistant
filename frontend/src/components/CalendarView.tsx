import React, { useState, useMemo } from 'react';
import { Calendar, momentLocalizer, Views } from 'react-big-calendar';
import moment from 'moment';
import 'moment/locale/zh-cn';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { Schedule } from '@/types';
import clsx from 'clsx';

moment.locale('zh-cn');
const localizer = momentLocalizer(moment);

interface CalendarViewProps {
  schedules: Schedule[];
  onScheduleSelect?: (schedule: Schedule) => void;
  onScheduleUpdate?: (schedule: Schedule) => void;
  onScheduleCreate?: (start: Date, end: Date) => void;
  projectColors?: Record<string, string>;
}

interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  resource?: any;
  schedule: Schedule;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  schedules,
  onScheduleSelect,
  onScheduleUpdate,
  onScheduleCreate,
  projectColors = {}
}) => {
  const [currentView, setCurrentView] = useState<keyof typeof Views>(Views.MONTH);
  const [selectedDate, setSelectedDate] = useState(new Date());

  // 转换日程数据为日历事件
  const events = useMemo<CalendarEvent[]>(() => {
    return schedules.map(schedule => {
      const projectColor = projectColors[schedule.project_id] || '#3b82f6';
      
      return {
        id: schedule.id,
        title: schedule.schedule_id || '任务日程', // 这里应该从关联的任务获取标题
        start: new Date(schedule.start_time),
        end: new Date(schedule.end_time),
        resource: { schedule },
        schedule
      };
    });
  }, [schedules, projectColors]);

  // 自定义事件样式
  const eventStyleGetter = (event: CalendarEvent) => {
    const { schedule } = event.resource;
    const isCompleted = schedule.execution_status === 'completed';
    const isSkipped = schedule.execution_status === 'skipped';
    const isExpired = schedule.time_status === 'expired';

    let backgroundColor = schedule.color || '#3b82f6';
    let opacity = 1;

    if (isCompleted) {
      backgroundColor = '#10b981'; // green-500
    } else if (isSkipped) {
      backgroundColor = '#6b7280'; // gray-500
      opacity = 0.6;
    } else if (isExpired) {
      backgroundColor = '#f59e0b'; // yellow-500
    }

    return {
      style: {
        backgroundColor,
        borderRadius: '6px',
        opacity: opacity,
        color: 'white',
        border: 'none',
        fontSize: '12px',
        fontWeight: '500'
      }
    };
  };

  const handleSelectEvent = (event: CalendarEvent) => {
    onScheduleSelect?.(event.schedule);
  };

  const handleSelectSlot = ({ start, end }: { start: Date; end: Date }) => {
    onScheduleCreate?.(start, end);
  };

  const handleNavigate = (date: Date) => {
    setSelectedDate(date);
  };

  const handleView = (view: keyof typeof Views) => {
    setCurrentView(view);
  };

  // 自定义日期格式
  const formats = {
    monthHeaderFormat: 'YYYY年M月',
    dayHeaderFormat: 'M月D日 dddd',
    dayRangeHeaderFormat: ({ start, end }: { start: Date; end: Date }) => {
      return `${moment(start).format('M月D日')} - ${moment(end).format('M月D日')}`;
    },
  };

  // 自定义工具栏
  const CustomToolbar = ({ label, onNavigate, onView }: any) => {
    return (
      <div className="flex items-center justify-between mb-4 p-4 bg-white rounded-lg shadow-sm border">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => onNavigate('PREV')}
            className="px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
          >
            ←
          </button>
          <h2 className="text-xl font-semibold text-gray-900 min-w-0">
            {label}
          </h2>
          <button
            onClick={() => onNavigate('NEXT')}
            className="px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
          >
            →
          </button>
          <button
            onClick={() => onNavigate('TODAY')}
            className="px-3 py-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors text-sm font-medium"
          >
            今天
          </button>
        </div>
        
        <div className="flex items-center space-x-2">
          {Object.values(Views).map(view => (
            <button
              key={view}
              onClick={() => onView(view)}
              className={clsx(
                'px-3 py-2 text-sm font-medium rounded-md transition-colors',
                currentView === view
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              )}
            >
              {view === Views.MONTH && '月'}
              {view === Views.WEEK && '周'}
              {view === Views.DAY && '日'}
              {view === Views.AGENDA && '列表'}
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="h-full bg-gray-50 p-4">
      <div className="h-full bg-white rounded-lg shadow-sm border">
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ height: 'calc(100vh - 160px)' }}
          onSelectEvent={handleSelectEvent}
          onSelectSlot={handleSelectSlot}
          selectable
          onNavigate={handleNavigate}
          onView={handleView}
          view={currentView}
          date={selectedDate}
          eventPropGetter={eventStyleGetter}
          formats={formats}
          components={{
            toolbar: CustomToolbar
          }}
          messages={{
            next: '下一页',
            previous: '上一页',
            today: '今天',
            month: '月',
            week: '周',
            day: '日',
            agenda: '列表',
            date: '日期',
            time: '时间',
            event: '事件',
            noEventsInRange: '这个时间范围内没有事件',
            showMore: (total) => `+${total} 更多`
          }}
          step={30}
          timeslots={2}
          min={new Date(2024, 0, 1, 8, 0)} // 上午8点开始
          max={new Date(2024, 0, 1, 20, 0)} // 晚上8点结束
          popup
          popupOffset={30}
          doNotCloseOnSelect={false}
        />
      </div>
      
      {/* 状态图例 */}
      <div className="mt-4 bg-white rounded-lg shadow-sm border p-4">
        <h3 className="text-sm font-medium text-gray-900 mb-3">状态说明</h3>
        <div className="flex flex-wrap gap-4 text-xs">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded bg-blue-500"></div>
            <span className="text-gray-600">未执行</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded bg-green-500"></div>
            <span className="text-gray-600">已完成</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded bg-yellow-500"></div>
            <span className="text-gray-600">已过期</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded bg-gray-500 opacity-60"></div>
            <span className="text-gray-600">已跳过</span>
          </div>
        </div>
      </div>
    </div>
  );
};