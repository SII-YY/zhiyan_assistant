import React, { useState, useEffect } from 'react';
import { Spin, Progress, Typography, Card, Row, Col, Space, Button } from 'antd';
import { LoadingOutlined, ReloadOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

interface LoadingPageProps {
  title?: string;
  description?: string;
  progress?: number;
  showProgress?: boolean;
  redirectPath?: string;
  redirectDelay?: number;
  showRetry?: boolean;
  onRetry?: () => void;
}

const LoadingPage: React.FC<LoadingPageProps> = ({
  title = '加载中...',
  description = '请稍候，系统正在处理您的请求',
  progress = 0,
  showProgress = false,
  redirectPath,
  redirectDelay = 3000,
  showRetry = false,
  onRetry
}) => {
  const navigate = useNavigate();
  const [currentProgress, setCurrentProgress] = useState(0);
  const [loadingComplete, setLoadingComplete] = useState(false);

  useEffect(() => {
    if (showProgress) {
      const interval = setInterval(() => {
        setCurrentProgress(prev => {
          if (prev >= progress) {
            clearInterval(interval);
            if (progress >= 100) {
              setLoadingComplete(true);
              if (redirectPath) {
                setTimeout(() => {
                  navigate(redirectPath);
                }, redirectDelay);
              }
            }
            return prev;
          }
          return prev + Math.random() * 10;
        });
      }, 300);

      return () => clearInterval(interval);
    } else {
      // 如果不显示进度条，直接完成加载
      setLoadingComplete(true);
      if (redirectPath) {
        setTimeout(() => {
          navigate(redirectPath);
        }, redirectDelay);
      }
    }
  }, [progress, showProgress, redirectPath, redirectDelay, navigate]);

  const handleRetry = () => {
    setCurrentProgress(0);
    setLoadingComplete(false);
    if (onRetry) {
      onRetry();
    }
  };

  const spinIcon = <LoadingOutlined style={{ fontSize: 48 }} spin />;

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '100vh',
      padding: '20px',
      backgroundColor: '#f5f5f5'
    }}>
      <Card style={{ width: '100%', maxWidth: 500, textAlign: 'center' }}>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <Spin indicator={spinIcon} />
          
          <div>
            <Title level={3}>{title}</Title>
            <Text type="secondary">{description}</Text>
          </div>

          {showProgress && (
            <div style={{ textAlign: 'left' }}>
              <Progress 
                percent={Math.round(currentProgress)} 
                status={loadingComplete ? 'success' : 'active'}
                strokeColor={{
                  '0%': '#108ee9',
                  '100%': '#87d068',
                }}
              />
              <Text type="secondary" style={{ fontSize: 12 }}>
                {loadingComplete ? '加载完成' : `正在加载... ${Math.round(currentProgress)}%`}
              </Text>
            </div>
          )}

          {loadingComplete && redirectPath && (
            <div>
              <Text type="secondary">
                即将跳转到目标页面...
              </Text>
            </div>
          )}

          {showRetry && (
            <Button 
              icon={<ReloadOutlined />} 
              onClick={handleRetry}
              type="primary"
            >
              重试
            </Button>
          )}
        </Space>
      </Card>
    </div>
  );
};

export default LoadingPage;