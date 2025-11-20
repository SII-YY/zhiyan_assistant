import React, { useEffect, useState } from 'react'
import { 
  Card, 
  Button, 
  Space,
  Modal, 
  message, 
  Row, 
  Col, 
  Select, 
  DatePicker,
  List,
  Tag,
  Typography,
  Empty
} from 'antd'
import { 
  PlusOutlined, 
  CalendarOutlined, 
  UnorderedListOutlined, 
  BellOutlined,
  RobotOutlined,
  SyncOutlined
} from '@ant-design/icons'
import { useAppSelector, useAppDispatch } from '../store/hooks'
import { 
  fetchEvents, 
  fetchCalendarView,
  deleteEvent,
  fetchAIScheduleSuggestions
} from '../store/slices/eventsSlice'
import { fetchProjects } from '../store/slices/projectsSlice'
import { fetchTasks } from '../store/slices/tasksSlice'
import { 
  setCurrentView,
  setCurrentDate
} from '../store/slices/calendarSlice'
import EventForm from '../components/EventForm'
import dayjs from 'dayjs'
import type { CalendarEvent } from '../store/slices/calendarSlice'
import type { Dayjs } from 'dayjs'
import type { Project } from '../store/slices/projectsSlice'
import type { Task } from '../store/slices/tasksSlice'
import type { AIScheduleRequest } from '../services/eventsApi'

const { Option } = Select
const { Title, Text } = Typography
const { RangePicker } = DatePicker

