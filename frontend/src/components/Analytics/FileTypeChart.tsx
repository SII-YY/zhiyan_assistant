import React from 'react';
import { Spin, Empty } from 'antd';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface FileTypeChartProps {
  data: Record<string, number> | null;
  loading: boolean;
}

// 文件类型颜色映射
const TYPE_COLORS = {
  document: '#1890FF',    // 蓝色
  image: '#52C41A',       // 绿色
  video: '#FA8C16',       // 橙色
  audio: '#722ED1',       // 紫色
  archive: '#13C2C2',     // 青色
  spreadsheet: '#FA541C', // 红橙色
  presentation: '#F5222D', // 红色
  other: '#8C8C8C',       // 灰色
};

// 文件类型显示名称映射
const TYPE_NAMES = {
  document: '文档',
  image: '图片',
  video: '视频',
  audio: '音频',
  archive: '压缩包',
  spreadsheet: '电子表格',
  presentation: '演示文稿',
  other: '其他',
};

const FileTypeChart: React.FC<FileTypeChartProps> = ({ data, loading }) => {
  // 处理数据
  const chartData = data 
    ? Object.entries(data).map(([type, count]) => ({
        name: TYPE_NAMES[type as keyof typeof TYPE_NAMES] || type,
        value: count,
        key: type,
      }))
    : [];

  // 自定义工具提示
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ 
          backgroundColor: 'rgba(255, 255, 255, 0.95)', 
          padding: '10px', 
          border: '1px solid #ccc',
          borderRadius: '4px'
        }}>
          <p style={{ margin: 0, fontWeight: 'bold' }}>{payload[0].name}</p>
          <p style={{ margin: 0 }}>{`数量: ${payload[0].value}`}</p>
          <p style={{ margin: 0 }}>{`占比: ${((payload[0].value / chartData.reduce((sum, item) => sum + item.value, 0)) * 100).toFixed(2)}%`}</p>
        </div>
      );
    }
    return null;
  };

  // 自定义标签
  const renderCustomizedLabel = (props: any) => {
    const { cx, cy, midAngle, innerRadius, outerRadius, percent } = props;
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        fontSize={12}
        fontWeight="bold"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  // 渲染加载状态
  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px 0' }}>
        <Spin />
      </div>
    );
  }

  // 渲染空数据状态
  if (!data || Object.keys(data).length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '50px 0' }}>
        <Empty description="暂无数据" />
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={renderCustomizedLabel}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={TYPE_COLORS[entry.key as keyof typeof TYPE_COLORS] || '#8884d8'} 
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend 
            verticalAlign="bottom" 
            height={36}
            formatter={(value) => <span style={{ fontSize: 12 }}>{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default FileTypeChart;