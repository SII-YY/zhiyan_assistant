import React, { useState } from 'react';
import { Form, Input, Button, Upload, message } from 'antd';
import { InboxOutlined } from '@ant-design/icons';

const { TextArea } = Input;
const { Dragger } = Upload;

interface FileVersionFormProps {
  onSubmit: (values: any) => void;
}

const FileVersionForm: React.FC<FileVersionFormProps> = ({ onSubmit }) => {
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);

  const handleSubmit = async (values: any) => {
    if (fileList.length === 0) {
      message.error('请选择要上传的文件');
      return;
    }

    try {
      setUploading(true);
      
      const file = fileList[0].originFileObj;
      await onSubmit({
        ...values,
        file
      });
      
      setFileList([]);
      form.resetFields();
    } catch (error) {
      console.error('版本创建失败:', error);
    } finally {
      setUploading(false);
    }
  };

  const uploadProps = {
    name: 'file',
    fileList,
    beforeUpload: () => false, // 阻止自动上传
    onChange: (info: any) => {
      setFileList(info.fileList.slice(-1)); // 只保留最后一个文件
    },
    onDrop: (e: any) => {
      console.log('Dropped files', e.dataTransfer.files);
    },
  };

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
    >
      <Form.Item
        name="version_name"
        label="版本名称"
        rules={[{ required: true, message: '请输入版本名称' }]}
      >
        <Input placeholder="输入版本名称" />
      </Form.Item>

      <Form.Item
        name="change_description"
        label="变更描述"
        rules={[{ required: true, message: '请输入变更描述' }]}
      >
        <TextArea rows={4} placeholder="描述此版本的变更内容" />
      </Form.Item>

      <Form.Item
        name="file"
        label="文件"
        rules={[{ required: true, message: '请选择文件' }]}
      >
        <Dragger {...uploadProps}>
          <p className="ant-upload-drag-icon">
            <InboxOutlined />
          </p>
          <p className="ant-upload-text">点击或拖拽文件到此区域上传</p>
          <p className="ant-upload-hint">
            上传新版本的文件。
          </p>
        </Dragger>
      </Form.Item>

      <Form.Item>
        <Button
          type="primary"
          htmlType="submit"
          loading={uploading}
          style={{ width: '100%' }}
        >
          {uploading ? '创建中...' : '创建版本'}
        </Button>
      </Form.Item>
    </Form>
  );
};

export default FileVersionForm;