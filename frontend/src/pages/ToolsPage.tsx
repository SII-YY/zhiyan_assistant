import React, { useEffect, useState } from 'react';
import {
  Card,
  Row,
  Col,
  Button,
  Input,
  Select,
  Tag,
  Rate,
  Avatar,
  Pagination,
  Modal,
  message,
  Empty,
  Spin,
  Tabs,
  Badge,
  Tooltip,
  Space,
  Divider
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  StarOutlined,
  DownloadOutlined,
  FilterOutlined,
  RobotOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  GlobalOutlined,
  CheckCircleOutlined,
  DollarOutlined
} from '@ant-design/icons';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import {
  fetchTools,
  fetchTool,
  createTool,
  updateTool,
  deleteTool,
  fetchCategories,
  fetchTags,
  fetchRecommendedTools,
  fetchAiRecommendations,
  rateTool,
  fetchStatistics,
  searchTools,
  setSearchParams,
  clearError as clearToolsError,
  clearCurrentTool
} from '../store/slices/toolsSlice';
import { fetchProjects } from '../store/slices/projectsSlice';
import { fetchTasks } from '../store/slices/tasksSlice';
import ToolForm from '../components/ToolForm';
import ToolDetail from '../components/ToolDetail';

const { Search } = Input;
const { Option } = Select;
const { TabPane } = Tabs;

const ToolsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  
  // 从Redux store获取状态
  const {
    tools,
    categories,
    tags,
    recommendedTools,
    aiRecommendations,
    statistics,
    isLoading,
    error,
    searchParams,
    pagination
  } = useAppSelector(state => state.tools);
  
  const { projects } = useAppSelector(state => state.projects);
  const { tasks } = useAppSelector(state => state.tasks);

  // 本地状态
  const [activeTab, setActiveTab] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedToolId, setSelectedToolId] = useState<string | null>(null);
  const [showAiRecommendModal, setShowAiRecommendModal] = useState(false);
  const [aiRecommendContext, setAiRecommendContext] = useState({
    projectContext: '',
    taskContext: '',
    userPreferences: {
      categories: [],
      freeOnly: false
    }
  });

  // 初始化数据
  useEffect(() => {
    dispatch(fetchTools());
    dispatch(fetchCategories());
    dispatch(fetchTags());
    dispatch(fetchRecommendedTools({ limit: 10 }));
    dispatch(fetchStatistics());
    dispatch(fetchProjects());
    dispatch(fetchTasks());
  }, [dispatch]);

  // 处理搜索
  const handleSearch = (value: string) => {
    if (value.trim()) {
      dispatch(searchTools({ query: value, ...searchParams }));
    } else {
      dispatch(fetchTools());
    }
  };

  // 处理筛选
  const handleFilter = (key: string, value: any) => {
    const newParams = { ...searchParams, [key]: value, page: 1 };
    dispatch(setSearchParams(newParams));
    dispatch(fetchTools());
  };

  // 处理分页
  const handlePageChange = (page: number, pageSize?: number) => {
    const newParams = { ...searchParams, page, limit: pageSize };
    dispatch(setSearchParams(newParams));
    dispatch(fetchTools());
  };

  // 查看工具详情
  const handleViewTool = (toolId: string) => {
    setSelectedToolId(toolId);
    setShowDetailModal(true);
  };

  // 编辑工具
  const handleEditTool = (toolId: string) => {
    setSelectedToolId(toolId);
    dispatch(fetchTool(toolId));
    // 这里可以打开编辑模态框
  };

  // 删除工具
  const handleDeleteTool = (toolId: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个工具吗？此操作不可撤销。',
      onOk: async () => {
        await dispatch(deleteTool(toolId));
        message.success('工具已删除');
      }
    });
  };

  // 评价工具
  const handleRateTool = async (toolId: string, rating: number) => {
    await dispatch(rateTool({ toolId, rating }));
    message.success('评价已提交');
  };

  // 获取AI推荐
  const handleGetAiRecommendations = async () => {
    await dispatch(fetchAiRecommendations());
    setShowAiRecommendModal(false);
    setActiveTab('ai-recommendations');
    message.success('AI推荐已生成');
  };

  // 渲染工具卡片
  const renderToolCard = (tool: any) => (
    <Col xs={24} sm={12} md={8} lg={6} key={tool.id}>
      <Card
        hoverable
        cover={
          <div style={{ height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f5f5' }}>
            {tool.icon ? (
              <img src={tool.icon} alt={tool.name} style={{ maxWidth: '100%', maxHeight: '100%' }} />
            ) : (
              <Avatar size={64} icon={<GlobalOutlined />} />
            )}
          </div>
        }
        actions={[
          <Tooltip title="查看详情">
            <EyeOutlined key="view" onClick={() => handleViewTool(tool.id)} />
          </Tooltip>,
          <Tooltip title="编辑">
            <EditOutlined key="edit" onClick={() => handleEditTool(tool.id)} />
          </Tooltip>,
          <Tooltip title="删除">
            <DeleteOutlined key="delete" onClick={() => handleDeleteTool(tool.id)} />
          </Tooltip>
        ]}
      >
        <Card.Meta
          title={
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>{tool.name}</span>
              {tool.isFree ? (
                <Tag color="green" icon={<CheckCircleOutlined />}>免费</Tag>
              ) : (
                <Tag color="orange" icon={<DollarOutlined />}>付费</Tag>
              )}
            </div>
          }
          description={
            <div>
              <div style={{ marginBottom: 8 }}>{tool.description}</div>
              <div style={{ marginBottom: 8 }}>
                <Tag color="blue">{tool.category}</Tag>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <Rate disabled defaultValue={tool.rating} style={{ fontSize: 14 }} />
                  <span style={{ marginLeft: 8, fontSize: 12 }}>({tool.rating})</span>
                </div>
                <div>
                  <DownloadOutlined /> {tool.downloads}
                </div>
              </div>
              <div style={{ marginTop: 8 }}>
                {tool.tags.slice(0, 3).map(tag => (
                  <Tag key={tag} size="small">{tag}</Tag>
                ))}
                {tool.tags.length > 3 && <Tag size="small">+{tool.tags.length - 3}</Tag>}
              </div>
            </div>
          }
        />
      </Card>
    </Col>
  );

  // 渲染筛选栏
  const renderFilters = () => (
    <Card style={{ marginBottom: 16 }}>
      <Row gutter={16} align="middle">
        <Col xs={24} sm={12} md={8}>
          <Search
            placeholder="搜索工具名称或描述"
            allowClear
            enterButton={<SearchOutlined />}
            size="large"
            onSearch={handleSearch}
          />
        </Col>
        <Col xs={24} sm={6} md={4}>
          <Select
            placeholder="选择分类"
            allowClear
            style={{ width: '100%' }}
            onChange={(value) => handleFilter('category', value)}
          >
            {categories.map((category: any) => (
              <Option key={category} value={category}>{category}</Option>
            ))}
          </Select>
        </Col>
        <Col xs={24} sm={6} md={4}>
          <Select
            placeholder="是否免费"
            allowClear
            style={{ width: '100%' }}
            onChange={(value) => handleFilter('isFree', value)}
          >
            <Option value={true}>免费</Option>
            <Option value={false}>付费</Option>
          </Select>
        </Col>
        <Col xs={24} sm={6} md={4}>
          <Select
            placeholder="是否推荐"
            allowClear
            style={{ width: '100%' }}
            onChange={(value) => handleFilter('isRecommended', value)}
          >
            <Option value={true}>推荐</Option>
            <Option value={false}>不推荐</Option>
          </Select>
        </Col>
        <Col xs={24} sm={6} md={4}>
          <Button
            type="primary"
            icon={<RobotOutlined />}
            onClick={() => setShowAiRecommendModal(true)}
          >
            AI推荐
          </Button>
        </Col>
      </Row>
    </Card>
  );

  // 渲染统计信息
  const renderStatistics = () => {
    if (!statistics) return null;

    return (
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 24, fontWeight: 'bold', color: '#1890ff' }}>
                {statistics.totalTools}
              </div>
              <div>工具总数</div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 24, fontWeight: 'bold', color: '#52c41a' }}>
                {Object.keys(statistics.categoryDistribution).length}
              </div>
              <div>分类数量</div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 24, fontWeight: 'bold', color: '#faad14' }}>
                {statistics.topRatedTools.length}
              </div>
              <div>高评分工具</div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 24, fontWeight: 'bold', color: '#f5222d' }}>
                {statistics.recentlyAdded.length}
              </div>
              <div>最近添加</div>
            </div>
          </Card>
        </Col>
      </Row>
    );
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h1>工具管理</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setShowCreateModal(true)}>
          添加工具
        </Button>
      </div>

      {renderStatistics()}
      {renderFilters()}

      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        <TabPane tab="全部工具" key="all">
          <Spin spinning={isLoading}>
            {tools.length > 0 ? (
              <>
                <Row gutter={16}>
                  {tools.map(tool => renderToolCard(tool))}
                </Row>
                <div style={{ textAlign: 'center', marginTop: 16 }}>
                  <Pagination
                    current={pagination.page}
                    total={pagination.total}
                    pageSize={pagination.limit}
                    onChange={handlePageChange}
                    showSizeChanger
                    showQuickJumper
                    showTotal={(total, range) => `${range[0]}-${range[1]} 共 ${total} 项`}
                  />
                </div>
              </>
            ) : (
              <Empty description="暂无工具数据" />
            )}
          </Spin>
        </TabPane>

        <TabPane tab="推荐工具" key="recommended">
          <Spin spinning={isLoading}>
            {recommendedTools.length > 0 ? (
              <Row gutter={16}>
                {recommendedTools.map(tool => renderToolCard(tool))}
              </Row>
            ) : (
              <Empty description="暂无推荐工具" />
            )}
          </Spin>
        </TabPane>

        <TabPane tab="AI推荐" key="ai-recommendations">
          <Spin spinning={isLoading}>
            {aiRecommendations.length > 0 ? (
              <Row gutter={16}>
                {aiRecommendations.map(tool => renderToolCard(tool))}
              </Row>
            ) : (
              <Empty description="暂无AI推荐工具，请点击AI推荐按钮生成" />
            )}
          </Spin>
        </TabPane>
      </Tabs>

      {/* 创建工具模态框 */}
      <Modal
        title="添加工具"
        open={showCreateModal}
        onCancel={() => setShowCreateModal(false)}
        footer={null}
        width={800}
      >
        <ToolForm
          onSubmit={async (values) => {
            await dispatch(createTool(values));
            setShowCreateModal(false);
            message.success('工具添加成功');
          }}
          onCancel={() => setShowCreateModal(false)}
        />
      </Modal>

      {/* 工具详情模态框 */}
      <Modal
        title="工具详情"
        open={showDetailModal}
        onCancel={() => {
          setShowDetailModal(false);
          dispatch(clearCurrentTool());
        }}
        footer={null}
        width={800}
      >
        {selectedToolId && (
          <ToolDetail
            toolId={selectedToolId}
            onEdit={(toolId) => {
              setShowDetailModal(false);
              handleEditTool(toolId);
            }}
            onRate={handleRateTool}
          />
        )}
      </Modal>

      {/* AI推荐模态框 */}
      <Modal
        title="AI工具推荐"
        open={showAiRecommendModal}
        onOk={handleGetAiRecommendations}
        onCancel={() => setShowAiRecommendModal(false)}
        okText="获取推荐"
      >
        <Space direction="vertical" style={{ width: '100%' }}>
          <div>
            <h4>项目背景</h4>
            <Select
              placeholder="选择项目"
              style={{ width: '100%' }}
              allowClear
              onChange={(value) => {
                const project = projects.find(p => p.id === value);
                setAiRecommendContext(prev => ({
                  ...prev,
                  projectContext: project ? project.description : ''
                }));
              }}
            >
              {projects.map((project: any) => (
                <Option key={project.id} value={project.id}>{project.name}</Option>
              ))}
            </Select>
          </div>
          <div>
            <h4>任务背景</h4>
            <Select
              placeholder="选择任务"
              style={{ width: '100%' }}
              allowClear
              onChange={(value) => {
                const task = tasks.find(t => t.id === value);
                setAiRecommendContext(prev => ({
                  ...prev,
                  taskContext: task ? task.description : ''
                }));
              }}
            >
              {tasks.map((task: any) => (
                <Option key={task.id} value={task.id}>{task.title}</Option>
              ))}
            </Select>
          </div>
          <div>
            <h4>偏好设置</h4>
            <div>
              <h5>偏好分类</h5>
              <Select
                mode="multiple"
                placeholder="选择偏好的工具分类"
                style={{ width: '100%' }}
                onChange={(values) => {
                  setAiRecommendContext(prev => ({
                    ...prev,
                    userPreferences: {
                      ...prev.userPreferences,
                      categories: values
                    }
                  }));
                }}
              >
                {categories.map(category => (
                  <Option key={category} value={category}>{category}</Option>
                ))}
              </Select>
            </div>
            <div style={{ marginTop: 16 }}>
              <h5>仅显示免费工具</h5>
              <Select
                style={{ width: '100%' }}
                defaultValue={false}
                onChange={(value) => {
                  setAiRecommendContext(prev => ({
                    ...prev,
                    userPreferences: {
                      ...prev.userPreferences,
                      freeOnly: value
                    }
                  }));
                }}
              >
                <Option value={true}>是</Option>
                <Option value={false}>否</Option>
              </Select>
            </div>
          </div>
        </Space>
      </Modal>
    </div>
  );
};

export default ToolsPage;