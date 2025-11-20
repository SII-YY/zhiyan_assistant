import React, { useEffect, useRef, useState } from 'react';
import {
  Card,
  Row,
  Col,
  Button,
  Input,
  Select,
  Tabs,
  Space,
  Form,
  Typography,
  Divider,
  Switch,
  Slider,
  message,
  Spin,
  Empty,
  Tag,
  List,
  Avatar,
  Modal
} from 'antd';
import {
  SendOutlined,
  RobotOutlined,
  BulbOutlined,
  CalendarOutlined,
  ToolOutlined,
  FileTextOutlined,
  CodeOutlined,
  TranslationOutlined,
  CompressOutlined,
  DeleteOutlined,
  CopyOutlined,
  CheckOutlined
} from '@ant-design/icons';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import {
  fetchProjects
} from '../store/slices/projectsSlice';
import {
  fetchTasks
} from '../store/slices/tasksSlice';
import {
  fetchEvents
} from '../store/slices/eventsSlice';
import {
  fetchConversations,
  fetchConversation,
  createConversation,
  sendMessage,
  deleteConversation,
  setCurrentConversation,
  clearError,
} from '../store/slices/aiSlice';
import { Project, Task, Event } from '../types';

const { TextArea } = Input;
const { Option } = Select;
const { TabPane } = Tabs;
const { Title, Paragraph, Text } = Typography;

// 定义AI模型类型
interface AIModel {
  id: string;
  name: string;
}

