import React, { useEffect, useState } from 'react';
import {
  Form,
  Input,
  Button,
  Select,
  Switch,
  Upload,
  message,
  Row,
  Col,
  Space
} from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { fetchTools } from '../store/slices/toolsSlice';
import { fetchProjects } from '../store/slices/projectsSlice';
import { fetchTasks } from '../store/slices/tasksSlice';

const { TextArea } = Input;
const { Option } = Select;
const { Dragger } = Upload;

interface ToolFormProps {
  toolId?: string;
  onSubmit: (values: any) => void;
  onCancel: () => void;
  initialValues?: any;
}

const ToolForm: React.FC<ToolFormProps> = ({
  toolId,
  onSubmit,
  onCancel,
  initialValues
}) => {
  const [form] = Form.useForm();
  const dispatch = useAppDispatch();
  const { categories, tags, currentTool, isLoading } = useAppSelector(state => state.tools);
  const { projects } = useAppSelector(state => state.projects);
  const { tasks } = useAppSelector(state => state.tasks);
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [iconPreview, setIconPreview] = useState<string>('');

  // 如果有toolId，获取工具详情
  useEffect(() => {
    if (toolId && !currentTool) {
      dispatch(fetchTools());
    }
  }, [toolId, currentTool, dispatch]);

  // 如果有当前工具或初始值，设置表单值
  useEffect(() => {
    if (currentTool) {
      form.setFieldsValue({
        name: currentTool.name,
        description: currentTool.description,
        category: currentTool.category,
        tags: currentTool.tags,
        url: currentTool.url,
        isFree: currentTool.isFree,
        isRecommended: currentTool.isRecommended
      });
      if (currentTool.icon) {
        setIconPreview(currentTool.icon);
      }
    } else if (initialValues) {
      form.setFieldsValue(initialValues);
      if (initialValues.icon) {
        setIconPreview(initialValues.icon);
      }
    }
  }, [currentTool, initialValues, form]);

  // 处理图标上传
  const handleIconUpload = (file: File) => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      message.error('只能上传图片文件!');
      return false;
    }

    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error('图片大小不能超过2MB!');
      return false;
    }

    setIconFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setIconPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
    return false; // 阻止自动上传
  };

  // 提交表单
  const handleSubmit = async (values: any) => {
    try {
      // 如果有图标文件，这里应该先上传图标，获取URL
      let iconUrl = iconPreview;
      if (iconFile) {
        // 实际项目中应该上传到服务器
        // const uploadResult = await uploadIcon(iconFile);
        // iconUrl = uploadResult.url;
        message.info('图标上传功能需要后端支持');
      }

      const submitData = {
        ...values,
        icon: iconUrl
      };

      await onSubmit(submitData);
      form.resetFields();
      setIconFile(null);
      setIconPreview('');
    } catch (error) {
      console.error('提交失败:', error);
    }
  };

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
      initialValues={{
        isFree: true,
        isRecommended: false
      }}
    >
      <Row gutter={16}>
        <Col xs={24} md={12}>
          <Form.Item
            label="工具名称"
            name="name"
            rules={[{ required: true, message: '请输入工具名称' }]}
          >
            <Input placeholder="请输入工具名称" />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item
            label="工具分类"
            name="category"
            rules={[{ required: true, message: '请选择工具分类' }]}
          >
            <Select placeholder="请选择工具分类" allowClear>
              {categories.map(category => (
                <Option key={category} value={category}>{category}</Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
      </Row>

      <Form.Item
        label="工具描述"
        name="description"
        rules={[{ required: true, message: '请输入工具描述' }]}
      >
        <TextArea rows={4} placeholder="请输入工具描述" />
      </Form.Item>

      <Form.Item
        label="工具链接"
        name="url"
        rules={[
          { required: true, message: '请输入工具链接' },
          { type: 'url', message: '请输入有效的URL' }
        ]}
      >
        <Input placeholder="https://example.com" />
      </Form.Item>

      <Form.Item
        label="标签"
        name="tags"
      >
        <Select
          mode="multiple"
          placeholder="请选择或输入标签"
          allowClear
          tokenSeparators={[',']}
        >
          {tags.map(tag => (
            <Option key={tag} value={tag}>{tag}</Option>
          ))}
        </Select>
      </Form.Item>

      <Row gutter={16}>
        <Col xs={24} md={12}>
          <Form.Item
            label="是否免费"
            name="isFree"
            valuePropName="checked"
          >
            <Switch checkedChildren="免费" unCheckedChildren="付费" />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item
            label="是否推荐"
            name="isRecommended"
            valuePropName="checked"
          >
            <Switch checkedChildren="推荐" unCheckedChildren="不推荐" />
          </Form.Item>
        </Col>
      </Row>

      <Form.Item label="工具图标">
        <Dragger
          name="icon"
          accept="image/*"
          beforeUpload={handleIconUpload}
          showUploadList={false}
          style={{ padding: '20px' }}
        >
          {iconPreview ? (
            <div style={{ textAlign: 'center' }}>
              <img
                src={iconPreview}
                alt="图标预览"
                style={{ maxWidth: '100%', maxHeight: '200px' }}
              />
              <div style={{ marginTop: 8 }}>点击或拖拽文件到此区域更换</div>
            </div>
          ) : (
            <div>
              <p className="ant-upload-drag-icon">
                <InboxOutlined />
              </p>
              <p className="ant-upload-text">点击或拖拽文件到此区域上传</p>
              <p className="ant-upload-hint">
                支持单个图片文件上传，文件大小不超过2MB
              </p>
            </div>
          )}
        </Dragger>
      </Form.Item>

      <Form.Item>
        <Space>
          <Button type="primary" htmlType="submit" loading={isLoading}>
            {toolId ? '更新工具' : '创建工具'}
          </Button>
          <Button onClick={onCancel}>
            取消
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );
};

export default ToolForm;