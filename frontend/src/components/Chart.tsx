import React, { useEffect, useRef, useState } from 'react';
import {
  Card,
  Select,
  Space,
  Typography,
  Button,
  Tooltip,
  Row,
  Col,
  Spin
} from 'antd';
import {
  DownloadOutlined,
  FullscreenOutlined,
  SettingOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import * as echarts from 'echarts';

const { Option } = Select;
const { Title } = Typography;

interface ChartData {
  name: string;
  value: number;
  [key: string]: any;
}

interface ChartConfig {
  title?: string;
  type: 'line' | 'bar' | 'pie' | 'scatter' | 'gauge' | 'radar';
  data: ChartData[];
  height?: number | string;
  showLegend?: boolean;
  showDataZoom?: boolean;
  showToolbox?: boolean;
  [key: string]: any;
}

interface ChartProps {
  config: ChartConfig;
  loading?: boolean;
  onChartReady?: (chart: echarts.ECharts) => void;
  onDataPointClick?: (params: any) => void;
  style?: React.CSSProperties;
  className?: string;
}

const Chart: React.FC<ChartProps> = ({
  config,
  loading = false,
  onChartReady,
  onDataPointClick,
  style,
  className
}) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const [chart, setChart] = useState<echarts.ECharts | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // 初始化图表
  useEffect(() => {
    if (chartRef.current) {
      const chartInstance = echarts.init(chartRef.current);
      setChart(chartInstance);
      
      if (onChartReady) {
        onChartReady(chartInstance);
      }
      
      // 响应式调整
      const resizeHandler = () => {
        chartInstance.resize();
      };
      
      window.addEventListener('resize', resizeHandler);
      
      return () => {
        window.removeEventListener('resize', resizeHandler);
        chartInstance.dispose();
      };
    }
  }, []);

  // 更新图表配置
  useEffect(() => {
    if (chart && config) {
      const option = generateChartOption(config);
      chart.setOption(option, true);
      
      // 添加点击事件
      if (onDataPointClick) {
        chart.off('click');
        chart.on('click', (params) => {
          onDataPointClick(params);
        });
      }
    }
  }, [chart, config, onDataPointClick]);

  // 生成图表配置
  const generateChartOption = (chartConfig: ChartConfig): echarts.EChartsOption => {
    const { type, data, title, showLegend = true, showDataZoom = false, showToolbox = true, ...rest } = chartConfig;
    
    const baseOption = {
      title: title ? {
        text: title,
        left: 'center'
      } : undefined,
      tooltip: {
        trigger: type === 'pie' ? 'item' : 'axis'
      },
      legend: showLegend ? {
        bottom: 10
      } : undefined,
      toolbox: showToolbox ? {
        feature: {
          saveAsImage: { title: '保存为图片' },
          dataView: { title: '数据视图', readOnly: false },
          magicType: { 
            title: {
              line: '切换为折线图',
              bar: '切换为柱状图',
              stack: '切换为堆叠图'
            },
            type: ['line', 'bar', 'stack'] 
          },
          restore: { title: '还原' }
        }
      } : undefined,
      ...rest
    };

    switch (type) {
      case 'line':
        return {
          ...baseOption,
          xAxis: {
            type: 'category',
            data: data.map(item => item.name)
          },
          yAxis: {
            type: 'value'
          },
          series: [{
            name: title || '数据',
            type: 'line',
            data: data.map(item => item.value),
            smooth: true,
            areaStyle: rest.areaStyle || {}
          }],
          dataZoom: showDataZoom ? [
            {
              type: 'inside',
              start: 0,
              end: 100
            },
            {
              start: 0,
              end: 100
            }
          ] : undefined
        };

      case 'bar':
        return {
          ...baseOption,
          xAxis: {
            type: 'category',
            data: data.map(item => item.name)
          },
          yAxis: {
            type: 'value'
          },
          series: [{
            name: title || '数据',
            type: 'bar',
            data: data.map(item => item.value),
            itemStyle: {
              borderRadius: [4, 4, 0, 0]
            }
          }],
          dataZoom: showDataZoom ? [
            {
              type: 'inside',
              start: 0,
              end: 100
            },
            {
              start: 0,
              end: 100
            }
          ] : undefined
        };

      case 'pie':
        return {
          ...baseOption,
          series: [{
            name: title || '数据',
            type: 'pie',
            radius: rest.radius || '50%',
            data: data,
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            },
            label: {
              formatter: '{b}: {c} ({d}%)'
            }
          }]
        };

      case 'scatter':
        return {
          ...baseOption,
          xAxis: {
            type: 'value',
            splitLine: {
              lineStyle: {
                type: 'dashed'
              }
            }
          },
          yAxis: {
            type: 'value',
            splitLine: {
              lineStyle: {
                type: 'dashed'
              }
            }
          },
          series: [{
            name: title || '数据',
            type: 'scatter',
            data: data.map(item => [item.x || item.name, item.y || item.value]),
            symbolSize: rest.symbolSize || function(data: any) {
              return Math.sqrt(data[1]) * 2;
            }
          }]
        };

      case 'gauge':
        return {
          ...baseOption,
          series: [{
            name: title || '仪表盘',
            type: 'gauge',
            detail: {
              formatter: '{value}%'
            },
            data: data.length > 0 ? [data[0]] : [{ value: 0, name: '完成率' }]
          }]
        };

      case 'radar':
        return {
          ...baseOption,
          radar: {
            indicator: data.map(item => ({
              name: item.name,
              max: item.max || 100
            }))
          },
          series: [{
            name: title || '雷达图',
            type: 'radar',
            data: [{
              value: data.map(item => item.value),
              name: rest.seriesName || '数据'
            }]
          }]
        };

      default:
        return baseOption;
    }
  };

  // 刷新图表
  const handleRefresh = () => {
    if (chart) {
      chart.resize();
    }
  };

  // 导出图表
  const handleExport = () => {
    if (chart) {
      const url = chart.getDataURL({
        type: 'png',
        pixelRatio: 2,
        backgroundColor: '#fff'
      });
      
      const a = document.createElement('a');
      a.href = url;
      a.download = `${config.title || 'chart'}.png`;
      a.click();
    }
  };

  // 全屏显示
  const handleFullscreen = () => {
    if (chartRef.current) {
      if (!isFullscreen) {
        chartRef.current.requestFullscreen?.();
        setIsFullscreen(true);
      } else {
        document.exitFullscreen?.();
        setIsFullscreen(false);
      }
    }
  };

  return (
    <Card
      title={
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={4} style={{ margin: 0 }}>
              {config.title}
            </Title>
          </Col>
          <Col>
            <Space>
              <Tooltip title="刷新">
                <Button
                  type="text"
                  icon={<ReloadOutlined />}
                  onClick={handleRefresh}
                />
              </Tooltip>
              <Tooltip title="导出">
                <Button
                  type="text"
                  icon={<DownloadOutlined />}
                  onClick={handleExport}
                />
              </Tooltip>
              <Tooltip title="全屏">
                <Button
                  type="text"
                  icon={<FullscreenOutlined />}
                  onClick={handleFullscreen}
                />
              </Tooltip>
              <Tooltip title="设置">
                <Button
                  type="text"
                  icon={<SettingOutlined />}
                />
              </Tooltip>
            </Space>
          </Col>
        </Row>
      }
      bodyStyle={{ padding: 0 }}
      style={style}
      className={className}
    >
      <Spin spinning={loading}>
        <div
          ref={chartRef}
          style={{
            width: '100%',
            height: config.height || 300
          }}
        />
      </Spin>
    </Card>
  );
};

export default Chart;