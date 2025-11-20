import React, { useEffect, useState } from 'react'
import { 
  Form, 
  Input, 
  Select, 
  DatePicker, 
  TimePicker, 
  Switch, 
  InputNumber, 
  Button, 
  Space, 
  message,
  Row,
  Col,
  ColorPicker
} from 'antd'
import { useAppSelector, useAppDispatch } from '../store/hooks'
import { createEvent, updateEvent } from '../store/slices/eventsSlice'
import { fetchProjects } from '../store/slices/projectsSlice'
import { fetchTasks } from '../store/slices/tasksSlice'
import type { Event, CreateEventRequest, UpdateEventRequest } from '../services/eventsApi'
import type { CalendarEvent } from '../store/slices/calendarSlice'
import dayjs from 'dayjs'

const { Option } = Select
const { TextArea } = Input

interface EventFormProps {
  event?: Event | CalendarEvent | null
  onSuccess?: () => void
  onCancel?: () => void
}

const EventForm: React.FC<EventFormProps> = ({ event, onSuccess, onCancel }) => {
  const [form] = Form.useForm()
  const dispatch = useAppDispatch()
  const { isLoading } = useAppSelector(state => state.events)
  const { projects } = useAppSelector(state => state.projects)
  const { tasks } = useAppSelector(state => state.tasks)
  const [isAllDay, setIsAllDay] = useState(false)
  const [color, setColor] = useState('#1890ff')

  useEffect(() => {
    dispatch(fetchProjects({}))
    dispatch(fetchTasks({}))
  }, [dispatch])

  useEffect(() => {
    if (event) {
      // 处理不同类型的事件对象
      const isCalendarEvent = 'startTime' in event
      const startTime = isCalendarEvent ? dayjs(event.startTime) : dayjs(event.start_time)
      const endTime = isCalendarEvent ? dayjs(event.endTime) : dayjs(event.end_time)
      const isAllDay = isCalendarEvent ? event.allDay : event.is_all_day
      // 从Event类型获取color，CalendarEvent类型没有color属性，使用默认值
      const eventColor = isCalendarEvent ? '#1890ff' : (event as any).color || '#1890ff'
      
      form.setFieldsValue({
        title: event.title,
        description: event.description,
        start_date: startTime,
        start_time: startTime,
        end_date: endTime,
        end_time: endTime,
        location: isCalendarEvent ? event.location : event.location,
        is_all_day: isAllDay,
        reminder_minutes: isCalendarEvent ? undefined : event.reminder_minutes,
        task_id: isCalendarEvent ? event.taskId : event.task_id,
        project_id: isCalendarEvent ? event.projectId : event.project_id
      })
      
      setIsAllDay(isAllDay)
      setColor(eventColor)
    } else {
      form.resetFields()
      setColor('#1890ff')
    }
  }, [event, form])

  const handleSubmit = async (values: any) => {
    try {
      let start_time, end_time
      
      if (values.is_all_day) {
        start_time = values.start_date.startOf('day').toISOString()
        end_time = values.end_date.endOf('day').toISOString()
      } else {
        start_time = dayjs(`${values.start_date.format('YYYY-MM-DD')} ${values.start_time.format('HH:mm')}`).toISOString()
        end_time = dayjs(`${values.end_date.format('YYYY-MM-DD')} ${values.end_time.format('HH:mm')}`).toISOString()
      }

      const requestData: CreateEventRequest | UpdateEventRequest = {
        title: values.title,
        description: values.description,
        start_time,
        end_time,
        location: values.location,
        is_all_day: values.is_all_day,
        reminder_minutes: values.reminder_minutes,
        task_id: values.task_id,
        project_id: values.project_id,
        color
      }

      if (event) {
        // 处理不同类型的事件对象
        const isCalendarEvent = 'startTime' in event
        const eventId = isCalendarEvent ? event.id : event.id
        
        await dispatch(updateEvent({ id: eventId, eventData: requestData }))
        message.success('日程更新成功')
      } else {
        await dispatch(createEvent(requestData))
        message.success('日程创建成功')
      }

      if (onSuccess) {
        onSuccess()
      }
    } catch (error) {
      // 错误已在store中处理
    }
  }

  const handleIsAllDayChange = (checked: boolean) => {
    setIsAllDay(checked)
  }

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
    >
      <Row gutter={16}>
        <Col span={24}>
          <Form.Item
            name="title"
            label="日程标题"
            rules={[{ required: true, message: '请输入日程标题' }]}
          >
            <Input placeholder="输入日程标题" />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={24}>
          <Form.Item
            name="description"
            label="日程描述"
          >
            <TextArea 
              rows={4} 
              placeholder="输入日程描述" 
            />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            name="is_all_day"
            label="全天事件"
            valuePropName="checked"
            initialValue={false}
          >
            <Switch onChange={handleIsAllDayChange} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item
            name="color"
            label="颜色"
          >
            <ColorPicker
              value={color}
              onChange={(color) => setColor(color.toHexString())}
              showText
            />
          </Form.Item>
        </Col>
      </Row>

      {!isAllDay ? (
        <Row gutter={16}>
          <Col xs={24} sm={6}>
            <Form.Item
              name="start_date"
              label="开始日期"
              rules={[{ required: true, message: '请选择开始日期' }]}
            >
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={6}>
            <Form.Item
              name="start_time"
              label="开始时间"
              rules={[{ required: true, message: '请选择开始时间' }]}
            >
              <TimePicker style={{ width: '100%' }} format="HH:mm" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={6}>
            <Form.Item
              name="end_date"
              label="结束日期"
              rules={[{ required: true, message: '请选择结束日期' }]}
            >
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={6}>
            <Form.Item
              name="end_time"
              label="结束时间"
              rules={[{ required: true, message: '请选择结束时间' }]}
            >
              <TimePicker style={{ width: '100%' }} format="HH:mm" />
            </Form.Item>
          </Col>
        </Row>
      ) : (
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item
              name="start_date"
              label="开始日期"
              rules={[{ required: true, message: '请选择开始日期' }]}
            >
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              name="end_date"
              label="结束日期"
              rules={[{ required: true, message: '请选择结束日期' }]}
            >
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>
      )}

      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            name="location"
            label="地点"
          >
            <Input placeholder="输入地点" />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item
            name="reminder_minutes"
            label="提醒时间（分钟前）"
          >
            <InputNumber 
              style={{ width: '100%' }} 
              min={0} 
              placeholder="输入提醒时间" 
            />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            name="project_id"
            label="关联项目"
          >
            <Select placeholder="选择项目" allowClear>
              {projects.map((project: any) => (
                <Option key={project.id} value={project.id}>
                  {project.name}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item
            name="task_id"
            label="关联任务"
          >
            <Select placeholder="选择任务" allowClear>
              {tasks.map((task: any) => (
                <Option key={task.id} value={task.id}>
                  {task.title}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
      </Row>

      <Form.Item>
        <Space>
          <Button type="primary" htmlType="submit" loading={isLoading}>
            {event ? '更新日程' : '创建日程'}
          </Button>
          <Button onClick={onCancel}>
            取消
          </Button>
        </Space>
      </Form.Item>
    </Form>
  )
}

export default EventForm