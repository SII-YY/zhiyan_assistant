import React, { useEffect, useState } from 'react'
import { 
  Table, 
  Button, 
  Space, 
  Tag, 
  Modal, 
  message, 
  Input, 
  Select, 
  DatePicker, 
  Card, 
  Row, 
  Col, 
  Tooltip,
  Dropdown,
  Menu
} from 'antd'
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  EyeOutlined,
  FilterOutlined,
  MoreOutlined,
  SplitCellsOutlined,
  CalendarOutlined
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useAppSelector, useAppDispatch } from '../store/hooks'
import { 
  fetchTasks, 
  deleteTask, 
  aiDecomposeTask,
  clearError 
} from '../store/slices/tasksSlice'
import { fetchProjects } from '../store/slices/projectsSlice'
import TaskForm from '../components/TaskForm'
import dayjs from 'dayjs'
import type { ColumnsType } from 'antd/es/table'
import type { Task } from '../services/tasksApi'

const { Option } = Select
const { Search } = Input
const { RangePicker } = DatePicker

const TasksPage: React.FC = () => {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { tasks, isLoading, error } = useAppSelector(state => state.tasks)
  const { projects } = useAppSelector(state => state.projects)
  
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [searchText, setSearchText] = useState('')
  const [statusFilter, setStatusFilter] = useState<string | undefined>()
  const [priorityFilter, setPriorityFilter] = useState<string | undefined>()
  const [projectFilter, setProjectFilter] = useState<string | undefined>()
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null)

  useEffect(() => {
    dispatch(fetchTasks())
    dispatch(fetchProjects())
  }, [dispatch])

  useEffect(() => {
    if (error) {
      message.error(error)
      dispatch(clearError())
    }
  }, [error, dispatch])

  const handleCreateTask = () => {
    setEditingTask(null)
    setIsModalVisible(true)
  }

  const handleEditTask = (task: Task) => {
    setEditingTask(task)
    setIsModalVisible(true)
  }

  const handleDeleteTask = (task: Task) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除任务"${task.title}"吗？`,
      okText: '确认',
      cancelText: '取消',
      onOk: () => {
        dispatch(deleteTask(task.id))
      }
    })
  }

  const handleViewTask = (task: Task) => {
    navigate(`/tasks/${task.id}`)
  }

  const handleAIDecompose = (task: Task) => {
    Modal.confirm({
      title: 'AI任务分解',
      content: `确定要使用AI分解任务"${task.title}"吗？`,
      okText: '确认',
      cancelText: '取消',
      onOk: () => {
        dispatch(aiDecomposeTask(task.id))
        message.success('AI任务分解已启动，请稍后查看结果')
      }
    })
  }

  const handleSearch = () => {
    dispatch(fetchTasks({
      search: searchText,
      status: statusFilter as any,
      priority: priorityFilter as any,
      project_id: projectFilter,
      due_date_start: dateRange?.[0]?.format('YYYY-MM-DD'),
      due_date_end: dateRange?.[1]?.format('YYYY-MM-DD')
    }))
  }

  const handleResetFilters = () => {
    setSearchText('')
    setStatusFilter(undefined)
    setPriorityFilter(undefined)
    setProjectFilter(undefined)
    setDateRange(null)
    dispatch(fetchTasks())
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

  const columns: ColumnsType<Task> = [
    {
      title: '任务标题',
      dataIndex: 'title',
      key: 'title',
      render: (text, record) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>{text}</div>
          {record.description && (
            <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
              {record.description.length > 50 
                ? `${record.description.substring(0, 50)}...` 
                : record.description}
            </div>
          )}
        </div>
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={getStatusColor(status)}>
          {status === 'todo' ? '待办' : 
           status === 'in_progress' ? '进行中' : 
           status === 'completed' ? '已完成' : '已取消'}
        </Tag>
      )
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority) => (
        <Tag color={getPriorityColor(priority)}>
          {priority === 'high' ? '高' : 
           priority === 'medium' ? '中' : '低'}
        </Tag>
      )
    },
    {
      title: '所属项目',
      dataIndex: 'project_name',
      key: 'project_name',
      render: (projectName) => projectName || '-'
    },
    {
      title: '截止日期',
      dataIndex: 'due_date',
      key: 'due_date',
      render: (dueDate) => dueDate ? dayjs(dueDate).format('YYYY-MM-DD') : '-'
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (createdAt) => dayjs(createdAt).format('YYYY-MM-DD')
    },
    {
      title: '操作',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <Tooltip title="查看详情">
            <Button 
              type="text" 
              icon={<EyeOutlined />} 
              onClick={() => handleViewTask(record)}
            />
          </Tooltip>
          <Tooltip title="编辑">
            <Button 
              type="text" 
              icon={<EditOutlined />} 
              onClick={() => handleEditTask(record)}
            />
          </Tooltip>
          <Tooltip title="AI分解">
            <Button 
              type="text" 
              icon={<SplitCellsOutlined />} 
              onClick={() => handleAIDecompose(record)}
            />
          </Tooltip>
          <Tooltip title="删除">
            <Button 
              type="text" 
              danger 
              icon={<DeleteOutlined />} 
              onClick={() => handleDeleteTask(record)}
            />
          </Tooltip>
        </Space>
      )
    }
  ]

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <Row gutter={[16, 16]} style={{ marginBottom: '16px' }}>
          <Col span={24}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h1>任务管理</h1>
              <Button 
                type="primary" 
                icon={<PlusOutlined />} 
                onClick={handleCreateTask}
              >
                创建任务
              </Button>
            </div>
          </Col>
        </Row>

        <Row gutter={[16, 16]} style={{ marginBottom: '16px' }}>
          <Col xs={24} sm={12} md={6}>
            <Search
              placeholder="搜索任务"
              allowClear
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onSearch={handleSearch}
            />
          </Col>
          <Col xs={24} sm={12} md={4}>
            <Select
              placeholder="状态筛选"
              allowClear
              style={{ width: '100%' }}
              value={statusFilter}
              onChange={setStatusFilter}
            >
              <Option value="todo">待办</Option>
              <Option value="in_progress">进行中</Option>
              <Option value="completed">已完成</Option>
              <Option value="cancelled">已取消</Option>
            </Select>
          </Col>
          <Col xs={24} sm={12} md={4}>
            <Select
              placeholder="优先级筛选"
              allowClear
              style={{ width: '100%' }}
              value={priorityFilter}
              onChange={setPriorityFilter}
            >
              <Option value="high">高</Option>
              <Option value="medium">中</Option>
              <Option value="low">低</Option>
            </Select>
          </Col>
          <Col xs={24} sm={12} md={4}>
            <Select
              placeholder="项目筛选"
              allowClear
              style={{ width: '100%' }}
              value={projectFilter}
              onChange={setProjectFilter}
            >
              {projects.map((project: any) => (
                <Option key={project.id} value={project.id}>{project.name}</Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <RangePicker
              style={{ width: '100%' }}
              value={dateRange}
              onChange={setDateRange}
              placeholder={['开始日期', '结束日期']}
            />
          </Col>
        </Row>

        <Row style={{ marginBottom: '16px' }}>
          <Col>
            <Space>
              <Button icon={<FilterOutlined />} onClick={handleSearch}>
                应用筛选
              </Button>
              <Button onClick={handleResetFilters}>
                重置筛选
              </Button>
            </Space>
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={tasks}
          rowKey="id"
          loading={isLoading}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`
          }}
        />
      </Card>

      <Modal
        title={editingTask ? '编辑任务' : '创建任务'}
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        width={800}
      >
        <TaskForm
          task={editingTask}
          onSuccess={() => {
            setIsModalVisible(false)
            dispatch(fetchTasks())
          }}
          onCancel={() => setIsModalVisible(false)}
        />
      </Modal>
    </div>
  )
}

export default TasksPage