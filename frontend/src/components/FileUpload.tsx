import React, { useState, useRef, useCallback } from 'react';
import {
  Upload,
  Button,
  Card,
  Progress,
  List,
  Space,
  Typography,
  Tag,
  Modal,
  Image,
  message,
  Tooltip,
  Dropdown,
  Menu,
  Row,
  Col,
  Divider
} from 'antd';
import {
  InboxOutlined,
  DeleteOutlined,
  EyeOutlined,
  DownloadOutlined,
  FileOutlined,
  PictureOutlined,
  VideoCameraOutlined,
  AudioOutlined,
  FilePdfOutlined,
  FileExcelOutlined,
  FileWordOutlined,
  FileZipOutlined,
  FileUnknownOutlined,
  MoreOutlined,
  UploadOutlined,
  FolderOpenOutlined
} from '@ant-design/icons';
import type { UploadFile, UploadProps, UploadProgressEvent } from 'antd/es/upload/interface';
import type { RcFile } from 'antd/es/upload';

const { Dragger } = Upload;
const { Text, Title } = Typography;

interface FileItem {
  id: string;
  name: string;
  size: number;
  type: string;
  status: 'uploading' | 'done' | 'error';
  url?: string;
  thumbUrl?: string;
  response?: any;
  error?: any;
  percent?: number;
  uploadTime?: Date;
  [key: string]: any;
}

interface FileUploadProps {
  title?: string;
  accept?: string;
  multiple?: boolean;
  maxCount?: number;
  maxSize?: number; // MB
  showUploadList?: boolean;
  showPreview?: boolean;
  showProgress?: boolean;
  directory?: boolean;
  customRequest?: (options: any) => void;
  beforeUpload?: (file: RcFile, fileList: RcFile[]) => boolean | Promise<boolean>;
  onChange?: (file: FileItem, fileList: FileItem[]) => void;
  onDrop?: (e: React.DragEvent<HTMLDivElement>) => void;
  onPreview?: (file: FileItem) => void;
  onRemove?: (file: FileItem) => void;
  onDownload?: (file: FileItem) => void;
  className?: string;
  style?: React.CSSProperties;
  height?: number | string;
}

