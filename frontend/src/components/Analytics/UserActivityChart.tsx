import React, { useEffect, useState } from 'react';
import { Spin, Empty, Select, Table } from 'antd';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { fetchUserActivitySummary } from '../../store/slices/analyticsSlice';

const { Option } = Select;

interface UserActivityChartProps {
  data?: any[] | null;
  loading?: boolean;
}

const UserActivityChart: React.FC<UserActivityChartProps> = ({ data: externalData, loading: externalLoading }) => {
  const dispatch = useDispatch();
  const { userActivitySummary, loading } = useSelector((state: RootState) => state.analytics);
  const [days, setDays] = useState(30);
  const [internalLoading, setInternalLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');

  // 使用外部传入的数据或从Redux获取的数据
  const data = externalData || userActivitySummary;

  // 加载数据
  useEffect(() => {
    if (!externalData) {
      const loadData = async () => {
        setInternalLoading(true);
        try {
          await dispatch(fetchUserActivitySummary(days));
        } catch (error) {
          console.error('加载用户活动摘要数据失败:', error);
        } finally {
          setInternalLoading(false);
        }
      };

      loadData();
    }
  }, [dispatch, days, externalData]);

  // 处理天数选择变化
  const handleDaysChange = (value: number) => {
    setDays(value);
  };

  // 处理视图模式变化
  const handleViewModeChange = (value: 'chart' | 'table') => {
    setViewMode(value);
  };

  // 表格列定义
  const columns = [
    {
      title: '用户',
      dataIndex: 'name',
      key: 'name',
      render: (text: string) => <span>{text}</span>,
    },
    {
      title: '创建项目数',
      dataIndex: 'projects_created',
      key: 'projects_created',
      render: (count: number) => <span>{count || 0}</span>,
    },
    {
      title: '完成任务数',
      dataIndex: 'tasks_completed',
      key: 'tasks_completed',
      render: (count: number) => <span>{count || 0}</span>,
    },
    {
      title: '上传文件数',
      dataIndex: 'files_uploaded',
      key: 'files_uploaded',
      render: (count: number) => <span>{count || 0}</span>,
    },
  ];

  // 渲染加载状态
  if (externalLoading || internalLoading || loading.userActivity) {
    return (
      <div style={{ textAlign: 'center', padding: '50px 0' }}>
        <Spin />
      </div>
    );
  }

  // 渲染空数据状态
  if (!data || data.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '50px 0' }}>
        <Empty description="暂无数据" />
      </div>
    );
  }

  // 处理图表数据
  const chartData = data.map(item => ({
    name: item.name,
    创建项目: item.projects_created || 0,
    完成任务: item.tasks_completed || 0,
    上传文件: item.files_uploaded || 0,
  }));

  // 自定义工具提示
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ 
          backgroundColor: 'rgba(255, 255, 255, 0.95)', 
          padding: '10px', 
          border: '1px solid #ccc',
          borderRadius: '4px'
        }}>
          <p style={{ margin: 0, fontWeight: 'bold' }}>{`用户: ${label}`}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ margin: 0, color: entry.color }}>
              {`${entry.name}: ${entry.value}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Select
          value={days}
          onChange={handleDaysChange}
          style={{ width: 120 }}
        >
          <Option value={7}>最近7天</Option>
          <Option value={30}>最近30天</Option>
          <Option value={90}>最近90天</Option>
          <Option value={180}>最近180天</Option>
        </Select>
        <Select
          value={viewMode}
          onChange={handleViewModeChange}
          style={{ width: 120 }}
        >
          <Option value="chart">图表视图</Option>
          <Option value="table">表格视图</Option>
        </Select>
      </div>

      {viewMode === 'chart' ? (
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{
                top: 20,
                right: 30,
                left: 20,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="name" 
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis 
                tick={{ fontSize: 12 }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="创建项目" fill="#8884d8" />
              <Bar dataKey="完成任务" fill="#82ca9d" />
              <Bar dataKey="上传文件" fill="#ffc658" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <Table
          columns={columns}
          dataSource={data}
          rowKey="user_id"
          pagination={{ pageSize: 10 }}
          scroll={{ x: true }}
        />
      )}
    </div>
  );
};

export default UserActivityChart;