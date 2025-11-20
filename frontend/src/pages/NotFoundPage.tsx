import React from 'react';
import { Result, Button, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';
import { HomeOutlined, SearchOutlined, QuestionCircleOutlined } from '@ant-design/icons';

const { Paragraph, Text } = Typography;

const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  const handleGoHome = () => {
    navigate('/');
  };

  const handleSearch = () => {
    navigate('/search');
  };

  const handleHelp = () => {
    navigate('/help');
  };

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '100vh',
      padding: '20px'
    }}>
      <Result
        status="404"
        title="404"
        subTitle="抱歉，您访问的页面不存在。"
        extra={[
          <Button type="primary" key="home" icon={<HomeOutlined />} onClick={handleGoHome}>
            返回首页
          </Button>,
          <Button key="search" icon={<SearchOutlined />} onClick={handleSearch}>
            搜索内容
          </Button>,
          <Button key="help" icon={<QuestionCircleOutlined />} onClick={handleHelp}>
            获取帮助
          </Button>
        ]}
      >
        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <Paragraph>
            <Text type="secondary">
              您可以尝试以下操作：
            </Text>
          </Paragraph>
          <ul style={{ textAlign: 'left', display: 'inline-block' }}>
            <li>检查您输入的网址是否正确</li>
            <li>返回上一页并重新点击链接</li>
            <li>使用搜索功能查找您需要的内容</li>
            <li>访问网站首页浏览更多内容</li>
          </ul>
        </div>
      </Result>
    </div>
  );
};

export default NotFoundPage;