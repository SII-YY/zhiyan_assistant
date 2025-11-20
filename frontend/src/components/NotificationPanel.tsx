import React, { useState, useEffect } from 'react';
import {
  Card,
  List,
  Avatar,
  Typography,
  Button,
  Space,
  Tag,
  Dropdown,
  Menu,
  Badge,
  Empty,
  Tooltip,
  Divider,
  Switch,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  message,
  Popconfirm
} from 'antd';
import {
  BellOutlined,
  CheckOutlined,
  DeleteOutlined,
  MoreOutlined,
  SettingOutlined,
  UserOutlined,
  MessageOutlined,
  WarningOutlined,
  InfoCircleOutlined,
  ExclamationCircleOutlined,
  CloseCircleOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FireOutlined,
  GiftOutlined,
  RocketOutlined,
  StarOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/zh-cn';

dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

// 通知类型
export enum NotificationType {
  INFO = 'info',
  SUCCESS = 'success',
  WARNING = 'warning',
  ERROR = 'error',
  MESSAGE = 'message',
  SYSTEM = 'system',
  TASK = 'task',
  PROJECT = 'project',
  REMINDER = 'reminder'
}

// 通知优先级
export enum NotificationPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent'
}

// 通知接口
export interface Notification {
  id: string;
  title: string;
  content: string;
  type: NotificationType;
  priority: NotificationPriority;
  read: boolean;
  createdAt: Date;
  updatedAt?: Date;
  expiresAt?: Date;
  actionUrl?: string;
  actionText?: string;
  sender?: {
    id: string;
    name: string;
    avatar?: string;
  };
  metadata?: Record<string, any>;
}

// 通知设置接口
export interface NotificationSettings {
  enableDesktop: boolean;
  enableSound: boolean;
  enableEmail: boolean;
  quietHours: {
    enabled: boolean;
    start: string;
    end: string;
  };
  types: {
    [key in NotificationType]: boolean;
  };
  priorities: {
    [key in NotificationPriority]: boolean;
  };
}

interface NotificationPanelProps {
  notifications?: Notification[];
  settings?: NotificationSettings;
  onMarkAsRead?: (id: string) => void;
  onMarkAllAsRead?: () => void;
  onDelete?: (id: string) => void;
  onClearAll?: () => void;
  onSettingsChange?: (settings: NotificationSettings) => void;
  onNotificationClick?: (notification: Notification) => void;
  showUnreadOnly?: boolean;
  maxItems?: number;
  className?: string;
  style?: React.CSSProperties;
}

