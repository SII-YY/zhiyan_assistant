import React, { useEffect, useState } from 'react';
import { Spin, Empty, Select } from 'antd';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { fetchTaskCompletionByMonth } from '../../store/slices/analyticsSlice';

const { Option } = Select;

interface TaskCompletionChartProps {
  loading?: boolean;
  userId?: string;
}

const TaskCompletionChart: React.FC<TaskCompletionChartProps> = ({ loading: externalLoading, userId }) => {
  const dispatch = useDispatch();
  const { taskCompletionByMonth, loading } = useSelector((state: RootState) => state.analytics);
  const [months, setMonths] = useState(12);
  const [internalLoading, setInternalLoading] = useState(false);

  // 加载数据
  useEffect(() => {
    const loadData = async () => {
      setInternalLoading(true);
      try {
        await dispatch(fetchTaskCompletionByMonth({ months, userId }));
      } catch (error) {
        console.error('加载任务完成趋势数据失败:', error);
      } finally {
        setInternalLoading(false);
      }
    };

    loadData();
  }, [dispatch, months, userId]);

  // 处理月份选择变化
  const handleMonthsChange = (value: number) => {
    setMonths(value);
  };

  // 渲染加载状态
  if (externalLoading || internalLoading || loading.taskCompletion) {
    return (
      <div style={{ textAlign: 'center', padding: '50px 0' }}>
        <Spin />
      </div>
    );
  }

  // 渲染空数据状态
  if (!taskCompletionByMonth || taskCompletionByMonth.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '50px 0' }}>
        <Empty description="暂无数据" />
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <Select
          value={months}
          onChange={handleMonthsChange}
          style={{ width: 120 }}
        >
          <Option value={3}>最近3个月</Option>
          <Option value={6}>最近6个月</Option>
          <Option value={12}>最近12个月</Option>
          <Option value={24}>最近24个月</Option>
        </Select>
      </div>
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={taskCompletionByMonth}
            margin={{
              top: 20,
              right: 30,
              left: 20,
              bottom: 5,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="month" 
              tick={{ fontSize: 12 }}
            />
            <YAxis 
              tick={{ fontSize: 12 }}
            />
            <Tooltip 
              formatter={(value, name) => [`${value}个任务`, '已完成任务数']}
              labelFormatter={(label) => `时间: ${label}`}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="completed_tasks" 
              stroke="#1890ff" 
              strokeWidth={2}
              name="已完成任务数"
              dot={{ fill: '#1890ff', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TaskCompletionChart;