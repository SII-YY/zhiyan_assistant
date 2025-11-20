import React, { useState } from 'react';
import { 
  Card, 
  Typography, 
  Row, 
  Col, 
  Collapse, 
  List, 
  Button, 
  Space, 
  Input, 
  Tag, 
  Divider,
  Alert,
  Anchor,
  Tabs,
  Empty
} from 'antd';
import {
  QuestionCircleOutlined,
  BookOutlined,
  VideoCameraOutlined,
  FileTextOutlined,
  MessageOutlined,
  SearchOutlined,
  CustomerServiceOutlined,
  MailOutlined,
  PhoneOutlined,
  WechatOutlined,
  QqOutlined,
  GithubOutlined,
  TwitterOutlined,
  YoutubeOutlined,
  BilibiliOutlined,
  ZhihuOutlined,
  RightOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  InfoCircleOutlined,
  ClockCircleOutlined,
  UserOutlined,
  SettingOutlined,
  SafetyOutlined,
  GlobalOutlined,
  FolderOpenOutlined,
  FileOutlined,
  EditOutlined,
  DeleteOutlined,
  ShareAltOutlined,
  DownloadOutlined,
  UploadOutlined,
  StarOutlined,
  HeartOutlined,
  LikeOutlined,
  DislikeOutlined
} from '@ant-design/icons';

const { Title, Paragraph, Text } = Typography;
const { Panel } = Collapse;
const { Search } = Input;
const { Link } = Anchor;

