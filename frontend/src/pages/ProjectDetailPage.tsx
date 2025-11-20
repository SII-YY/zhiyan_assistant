import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Card,
  Typography,
  Tag,
  Button,
  Space,
  Descriptions,
  Tabs,
  Table,
  Modal,
  message,
  Progress,
  Divider,
} from 'antd'
import {
  ArrowLeftOutlined,
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  CheckSquareOutlined,
} from '@ant-design/icons'
import { useAppSelector, useAppDispatch } from '../store/hooks'
import { fetchProjectById, deleteProject } from '../store/slices/projectsSlice'
import { fetchTasks, createTask } from '../store/slices/tasksSlice'
import { Project } from '../services/projectsApi'
import { Task } from '../services/tasksApi'
import ProjectForm from '../components/ProjectForm'
import TaskForm from '../components/TaskForm'
import dayjs from 'dayjs'

const { Title, Text } = Typography
const { TabPane } = Tabs

const ProjectDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  
  const {
    currentProject,
    isLoading: projectLoading,
  } = useAppSelector(state => state.projects)
  
  const {
    tasks,
    isLoading: tasksLoading,
  } = useAppSelector(state => state.tasks)
  
  const [isEditModalVisible, setIsEditModalVisible] = useState(false)
  const [isTaskModalVisible, setIsTaskModalVisible] = useState(false)

  useEffect(() => {
    if (id) {
      dispatch(fetchProjectById(id))
      dispatch(fetchTasks({ project_id: id }))
    }
  }, [id, dispatch])

  const handleEditProject = () => {
    setIsEditModalVisible(true)
  }

  const handleDeleteProject = () => {
    if (!currentProject) return
    
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除项目"${currentProject.name}"吗？此操作不可恢复。`,
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      onOk: async () => {
        const result = await dispatch(deleteProject(currentProject.id))
        if (deleteProject.fulfilled.match(result)) {
          message.success('项目删除成功')
          navigate('/projects')
        }
      },
    })
  }

  const handleCreateTask = () => {
    setIsTaskModalVisible(true)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'green'
      case 'completed':
        return 'blue'
      case 'archived':
        return 'default'
      default:
        return 'default'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return '进行中'
      case 'completed':
        return '已完成'
      case 'archived':
        return '已归档'
      default:
        return status
    }
  }

  const getTaskStatusColor = (status: string) => {
    switch (status) {
      case 'todo':
        return 'default'
      case 'in_progress':
        return 'processing'
      case 'completed':
        return 'success'
      case 'cancelled':
        return 'error'
      default:
        return 'default'
    }
  }

  const getTaskStatusText = (status: string) => {
    switch (status) {
      case 'todo':
        return '待办'
      case 'in_progress':
        return '进行中'
      case 'completed':
        return '已完成'
      case 'cancelled':
        return '已取消'
      default:
        return status
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low':
        return 'green'
      case 'medium':
        return 'orange'
      case 'high':
        return 'red'
      default:
        return 'default'
    }
  }

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'low':
        return '低'
      case 'medium':
        return '中'
      case 'high':
        return '高'
      default:
        return priority
    }
  }

  const taskColumns = [
    {
      title: '任务名称',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: Task) => (
        <Button type="link" onClick={() => navigate(`/tasks/${record.id}`)}>
          {text}
        </Button>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getTaskStatusColor(status)}>
          {getTaskStatusText(status)}
        </Tag>
      ),
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: string) => (
        <Tag color={getPriorityColor(priority)}>
          {getPriorityText(priority)}
        </Tag>
      ),
    },
    {
      title: '截止日期',
      dataIndex: 'due_date',
      key: 'due_date',
      render: (date: string) => date ? dayjs(date).format('YYYY-MM-DD') : '-',
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm'),
    },
  ]

  if (!currentProject) {
    return <div>加载中...</div>
  }

  const totalTasks = currentProject.task_count || 0
  const completedTasks = currentProject.completed_task_count || 0
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  return (
    <div className="project-detail-page">
      <Card>
        <div className="page-header">
          <Space>
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate('/projects')}
            >
              返回项目列表
            </Button>
            <Title level={2}>{currentProject.name}</Title>
            <Tag color={getStatusColor(currentProject.status)}>
              {getStatusText(currentProject.status)}
            </Tag>
          </Space>
          
          <Space>
            <Button
              icon={<EditOutlined />}
              onClick={handleEditProject}
            >
              编辑项目
            </Button>
            <Button
              danger
              icon={<DeleteOutlined />}
              onClick={handleDeleteProject}
            >
              删除项目
            </Button>
          </Space>
        </div>

        <Divider />

        <Descriptions bordered column={2}>
          <Descriptions.Item label="项目描述" span={2}>
            {currentProject.description || '-'}
          </Descriptions.Item>
          <Descriptions.Item label="开始日期">
            {currentProject.start_date ? dayjs(currentProject.start_date).format('YYYY-MM-DD') : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="结束日期">
            {currentProject.end_date ? dayjs(currentProject.end_date).format('YYYY-MM-DD') : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="创建时间">
            {dayjs(currentProject.created_at).format('YYYY-MM-DD HH:mm')}
          </Descriptions.Item>
          <Descriptions.Item label="更新时间">
            {dayjs(currentProject.updated_at).format('YYYY-MM-DD HH:mm')}
          </Descriptions.Item>
          <Descriptions.Item label="任务进度" span={2}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Text>
                已完成 {completedTasks} / {totalTasks} 个任务
              </Text>
              <Progress percent={progressPercent} status={progressPercent === 100 ? 'success' : 'active'} />
            </Space>
          </Descriptions.Item>
        </Descriptions>

        <Tabs defaultActiveKey="tasks" style={{ marginTop: 24 }}>
          <TabPane
            tab={
              <span>
                <CheckSquareOutlined />
                任务列表 ({totalTasks})
              </span>
            }
            key="tasks"
          >
            <div style={{ marginBottom: 16 }}>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleCreateTask}
              >
                创建任务
              </Button>
            </div>
            
            <Table
              columns={taskColumns}
              dataSource={tasks}
              rowKey="id"
              loading={tasksLoading}
              pagination={{
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) =>
                  `第 ${range[0]}-${range[1]} 条，共 ${total} 条`,
              }}
            />
          </TabPane>
        </Tabs>
      </Card>

      <Modal
        title="编辑项目"
        open={isEditModalVisible}
        onCancel={() => setIsEditModalVisible(false)}
        footer={null}
        width={600}
      >
        <ProjectForm
          project={currentProject}
          onSuccess={() => {
            setIsEditModalVisible(false)
            dispatch(fetchProjectById(currentProject.id))
          }}
          onCancel={() => setIsEditModalVisible(false)}
        />
      </Modal>

      <Modal
        title="创建任务"
        open={isTaskModalVisible}
        onCancel={() => setIsTaskModalVisible(false)}
        footer={null}
        width={600}
      >
        <TaskForm
          projectId={currentProject.id}
          onSuccess={() => {
            setIsTaskModalVisible(false)
            dispatch(fetchTasks({ project_id: currentProject.id }))
          }}
          onCancel={() => setIsTaskModalVisible(false)}
        />
      </Modal>
    </div>
  )
}

export default ProjectDetailPage