// 模型数据
const models: AIModel[] = [
  { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo' },
  { id: 'gpt-4', name: 'GPT-4' },
  { id: 'claude-3', name: 'Claude 3' },
];

const AIAssistantPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { projects, tasks, events } = useAppSelector(state => ({
    projects: state.projects.projects,
    tasks: state.tasks.tasks,
    events: state.events.events,
  }));
  
  const {
    conversations,
    currentConversation,
    isLoading,
    isSending,
    error
  } = useAppSelector(state => state.ai);

  // 本地状态
  const [activeTab, setActiveTab] = useState('chat');
  const [chatInput, setChatInput] = useState('');
  const [selectedModel, setSelectedModel] = useState('');
  const [taskBreakdownForm] = Form.useForm();
  const [scheduleSuggestionForm] = Form.useForm();
  const [toolRecommendationForm] = Form.useForm();
  const [contentGenerationForm] = Form.useForm();
  const [textSummaryForm] = Form.useForm();
  const [textTranslationForm] = Form.useForm();
  const [codeGenerationForm] = Form.useForm();
  const [codeExplanationForm] = Form.useForm();
  const [copiedText, setCopiedText] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // 初始化
  useEffect(() => {
    dispatch(fetchProjects({}));
    dispatch(fetchTasks({}));
    dispatch(fetchEvents());
    dispatch(fetchConversations());
  }, [dispatch]);

  // 自动滚动到聊天底部
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentConversation?.messages]);

  // 错误提示
  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  // 发送聊天消息
  const handleSendMessage = async () => {
    if (chatInput.trim()) {
      try {
        // 如果没有当前对话，创建一个新对话
        let conversationId = currentConversation?.id;
        if (!conversationId) {
          const newConversation = await dispatch(createConversation('新对话'));
          conversationId = newConversation.payload.id;
        }
        
        // 发送消息
        await dispatch(sendMessage({ conversationId, message: chatInput }));
        setChatInput('');
      } catch (error) {
        message.error('发送消息失败');
      }
    }
  };

  // 清空聊天消息
  const clearChatMessages = () => {
    dispatch(setCurrentConversation(null));
    message.success('已清空对话');
  };

  // 复制文本
  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    message.success('已复制到剪贴板');
    setTimeout(() => setCopiedText(''), 2000);
  };

  // 渲染聊天消息
  const renderChatMessages = () => (
    <div style={{ height: 400, overflowY: 'auto', padding: '0 16px' }}>
      {!currentConversation || currentConversation.messages.length === 0 ? (
        <Empty description="暂无聊天记录，开始与AI助手对话吧" />
      ) : (
        currentConversation.messages.map((message, index) => (
          <div
            key={index}
            style={{
              display: 'flex',
              justifyContent: message.role === 'user' ? 'flex-end' : 'flex-start',
              marginBottom: 16
            }}
          >
            <div
              style={{
                maxWidth: '70%',
                padding: '12px 16px',
                borderRadius: 16,
                backgroundColor: message.role === 'user' ? '#1890ff' : '#f5f5f5',
                color: message.role === 'user' ? 'white' : 'black'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                {message.role === 'assistant' && <RobotOutlined style={{ marginRight: 8 }} />}
                <Text strong>{message.role === 'user' ? '你' : 'AI助手'}</Text>
                {message.role === 'assistant' && (
                  <Button
                    type="text"
                    size="small"
                    icon={copiedText === message.content ? <CheckOutlined /> : <CopyOutlined />}
                    onClick={() => handleCopyText(message.content)}
                    style={{ marginLeft: 8, color: message.role === 'user' ? 'white' : 'black' }}
                  />
                )}
              </div>
              <div>{message.content}</div>
            </div>
          </div>
        ))
      )}
      <div ref={chatEndRef} />
    </div>
  );

  // 渲染任务分解结果
  const renderTaskBreakdown = () => (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <Empty
        description="此功能暂不可用"
        image={Empty.PRESENTED_IMAGE_SIMPLE}
      />
    </div>
  );

  // 渲染日程建议结果
  const renderScheduleSuggestion = () => (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <Empty
        description="此功能暂不可用"
        image={Empty.PRESENTED_IMAGE_SIMPLE}
      />
    </div>
  );

  // 渲染工具推荐结果
  const renderToolRecommendation = () => (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <Empty
        description="此功能暂不可用"
        image={Empty.PRESENTED_IMAGE_SIMPLE}
      />
    </div>
  );

  // 渲染生成内容结果
  const renderGeneratedContent = () => (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <Empty
        description="此功能暂不可用"
        image={Empty.PRESENTED_IMAGE_SIMPLE}
      />
    </div>
  );

  return (
    <div style={{ padding: 24 }}>
      <Title level={2}>AI助手</Title>
      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        <TabPane tab="智能对话" key="chat">
          <Card>
            <div style={{ marginBottom: 16 }}>
              <Select
                placeholder="选择AI模型"
                style={{ width: 200, marginRight: 16 }}
                value={selectedModel}
                onChange={setSelectedModel}
              >
                {models.map(model => (
                  <Option key={model.id} value={model.id}>{model.name}</Option>
                ))}
              </Select>
              <Button onClick={clearChatMessages} icon={<DeleteOutlined />}>
                清空对话
              </Button>
            </div>
            {renderChatMessages()}
            <div style={{ marginTop: 16, display: 'flex' }}>
              <TextArea
                placeholder="输入你的问题..."
                autoSize={{ minRows: 2, maxRows: 6 }}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onPressEnter={(e) => {
                  if (!e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
              />
              <Button
                type="primary"
                icon={<SendOutlined />}
                onClick={handleSendMessage}
                loading={isSending}
                style={{ marginLeft: 8 }}
              >
                发送
              </Button>
            </div>
          </Card>
        </TabPane>

        <TabPane tab="任务分解" key="task-breakdown">
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Card title="任务分解设置">
                <Form
                  form={taskBreakdownForm}
                  layout="vertical"
                >
                  <Form.Item
                    label="任务标题"
                    name="taskTitle"
                    rules={[{ required: true, message: '请输入任务标题' }]}
                  >
                    <Input placeholder="输入任务标题" />
                  </Form.Item>
                  <Form.Item
                    label="任务描述"
                    name="taskDescription"
                    rules={[{ required: true, message: '请输入任务描述' }]}
                  >
                    <TextArea rows={4} placeholder="输入任务描述" />
                  </Form.Item>
                  <Form.Item
                    label="项目背景"
                    name="projectContext"
                  >
                    <Select placeholder="选择项目" allowClear>
                      {projects.map((project: any) => (
                        <Option key={project.id} value={project.description}>
                          {project.name}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                  <Form.Item label="偏好设置">
                    <Form.Item
                      name={['preferences', 'maxSubtasks']}
                      label="最大子任务数"
                    >
                      <Slider min={3} max={20} defaultValue={10} />
                    </Form.Item>
                    <Form.Item
                      name={['preferences', 'includeTimeEstimates']}
                      label="包含时间估算"
                      valuePropName="checked"
                    >
                      <Switch />
                    </Form.Item>
                    <Form.Item
                      name={['preferences', 'includeDependencies']}
                      label="包含依赖关系"
                      valuePropName="checked"
                    >
                      <Switch />
                    </Form.Item>
                  </Form.Item>
                  <Form.Item>
                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={isLoading}
                    >
                      分解任务
                    </Button>
                    <Button
                      style={{ marginLeft: 8 }}
                      onClick={() => {
                        taskBreakdownForm.resetFields();
                      }}
                    >
                      重置
                    </Button>
                  </Form.Item>
                </Form>
              </Card>
            </Col>
            <Col xs={24} md={12}>
              <Card title="分解结果" style={{ height: '100%' }}>
                <Spin spinning={isLoading}>
                  {renderTaskBreakdown()}
                </Spin>
              </Card>
            </Col>
          </Row>
        </TabPane>

        <TabPane tab="日程建议" key="schedule-suggestion">
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Card title="日程设置">
                <Form
                  form={scheduleSuggestionForm}
                  layout="vertical"
                >
                  <Form.Item
                    label="开始日期"
                    name="startDate"
                    rules={[{ required: true, message: '请选择开始日期' }]}
                  >
                    <Input type="date" />
                  </Form.Item>
                  <Form.Item
                    label="结束日期"
                    name="endDate"
                    rules={[{ required: true, message: '请选择结束日期' }]}
                  >
                    <Input type="date" />
                  </Form.Item>
                  <Form.Item
                    label="每日工作小时数"
                    name="workingHours"
                  >
                    <Slider min={1} max={12} defaultValue={8} />
                  </Form.Item>
                  <Form.Item label="偏好设置">
                    <Form.Item
                      name={['preferences', 'workStartTime']}
                      label="工作开始时间"
                    >
                      <Input type="time" defaultValue="09:00" />
                    </Form.Item>
                    <Form.Item
                      name={['preferences', 'workEndTime']}
                      label="工作结束时间"
                    >
                      <Input type="time" defaultValue="18:00" />
                    </Form.Item>
                    <Form.Item
                      name={['preferences', 'breakDuration']}
                      label="休息时长(分钟)"
                    >
                      <Slider min={15} max={120} defaultValue={60} />
                    </Form.Item>
                    <Form.Item
                      name={['preferences', 'weekendsOff']}
                      label="周末休息"
                      valuePropName="checked"
                    >
                      <Switch defaultChecked />
                    </Form.Item>
                  </Form.Item>
                  <Form.Item>
                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={isLoading}
                    >
                      生成日程建议
                    </Button>
                    <Button
                      style={{ marginLeft: 8 }}
                      onClick={() => {
                        scheduleSuggestionForm.resetFields();
                      }}
                    >
                      重置
                    </Button>
                  </Form.Item>
                </Form>
              </Card>
            </Col>
            <Col xs={24} md={12}>
              <Card title="日程建议" style={{ height: '100%' }}>
                <Spin spinning={isLoading}>
                  {renderScheduleSuggestion()}
                </Spin>
              </Card>
            </Col>
          </Row>
        </TabPane>

        <TabPane tab="工具推荐" key="tool-recommendation">
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Card title="推荐设置">
                <Form
                  form={toolRecommendationForm}
                  layout="vertical"
                >
                  <Form.Item
                    label="项目背景"
                    name="projectContext"
                  >
                    <Select placeholder="选择项目" allowClear>
                      {projects.map((project: any) => (
                        <Option key={project.id} value={project.description}>
                          {project.name}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                  <Form.Item
                    label="任务背景"
                    name="taskContext"
                  >
                    <Select placeholder="选择任务" allowClear>
                      {tasks.map((task: any) => (
                        <Option key={task.id} value={task.description}>
                          {task.title}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                  <Form.Item label="偏好设置">
                    <Form.Item
                      name={['userPreferences', 'categories']}
                      label="偏好分类"
                    >
                      <Select mode="multiple" placeholder="选择偏好的工具分类">
                        <Option value="开发工具">开发工具</Option>
                        <Option value="设计工具">设计工具</Option>
                        <Option value="办公软件">办公软件</Option>
                        <Option value="项目管理">项目管理</Option>
                        <Option value="沟通协作">沟通协作</Option>
                      </Select>
                    </Form.Item>
                    <Form.Item
                      name={['userPreferences', 'freeOnly']}
                      label="仅免费工具"
                      valuePropName="checked"
                    >
                      <Switch />
                    </Form.Item>
                    <Form.Item
                      name={['userPreferences', 'complexity']}
                      label="复杂度"
                    >
                      <Select placeholder="选择工具复杂度">
                        <Option value="beginner">初级</Option>
                        <Option value="intermediate">中级</Option>
                        <Option value="advanced">高级</Option>
                      </Select>
                    </Form.Item>
                  </Form.Item>
                  <Form.Item>
                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={isLoading}
                    >
                      获取推荐
                    </Button>
                    <Button
                      style={{ marginLeft: 8 }}
                      onClick={() => {
                        toolRecommendationForm.resetFields();
                      }}
                    >
                      重置
                    </Button>
                  </Form.Item>
                </Form>
              </Card>
            </Col>
            <Col xs={24} md={12}>
              <Card title="推荐结果" style={{ height: '100%' }}>
                <Spin spinning={isLoading}>
                  {renderToolRecommendation()}
                </Spin>
              </Card>
            </Col>
          </Row>
        </TabPane>

        <TabPane tab="内容生成" key="content-generation">
          <Row gutter={16}>
            <Col xs={24} md={12}>
                <Card title="生成设置">
                  <Form
                    form={contentGenerationForm}
                    layout="vertical"
                  >
                    <Form.Item
                    label="内容类型"
                    name="type"
                    rules={[{ required: true, message: '请选择内容类型' }]}
                  >
                    <Select placeholder="选择内容类型">
                      <Option value="email">邮件</Option>
                      <Option value="report">报告</Option>
                      <Option value="summary">摘要</Option>
                      <Option value="outline">大纲</Option>
                      <Option value="blog">博客</Option>
                    </Select>
                  </Form.Item>
                  <Form.Item
                    label="主题"
                    name="topic"
                    rules={[{ required: true, message: '请输入主题' }]}
                  >
                    <Input placeholder="输入内容主题" />
                  </Form.Item>
                  <Form.Item
                    label="关键点"
                    name="keyPoints"
                  >
                    <Select mode="tags" placeholder="输入关键点" />
                  </Form.Item>
                  <Form.Item
                    label="语气"
                    name="tone"
                  >
                    <Select placeholder="选择语气">
                      <Option value="formal">正式</Option>
                      <Option value="casual">随意</Option>
                      <Option value="professional">专业</Option>
                      <Option value="friendly">友好</Option>
                    </Select>
                  </Form.Item>
                  <Form.Item
                    label="长度"
                    name="length"
                  >
                    <Select placeholder="选择长度">
                      <Option value="short">简短</Option>
                      <Option value="medium">中等</Option>
                      <Option value="long">长篇</Option>
                    </Select>
                  </Form.Item>
                  <Form.Item>
                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={isLoading}
                    >
                      生成内容
                    </Button>
                    <Button
                      style={{ marginLeft: 8 }}
                      onClick={() => {
                        contentGenerationForm.resetFields();
                      }}
                    >
                      重置
                    </Button>
                  </Form.Item>
                </Form>
              </Card>
            </Col>
            <Col xs={24} md={12}>
              <Card title="生成结果" style={{ height: '100%' }}>
                <Spin spinning={isLoading}>
                  {renderGeneratedContent()}
                </Spin>
              </Card>
            </Col>
          </Row>
        </TabPane>

        <TabPane tab="文本处理" key="text-processing">
          <div style={{ padding: '20px', textAlign: 'center' }}>
            <Empty
              description="此功能暂不可用"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          </div>
        </TabPane>
      </Tabs>
    </div>
  );
};

export default AIAssistantPage;