const HelpPage: React.FC = () => {
  const [searchText, setSearchText] = useState('');
  const [activeTab, setActiveTab] = useState('guide');

  // 常见问题数据
  const faqData = [
    {
      question: '如何开始使用智研助手？',
      answer: '您可以先注册账号，然后登录系统。在首页您可以快速了解系统的主要功能，通过左侧导航栏可以访问各个功能模块。建议先查看快速入门指南，了解基本操作流程。',
      category: '入门指南',
      tags: ['新手', '入门', '账号']
    },
    {
      question: '如何创建和管理项目？',
      answer: '在项目管理页面，点击"新建项目"按钮，填写项目名称、描述等信息。创建后，您可以在项目详情页添加任务、文档、成员等。项目支持设置权限、截止日期、优先级等属性。',
      category: '项目管理',
      tags: ['项目', '创建', '管理']
    },
    {
      question: '如何使用AI助手功能？',
      answer: '在AI助手页面，您可以选择不同的功能模块，如智能对话、任务分解、日程建议等。输入您的问题或需求，AI助手会为您提供相应的建议和解决方案。',
      category: 'AI功能',
      tags: ['AI', '智能', '助手']
    },
    {
      question: '如何上传和管理文件？',
      answer: '在文件管理页面，您可以点击"上传文件"按钮选择本地文件上传。支持拖拽上传、批量上传。上传后，您可以预览、下载、分享或删除文件。系统支持多种文件格式。',
      category: '文件管理',
      tags: ['文件', '上传', '管理']
    },
    {
      question: '如何设置个人资料和偏好？',
      answer: '在个人中心页面，您可以编辑个人资料、更改头像、设置偏好选项。您还可以查看活动记录、成就和系统通知。在设置页面，您可以配置系统参数、安全选项等。',
      category: '个人设置',
      tags: ['个人', '资料', '设置']
    },
    {
      question: '如何使用数据可视化功能？',
      answer: '在数据可视化页面，您可以创建各种图表，如折线图、柱状图、饼图等。支持导入数据、自定义图表样式、导出图表等功能。您还可以将图表嵌入到项目或文档中。',
      category: '数据可视化',
      tags: ['数据', '图表', '可视化']
    }
  ];

  // 快速入门指南
  const quickStartGuide = [
    {
      title: '注册账号',
      description: '点击右上角的"注册"按钮，填写必要信息完成账号注册。',
      icon: <UserOutlined />
    },
    {
      title: '登录系统',
      description: '使用注册的邮箱和密码登录系统。',
      icon: <SafetyOutlined />
    },
    {
      title: '创建项目',
      description: '在项目管理页面创建您的第一个项目。',
      icon: <FolderOpenOutlined />
    },
    {
      title: '添加任务',
      description: '在项目中添加任务并设置截止日期和优先级。',
      icon: <FileOutlined />
    },
    {
      title: '使用AI助手',
      description: '探索AI助手功能，获取智能建议和帮助。',
      icon: <MessageOutlined />
    },
    {
      title: '上传文件',
      description: '上传相关文件到项目中，方便管理和共享。',
      icon: <UploadOutlined />
    }
  ];

  // 视频教程
  const videoTutorials = [
    {
      title: '快速入门教程',
      description: '了解系统基本功能和操作流程',
      duration: '5:30',
      thumbnail: '/images/tutorial-1.jpg',
      url: 'https://example.com/tutorial-1'
    },
    {
      title: '项目管理详解',
      description: '深入学习项目管理功能',
      duration: '8:45',
      thumbnail: '/images/tutorial-2.jpg',
      url: 'https://example.com/tutorial-2'
    },
    {
      title: 'AI助手使用指南',
      description: '掌握AI助手各项功能',
      duration: '7:20',
      thumbnail: '/images/tutorial-3.jpg',
      url: 'https://example.com/tutorial-3'
    },
    {
      title: '数据可视化教程',
      description: '学习如何创建和自定义图表',
      duration: '6:15',
      thumbnail: '/images/tutorial-4.jpg',
      url: 'https://example.com/tutorial-4'
    }
  ];

  // 文档资源
  const documentResources = [
    {
      title: '用户手册',
      description: '详细的系统使用说明',
      type: 'PDF',
      size: '2.5MB',
      url: '/documents/user-manual.pdf',
      icon: <FileTextOutlined />
    },
    {
      title: 'API文档',
      description: '开发者API接口文档',
      type: 'HTML',
      size: '-',
      url: '/documents/api-docs',
      icon: <FileTextOutlined />
    },
    {
      title: '常见问题解答',
      description: '用户常见问题和解决方案',
      type: 'PDF',
      size: '1.2MB',
      url: '/documents/faq.pdf',
      icon: <FileTextOutlined />
    },
    {
      title: '更新日志',
      description: '系统版本更新记录',
      type: 'HTML',
      size: '-',
      url: '/documents/changelog',
      icon: <FileTextOutlined />
    }
  ];

  // 联系方式
  const contactMethods = [
    {
      title: '在线客服',
      description: '工作日 9:00-18:00',
      icon: <CustomerServiceOutlined />,
      action: '开始对话',
      url: '/chat'
    },
    {
      title: '邮件支持',
      description: 'support@example.com',
      icon: <MailOutlined />,
      action: '发送邮件',
      url: 'mailto:support@example.com'
    },
    {
      title: '电话支持',
      description: '400-123-4567',
      icon: <PhoneOutlined />,
      action: '拨打电话',
      url: 'tel:400-123-4567'
    },
    {
      title: '微信客服',
      description: '扫描二维码添加',
      icon: <WechatOutlined />,
      action: '查看二维码',
      url: '/wechat'
    },
    {
      title: 'QQ群',
      description: '123456789',
      icon: <QqOutlined />,
      action: '加入群聊',
      url: 'tencent://groupwpa/?subcmd=all&param=0'
    },
    {
      title: 'GitHub',
      description: '开源项目和问题反馈',
      icon: <GithubOutlined />,
      action: '访问GitHub',
      url: 'https://github.com/example/zhiyan-assistant'
    }
  ];

  // 社区资源
  const communityResources = [
    {
      title: '官方博客',
      description: '产品更新和使用技巧',
      icon: <FileTextOutlined />,
      url: 'https://blog.example.com'
    },
    {
      title: '用户社区',
      description: '用户交流和经验分享',
      icon: <UserOutlined />,
      url: 'https://community.example.com'
    },
    {
      title: '视频教程',
      description: 'B站和YouTube教程',
      icon: <VideoCameraOutlined />,
      url: 'https://video.example.com'
    },
    {
      title: '知乎专栏',
      description: '深度文章和案例分析',
      icon: <ZhihuOutlined />,
      url: 'https://zhihu.com/example'
    }
  ];

  // 过滤常见问题
  const filteredFaqData = faqData.filter(item => 
    item.question.toLowerCase().includes(searchText.toLowerCase()) ||
    item.answer.toLowerCase().includes(searchText.toLowerCase()) ||
    item.tags.some(tag => tag.toLowerCase().includes(searchText.toLowerCase()))
  );

  // 渲染常见问题
  const renderFAQ = () => (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Search
          placeholder="搜索问题..."
          allowClear
          enterButton={<SearchOutlined />}
          size="large"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
      </div>
      
      {filteredFaqData.length > 0 ? (
        <Collapse accordion>
          {filteredFaqData.map((item, index) => (
            <Panel 
              header={
                <div>
                  <Text strong>{item.question}</Text>
                  <div style={{ marginTop: 4 }}>
                    <Tag color="blue">{item.category}</Tag>
                    {item.tags.map(tag => (
                      <Tag key={tag}>{tag}</Tag>
                    ))}
                  </div>
                </div>
              } 
              key={index}
            >
              <Paragraph>{item.answer}</Paragraph>
            </Panel>
          ))}
        </Collapse>
      ) : (
        <Empty description="未找到相关问题" />
      )}
    </div>
  );

  // 渲染快速入门指南
  const renderQuickStart = () => (
    <List
      itemLayout="horizontal"
      dataSource={quickStartGuide}
      renderItem={(item, index) => (
        <List.Item>
          <List.Item.Meta
            avatar={
              <div style={{ 
                width: 40, 
                height: 40, 
                borderRadius: '50%', 
                backgroundColor: '#1890ff', 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center',
                color: 'white'
              }}>
                {index + 1}
              </div>
            }
            title={item.title}
            description={
              <div>
                <div>{item.description}</div>
              </div>
            }
          />
        </List.Item>
      )}
    />
  );

  // 渲染视频教程
  const renderVideoTutorials = () => (
    <Row gutter={[16, 16]}>
      {videoTutorials.map((video, index) => (
        <Col xs={24} sm={12} md={8} lg={6} key={index}>
          <Card
            hoverable
            cover={
              <div style={{ height: 120, backgroundColor: '#f0f0f0', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <VideoCameraOutlined style={{ fontSize: 32, color: '#888' }} />
              </div>
            }
            actions={[
              <Button type="link" icon={<RightOutlined />} href={video.url} target="_blank">
                观看视频
              </Button>
            ]}
          >
            <Card.Meta
              title={video.title}
              description={
                <div>
                  <div>{video.description}</div>
                  <div style={{ marginTop: 4 }}>
                    <ClockCircleOutlined /> {video.duration}
                  </div>
                </div>
              }
            />
          </Card>
        </Col>
      ))}
    </Row>
  );

  // 渲染文档资源
  const renderDocumentResources = () => (
    <List
      itemLayout="horizontal"
      dataSource={documentResources}
      renderItem={(item) => (
        <List.Item
          actions={[
            <Button type="link" icon={<DownloadOutlined />} href={item.url} target="_blank">
              下载
            </Button>
          ]}
        >
          <List.Item.Meta
            avatar={item.icon}
            title={item.title}
            description={
              <div>
                <div>{item.description}</div>
                <div style={{ marginTop: 4 }}>
                  <Tag>{item.type}</Tag>
                  {item.size !== '-' && <Tag>{item.size}</Tag>}
                </div>
              </div>
            }
          />
        </List.Item>
      )}
    />
  );

  // 渲染联系方式
  const renderContactMethods = () => (
    <Row gutter={[16, 16]}>
      {contactMethods.map((method, index) => (
        <Col xs={24} sm={12} md={8} key={index}>
          <Card hoverable>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>{method.icon}</div>
              <Title level={5}>{method.title}</Title>
              <Paragraph type="secondary">{method.description}</Paragraph>
              <Button type="primary" href={method.url} target="_blank">
                {method.action}
              </Button>
            </div>
          </Card>
        </Col>
      ))}
    </Row>
  );

  // 渲染社区资源
  const renderCommunityResources = () => (
    <List
      itemLayout="horizontal"
      dataSource={communityResources}
      renderItem={(item) => (
        <List.Item
          actions={[
            <Button type="link" icon={<RightOutlined />} href={item.url} target="_blank">
              访问
            </Button>
          ]}
        >
          <List.Item.Meta
            avatar={item.icon}
            title={item.title}
            description={item.description}
          />
        </List.Item>
      )}
    />
  );

  return (
    <div style={{ padding: 24 }}>
      <Title level={2}>帮助中心</Title>
      <Paragraph>
        欢迎使用智研助手帮助中心。在这里，您可以找到使用指南、常见问题解答、视频教程和更多资源。
      </Paragraph>

      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        <Tabs.TabPane tab="快速入门" key="guide">
          <Card title="快速入门指南">
            {renderQuickStart()}
          </Card>
        </Tabs.TabPane>
        
        <Tabs.TabPane tab="常见问题" key="faq">
          <Card title="常见问题解答">
            {renderFAQ()}
          </Card>
        </Tabs.TabPane>
        
        <Tabs.TabPane tab="视频教程" key="videos">
          <Card title="视频教程">
            {renderVideoTutorials()}
          </Card>
        </Tabs.TabPane>
        
        <Tabs.TabPane tab="文档资源" key="docs">
          <Card title="文档资源">
            {renderDocumentResources()}
          </Card>
        </Tabs.TabPane>
        
        <Tabs.TabPane tab="联系我们" key="contact">
          <Card title="联系方式">
            {renderContactMethods()}
          </Card>
        </Tabs.TabPane>
        
        <Tabs.TabPane tab="社区资源" key="community">
          <Card title="社区资源">
            {renderCommunityResources()}
          </Card>
        </Tabs.TabPane>
      </Tabs>

      <Divider />

      <Alert
        message="需要更多帮助？"
        description="如果您没有找到所需的答案，可以通过上述联系方式联系我们的支持团队。"
        type="info"
        showIcon
        action={
          <Button size="small" type="primary" href="/contact">
            联系我们
          </Button>
        }
      />
    </div>
  );
};

export default HelpPage;