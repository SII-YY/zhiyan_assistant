import React, { useEffect, useState } from 'react';
import { Card, Tabs, Spin, Alert, Row, Col, DatePicker, Select, Button, Space } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import {
  fetchDashboardStats,
  fetchProjectProgress,
  fetchTaskCompletionByMonth,
  fetchTaskStatusDistribution,
  fetchProjectTypeDistribution,
  fetchFileTypeDistribution,
  fetchUserActivitySummary,
  setTimeRange,
  clearError
} from '../store/slices/analyticsSlice';
import Dashboard from '../components/Analytics/Dashboard';
import ProjectProgressChart from '../components/Analytics/ProjectProgressChart';
import TaskCompletionChart from '../components/Analytics/TaskCompletionChart';
import TaskStatusDistributionChart from '../components/Analytics/TaskStatusChart';
import ProjectTypeDistributionChart from '../components/Analytics/ProjectTypeChart';
import FileTypeDistributionChart from '../components/Analytics/FileTypeChart';
import UserActivityChart from '../components/Analytics/UserActivityChart';
import { ReloadOutlined, DownloadOutlined } from '@ant-design/icons';

const { RangePicker } = DatePicker;
const { Option } = Select;

const { TabPane } = Tabs;

const AnalyticsPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    loading,
    error,
    timeRange,
    dashboardStats,
    projectProgress,
    taskCompletionByMonth,
    taskStatusDistribution,
    projectTypeDistribution,
    fileTypeDistribution,
    userActivitySummary
  } = useSelector((state: RootState) => state.analytics);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [userId, setUserId] = useState<string | undefined>(undefined);
  const [months, setMonths] = useState(6);
  const [days, setDays] = useState(30);

  // 加载仪表板数据
  useEffect(() => {
    dispatch(fetchDashboardStats());
  }, [dispatch]);

  // 加载项目进度数据
  useEffect(() => {
    dispatch(fetchProjectProgress({ userId }));
  }, [dispatch, userId]);

  // 加载任务完成趋势数据
  useEffect(() => {
    dispatch(fetchTaskCompletionByMonth({ months, userId }));
  }, [dispatch, months, userId]);

  // 加载任务状态分布数据
  useEffect(() => {
    dispatch(fetchTaskStatusDistribution({ userId }));
  }, [dispatch, userId]);

  // 加载项目类型分布数据
  useEffect(() => {
    dispatch(fetchProjectTypeDistribution({ userId }));
  }, [dispatch, userId]);

  // 加载文件类型分布数据
  useEffect(() => {
    dispatch(fetchFileTypeDistribution({ userId }));
  }, [dispatch, userId]);

  // 加载用户活动摘要数据
  useEffect(() => {
    dispatch(fetchUserActivitySummary(days));
  }, [dispatch, days]);

  // 处理时间范围变化
  const handleTimeRangeChange = (range: string) => {
    dispatch(setTimeRange(range as any));
    // 根据时间范围重新加载数据
    dispatch(fetchDashboardStats());
    dispatch(fetchProjectProgress({ userId }));
    dispatch(fetchTaskCompletionByMonth({ months, userId }));
    dispatch(fetchTaskStatusDistribution({ userId }));
    dispatch(fetchProjectTypeDistribution({ userId }));
    dispatch(fetchFileTypeDistribution({ userId }));
    dispatch(fetchUserActivitySummary(days));
  };

  // 处理用户筛选变化
  const handleUserChange = (value: string) => {
    setUserId(value || undefined);
  };

  // 处理月份数变化
  const handleMonthsChange = (value: number) => {
    setMonths(value);
  };

  // 处理天数变化
  const handleDaysChange = (value: number) => {
    setDays(value);
  };

  // 刷新数据
  const handleRefresh = () => {
    dispatch(fetchDashboardStats());
    dispatch(fetchProjectProgress({ userId }));
    dispatch(fetchTaskCompletionByMonth({ months, userId }));
    dispatch(fetchTaskStatusDistribution({ userId }));
    dispatch(fetchProjectTypeDistribution({ userId }));
    dispatch(fetchFileTypeDistribution({ userId }));
    dispatch(fetchUserActivitySummary(days));
  };

  // 处理标签页变化
  const handleTabChange = (key: string) => {
    setActiveTab(key);
  };

  // 清除错误
  const handleClearError = (errorType: string) => {
    dispatch(clearError(errorType));
  };

  // 渲染错误提示
  const renderErrorAlert = (errorType: string, errorMessage: string | null) => {
    if (!errorMessage) return null;
    
    return (
      <Alert
        message="错误"
        description={errorMessage}
        type="error"
        closable
        onClose={() => handleClearError(errorType)}
        style={{ marginBottom: 16 }}
      />
    );
  };

  // 渲染加载状态
  const renderLoading = (type: string) => {
    if (!loading[type as keyof typeof loading]) return null;
    
    return (
      <div style={{ textAlign: 'center', padding: '20px 0' }}>
        <Spin size="large" />
      </div>
    );
  };



  return (
    <div style={{ padding: '24px' }}>
      <Card title="数据分析" style={{ marginBottom: 16 }}>
        <Row gutter={16} align="middle">
          <Col>
            <span>时间范围：</span>
            <Select
              value={timeRange}
              onChange={handleTimeRangeChange}
              style={{ width: 150, marginLeft: 8 }}
            >
              <Option value="today">今天</Option>
              <Option value="yesterday">昨天</Option>
              <Option value="last-7-days">最近7天</Option>
              <Option value="last-30-days">最近30天</Option>
              <Option value="last-90-days">最近90天</Option>
              <Option value="this-month">本月</Option>
              <Option value="last-month">上月</Option>
              <Option value="this-year">今年</Option>
              <Option value="custom">自定义</Option>
            </Select>
          </Col>
          <Col>
            <span>用户：</span>
            <Select
              value={userId}
              onChange={handleUserChange}
              style={{ width: 150, marginLeft: 8 }}
              allowClear
              placeholder="全部用户"
            >
              <Option value="1">用户1</Option>
              <Option value="2">用户2</Option>
              <Option value="3">用户3</Option>
            </Select>
          </Col>
          <Col>
            <span>月份数：</span>
            <Select
              value={months}
              onChange={handleMonthsChange}
              style={{ width: 100, marginLeft: 8 }}
            >
              <Option value={3}>3个月</Option>
              <Option value={6}>6个月</Option>
              <Option value={12}>12个月</Option>
            </Select>
          </Col>
          <Col>
            <span>天数：</span>
            <Select
              value={days}
              onChange={handleDaysChange}
              style={{ width: 100, marginLeft: 8 }}
            >
              <Option value={7}>7天</Option>
              <Option value={30}>30天</Option>
              <Option value={90}>90天</Option>
            </Select>
          </Col>
          <Col>
            <Space>
              <Button
                type="primary"
                icon={<ReloadOutlined />}
                onClick={handleRefresh}
              >
                刷新数据
              </Button>
              <Button
                icon={<DownloadOutlined />}
                // onClick={handleExport}
              >
                导出报表
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Tabs activeKey={activeTab} onChange={handleTabChange}>
        <Tabs.TabPane tab="仪表板" key="dashboard">
          {renderErrorAlert('dashboard', error.dashboard)}
          {renderLoading('dashboard')}
          <Dashboard data={dashboardStats} />
        </Tabs.TabPane>
        
        <Tabs.TabPane tab="项目进度" key="project-progress">
          {renderErrorAlert('projectProgress', error.projectProgress)}
          {renderLoading('projectProgress')}
          <ProjectProgressChart data={projectProgress} />
        </Tabs.TabPane>
        
        <Tabs.TabPane tab="任务完成趋势" key="task-completion">
          {renderErrorAlert('taskCompletion', error.taskCompletion)}
          {renderLoading('taskCompletion')}
          <TaskCompletionChart data={taskCompletionByMonth} />
        </Tabs.TabPane>
        
        <Tabs.TabPane tab="任务状态分布" key="task-status">
          {renderErrorAlert('taskStatus', error.taskStatus)}
          {renderLoading('taskStatus')}
          <TaskStatusDistributionChart data={taskStatusDistribution} />
        </Tabs.TabPane>
        
        <Tabs.TabPane tab="项目类型分布" key="project-type">
          {renderErrorAlert('projectType', error.projectType)}
          {renderLoading('projectType')}
          <ProjectTypeDistributionChart data={projectTypeDistribution} />
        </Tabs.TabPane>
        
        <Tabs.TabPane tab="文件类型分布" key="file-type">
          {renderErrorAlert('fileType', error.fileType)}
          {renderLoading('fileType')}
          <FileTypeDistributionChart data={fileTypeDistribution} />
        </Tabs.TabPane>
        
        <Tabs.TabPane tab="用户活动" key="user-activity">
          {renderErrorAlert('userActivity', error.userActivity)}
          {renderLoading('userActivity')}
          <UserActivityChart data={userActivitySummary} />
        </Tabs.TabPane>
      </Tabs>
    </div>
  );
};

export default AnalyticsPage;