const FileUpload: React.FC<FileUploadProps> = ({
  title = '文件上传',
  accept,
  multiple = true,
  maxCount,
  maxSize = 10, // 默认10MB
  showUploadList = true,
  showPreview = true,
  showProgress = true,
  directory = false,
  customRequest,
  beforeUpload,
  onChange,
  onDrop,
  onPreview,
  onRemove,
  onDownload,
  className,
  style,
  height = 200
}) => {
  const [fileList, setFileList] = useState<FileItem[]>([]);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewImage, setPreviewImage] = useState('');
  const [previewTitle, setPreviewTitle] = useState('');
  const uploadRef = useRef<any>(null);

  // 获取文件图标
  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) {
      return <PictureOutlined style={{ color: '#1890ff' }} />;
    } else if (fileType.startsWith('video/')) {
      return <VideoCameraOutlined style={{ color: '#722ed1' }} />;
    } else if (fileType.startsWith('audio/')) {
      return <AudioOutlined style={{ color: '#52c41a' }} />;
    } else if (fileType === 'application/pdf') {
      return <FilePdfOutlined style={{ color: '#f5222d' }} />;
    } else if (
      fileType === 'application/vnd.ms-excel' ||
      fileType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ) {
      return <FileExcelOutlined style={{ color: '#52c41a' }} />;
    } else if (
      fileType === 'application/msword' ||
      fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      return <FileWordOutlined style={{ color: '#1890ff' }} />;
    } else if (
      fileType === 'application/zip' ||
      fileType === 'application/x-rar-compressed' ||
      fileType === 'application/x-7z-compressed'
    ) {
      return <FileZipOutlined style={{ color: '#fa8c16' }} />;
    } else {
      return <FileUnknownOutlined style={{ color: '#8c8c8c' }} />;
    }
  };

  // 格式化文件大小
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // 处理文件上传前检查
  const handleBeforeUpload = (file: RcFile, fileList: RcFile[]) => {
    // 检查文件大小
    const isLtMaxSize = file.size / 1024 / 1024 < maxSize;
    if (!isLtMaxSize) {
      message.error(`文件大小不能超过 ${maxSize}MB!`);
      return false;
    }

    // 检查文件数量
    if (maxCount && fileList.length > maxCount) {
      message.error(`最多只能上传 ${maxCount} 个文件!`);
      return false;
    }

    // 自定义检查
    if (beforeUpload) {
      return beforeUpload(file, fileList);
    }

    return true;
  };

  // 处理文件上传
  const handleUpload = (options: any) => {
    const { file, onProgress, onSuccess, onError } = options;
    
    // 创建文件项
    const fileItem: FileItem = {
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      size: file.size,
      type: file.type,
      status: 'uploading',
      percent: 0,
      uploadTime: new Date()
    };

    // 更新文件列表
    setFileList(prev => [...prev, fileItem]);

    // 自定义上传请求
    if (customRequest) {
      customRequest({
        file,
        onProgress: (event: UploadProgressEvent) => {
          const percent = event.percent || 0;
          setFileList(prev => 
            prev.map(item => 
              item.id === fileItem.id 
                ? { ...item, percent, status: 'uploading' } 
                : item
            )
          );
          onProgress({ percent }, file);
        },
        onSuccess: (response: any) => {
          setFileList(prev => 
            prev.map(item => 
              item.id === fileItem.id 
                ? { ...item, status: 'done', response, url: response.url, percent: 100 } 
                : item
            )
          );
          onSuccess(response, file);
        },
        onError: (error: any) => {
          setFileList(prev => 
            prev.map(item => 
              item.id === fileItem.id 
                ? { ...item, status: 'error', error, percent: 0 } 
                : item
            )
          );
          onError(error, file);
        }
      });
    } else {
      // 模拟上传
      let percent = 0;
      const timer = setInterval(() => {
        percent += 10;
        setFileList(prev => 
          prev.map(item => 
            item.id === fileItem.id 
              ? { ...item, percent } 
              : item
          )
        );
        onProgress({ percent }, file);

        if (percent >= 100) {
          clearInterval(timer);
          const response = { url: URL.createObjectURL(file) };
          setFileList(prev => 
            prev.map(item => 
              item.id === fileItem.id 
                ? { ...item, status: 'done', response, url: response.url, thumbUrl: response.url } 
                : item
            )
          );
          onSuccess(response, file);
        }
      }, 200);
    }

    // 触发onChange
    if (onChange) {
      setFileList(prev => {
        onChange(fileItem, prev);
        return prev;
      });
    }
  };

  // 处理文件预览
  const handlePreview = (file: FileItem) => {
    if (onPreview) {
      onPreview(file);
      return;
    }

    if (file.type && file.type.startsWith('image/')) {
      setPreviewImage(file.url || file.thumbUrl || '');
      setPreviewTitle(file.name);
      setPreviewVisible(true);
    } else {
      // 非图片文件，尝试在新窗口打开
      if (file.url) {
        window.open(file.url);
      } else {
        message.info('无法预览此类型文件');
      }
    }
  };

  // 处理文件下载
  const handleDownload = (file: FileItem) => {
    if (onDownload) {
      onDownload(file);
      return;
    }

    if (file.url) {
      const a = document.createElement('a');
      a.href = file.url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else {
      message.error('文件下载失败');
    }
  };

  // 处理文件删除
  const handleRemove = (file: FileItem) => {
    if (onRemove) {
      onRemove(file);
      return;
    }

    setFileList(prev => prev.filter(item => item.id !== file.id));
  };

  // 清空文件列表
  const handleClear = () => {
    setFileList([]);
  };

  // 文件操作菜单
  const getFileActionMenu = (file: FileItem) => (
    <Menu>
      {showPreview && (
        <Menu.Item
          key="preview"
          icon={<EyeOutlined />}
          onClick={() => handlePreview(file)}
        >
          预览
        </Menu.Item>
      )}
      <Menu.Item
        key="download"
        icon={<DownloadOutlined />}
        onClick={() => handleDownload(file)}
      >
        下载
      </Menu.Item>
      <Menu.Divider />
      <Menu.Item
        key="delete"
        icon={<DeleteOutlined />}
        onClick={() => handleRemove(file)}
        danger
      >
        删除
      </Menu.Item>
    </Menu>
  );

  return (
    <Card title={title} className={className} style={style}>
      {/* 上传区域 */}
      <Dragger
        name="files"
        multiple={multiple}
        accept={accept}
        directory={directory}
        beforeUpload={handleBeforeUpload}
        customRequest={handleUpload}
        onDrop={onDrop}
        showUploadList={false}
        style={{ height }}
      >
        <p className="ant-upload-drag-icon">
          <InboxOutlined />
        </p>
        <p className="ant-upload-text">点击或拖拽文件到此区域上传</p>
        <p className="ant-upload-hint">
          {multiple ? '支持多文件上传' : '仅支持单文件上传'}
          {maxSize && `，单个文件不超过 ${maxSize}MB`}
        </p>
      </Dragger>

      {/* 文件列表 */}
      {showUploadList && fileList.length > 0 && (
        <>
          <Divider />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <Title level={5} style={{ margin: 0 }}>
              文件列表 ({fileList.length})
            </Title>
            <Button size="small" onClick={handleClear}>
              清空
            </Button>
          </div>
          <List
            dataSource={fileList}
            renderItem={(file) => (
              <List.Item
                actions={[
                  <Dropdown
                    key="actions"
                    overlay={getFileActionMenu(file)}
                    trigger={['click']}
                  >
                    <Button type="text" icon={<MoreOutlined />} />
                  </Dropdown>
                ]}
              >
                <List.Item.Meta
                  avatar={getFileIcon(file.type)}
                  title={
                    <Space>
                      <Text>{file.name}</Text>
                      <Tag color={file.status === 'done' ? 'success' : file.status === 'error' ? 'error' : 'processing'}>
                        {file.status === 'done' ? '已完成' : file.status === 'error' ? '失败' : '上传中'}
                      </Tag>
                    </Space>
                  }
                  description={
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <Text type="secondary">{formatFileSize(file.size)}</Text>
                      {showProgress && file.status === 'uploading' && (
                        <Progress percent={file.percent} size="small" />
                      )}
                      {file.status === 'error' && (
                        <Text type="danger">上传失败: {file.error?.message || '未知错误'}</Text>
                      )}
                    </Space>
                  }
                />
              </List.Item>
            )}
          />
        </>
      )}

      {/* 图片预览 */}
      <Modal
        open={previewVisible}
        title={previewTitle}
        footer={null}
        onCancel={() => setPreviewVisible(false)}
        width="80%"
        style={{ top: 20 }}
      >
        <Image
          alt={previewTitle}
          style={{ width: '100%' }}
          src={previewImage}
          preview={false}
        />
      </Modal>
    </Card>
  );
};

export default FileUpload;