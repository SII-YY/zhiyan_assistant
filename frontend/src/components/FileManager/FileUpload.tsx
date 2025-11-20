import React, { useState } from 'react';
import { Upload, Button, Form, Input, Select, message, Progress } from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { uploadFile } from '../../store/slices/filesSlice';

const { Dragger } = Upload;
const { Option } = Select;
const { TextArea } = Input;

interface FileUploadProps {
  onUpload: (file: File, metadata: any) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onUpload }) => {
  const dispatch = useDispatch();
  const { uploadProgress } = useSelector((state: RootState) => state.files);
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async () => {
    if (fileList.length === 0) {
      message.error('请选择要上传的文件');
      return;
    }

    try {
      const values = await form.validateFields();
      setUploading(true);
      
      for (const fileItem of fileList) {
        const file = fileItem.originFileObj;
        const metadata = {
          name: values.name || file.name,
          description: values.description || '',
          file_type: values.file_type || 'other',
          project_id: values.project_id || null,
          task_id: values.task_id || null,
          tags: values.tags || []
        };
        
        await onUpload(file, metadata);
      }
      
      setFileList([]);
      form.resetFields();
    } catch (error) {
      console.error('上传失败:', error);
    } finally {
      setUploading(false);
    }
  };

  const uploadProps = {
    name: 'file',
    multiple: true,
    fileList,
    beforeUpload: () => false, // 阻止自动上传
    onChange: (info: any) => {
      setFileList(info.fileList);
    },
    onDrop: (e: any) => {
      console.log('Dropped files', e.dataTransfer.files);
    },
  };

  return (
    <div className="file-upload">
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          file_type: 'other',
        }}
      >
        <Form.Item
          name="file_type"
          label="文件类型"
          rules={[{ required: true, message: '请选择文件类型' }]}
        >
          <Select placeholder="选择文件类型">
            <Option value="document">文档</Option>
            <Option value="image">图片</Option>
            <Option value="video">视频</Option>
            <Option value="audio">音频</Option>
            <Option value="archive">压缩包</Option>
            <Option value="code">代码</Option>
            <Option value="other">其他</Option>
          </Select>
        </Form.Item>

        <Form.Item
          name="name"
          label="文件名称"
          rules={[{ required: true, message: '请输入文件名称' }]}
        >
          <Input placeholder="输入文件名称" />
        </Form.Item>

        <Form.Item
          name="description"
          label="文件描述"
        >
          <TextArea rows={3} placeholder="输入文件描述" />
        </Form.Item>

        <Form.Item
          name="project_id"
          label="关联项目"
        >
          <Select placeholder="选择关联项目（可选）" allowClear>
            {/* 这里应该从Redux获取项目列表 */}
            <Option value="1">示例项目</Option>
          </Select>
        </Form.Item>

        <Form.Item
          name="task_id"
          label="关联任务"
        >
          <Select placeholder="选择关联任务（可选）" allowClear>
            {/* 这里应该从Redux获取任务列表 */}
            <Option value="1">示例任务</Option>
          </Select>
        </Form.Item>

        <Form.Item
          name="tags"
          label="标签"
        >
          <Select mode="tags" placeholder="添加标签" style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item>
          <Dragger {...uploadProps}>
            <p className="ant-upload-drag-icon">
              <InboxOutlined />
            </p>
            <p className="ant-upload-text">点击或拖拽文件到此区域上传</p>
            <p className="ant-upload-hint">
              支持单个或批量上传。严格禁止上传公司数据或其他敏感信息。
            </p>
          </Dragger>
        </Form.Item>

        {uploading && uploadProgress > 0 && (
          <Form.Item>
            <Progress percent={uploadProgress} status="active" />
          </Form.Item>
        )}

        <Form.Item>
          <Button
            type="primary"
            onClick={handleUpload}
            disabled={fileList.length === 0}
            loading={uploading}
            style={{ width: '100%' }}
          >
            {uploading ? '上传中...' : '开始上传'}
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default FileUpload;