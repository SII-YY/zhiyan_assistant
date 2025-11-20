import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  Card, 
  Descriptions, 
  Tag, 
  Button, 
  Space, 
  message, 
  Spin,
  Modal,
  Tabs,
  List,
  Divider,
  Row,
  Col,
  Typography,
  Timeline,
  Empty
} from 'antd'
import { 
  EditOutlined, 
  DeleteOutlined, 
  ArrowLeftOutlined,
  SplitCellsOutlined,
  PlusOutlined,
  CalendarOutlined,
  UserOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons'
import { useAppSelector, useAppDispatch } from '../store/hooks'
import {
  fetchTaskById,
  deleteTask,
  aiDecomposeTask,
  clearError
} from '../store/slices/tasksSlice'
import {
  fetchProjects
} from '../store/slices/projectsSlice'
import TaskForm from '../components/TaskForm'
import dayjs from 'dayjs'
import type { Task } from '../services/tasksApi'

const { Title, Paragraph, Text } = Typography
const { TabPane } = Tabs

const TaskDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  
  // 从Redux store获取状态
  const { 
    currentTask, 
    isLoading, 
    error
  } = useAppSelector(state => state.tasks)
  
  const { projects } = useAppSelector(state => state.projects)
  
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [isSubtaskModalVisible, setIsSubtaskModalVisible] = useState(false)

  useEffect(() => {
    if (id) {
      dispatch(fetchTaskById(id))
    }
    dispatch(fetchProjects())
  }, [id, dispatch])

  useEffect(() => {
    if (error) {
      message.error(error)
      dispatch(clearError())
    }
  }, [error, dispatch])

  const handleEditTask = () => {
    setIsModalVisible(true)
  }

  const handleDeleteTask = () => {
    if (!currentTask) return
    
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除任务"${currentTask.title}"吗？`,
      okText: '确认',
      cancelText: '取消',
      onOk: () => {
        dispatch(deleteTask(currentTask.id))
        navigate('/tasks')
      }
    })
  }

  const handleAIDecompose = () => {
    if (!currentTask) return
    
    Modal.confirm({
      title: 'AI任务分解',
      content: `确定要使用AI分解任务"${currentTask.title}"吗？`,
      okText: '确认',
      cancelText: '取消',
      onOk: () => {
        dispatch(aiDecomposeTask(currentTask.id))
        message.success('AI任务分解已启动，请稍后查看结果')
        dispatch(fetchTaskById(currentTask.id))
      }
    })
  }

  const handleCreateSubtask = () => {
    setIsSubtaskModalVisible(true)
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'red'
      case 'medium': return 'orange'
      case 'low': return 'green'
      default: return 'default'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'green'
      case 'in_progress': return 'blue'
      case 'todo': return 'default'
      case 'cancelled': return 'red'
      default: return 'default'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircleOutlined />
      case 'in_progress': return <ClockCircleOutlined />
      case 'todo': return <ExclamationCircleOutlined />
      case 'cancelled': return <ExclamationCircleOutlined />
      default: return <ExclamationCircleOutlined />
    }
  }

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'high': return '高'
      case 'medium': return '中'
      case 'low': return '低'
      default: return priority
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'todo': return '待办'
      case 'in_progress': return '进行中'
      case 'completed': return '已完成'
      case 'cancelled': return '已取消'
      default: return status
    }
  }

  const getProjectName = (projectId?: string) => {
    if (!projectId) return '-'
    const project = projects.find(p => p.id === projectId)
    return project ? project.name : '-'
  }

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!currentTask) {
    return (
      <div style={{ padding: '24px' }}>
        <Empty description="任务不存在" />
      </div>
    )
  }

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <div style={{ marginBottom: '16px' }}>
          <Button 
            icon={<ArrowLeftOutlined />} 
            onClick={() => navigate('/tasks')}
            style={{ marginRight: '16px' }}
          >
            返回任务列表
          </Button>
          <Space>
            <Button 
              type="primary" 
              icon={<EditOutlined />} 
              onClick={handleEditTask}
            >
              编辑任务
            </Button>
            <Button 
              icon={<SplitCellsOutlined />} 
              onClick={handleAIDecompose}
            >
              AI分解
            </Button>
            <Button 
              danger 
              icon={<DeleteOutlined />} 
              onClick={handleDeleteTask}
            >
              删除任务
            </Button>
          </Space>
        </div>

        <Title level={2}>{currentTask.title}</Title>

        <Tabs defaultActiveKey="details">
          <TabPane tab="任务详情" key="details">
            <Descriptions bordered column={2}>
              <Descriptions.Item label="任务ID">{currentTask.id}</Descriptions.Item>
              <Descriptions.Item label="任务状态">
                <Tag color={getStatusColor(currentTask.status)} icon={getStatusIcon(currentTask.status)}>
                  {getStatusText(currentTask.status)}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="优先级">
                <Tag color={getPriorityColor(currentTask.priority)}>
                  {getPriorityText(currentTask.priority)}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="所属项目">
                {getProjectName(currentTask.project_id)}
              </Descriptions.Item>
              <Descriptions.Item label="截止日期">
                {currentTask.due_date ? dayjs(currentTask.due_date).format('YYYY-MM-DD') : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="创建时间">
                {dayjs(currentTask.created_at).format('YYYY-MM-DD HH:mm')}
              </Descriptions.Item>
              <Descriptions.Item label="更新时间">
                {dayjs(currentTask.updated_at).format('YYYY-MM-DD HH:mm')}
              </Descriptions.Item>
              <Descriptions.Item label="标签">
                {currentTask.tags && currentTask.tags.length > 0 ? (
                  <Space wrap>
                    {currentTask.tags.map(tag => (
                      <Tag key={tag}>{tag}</Tag>
                    ))}
                  </Space>
                ) : (
                  '-'
                )}
              </Descriptions.Item>
              <Descriptions.Item label="任务描述" span={2}>
                {currentTask.description || '-'}
              </Descriptions.Item>
            </Descriptions>
          </TabPane>

          <TabPane tab="子任务" key="subtasks">
            <div style={{ marginBottom: '16px' }}>
              <Button 
                type="primary" 
                icon={<PlusOutlined />} 
                onClick={handleCreateSubtask}
              >
                创建子任务
              </Button>
            </div>
            {currentTask.subtasks && currentTask.subtasks.length > 0 ? (
              <List
                itemLayout="horizontal"
                dataSource={currentTask.subtasks}
                renderItem={item => (
                  <List.Item
                    actions={[
                      <Button 
                        type="link" 
                        onClick={() => navigate(`/tasks/${item.id}`)}
                      >
                        查看详情
                      </Button>
                    ]}
                  >
                    <List.Item.Meta
                      title={
                        <Space>
                          <Text>{item.title}</Text>
                          <Tag color={getStatusColor(item.status)}>
                            {getStatusText(item.status)}
                          </Tag>
                          <Tag color={getPriorityColor(item.priority)}>
                            {getPriorityText(item.priority)}
                          </Tag>
                        </Space>
                      }
                      description={
                        <Space>
                          {item.due_date && (
                            <Space>
                              <CalendarOutlined />
                              <Text>{dayjs(item.due_date).format('YYYY-MM-DD')}</Text>
                            </Space>
                          )}
                          {item.project_id && (
                            <Space>
                              <UserOutlined />
                              <Text>{getProjectName(item.project_id)}</Text>
                            </Space>
                          )}
                        </Space>
                      }
                    />
                  </List.Item>
                )}
              />
            ) : (
              <Empty description="暂无子任务" />
            )}
          </TabPane>

          <TabPane tab="任务时间线" key="timeline">
            <Timeline>
              <Timeline.Item color="green">
                <Text strong>任务创建</Text>
                <br />
                <Text type="secondary">{dayjs(currentTask.created_at).format('YYYY-MM-DD HH:mm')}</Text>
              </Timeline.Item>
              {currentTask.updated_at !== currentTask.created_at && (
                <Timeline.Item color="blue">
                  <Text strong>任务更新</Text>
                  <br />
                  <Text type="secondary">{dayjs(currentTask.updated_at).format('YYYY-MM-DD HH:mm')}</Text>
                </Timeline.Item>
              )}
              {currentTask.due_date && (
                <Timeline.Item 
                  color={dayjs(currentTask.due_date).isBefore(dayjs()) ? 'red' : 'orange'}
                >
                  <Text strong>截止日期</Text>
                  <br />
                  <Text type="secondary">{dayjs(currentTask.due_date).format('YYYY-MM-DD')}</Text>
                </Timeline.Item>
              )}
            </Timeline>
          </TabPane>
        </Tabs>
      </Card>

      <Modal
        title="编辑任务"
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        width={800}
      >
        <TaskForm
          task={currentTask}
          onSuccess={() => {
            setIsModalVisible(false)
            dispatch(fetchTaskById(currentTask.id))
          }}
          onCancel={() => setIsModalVisible(false)}
        />
      </Modal>

      <Modal
        title="创建子任务"
        open={isSubtaskModalVisible}
        onCancel={() => setIsSubtaskModalVisible(false)}
        footer={null}
        width={800}
      >
        <TaskForm
          onSuccess={() => {
            setIsSubtaskModalVisible(false)
            dispatch(fetchTaskById(currentTask.id))
          }}
          onCancel={() => setIsSubtaskModalVisible(false)}
        />
      </Modal>
    </div>
  )
}

export default TaskDetailPage