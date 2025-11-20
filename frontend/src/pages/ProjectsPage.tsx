import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  Typography,
  Input,
  Select,
  Modal,
  message,
  Tooltip,
  Dropdown,
  MenuProps,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  SearchOutlined,
  MoreOutlined,
  ProjectOutlined,
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { useAppSelector, useAppDispatch } from '../store/hooks'
import { fetchProjects, deleteProject } from '../store/slices/projectsSlice'
import { Project } from '../services/projectsApi'
import ProjectForm from '../components/ProjectForm'
import dayjs from 'dayjs'

const { Title } = Typography
const { Search } = Input
const { Option } = Select

const ProjectsPage: React.FC = () => {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const {
    projects,
    isLoading,
    error,
  } = useAppSelector(state => state.projects)
  
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [searchText, setSearchText] = useState('')
  const [statusFilter, setStatusFilter] = useState<string | undefined>()

  useEffect(() => {
    dispatch(fetchProjects())
  }, [dispatch])

  useEffect(() => {
    if (error) {
      message.error(error)
      // Redux store中需要添加clearError action
    }
  }, [error])

  const handleCreateProject = () => {
    setEditingProject(null)
    setIsModalVisible(true)
  }

  const handleEditProject = (project: Project) => {
    setEditingProject(project)
    setIsModalVisible(true)
  }

  const handleDeleteProject = (project: Project) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除项目"${project.name}"吗？此操作不可恢复。`,
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      onOk: async () => {
        const result = await dispatch(deleteProject(project.id))
        if (deleteProject.fulfilled.match(result)) {
          message.success('项目删除成功')
        }
      },
    })
  }

  const handleViewProject = (project: Project) => {
    navigate(`/projects/${project.id}`)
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

  const getMoreMenuItems = (project: Project): MenuProps['items'] => [
    {
      key: 'view',
      icon: <EyeOutlined />,
      label: '查看详情',
      onClick: () => handleViewProject(project),
    },
    {
      key: 'edit',
      icon: <EditOutlined />,
      label: '编辑',
      onClick: () => handleEditProject(project),
    },
    {
      type: 'divider',
    },
    {
      key: 'delete',
      icon: <DeleteOutlined />,
      label: '删除',
      danger: true,
      onClick: () => handleDeleteProject(project),
    },
  ]

  const columns: ColumnsType<Project> = [
    {
      title: '项目名称',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <Space>
          <ProjectOutlined />
          <span>{text}</span>
        </Space>
      ),
      filteredValue: searchText ? [searchText] : null,
      onFilter: (value, record) =>
        record.name.toLowerCase().includes(value.toString().toLowerCase()),
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={getStatusColor(status)}>
          {getStatusText(status)}
        </Tag>
      ),
      filters: [
        { text: '进行中', value: 'active' },
        { text: '已完成', value: 'completed' },
        { text: '已归档', value: 'archived' },
      ],
      filteredValue: statusFilter ? [statusFilter] : null,
      onFilter: (value, record) => record.status === value,
    },
    {
      title: '开始日期',
      dataIndex: 'start_date',
      key: 'start_date',
      render: (date) => date ? dayjs(date).format('YYYY-MM-DD') : '-',
      sorter: (a, b) => {
        if (!a.start_date) return -1
        if (!b.start_date) return 1
        return dayjs(a.start_date).unix() - dayjs(b.start_date).unix()
      },
    },
    {
      title: '结束日期',
      dataIndex: 'end_date',
      key: 'end_date',
      render: (date) => date ? dayjs(date).format('YYYY-MM-DD') : '-',
      sorter: (a, b) => {
        if (!a.end_date) return -1
        if (!b.end_date) return 1
        return dayjs(a.end_date).unix() - dayjs(b.end_date).unix()
      },
    },
    {
      title: '任务进度',
      key: 'progress',
      render: (_, record) => {
        const total = record.task_count || 0
        const completed = record.completed_task_count || 0
        
        if (total === 0) return '-'
        
        return `${completed}/${total} (${Math.round((completed / total) * 100)}%)`
      },
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date) => dayjs(date).format('YYYY-MM-DD HH:mm'),
      sorter: (a, b) => dayjs(a.created_at).unix() - dayjs(b.created_at).unix(),
    },
    {
      title: '操作',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Tooltip title="查看详情">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => handleViewProject(record)}
            />
          </Tooltip>
          <Tooltip title="编辑">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleEditProject(record)}
            />
          </Tooltip>
          <Dropdown menu={{ items: getMoreMenuItems(record) }} trigger={['click']}>
            <Button type="text" icon={<MoreOutlined />} />
          </Dropdown>
        </Space>
      ),
    },
  ]

  return (
    <div className="projects-page">
      <Card>
        <div className="page-header">
          <Title level={2}>项目管理</Title>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleCreateProject}
          >
            创建项目
          </Button>
        </div>

        <div className="filters-container">
          <Space size="middle">
            <Search
              placeholder="搜索项目名称"
              allowClear
              style={{ width: 250 }}
              onSearch={setSearchText}
              onChange={(e) => e.target.value === '' && setSearchText('')}
            />
            <Select
              placeholder="筛选状态"
              allowClear
              style={{ width: 150 }}
              value={statusFilter}
              onChange={setStatusFilter}
            >
              <Option value="active">进行中</Option>
              <Option value="completed">已完成</Option>
              <Option value="archived">已归档</Option>
            </Select>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={projects}
          rowKey="id"
          loading={isLoading}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `第 ${range[0]}-${range[1]} 条，共 ${total} 条`,
          }}
        />
      </Card>

      <Modal
        title={editingProject ? '编辑项目' : '创建项目'}
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        width={600}
      >
        <ProjectForm
          project={editingProject}
          onSuccess={() => {
            setIsModalVisible(false)
            dispatch(fetchProjects())
          }}
          onCancel={() => setIsModalVisible(false)}
        />
      </Modal>
    </div>
  )
}

export default ProjectsPage