const CalendarPage: React.FC = () => {
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [isAISuggestionModalVisible, setIsAISuggestionModalVisible] = useState(false)
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null)
  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs] | null>(null)
  const [projectFilter, setProjectFilter] = useState<string | undefined>()
  const [aiSuggestionParams, setAiSuggestionParams] = useState<AIScheduleRequest>({
    tasks: [],
    duration: 60,
    preferences: ''
  })

  const { 
    events, 
    isLoading, 
    error
  } = useAppSelector(state => state.events)
  
  // 将API返回的Event类型转换为CalendarEvent类型
  const calendarEvents = events.map(event => ({
    id: event.id,
    title: event.title,
    startTime: event.start_time,
    endTime: event.end_time,
    allDay: event.is_all_day,
    location: event.location,
    description: event.description,
    type: 'meeting' as const, // 默认类型
    status: 'confirmed' as const, // 默认状态
    priority: 'medium' as const, // 默认优先级
    createdBy: 'current-user', // 临时值，应该从用户状态获取
    createdAt: event.created_at || new Date().toISOString(),
    updatedAt: event.updated_at || new Date().toISOString(),
    taskId: event.task_id,
    projectId: event.project_id,
    // 保留原有字段，如果CalendarEvent接口需要
    color: event.color,
    reminderMinutes: event.reminder_minutes,
    projectName: event.project_name
  }))
  
  const { projects } = useAppSelector(state => state.projects)
  const { tasks } = useAppSelector(state => state.tasks)
  const { currentView, currentDate } = useAppSelector(state => state.calendar)
  const viewMode = currentView === 'month' ? 'calendar' : 'agenda' as const
  
  const dispatch = useAppDispatch()

  useEffect(() => {
    const startDate = dateRange?.[0]?.format('YYYY-MM-DD') || dayjs(currentDate).startOf('month').format('YYYY-MM-DD')
    const endDate = dateRange?.[1]?.format('YYYY-MM-DD') || dayjs(currentDate).endOf('month').format('YYYY-MM-DD')
    
    if (viewMode === 'calendar') {
      dispatch(fetchCalendarView({ start_date: startDate, end_date: endDate }))
    } else {
      dispatch(fetchEvents({ start_date: startDate, end_date: endDate, project_id: projectFilter }))
    }
    
    dispatch(fetchProjects({}))
    dispatch(fetchTasks({}))
  }, [viewMode, currentDate, dateRange, projectFilter, dispatch])

  useEffect(() => {
    if (error) {
      message.error(error)
      // TODO: 添加clearError action到eventsSlice
    }
  }, [error])

  const handleCreateEvent = () => {
    setEditingEvent(null as CalendarEvent | null)
    setIsModalVisible(true)
  }

  const handleEditEvent = (event: CalendarEvent) => {
    setEditingEvent(event)
    setIsModalVisible(true)
  }

  const handleDeleteEvent = (event: CalendarEvent) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除日程"${event.title}"吗？`,
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        const result = await dispatch(deleteEvent(event.id))
        if (deleteEvent.fulfilled.match(result)) {
          message.success('日程删除成功')
          handleRefresh()
        }
      }
    })
  }

  const handleAISuggestion = () => {
    setIsAISuggestionModalVisible(true)
  }

  const handleAIScheduleSuggestion = async () => {
    try {
      const result = await dispatch(fetchAIScheduleSuggestions(aiSuggestionParams))
      if (fetchAIScheduleSuggestions.fulfilled.match(result)) {
        message.success('AI日程建议已生成')
        setIsAISuggestionModalVisible(false)
        handleRefresh()
      }
    } catch (error: unknown) {
      // 错误已在store中处理
      console.error('AI日程建议失败:', error)
    }
  }

  const handleRefresh = () => {
    const startDate = dateRange?.[0]?.format('YYYY-MM-DD') || dayjs(currentDate).startOf('month').format('YYYY-MM-DD')
    const endDate = dateRange?.[1]?.format('YYYY-MM-DD') || dayjs(currentDate).endOf('month').format('YYYY-MM-DD')
    
    if (viewMode === 'calendar') {
      dispatch(fetchCalendarView({ start_date: startDate, end_date: endDate }))
    } else {
      dispatch(fetchEvents({ start_date: startDate, end_date: endDate, project_id: projectFilter }))
    }
  }

  const getEventColor = (color?: string) => {
    if (color) return color
    return '#1890ff'
  }

  const renderCalendarView = () => {
    // 简单的日历视图实现，实际项目中可以使用更专业的日历组件
    const currentDateObj = dayjs(currentDate)
    const daysInMonth = currentDateObj.daysInMonth()
    const firstDayOfMonth = currentDateObj.startOf('month').day()
    const days: JSX.Element[] = []
    
    // 添加空白格子
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>)
    }
    
    // 添加日期格子
    for (let i = 1; i <= daysInMonth; i++) {
      const currentDay = currentDateObj.date(i)
      const dayEvents = calendarEvents.filter(event => 
        dayjs(event.startTime).isSame(currentDay, 'day')
      )
      
      days.push(
        <div key={`day-${i}`} className="calendar-day">
          <div className="day-number">{i}</div>
          <div className="day-events">
            {dayEvents.slice(0, 3).map(event => (
              <div 
                key={event.id} 
                className="event-item"
                style={{ backgroundColor: getEventColor(event.color) }}
                onClick={() => handleEditEvent(event)}
              >
                {event.title}
              </div>
            ))}
            {dayEvents.length > 3 && (
              <div className="more-events">
                +{dayEvents.length - 3} 更多
              </div>
            )}
          </div>
        </div>
      )
    }
    
    return (
      <div className="calendar-grid">
        <div className="calendar-header">
          {['日', '一', '二', '三', '四', '五', '六'].map(day => (
            <div key={day} className="calendar-weekday">{day}</div>
          ))}
        </div>
        <div className="calendar-body">
          {days}
        </div>
      </div>
    )
  }

  const renderListView = () => {
    return (
      <List
        itemLayout="horizontal"
        dataSource={calendarEvents}
        renderItem={item => (
          <List.Item
            actions={[
              <Button 
                type="link" 
                onClick={() => handleEditEvent(item)}
              >
                编辑
              </Button>,
              <Button 
                type="link" 
                danger
                onClick={() => handleDeleteEvent(item)}
              >
                删除
              </Button>
            ]}
          >
            <List.Item.Meta
              title={
                <Space>
                  <span>{item.title}</span>
                  {item.allDay && <Tag color="blue">全天</Tag>}
                  {item.reminderMinutes && (
                    <Tag icon={<BellOutlined />} color="orange">
                      提醒 {item.reminderMinutes} 分钟前
                    </Tag>
                  )}
                  {item.projectName && (
                    <Tag color="green">{item.projectName}</Tag>
                  )}
                </Space>
              }
              description={
                <Space direction="vertical" size="small">
                  <Text>
                    {dayjs(item.startTime).format('YYYY-MM-DD HH:mm')} - 
                    {dayjs(item.endTime).format('YYYY-MM-DD HH:mm')}
                  </Text>
                  {item.location && <Text>地点: {item.location}</Text>}
                  {item.description && <Text>{item.description}</Text>}
                </Space>
              }
            />
          </List.Item>
        )}
      />
    )
  }

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <Row gutter={[16, 16]} style={{ marginBottom: '16px' }}>
          <Col span={24}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Title level={2}>日程管理</Title>
              <Space>
                <Button 
                  type="primary" 
                  icon={<PlusOutlined />} 
                  onClick={handleCreateEvent}
                >
                  创建日程
                </Button>
                <Button 
                  icon={<RobotOutlined />} 
                  onClick={handleAISuggestion}
                >
                  AI日程建议
                </Button>
                <Button 
                  icon={<SyncOutlined />} 
                  onClick={handleRefresh}
                >
                  刷新
                </Button>
              </Space>
            </div>
          </Col>
        </Row>

        <Row gutter={[16, 16]} style={{ marginBottom: '16px' }}>
          <Col xs={24} sm={12} md={6}>
            <DatePicker 
              picker="month"
              value={dayjs(currentDate)}
              onChange={(date) => date && dispatch(setCurrentDate(date.format('YYYY-MM-DD')))}
              style={{ width: '100%' }}
              placeholder="选择月份"
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <RangePicker
              style={{ width: '100%' }}
              value={dateRange}
              onChange={(dates) => setDateRange(dates as [Dayjs, Dayjs] | null)}
              placeholder={['开始日期', '结束日期']}
            />
          </Col>
          <Col xs={24} sm={12} md={4}>
            <Select
              placeholder="项目筛选"
              allowClear
              style={{ width: '100%' }}
              value={projectFilter}
              onChange={setProjectFilter}
            >
              {projects.map((project: Project) => (
                <Option key={project.id} value={project.id}>{project.name}</Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Space>
              <Button 
                type={viewMode === 'calendar' ? 'primary' : 'default'}
                icon={<CalendarOutlined />}
                onClick={() => dispatch(setCurrentView('month'))}
              >
                日历视图
              </Button>
              <Button 
                type={viewMode === 'agenda' ? 'primary' : 'default'}
                icon={<UnorderedListOutlined />}
                onClick={() => dispatch(setCurrentView('agenda'))}
              >
                列表视图
              </Button>
            </Space>
          </Col>
        </Row>

        <div style={{ minHeight: '500px' }}>
          {isLoading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '500px' }}>
              加载中...
            </div>
          ) : events.length === 0 ? (
            <Empty description="暂无日程" />
          ) : (
            viewMode === 'calendar' ? renderCalendarView() : renderListView()
          )}
        </div>
      </Card>

      <Modal
        title={editingEvent ? '编辑日程' : '创建日程'}
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        width={800}
      >
        <EventForm
          event={editingEvent}
          onSuccess={() => {
            setIsModalVisible(false)
            handleRefresh()
            message.success(editingEvent ? '日程更新成功' : '日程创建成功')
          }}
          onCancel={() => setIsModalVisible(false)}
        />
      </Modal>

      <Modal
        title="AI日程建议"
        open={isAISuggestionModalVisible}
        onCancel={() => setIsAISuggestionModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setIsAISuggestionModalVisible(false)}>
            取消
          </Button>,
          <Button key="submit" type="primary" onClick={handleAIScheduleSuggestion}>
            生成建议
          </Button>
        ]}
      >
        <Space direction="vertical" style={{ width: '100%' }}>
          <div>
            <Text strong>选择任务：</Text>
            <Select
              mode="multiple"
              style={{ width: '100%', marginTop: '8px' }}
              placeholder="选择要安排日程的任务"
              value={aiSuggestionParams.tasks}
              onChange={(value: string[]) => setAiSuggestionParams({...aiSuggestionParams, tasks: value})}
            >
              {tasks.map((task: Task) => (
                <Option key={task.id} value={task.id}>{task.title}</Option>
              ))}
            </Select>
          </div>
          <div>
            <Text strong>建议时长（分钟）：</Text>
            <input
              type="number"
              style={{ width: '100%', marginTop: '8px', padding: '8px' }}
              value={aiSuggestionParams.duration}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAiSuggestionParams({...aiSuggestionParams, duration: parseInt(e.target.value) || 60})}
            />
          </div>
          <div>
            <Text strong>偏好设置：</Text>
            <textarea
              style={{ width: '100%', marginTop: '8px', padding: '8px' }}
              rows={3}
              placeholder="例如：喜欢在上午处理重要任务，下午开会..."
              value={aiSuggestionParams.preferences}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setAiSuggestionParams({...aiSuggestionParams, preferences: e.target.value})}
            />
          </div>
        </Space>
      </Modal>

      <style>{`
        .calendar-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          grid-gap: 1px;
          background-color: #f0f0f0;
          border: 1px solid #f0f0f0;
        }
        
        .calendar-header {
          display: contents;
        }
        
        .calendar-weekday {
          padding: 8px;
          text-align: center;
          background-color: #fafafa;
          font-weight: bold;
        }
        
        .calendar-body {
          display: contents;
        }
        
        .calendar-day {
          min-height: 100px;
          padding: 8px;
          background-color: white;
          position: relative;
        }
        
        .calendar-day.empty {
          background-color: #fafafa;
        }
        
        .day-number {
          font-weight: bold;
          margin-bottom: 4px;
        }
        
        .day-events {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        
        .event-item {
          padding: 2px 4px;
          border-radius: 2px;
          font-size: 12px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          cursor: pointer;
        }
        
        .more-events {
          font-size: 12px;
          color: #999;
        }
      `}</style>
    </div>
  )
}

export default CalendarPage