const NotificationPanel: React.FC<NotificationPanelProps> = ({
  notifications = [],
  settings,
  onMarkAsRead,
  onMarkAllAsRead,
  onDelete,
  onClearAll,
  onSettingsChange,
  onNotificationClick,
  showUnreadOnly = false,
  maxItems = 10,
  className,
  style
}) => {
  const [filteredNotifications, setFilteredNotifications] = useState<Notification[]>([]);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [settingsForm] = Form.useForm();
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>(
    settings || {
      enableDesktop: true,
      enableSound: true,
      enableEmail: false,
      quietHours: {
        enabled: false,
        start: '22:00',
        end: '08:00'
      },
      types: {
        [NotificationType.INFO]: true,
        [NotificationType.SUCCESS]: true,
        [NotificationType.WARNING]: true,
        [NotificationType.ERROR]: true,
        [NotificationType.MESSAGE]: true,
        [NotificationType.SYSTEM]: true,
        [NotificationType.TASK]: true,
        [NotificationType.PROJECT]: true,
        [NotificationType.REMINDER]: true
      },
      priorities: {
        [NotificationPriority.LOW]: true,
        [NotificationPriority.NORMAL]: true,
        [NotificationPriority.HIGH]: true,
        [NotificationPriority.URGENT]: true
      }
    }
  );

  useEffect(() => {
    if (settings) {
      setNotificationSettings(settings);
      settingsForm.setFieldsValue(settings);
    }
  }, [settings, settingsForm]);

  useEffect(() => {
    let filtered = notifications;

    // 按标签页过滤
    if (activeTab === 'unread') {
      filtered = filtered.filter(n => !n.read);
    } else if (activeTab === 'high') {
      filtered = filtered.filter(n => 
        n.priority === NotificationPriority.HIGH || 
        n.priority === NotificationPriority.URGENT
      );
    }

    // 按设置过滤
    filtered = filtered.filter(n => 
      notificationSettings.types[n.type] && 
      notificationSettings.priorities[n.priority]
    );

    // 按是否只显示未读过滤
    if (showUnreadOnly) {
      filtered = filtered.filter(n => !n.read);
    }

    // 按最大数量限制
    if (maxItems > 0) {
      filtered = filtered.slice(0, maxItems);
    }

    // 按时间排序（最新的在前）
    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    setFilteredNotifications(filtered);
  }, [notifications, activeTab, showUnreadOnly, maxItems, notificationSettings]);

  // 获取通知图标
  const getNotificationIcon = (type: NotificationType, priority: NotificationPriority) => {
    let icon;
    let color = '#1890ff';

    switch (type) {
      case NotificationType.INFO:
        icon = <InfoCircleOutlined />;
        break;
      case NotificationType.SUCCESS:
        icon = <CheckCircleOutlined />;
        color = '#52c41a';
        break;
      case NotificationType.WARNING:
        icon = <WarningOutlined />;
        color = '#faad14';
        break;
      case NotificationType.ERROR:
        icon = <CloseCircleOutlined />;
        color = '#f5222d';
        break;
      case NotificationType.MESSAGE:
        icon = <MessageOutlined />;
        color = '#1890ff';
        break;
      case NotificationType.SYSTEM:
        icon = <ExclamationCircleOutlined />;
        color = '#722ed1';
        break;
      case NotificationType.TASK:
        icon = <ClockCircleOutlined />;
        color = '#1890ff';
        break;
      case NotificationType.PROJECT:
        icon = <RocketOutlined />;
        color = '#13c2c2';
        break;
      case NotificationType.REMINDER:
        icon = <BellOutlined />;
        color = '#fa8c16';
        break;
      default:
        icon = <BellOutlined />;
    }

    // 根据优先级调整颜色
    if (priority === NotificationPriority.HIGH) {
      color = '#fa8c16';
    } else if (priority === NotificationPriority.URGENT) {
      color = '#f5222d';
    }

    return <Avatar icon={icon} style={{ backgroundColor: color }} />;
  };

  // 获取优先级标签
  const getPriorityTag = (priority: NotificationPriority) => {
    switch (priority) {
      case NotificationPriority.LOW:
        return <Tag color="default">低</Tag>;
      case NotificationPriority.NORMAL:
        return <Tag color="blue">普通</Tag>;
      case NotificationPriority.HIGH:
        return <Tag color="orange">高</Tag>;
      case NotificationPriority.URGENT:
        return <Tag color="red">紧急</Tag>;
      default:
        return null;
    }
  };

  // 获取类型标签
  const getTypeTag = (type: NotificationType) => {
    switch (type) {
      case NotificationType.INFO:
        return <Tag color="blue">信息</Tag>;
      case NotificationType.SUCCESS:
        return <Tag color="green">成功</Tag>;
      case NotificationType.WARNING:
        return <Tag color="orange">警告</Tag>;
      case NotificationType.ERROR:
        return <Tag color="red">错误</Tag>;
      case NotificationType.MESSAGE:
        return <Tag color="blue">消息</Tag>;
      case NotificationType.SYSTEM:
        return <Tag color="purple">系统</Tag>;
      case NotificationType.TASK:
        return <Tag color="blue">任务</Tag>;
      case NotificationType.PROJECT:
        return <Tag color="cyan">项目</Tag>;
      case NotificationType.REMINDER:
        return <Tag color="orange">提醒</Tag>;
      default:
        return null;
    }
  };

  // 处理通知点击
  const handleNotificationClick = (notification: Notification) => {
    if (onNotificationClick) {
      onNotificationClick(notification);
    }
    
    // 如果未读，标记为已读
    if (!notification.read && onMarkAsRead) {
      onMarkAsRead(notification.id);
    }
  };

  // 处理标记为已读
  const handleMarkAsRead = (id: string) => {
    if (onMarkAsRead) {
      onMarkAsRead(id);
    }
  };

  // 处理删除通知
  const handleDelete = (id: string) => {
    if (onDelete) {
      onDelete(id);
    }
  };

  // 处理设置保存
  const handleSettingsSave = () => {
    settingsForm.validateFields().then(values => {
      setNotificationSettings(values);
      if (onSettingsChange) {
        onSettingsChange(values);
      }
      setSettingsVisible(false);
      message.success('通知设置已保存');
    });
  };

  // 获取通知操作菜单
  const getNotificationMenu = (notification: Notification) => (
    <Menu>
      {!notification.read && (
        <Menu.Item
          key="read"
          icon={<CheckOutlined />}
          onClick={() => handleMarkAsRead(notification.id)}
        >
          标记为已读
        </Menu.Item>
      )}
      <Menu.Item
        key="delete"
        icon={<DeleteOutlined />}
        onClick={() => handleDelete(notification.id)}
        danger
      >
        删除
      </Menu.Item>
    </Menu>
  );

  // 获取标签页项
  const getTabItems = () => {
    const unreadCount = notifications.filter(n => !n.read).length;
    const highPriorityCount = notifications.filter(n => 
      n.priority === NotificationPriority.HIGH || 
      n.priority === NotificationPriority.URGENT
    ).length;

    return [
      { key: 'all', label: '全部', count: notifications.length },
      { key: 'unread', label: '未读', count: unreadCount },
      { key: 'high', label: '重要', count: highPriorityCount }
    ];
  };

  // 渲染通知项
  const renderNotificationItem = (notification: Notification) => (
    <List.Item
      key={notification.id}
      className={`notification-item ${!notification.read ? 'unread' : ''}`}
      style={{
        padding: '12px 16px',
        cursor: 'pointer',
        backgroundColor: notification.read ? 'transparent' : '#f6ffed',
        borderRadius: 4,
        marginBottom: 8,
        border: notification.read ? '1px solid #f0f0f0' : '1px solid #b7eb8f'
      }}
      onClick={() => handleNotificationClick(notification)}
      actions={[
        <Dropdown
          key="actions"
          overlay={getNotificationMenu(notification)}
          trigger={['click']}
        >
          <Button
            type="text"
            icon={<MoreOutlined />}
            onClick={(e) => e.stopPropagation()}
          />
        </Dropdown>
      ]}
    >
      <List.Item.Meta
        avatar={
          notification.sender ? (
            <Avatar src={notification.sender.avatar} icon={<UserOutlined />} />
          ) : (
            getNotificationIcon(notification.type, notification.priority)
          )
        }
        title={
          <Space>
            <Text strong={!notification.read}>{notification.title}</Text>
            {getPriorityTag(notification.priority)}
            {getTypeTag(notification.type)}
          </Space>
        }
        description={
          <Space direction="vertical" style={{ width: '100%' }}>
            <Paragraph ellipsis={{ rows: 2, expandable: false }}>
              {notification.content}
            </Paragraph>
            <Space>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {dayjs(notification.createdAt).fromNow()}
              </Text>
              {notification.actionText && (
                <Button
                  type="link"
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (notification.actionUrl) {
                      window.open(notification.actionUrl);
                    }
                  }}
                >
                  {notification.actionText}
                </Button>
              )}
            </Space>
          </Space>
        }
      />
    </List.Item>
  );

  return (
    <Card
      className={className}
      style={style}
      title={
        <Space>
          <Title level={5} style={{ margin: 0 }}>通知中心</Title>
          <Badge count={notifications.filter(n => !n.read).length} />
        </Space>
      }
      extra={
        <Space>
          <Tooltip title="设置">
            <Button
              type="text"
              icon={<SettingOutlined />}
              onClick={() => setSettingsVisible(true)}
            />
          </Tooltip>
          {onMarkAllAsRead && (
            <Tooltip title="全部标记为已读">
              <Button
                type="text"
                icon={<CheckOutlined />}
                onClick={onMarkAllAsRead}
              />
            </Tooltip>
          )}
          {onClearAll && (
            <Popconfirm
              title="确定要清空所有通知吗？"
              onConfirm={onClearAll}
              okText="确定"
              cancelText="取消"
            >
              <Tooltip title="清空所有">
                <Button type="text" icon={<DeleteOutlined />} />
              </Tooltip>
            </Popconfirm>
          )}
        </Space>
      }
    >
      {/* 标签页 */}
      <div style={{ marginBottom: 16 }}>
        <Space>
          {getTabItems().map(tab => (
            <Button
              key={tab.key}
              type={activeTab === tab.key ? 'primary' : 'default'}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
              {tab.count > 0 && <Badge count={tab.count} style={{ marginLeft: 4 }} />}
            </Button>
          ))}
        </Space>
      </div>

      {/* 通知列表 */}
      {filteredNotifications.length > 0 ? (
        <List
          dataSource={filteredNotifications}
          renderItem={renderNotificationItem}
          style={{ maxHeight: 400, overflow: 'auto' }}
        />
      ) : (
        <Empty
          description="暂无通知"
          style={{ padding: '40px 0' }}
        />
      )}

      {/* 设置弹窗 */}
      <Modal
        title="通知设置"
        open={settingsVisible}
        onCancel={() => setSettingsVisible(false)}
        onOk={handleSettingsSave}
        width={600}
      >
        <Form
          form={settingsForm}
          layout="vertical"
          initialValues={notificationSettings}
        >
          <Form.Item label="通知方式" name="enableDesktop" valuePropName="checked">
            <Switch /> 桌面通知
          </Form.Item>
          
          <Form.Item name="enableSound" valuePropName="checked">
            <Switch /> 声音提醒
          </Form.Item>
          
          <Form.Item name="enableEmail" valuePropName="checked">
            <Switch /> 邮件通知
          </Form.Item>
          
          <Form.Item label="免打扰时间">
            <Form.Item name={['quietHours', 'enabled']} valuePropName="checked" style={{ display: 'inline-block', width: '100px' }}>
              <Switch />
            </Form.Item>
            <Form.Item
              name={['quietHours', 'start']}
              style={{ display: 'inline-block', width: '100px', margin: '0 8px' }}
            >
              <Input placeholder="开始时间" />
            </Form.Item>
            <span style={{ display: 'inline-block', width: '20px', textAlign: 'center' }}>至</span>
            <Form.Item
              name={['quietHours', 'end']}
              style={{ display: 'inline-block', width: '100px', margin: '0 8px' }}
            >
              <Input placeholder="结束时间" />
            </Form.Item>
          </Form.Item>
          
          <Divider />
          
          <Form.Item label="通知类型">
            {Object.values(NotificationType).map(type => (
              <Form.Item
                key={type}
                name={['types', type]}
                valuePropName="checked"
                style={{ display: 'inline-block', width: '120px', margin: '0 8px 8px 0' }}
              >
                <Switch /> {getTypeTag({} as Notification).props.children}
              </Form.Item>
            ))}
          </Form.Item>
          
          <Form.Item label="优先级">
            {Object.values(NotificationPriority).map(priority => (
              <Form.Item
                key={priority}
                name={['priorities', priority]}
                valuePropName="checked"
                style={{ display: 'inline-block', width: '120px', margin: '0 8px 8px 0' }}
              >
                <Switch /> {getPriorityTag(priority as NotificationPriority).props.children}
              </Form.Item>
            ))}
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default NotificationPanel;