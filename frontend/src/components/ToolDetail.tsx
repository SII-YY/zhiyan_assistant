import React, { useEffect, useState } from 'react';
import {
  Card,
  Row,
  Col,
  Button,
  Tag,
  Rate,
  Avatar,
  Tabs,
  Divider,
  Space,
  message,
  Spin,
  Descriptions,
  Typography,
  Modal
} from 'antd';
import {
  GlobalOutlined,
  EditOutlined,
  DeleteOutlined,
  StarOutlined,
  DownloadOutlined,
  CheckCircleOutlined,
  DollarOutlined,
  LinkOutlined,
  CalendarOutlined,
  EyeOutlined
} from '@ant-design/icons';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import {
  fetchTool,
  rateTool
} from '../store/slices/toolsSlice';

const { Title, Paragraph, Text } = Typography;
const { TabPane } = Tabs;

interface ToolDetailProps {
  toolId: string;
  onEdit?: (toolId: string) => void;
  onRate?: (toolId: string, rating: number) => void;
  onDelete?: (toolId: string) => void;
}

const ToolDetail: React.FC<ToolDetailProps> = ({
  toolId,
  onEdit,
  onRate,
  onDelete
}) => {
  const dispatch = useAppDispatch();
  
  // 从Redux store获取状态
  const { currentTool, isLoading } = useAppSelector(state => state.tools);

  const [ratingModalVisible, setRatingModalVisible] = useState(false);
  const [userRating, setUserRating] = useState(0);

  // 获取工具详情
  useEffect(() => {
    if (toolId) {
      dispatch(fetchTool(toolId));
    }
  }, [toolId, dispatch]);

  // 处理评分
  const handleRate = async () => {
    if (userRating > 0) {
      await dispatch(rateTool(toolId, userRating));
      setRatingModalVisible(false);
      message.success('评分成功');
      if (onRate) {
        onRate(toolId, userRating);
      }
    } else {
      message.warning('请先选择评分');
    }
  };

  // 处理删除
  const handleDelete = () => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个工具吗？此操作不可撤销。',
      onOk: () => {
        if (onDelete) {
          onDelete(toolId);
        }
      }
    });
  };

  // 打开工具链接
  const openToolLink = () => {
    if (currentTool?.url) {
      window.open(currentTool.url, '_blank');
    }
  };

  if (isLoading || !currentTool) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div>
      <Row gutter={16}>
        <Col xs={24} md={8}>
          <Card style={{ textAlign: 'center' }}>
            {currentTool.icon ? (
              <img
                src={currentTool.icon}
                alt={currentTool.name}
                style={{ maxWidth: '100%', maxHeight: '200px' }}
              />
            ) : (
              <Avatar size={120} icon={<GlobalOutlined />} />
            )}
            <Title level={3} style={{ marginTop: 16 }}>{currentTool.name}</Title>
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>
                <Tag color="blue">{currentTool.category}</Tag>
                {currentTool.isFree ? (
                  <Tag color="green" icon={<CheckCircleOutlined />}>免费</Tag>
                ) : (
                  <Tag color="orange" icon={<DollarOutlined />}>付费</Tag>
                )}
                {currentTool.isRecommended && (
                  <Tag color="red" icon={<StarOutlined />}>推荐</Tag>
                )}
              </div>
              <div>
                <Rate disabled defaultValue={currentTool.rating} />
                <Text style={{ marginLeft: 8 }}>({currentTool.rating})</Text>
              </div>
              <Space>
                <Button
                  type="primary"
                  icon={<LinkOutlined />}
                  onClick={openToolLink}
                >
                  访问工具
                </Button>
                <Button
                  icon={<StarOutlined />}
                  onClick={() => setRatingModalVisible(true)}
                >
                  评分
                </Button>
                {onEdit && (
                  <Button
                    icon={<EditOutlined />}
                    onClick={() => onEdit(currentTool.id)}
                  >
                    编辑
                  </Button>
                )}
                {onDelete && (
                  <Button
                    danger
                    icon={<DeleteOutlined />}
                    onClick={handleDelete}
                  >
                    删除
                  </Button>
                )}
              </Space>
            </Space>
          </Card>
        </Col>
        <Col xs={24} md={16}>
          <Tabs defaultActiveKey="details">
            <TabPane tab="详情" key="details">
              <Card>
                <Descriptions title="基本信息" bordered>
                  <Descriptions.Item label="名称">{currentTool.name}</Descriptions.Item>
                  <Descriptions.Item label="分类">{currentTool.category}</Descriptions.Item>
                  <Descriptions.Item label="评分">
                    <Rate disabled defaultValue={currentTool.rating} />
                    <Text style={{ marginLeft: 8 }}>({currentTool.rating})</Text>
                  </Descriptions.Item>
                  <Descriptions.Item label="下载量">
                    <DownloadOutlined /> {currentTool.downloads}
                  </Descriptions.Item>
                  <Descriptions.Item label="是否免费">
                    {currentTool.isFree ? (
                      <Tag color="green" icon={<CheckCircleOutlined />}>免费</Tag>
                    ) : (
                      <Tag color="orange" icon={<DollarOutlined />}>付费</Tag>
                    )}
                  </Descriptions.Item>
                  <Descriptions.Item label="是否推荐">
                    {currentTool.isRecommended ? (
                      <Tag color="red" icon={<StarOutlined />}>推荐</Tag>
                    ) : (
                      <Tag>不推荐</Tag>
                    )}
                  </Descriptions.Item>
                  <Descriptions.Item label="创建时间" span={2}>
                    <CalendarOutlined /> {new Date(currentTool.createdAt).toLocaleString()}
                  </Descriptions.Item>
                  <Descriptions.Item label="更新时间" span={1}>
                    <CalendarOutlined /> {new Date(currentTool.updatedAt).toLocaleString()}
                  </Descriptions.Item>
                </Descriptions>
                <Divider />
                <Title level={4}>工具描述</Title>
                <Paragraph>{currentTool.description}</Paragraph>
                <Divider />
                <Title level={4}>标签</Title>
                <Space wrap>
                  {currentTool.tags.map(tag => (
                    <Tag key={tag} color="blue">{tag}</Tag>
                  ))}
                </Space>
                <Divider />
                <Title level={4}>工具链接</Title>
                <Button
                  type="link"
                  icon={<LinkOutlined />}
                  onClick={openToolLink}
                  style={{ padding: 0 }}
                >
                  {currentTool.url}
                </Button>
              </Card>
            </TabPane>
            <TabPane tab="使用统计" key="stats">
              <Card>
                <Row gutter={16}>
                  <Col span={8}>
                    <Card style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 24, fontWeight: 'bold', color: '#1890ff' }}>
                        {currentTool.rating}
                      </div>
                      <div>平均评分</div>
                    </Card>
                  </Col>
                  <Col span={8}>
                    <Card style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 24, fontWeight: 'bold', color: '#52c41a' }}>
                        {currentTool.downloads}
                      </div>
                      <div>下载次数</div>
                    </Card>
                  </Col>
                  <Col span={8}>
                    <Card style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 24, fontWeight: 'bold', color: '#faad14' }}>
                        {currentTool.tags.length}
                      </div>
                      <div>标签数量</div>
                    </Card>
                  </Col>
                </Row>
              </Card>
            </TabPane>
          </Tabs>
        </Col>
      </Row>

      {/* 评分模态框 */}
      <Modal
        title="工具评分"
        open={ratingModalVisible}
        onOk={handleRate}
        onCancel={() => setRatingModalVisible(false)}
        okText="提交评分"
        cancelText="取消"
      >
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <Title level={4}>请为这个工具评分</Title>
          <Rate
            value={userRating}
            onChange={setUserRating}
            style={{ fontSize: 32 }}
          />
          <div style={{ marginTop: 16 }}>
            <Text>
              {userRating === 1 && '非常差'}
              {userRating === 2 && '较差'}
              {userRating === 3 && '一般'}
              {userRating === 4 && '良好'}
              {userRating === 5 && '非常好'}
              {userRating === 0 && '请选择评分'}
            </Text>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ToolDetail;