import React, { useEffect } from 'react'
import { Card, Row, Col, Statistic, Typography, List, Avatar, Tag, Button, Space } from 'antd'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { fetchProjects } from '../store/slices/projectsSlice'
import { fetchTasks } from '../store/slices/tasksSlice'
import { fetchNotifications } from '../store/slices/notificationsSlice'
import { ProjectOutlined, CheckCircleOutlined, ClockCircleOutlined, BellOutlined } from '@ant-design/icons'

const { Title, Paragraph } = Typography

const Dashboard: React.FC = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { projects, loading: projectsLoading } = useAppSelector(state => state.projects)
  const { tasks, loading: tasksLoading } = useAppSelector(state => state.tasks)
  const { notifications, loading: notificationsLoading } = useAppSelector(state => state.notifications)

  useEffect(() => {
    dispatch(fetchProjects() as any)
    dispatch(fetchTasks() as any)
    dispatch(fetchNotifications() as any)
  }, [dispatch])

  const completedTasks = tasks.filter(task => task.status === 'completed').length
  const pendingTasks = tasks.filter(task => task.status === 'pending').length
  const inProgressTasks = tasks.filter(task => task.status === 'in_progress').length

  const recentProjects = projects.slice(0, 5)
  const recentTasks = tasks.slice(0, 5)
  const unreadNotifications = notifications.filter(n => !n.read).slice(0, 5)

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>仪表板</Title>
      <Paragraph>欢迎回来！这是您的工作概览。</Paragraph>

      {/* 统计卡片 */}
      <Row gutter={16} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="项目总数"
              value={projects.length}
              prefix={<ProjectOutlined />}
              loading={projectsLoading}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="已完成任务"
              value={completedTasks}
              prefix={<CheckCircleOutlined />}
              loading={tasksLoading}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="进行中任务"
              value={inProgressTasks}
              prefix={<ClockCircleOutlined />}
              loading={tasksLoading}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="待处理任务"
              value={pendingTasks}
              prefix={<ClockCircleOutlined />}
              loading={tasksLoading}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        {/* 最近项目 */}
        <Col xs={24} lg={8}>
          <Card title="最近项目" extra={<Button type="link" onClick={() => navigate('/projects')}>查看全部</Button>}>
            <List
              dataSource={recentProjects}
              loading={projectsLoading}
              renderItem={project => (
                <List.Item>
                  <List.Item.Meta
                    avatar={<Avatar icon={<ProjectOutlined />} />}
                    title={project.name}
                    description={project.description}
                  />
                  <div>
                    <Tag color={project.status === 'active' ? 'green' : 'default'}>
                      {project.status === 'active' ? '进行中' : '已归档'}
                    </Tag>
                  </div>
                </List.Item>
              )}
            />
          </Card>
        </Col>

        {/* 最近任务 */}
        <Col xs={24} lg={8}>
          <Card title="最近任务" extra={<Button type="link" onClick={() => navigate('/tasks')}>查看全部</Button>}>
            <List
              dataSource={recentTasks}
              loading={tasksLoading}
              renderItem={task => (
                <List.Item>
                  <List.Item.Meta
                    title={task.title}
                    description={task.description}
                  />
                  <div>
                    <Tag color={
                      task.status === 'completed' ? 'green' :
                      task.status === 'in_progress' ? 'blue' : 'default'
                    }>
                      {task.status === 'completed' ? '已完成' :
                       task.status === 'in_progress' ? '进行中' : '待处理'}
                    </Tag>
                  </div>
                </List.Item>
              )}
            />
          </Card>
        </Col>

        {/* 最新通知 */}
        <Col xs={24} lg={8}>
          <Card title="最新通知" extra={<Button type="link" onClick={() => navigate('/notifications')}>查看全部</Button>}>
            <List
              dataSource={unreadNotifications}
              loading={notificationsLoading}
              renderItem={notification => (
                <List.Item>
                  <List.Item.Meta
                    avatar={<Avatar icon={<BellOutlined />} />}
                    title={notification.title}
                    description={notification.message}
                  />
                  <div>
                    <Tag color="red">未读</Tag>
                  </div>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginTop: '24px' }}>
        <Col span={24}>
          <Card title="快速操作">
            <Space wrap>
              <Button type="primary" onClick={() => navigate('/projects/new')}>创建项目</Button>
              <Button onClick={() => navigate('/tasks/new')}>创建任务</Button>
              <Button onClick={() => navigate('/calendar')}>查看日历</Button>
              <Button onClick={() => navigate('/ai-assistant')}>AI助手</Button>
              <Button onClick={() => navigate('/analytics')}>数据分析</Button>
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default Dashboard