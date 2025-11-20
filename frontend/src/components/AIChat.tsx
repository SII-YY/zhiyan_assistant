import React, { useEffect, useRef, useState } from 'react';
import {
  Card,
  Input,
  Button,
  Select,
  Avatar,
  Typography,
  Space,
  Spin,
  Empty,
  Tag,
  Tooltip,
  Dropdown,
  Menu,
  message
} from 'antd';
import {
  SendOutlined,
  RobotOutlined,
  UserOutlined,
  ClearOutlined,
  CopyOutlined,
  CheckOutlined,
  MoreOutlined,
  ThumbsUpOutlined,
  ThumbsDownOutlined,
  ReloadOutlined,
  SettingOutlined
} from '@ant-design/icons';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import {
  sendMessage,
  clearChatMessages,
  getModels,
  setSelectedModel
} from '../store/slices/aiSlice';

const { TextArea } = Input;
const { Option } = Select;
const { Text } = Typography;

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  model?: string;
  feedback?: 'like' | 'dislike';
}

interface AIChatProps {
  height?: number | string;
  showModelSelector?: boolean;
  placeholder?: string;
  onMessageSent?: (message: string) => void;
  onMessageReceived?: (message: string) => void;
}

const AIChat: React.FC<AIChatProps> = ({
  height = 400,
  showModelSelector = true,
  placeholder = '输入你的问题...',
  onMessageSent,
  onMessageReceived
}) => {
  const dispatch = useAppDispatch();
  
  // 从Redux store获取状态
  const {
    chatMessages,
    isChatLoading,
    chatError,
    models,
    selectedModel
  } = useAppSelector(state => state.ai);

  const [inputValue, setInputValue] = useState('');
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<any>(null);

  // 初始化
  useEffect(() => {
    dispatch(getModels());
  }, [dispatch]);

  // 自动滚动到聊天底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // 发送消息
  const handleSendMessage = () => {
    if (inputValue.trim()) {
      const message = inputValue.trim();
      setInputValue('');
      
      // 调用回调函数
      if (onMessageSent) {
        onMessageSent(message);
      }
      
      // 发送消息
      dispatch(sendMessage(message, selectedModel));
    }
  };

  // 复制消息
  const handleCopyMessage = (messageId: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedMessageId(messageId);
    message.success('已复制到剪贴板');
    setTimeout(() => setCopiedMessageId(null), 2000);
  };

  // 重新生成回答
  const handleRegenerateResponse = (userMessageIndex: number) => {
    if (userMessageIndex >= 0 && userMessageIndex < chatMessages.length) {
      const userMessage = chatMessages[userMessageIndex];
      if (userMessage.role === 'user') {
        // 移除该用户消息之后的助手消息
        const newMessages = chatMessages.slice(0, userMessageIndex + 1);
        // 重新发送消息
        dispatch(sendMessage(userMessage.content, selectedModel));
      }
    }
  };

  // 渲染消息
  const renderMessage = (message: any, index: number) => {
    const isUser = message.role === 'user';
    const messageId = `msg-${index}`;
    
    // 查找该用户消息对应的助手回复
    let assistantMessageIndex = -1;
    if (isUser) {
      for (let i = index + 1; i < chatMessages.length; i++) {
        if (chatMessages[i].role === 'assistant') {
          assistantMessageIndex = i;
          break;
        }
      }
    }

    const messageMenu = (
      <Menu>
        <Menu.Item
          key="copy"
          icon={copiedMessageId === messageId ? <CheckOutlined /> : <CopyOutlined />}
          onClick={() => handleCopyMessage(messageId, message.content)}
        >
          复制
        </Menu.Item>
        {isUser && assistantMessageIndex >= 0 && (
          <Menu.Item
            key="regenerate"
            icon={<ReloadOutlined />}
            onClick={() => handleRegenerateResponse(index)}
          >
            重新生成回答
          </Menu.Item>
        )}
      </Menu>
    );

    return (
      <div
        key={index}
        style={{
          display: 'flex',
          justifyContent: isUser ? 'flex-end' : 'flex-start',
          marginBottom: 16
        }}
      >
        <div style={{ maxWidth: '70%', display: 'flex', alignItems: 'flex-start' }}>
          {!isUser && (
            <Avatar
              icon={<RobotOutlined />}
              style={{
                backgroundColor: '#1890ff',
                marginRight: 8,
                flexShrink: 0
              }}
            />
          )}
          <div
            style={{
              padding: '12px 16px',
              borderRadius: 16,
              backgroundColor: isUser ? '#1890ff' : '#f5f5f5',
              color: isUser ? 'white' : 'black',
              wordBreak: 'break-word',
              position: 'relative'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
              <Text strong style={{ color: isUser ? 'white' : 'black' }}>
                {isUser ? '你' : 'AI助手'}
              </Text>
              {message.model && (
                <Tag size="small" style={{ marginLeft: 8, backgroundColor: isUser ? 'rgba(255,255,255,0.2)' : '#e6f7ff', color: isUser ? 'white' : '#1890ff', border: 'none' }}>
                  {message.model}
                </Tag>
              )}
              <div style={{ marginLeft: 'auto' }}>
                <Dropdown overlay={messageMenu} trigger={['click']} placement="topRight">
                  <Button
                    type="text"
                    size="small"
                    icon={<MoreOutlined />}
                    style={{ color: isUser ? 'white' : 'black' }}
                  />
                </Dropdown>
              </div>
            </div>
            <div style={{ whiteSpace: 'pre-wrap' }}>{message.content}</div>
            <div style={{ fontSize: '12px', opacity: 0.7, marginTop: 8 }}>
              {message.timestamp && new Date(message.timestamp).toLocaleTimeString()}
            </div>
          </div>
          {isUser && (
            <Avatar
              icon={<UserOutlined />}
              style={{
                backgroundColor: '#52c41a',
                marginLeft: 8,
                flexShrink: 0
              }}
            />
          )}
        </div>
      </div>
    );
  };

  // 渲染加载状态
  const renderLoadingIndicator = () => (
    <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: 16 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start' }}>
        <Avatar
          icon={<RobotOutlined />}
          style={{
            backgroundColor: '#1890ff',
            marginRight: 8,
            flexShrink: 0
          }}
        />
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 16,
            backgroundColor: '#f5f5f5',
            display: 'flex',
            alignItems: 'center'
          }}
        >
          <Spin size="small" />
          <Text style={{ marginLeft: 8 }}>AI助手正在思考...</Text>
        </div>
      </div>
    </div>
  );

  return (
    <Card
      title="AI对话"
      extra={
        <Space>
          {showModelSelector && (
            <Select
              placeholder="选择模型"
              style={{ width: 150 }}
              value={selectedModel}
              onChange={(value) => dispatch(setSelectedModel(value))}
              size="small"
            >
              {models.map(model => (
                <Option key={model.id} value={model.id}>{model.name}</Option>
              ))}
            </Select>
          )}
          <Tooltip title="清空对话">
            <Button
              type="text"
              icon={<ClearOutlined />}
              onClick={() => dispatch(clearChatMessages())}
              size="small"
            />
          </Tooltip>
          <Tooltip title="设置">
            <Button
              type="text"
              icon={<SettingOutlined />}
              size="small"
            />
          </Tooltip>
        </Space>
      }
      bodyStyle={{ padding: 0 }}
    >
      <div style={{ height, display: 'flex', flexDirection: 'column' }}>
        {/* 消息列表 */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '16px',
            backgroundColor: '#fafafa'
          }}
        >
          {chatMessages.length === 0 ? (
            <Empty
              description="暂无对话记录，开始与AI助手对话吧"
              style={{ marginTop: 50 }}
            />
          ) : (
            chatMessages.map((message, index) => renderMessage(message, index))
          )}
          {isChatLoading && renderLoadingIndicator()}
          {chatError && (
            <div style={{ textAlign: 'center', color: 'red', padding: 16 }}>
              {chatError}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* 输入区域 */}
        <div style={{ padding: '16px', borderTop: '1px solid #f0f0f0' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <TextArea
              ref={inputRef}
              placeholder={placeholder}
              autoSize={{ minRows: 1, maxRows: 4 }}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onPressEnter={(e) => {
                if (!e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              disabled={isChatLoading}
            />
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={handleSendMessage}
              loading={isChatLoading}
              disabled={!inputValue.trim()}
              style={{ marginLeft: 8, height: 'auto' }}
            >
              发送
            </Button>
          </div>
          <div style={{ fontSize: '12px', color: '#999', marginTop: 8 }}>
            按 Enter 发送，Shift + Enter 换行
          </div>
        </div>
      </div>
    </Card>
  );
};

export default AIChat;