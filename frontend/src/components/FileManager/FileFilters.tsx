import React from 'react';
import { Form, Select, Input, Button, Upload } from 'antd';
import { InboxOutlined } from '@ant-design/icons';

const { Option } = Select;
const { TextArea } = Input;
const { Dragger } = Upload;

interface FileFiltersProps {
  filters: any;
  onFilterChange: (filters: any) => void;
  onClearFilters: () => void;
}

const FileFilters: React.FC<FileFiltersProps> = ({
  filters,
  onFilterChange,
  onClearFilters
}) => {
  const [form] = Form.useForm();

  const handleValuesChange = (changedValues: any, allValues: any) => {
    onFilterChange(allValues);
  };

  const handleClear = () => {
    form.resetFields();
    onClearFilters();
  };

  return (
    <div className="file-filters">
      <Form
        form={form}
        layout="inline"
        initialValues={filters}
        onValuesChange={handleValuesChange}
        style={{ marginBottom: 16 }}
      >
        <Form.Item name="file_type" label="文件类型">
          <Select placeholder="选择文件类型" style={{ width: 120 }} allowClear>
            <Option value="document">文档</Option>
            <Option value="image">图片</Option>
            <Option value="video">视频</Option>
            <Option value="audio">音频</Option>
            <Option value="archive">压缩包</Option>
            <Option value="code">代码</Option>
            <Option value="other">其他</Option>
          </Select>
        </Form.Item>

        <Form.Item name="project_id" label="项目">
          <Select placeholder="选择项目" style={{ width: 150 }} allowClear>
            {/* 这里应该从Redux获取项目列表 */}
            <Option value="1">示例项目</Option>
          </Select>
        </Form.Item>

        <Form.Item name="task_id" label="任务">
          <Select placeholder="选择任务" style={{ width: 150 }} allowClear>
            {/* 这里应该从Redux获取任务列表 */}
            <Option value="1">示例任务</Option>
          </Select>
        </Form.Item>

        <Form.Item name="uploader_id" label="上传者">
          <Select placeholder="选择上传者" style={{ width: 120 }} allowClear>
            {/* 这里应该从Redux获取用户列表 */}
            <Option value="1">示例用户</Option>
          </Select>
        </Form.Item>

        <Form.Item name="tags" label="标签">
          <Select
            mode="tags"
            placeholder="选择标签"
            style={{ width: 150 }}
            allowClear
          >
            {/* 这里应该从Redux获取标签列表 */}
          </Select>
        </Form.Item>

        <Form.Item name="date_range" label="上传时间">
          <Select placeholder="选择时间范围" style={{ width: 150 }} allowClear>
            <Option value="today">今天</Option>
            <Option value="yesterday">昨天</Option>
            <Option value="week">本周</Option>
            <Option value="month">本月</Option>
            <Option value="quarter">本季度</Option>
            <Option value="year">今年</Option>
          </Select>
        </Form.Item>

        <Form.Item name="search" label="搜索">
          <Input placeholder="搜索文件名或描述" style={{ width: 200 }} />
        </Form.Item>

        <Form.Item>
          <Button onClick={handleClear}>
            清除筛选
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default FileFilters;