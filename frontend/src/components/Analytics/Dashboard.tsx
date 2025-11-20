import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Progress, Select, Spin, Alert, Tabs } from 'antd';
import { 
  ProjectOutlined, 
  CheckCircleOutlined, 
  ClockCircleOutlined, 
  FileOutlined,
  CalendarOutlined,
  UserOutlined
} from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { 
  fetchDashboardStats, 
  fetchProjectProgress, 
  fetchTaskStatusDistribution,
  fetchProjectTypeDistribution,
  fetchFileTypeDistribution,
  fetchUserActivitySummary
} from '../../store/slices/analyticsSlice';
import { analyticsAPI } from '../../api/analyticsAPI';
import ProjectProgressChart from './ProjectProgressChart';
import TaskStatusChart from './TaskStatusChart';
import ProjectTypeChart from './ProjectTypeChart';
import FileTypeChart from './FileTypeChart';
import TaskCompletionChart from './TaskCompletionChart';
import UserActivityChart from './UserActivityChart';

const { Option } = Select;
const { TabPane } = Tabs;

const Dashboard: React.FC = () => {
  const dispatch = useDispatch();
  const { 
    dashboardStats, 
    projectProgress, 
    taskStatusDistribution,
    projectTypeDistribution,
    fileTypeDistribution,
    userActivitySummary,
    loading 
  } = useSelector((state: RootState) => state.analytics);
  
  const [selectedUserId, setSelectedUserId] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  // 获取用户列表（实际应用中应该从用户API获取）
  const [userList] = useState([
    { id: '', name: '全部用户' },
    { id: '1', name: '用户1' },
    { id: '2', name: '用户2' },
  ]);

  // 加载数据
  useEffect(() => {
    const loadData = async () => {
      try {
        setError(null);
        await Promise.all([
          dispatch(fetchDashboardStats(selectedUserId)),
          dispatch(fetchProjectProgress(selectedUserId)),
          dispatch(fetchTaskStatusDistribution(selectedUserId)),
          dispatch(fetchProjectTypeDistribution(selectedUserId)),
          dispatch(fetchFileTypeDistribution(selectedUserId)),
          dispatch(fetchUserActivitySummary()),
        ]);
      } catch (err: any) {
        setError(err.message || '加载数据失败');
      }
    };

    loadData();
  }, [dispatch, selectedUserId]);

  // 处理用户选择变化
  const handleUserChange = (value: string) => {
    setSelectedUserId(value === '' ? undefined : value);
  };

  // 渲染统计卡片
  const renderStatCards = () => {
    if (!dashboardStats) return null;

    const { projects, tasks, files, events } = dashboardStats;

    return (
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="项目总数"
              value={projects.total}
              prefix={<ProjectOutlined />}
              suffix={
                <span style={{ fontSize: 14, color: '#666' }}>
                  完成率: {projects.completion_rate}%
                </span>
              }
            />
            <Progress 
              percent={projects.completion_rate} 
              showInfo={false} 
              strokeColor="#52c41a"
              style={{ marginTop: 8 }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="任务总数"
              value={tasks.total}
              prefix={<CheckCircleOutlined />}
              suffix={
                <span style={{ fontSize: 14, color: '#666' }}>
                  完成率: {tasks.completion_rate}%
                </span>
              }
            />
            <Progress 
              percent={tasks.completion_rate} 
              showInfo={false} 
              strokeColor="#1890ff"
              style={{ marginTop: 8 }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="文件总数"
              value={files.total}
              prefix={<FileOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="即将到来的事件"
              value={events.upcoming}
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
      </Row>
    );
  };

  // 渲染加载状态
  if (loading.dashboard && !dashboardStats) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <p style={{ marginTop: 16 }}>加载数据中...</p>
      </div>
    );
  }

  // 渲染错误状态
  if (error) {
    return (
      <Alert
        message="加载失败"
        description={error}
        type="error"
        showIcon
        style={{ margin: '20px 0' }}
      />
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1>数据仪表板</h1>
        <Select
          style={{ width: 200 }}
          placeholder="选择用户"
          value={selectedUserId || ''}
          onChange={handleUserChange}
        >
          {userList.map(user => (
            <Option key={user.id} value={user.id}>
              {user.name}
            </Option>
          ))}
        </Select>
      </div>

      {/* 统计卡片 */}
      {renderStatCards()}

      {/* 图表区域 */}
      <Tabs defaultActiveKey="1">
        <TabPane tab="项目与任务" key="1">
          <Row gutter={16}>
            <Col span={12}>
              <Card title="项目进度" style={{ marginBottom: 16 }}>
                <ProjectProgressChart data={projectProgress} loading={loading.projectProgress} />
              </Card>
            </Col>
            <Col span={12}>
              <Card title="任务状态分布" style={{ marginBottom: 16 }}>
                <TaskStatusChart data={taskStatusDistribution} loading={loading.taskStatus} />
              </Card>
            </Col>
            <Col span={24}>
              <Card title="任务完成趋势">
                <TaskCompletionChart loading={loading.taskCompletion} />
              </Card>
            </Col>
          </Row>
        </TabPane>
        <TabPane tab="项目与文件" key="2">
          <Row gutter={16}>
            <Col span={12}>
              <Card title="项目类型分布" style={{ marginBottom: 16 }}>
                <ProjectTypeChart data={projectTypeDistribution} loading={loading.projectType} />
              </Card>
            </Col>
            <Col span={12}>
              <Card title="文件类型分布" style={{ marginBottom: 16 }}>
                <FileTypeChart data={fileTypeDistribution} loading={loading.fileType} />
              </Card>
            </Col>
          </Row>
        </TabPane>
        <TabPane tab="用户活动" key="3">
          <Row gutter={16}>
            <Col span={24}>
              <Card title="用户活动摘要">
                <UserActivityChart data={userActivitySummary} loading={loading.userActivity} />
              </Card>
            </Col>
          </Row>
        </TabPane>
      </Tabs>
    </div>
  );
};

export default Dashboard;